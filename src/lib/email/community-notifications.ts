import "server-only";
import { clerkClient } from "@clerk/nextjs/server";

type CommunityNotification = {
  recipientUserId?: string | null;
  actorUserId: string;
  actorName: string;
  articleTitle: string;
  articleUrl: string;
  kind: "comment" | "reply" | "comment-like";
  commentPreview?: string;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);
}

/** Sends best-effort community activity emails through Resend. Email delivery must never
 * roll back a successfully-created comment or like. */
export async function sendCommunityNotification(input: CommunityNotification) {
  const { recipientUserId, actorUserId, actorName, articleTitle, articleUrl, kind, commentPreview } = input;
  if (!recipientUserId || recipientUserId === actorUserId) return;

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.warn("Community notification email skipped: RESEND_API_KEY or RESEND_FROM_EMAIL is not configured.");
    return;
  }

  try {
    const clerk = await clerkClient();
    const recipient = await clerk.users.getUser(recipientUserId);
    const email = recipient.emailAddresses.find((item) => item.id === recipient.primaryEmailAddressId)?.emailAddress
      ?? recipient.emailAddresses[0]?.emailAddress;
    if (!email) {
      console.warn("Community notification e¶»§q«^