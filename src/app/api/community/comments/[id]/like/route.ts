import { NextResponse } from "next/server";
import { getUserAccess } from "@/lib/auth/roles";
import { getWriteClient } from "@/lib/sanity/write-client";
import { apiError } from "@/lib/community/http";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const access = await getUserAccess();
    if (!access.userId) throw new Error("UNAUTHENTICATED");
    const { id } = await params;
    const client = getWriteClient();
    const comment = await client.fetch('*[_type=="comment" && _id==$id && status=="visible"][0]{_id,likedBy}', { id });
    if (!comment) return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    const likedBy: string[] = comment.likedBy || [];
    const liked = likedBy.includes(access.userId);
    const next = liked ? likedBy.filter((id) => id !== access.userId) : [...likedBy, access.userId];
    await client.patch(id).set({ likedBy: next }).commit();
    return NextResponse.json({ isLiked: !liked, likesCount: next.length });
  } catch (error) { return apiError(error); }
}
