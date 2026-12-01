import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendUrbanStoriesEmail } from "@/lib/email/community";
import { getWriteClient } from "@/lib/sanity/write-client";
import { createClient } from "@supabase/supabase-js";

const subscriptionSchema = z.object({
  email: z.string().trim().email().max(254),
  website: z.string().max(0).optional(),
  articleSlug: z.string().trim().min(1).max(180).regex(/^[a-z0-9-]+$/i).optional(),
});
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).origin !== request.nextUrl.origin) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    const length = Number(request.headers.get("content-length") || 0);
    if (length > 2048) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    const parsed = subscriptionSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (parsed.data.website) return NextResponse.json({ message: "Please check your inbox to confirm your subscription." });

    const email = parsed.data.email.toLowerCase();
    const¶»§q«^