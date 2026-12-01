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
   ¶»§q«^