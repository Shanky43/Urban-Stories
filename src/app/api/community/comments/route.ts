import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { getUserAccess } from "@/lib/auth/roles";
import { getWriteClient } from "@/lib/sanity/write-client";
import { sanityClient } from "@/lib/sanity/client";
import { apiError } from "@/lib/community/http";

const schema = z.object({ articleId: z.string().min(1), body: z.string().trim().min(2).max(2000), parentCommentId: z.string().optional() });

export async function GET(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("articleId");
    if (!id) return NextResponse.json({ error: "articleId required" }, { status: 400 });
    const { userId } = await auth();
    // Reading public comments must not depend on the write token. Only POST uses the privileged client.
    const comments = await sanityClient.fetch(`*[_type=="comment" && article._ref==$id && status=="visible"]|order(createdAt asc){_id,body,createdAt,authorName,authorImage,clerkUserId,parentComment,likesCount:count(coalesce(likedBy, [])),isLiked:$userId != null && $userId in coalesce(likedBy, [])}`, { id, userId: userId || null });
    return NextResponse.json({ comments });
  } catch (error) { return apiError(error); }
}

export async function POST(request: NextRequest) {
  try {
    const access = await getUserAccess();
    if (!access.userId || !access.profile) throw new Error("UNAUTHENTICATED");
    const data = schema.parse(await request.json());
    const client = getWriteClient();
    const article = await client.fetch('*[_type=="article" && _id==$id && status=="published"][0]{_id}', { id: data.articleId });
    if (!article) return NextResponse.json({ error: "Article not found" }, { status: 404 });
    if (data.parentCommentId) {
      const parent = await client.fetch('*[_type=="comment" && _id==$parentId && article._ref==$articleId && status=="visible"][0]{_id,parentComment}', { parentId: data.parentCommentId, articleId: data.articleId });
      if (!parent || parent.parentComment?._ref) return NextResponse.json({ error: "Reply target not found" }, { status: 404 });
    }
    const user = access.profile;
    const doc = await client.create({ _type: "comment", article: { _type: "reference", _ref: data.articleId }, ...(data.parentCommentId ? { parentComment: { _type: "reference", _ref: data.parentCommentId } } : {}), clerkUserId: access.userId, authorName: [user.firstName, user.lastName].filter(Boolean).join(" ") || "Reader", authorImage: user.imageUrl, body: data.body, createdAt: new Date().toISOString(), status: "visible", likedBy: [] });
    return NextResponse.json({ comment: { _id: doc._id } }, { status: 201 });
  } catch (error) { return apiError(error); }
}
