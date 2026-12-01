import { NextResponse } from "next/server";
import { getUserAccess } from "@/lib/auth/roles";
import { getWriteClient } from "@/lib/sanity/write-client";
import { apiError } from "@/lib/community/http";
import { sendCommunityNotification } from "@/lib/email/community-notifications";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const access = await getUserAccess();
    if (!access.userId) throw new Error("UNAUTHENTICATED");
    const { id } = await params;
    const client = getWriteClient();
    const comment = await client.fetch('*[_type=="comment" && _id==$id && status=="visible"][0]{_id,likedBy,clerkUserId,articleTitle:article->title,articleSlug:article->slug.current}', { id });
    if (!comment) return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    const likedBy: string[] = comment.likedBy || [];
    const liked = likedBy.includes(access.userId);
    const next = liked ? likedBy.filter((id) => id !== access.userId) : [...likedBy, access.userId];
    await client.patch(id).set({ likedBy: next }).commit();
    if (!liked) await sendCommunityNotification({ recipientUserId: comment.clerkUserId, actorUserId: access.userId, actorName: access.profile ? [access.profile.firstName, access.profile.lastName].filter(Boolean).join(" ") || "A reader" : "A reader", articleTitle: comment.articleTitle || "a story", articleUrl: `${process.env.NEXT_PUBLIC_SITE_URL || ""}/article/${comment.articleSlug || ""}`, kind: "comment-like" });
    return NextResponse.json({ isLiked: !liked, likesCount: next.length });
  } catch (error) { return apiError(error); }
}
