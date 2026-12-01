import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { getUserAccess } from "@/lib/auth/roles";
import { getWriteClient } from "@/lib/sanity/write-client";
import { sanityClient } from "@/lib/sanity/client";
import { apiError } from "@/lib/community/http";
import { sendCommunityNotification } from "@/lib/email/community-notifications";

const schema = z.object({ articleId: z.string().min(1), body: z.string().trim().min(2).max(2000), parentCommentId: z.string().optional() });

export async function GET(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("articleId");
    if (!id) return NextResponse.json({ error: "articleId required" }, { status: 400 });
    const { userId } = await auth();
    // Reading public comments must not depend on the write token. Only POST uses the privileged client.
    const documents = await sanityClient.fetch<Array<Record<string, unknown> & { likedBy?: string[] }>>(
      `*[_type=="comment" && article._ref==$id && status=="visible"]|order(createdAt asc){_id,body,createdAt,authorName,authorImage,clerkUserId,parentComment,likedBy}`,
      { id },
    );
    const comments = documents.map(({ likedBy, ...comment }) => {
      const safeLikedBy = Array.isArray(likedBy) ? likedBy : [];
      return {
        ...comment,
        likesCount: safeLikedBy.length,
        isLiked: Boolean(userId && safeLikedBy.includes(userId)),
      };
    });
    return NextResponse.json({ comments });
  } catch (error) {
    console.error("Failed to load article comments", error);
    return apiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const access = await getUserAccess();
    if (!access.userId || !access.profile) throw new Error("UNAUTHENTICATED");
    const data = schema.parse(await request.json());
    const client = getWriteClient();
    const article = await client.fetch('*[_type=="article" && _id==$id && status=="published"][0]{_id}', { id: data.articleId });
    if (!article) return NextResponse.json({ error: "Article not found" }, { status: 404 });
    let parentOwner: string | null = null;
    if (data.parentCommentId) {
      const parent = await client.fetch('*[_type=="comment" && _id==$parentId && article._ref==$articleId && status=="visible"][0]{_id,parentComment,clerkUserId,articleTitle:article->title,articleSlug:article->slug.current}', { parentId: data.parentCommentId, articleId: data.articleId });
      if (!parent || parent.parentComment?._ref) return NextResponse.json({ error: "Reply target not found" }, { status: 404 });
      parentOwner = parent.clerkUserId || null;
    }
    const user = access.profile;
    const authorName = [user.firstName, user.lastName].filter(Boolean).join(" ") || "Reader";
    const doc = await client.create({
      _type: "comment",
      article: { _type: "reference", _ref: data.articleId },
      ...(data.parentCommentId ? { parentComment: { _type: "reference", _ref: data.parentCommentId } } : {}),
      clerkUserId: access.userId,
      authorName,
      authorImage: user.imageUrl,
      body: data.body,
      createdAt: new Date().toISOString(),
      status: "visible",
      likedBy: [],
    });
    if (data.parentCommentId && parentOwner) {
      await sendCommunityNotification({
        recipientUserId: parentOwner,
        actorUserId: access.userId,
        actorName: authorName,
        articleTitle: "your comment",
        articleUrl: `${process.env.NEXT_PUBLIC_SITE_URL || ""}`,
        kind: "reply",
        commentPreview: data.body,
      });
    }
    return NextResponse.json({ comment: { _id: doc._id } }, { status: 201 });
  } catch (error) {
    console.error("Failed to create community comment", error);
    return apiError(error);
  }
}
