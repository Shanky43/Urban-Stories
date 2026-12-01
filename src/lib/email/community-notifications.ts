import "server-only";
import { clerkClient } from "@clerk/nextjs/server";

type Notification = { recipientUserId?: string | null; actorUserId: string; actorName: string; articleTitle: string; articleUrl: string; kind: "comment" | "reply" | "comment-like"; commentPreview?: string };

export async function sendCommunityNotification(input: Notification) {
  const { recipientUserId, actorUserId, actorName, articleTitle, articleUrl, kind, commentPreview } = input;
  if (!recipientUserId || recipientUserId === actorUserId) return;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return;
  try {
    const clerk = await clerkClient();
    const user = await clerk.users.getUser(recipientUserId);
    const email = user.emailAddresses.find(item => item.id === user.primaryEmailAddressId)?.emailAddress ?? user.emailAddresses[0]?.emailAddress;
    if (!email) return;
    const subject = kind === "comment-like" ? "Someone liked your comment" : kind === "reply" ? "Someone replied to your comment" : "New comment on your story";
    const description = kind === "comment-like" ? "liked your comment" : kind === "reply" ? "replied to your comment" : "commented on your story";
    const safe = (value: string) => value.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c] || c));
    const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [email], subject, html: `<p><strong>${safe(actorName)}</strong> ${description} on <strong>${safe(articleTitle)}</strong>.</p>${commentPreview ? `<blockquote>${safe(commentPreview)}</blockquote>` : ""}<p><a href="${safe(articleUrl)}">View conversation</a></p>` }) });
    if (!response.ok) console.error("Community notification email failed", await response.text());
  } catch (error) { console.error("Community notification email failed", error); }
}
