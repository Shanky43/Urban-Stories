"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import Image from "next/image";
import { useRouter } from "next/navigation";

type Comment = {
  _id: string;
  body: string;
  createdAt: string;
  authorName: string;
  authorImage?: string;
  clerkUserId?: string;
  parentComment?: { _ref?: string };
  likesCount?: number;
  isLiked?: boolean;
};

function CommentAvatar({ comment }: { comment: Comment }) {
  return comment.authorImage
    ? <Image src={comment.authorImage} alt="" width={38} height={38} unoptimized />
    : <span className="article-comment-avatar">{comment.authorName?.[0]?.toUpperCase() || "R"}</span>;
}

export function ArticleComments({ articleId }: { articleId: string }) {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [expandedReplies, setExpandedReplies] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadComments = useCallback(async () => {
    const response = await fetch(`/api/community/comments?articleId=${encodeURIComponent(articleId)}`, { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to load comments.");
    const data = await response.json();
    setComments(data.comments || []);
  }, [articleId]);

  // Fetch comments after mount; the state update is the response to this external request.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadComments().catch(() => setError("Unable to load comments right now.")); }, [loadComments]);

  const grouped = useMemo(() => {
    const roots = comments.filter((comment) => !comment.parentComment?._ref);
    const replies = new Map<string, Comment[]>();
    comments.filter((comment) => comment.parentComment?._ref).forEach((comment) => {
      const parentId = comment.parentComment!._ref!;
      replies.set(parentId, [...(replies.get(parentId) || []), comment]);
    });
    return { roots, replies };
  }, [comments]);

  function requireSignIn() {
    if (isSignedIn) return true;
    router.push(`/sign-in?redirect_url=${encodeURIComponent(window.location.pathname + "#article-comments")}`);
    return false;
  }

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!requireSignIn()) return;
    if (body.trim().length < 2) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/community/comments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ articleId, body }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to post comment.");
      setBody(""); await loadComments();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to post comment."); }
    finally { setBusy(false); }
  }

  async function submitReply(event: FormEvent<HTMLFormElement>, parentCommentId: string) {
    event.preventDefault();
    if (!requireSignIn()) return;
    if (replyBody.trim().length < 2) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/community/comments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ articleId, body: replyBody, parentCommentId }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to post reply.");
      setReplyBody(""); setReplyTo(null);
      setExpandedReplies((current) => current.includes(parentCommentId) ? current : [...current, parentCommentId]);
      await loadComments();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to post reply."); }
    finally { setBusy(false); }
  }

  async function toggleLike(commentId: string) {
    if (!requireSignIn()) return;
    // Optimistic update keeps the discussion responsive; refresh on failure to restore server truth.
    setComments((current) => current.map((comment) => comment._id === commentId ? { ...comment, isLiked: !comment.isLiked, likesCount: Math.max(0, (comment.likesCount || 0) + (comment.isLiked ? -1 : 1)) } : comment));
    try {
      const response = await fetch(`/api/community/comments/${encodeURIComponent(commentId)}`, { method: "PUT" });
      if (!response.ok) throw new Error("Unable to update like.");
      const result = await response.json();
      setComments((current) => current.map((comment) => comment._id === commentId ? { ...comment, isLiked: result.liked, likesCount: result.likesCount } : comment));
    } catch { await loadComments(); setError("Your like could not be saved. Please try again."); }
  }

  function toggleReplies(id: string) {
    setExpandedReplies((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  return (
    <section id="article-comments" className="article-comments-section" aria-labelledby="article-comments-title">
      <div className="article-comments-heading"><h2 id="article-comments-title">Responses ({comments.length})</h2><p>Join the conversation</p></div>
      <form className="article-comment-composer" onSubmit={submitComment}>
        <label htmlFor="article-new-comment">Write a response</label>
        <textarea id="article-new-comment" value={body} onChange={(event) => setBody(event.target.value)} placeholder="What are your thoughts?" maxLength={2000} rows={3} />
        <div className="article-comment-composer-footer"><span>{body.length}/2000</span><button type="submit" disabled={busy || body.trim().length < 2}>{busy ? "Posting…" : "Respond"}</button></div>
      </form>
      {error && <p className="article-comments-error" role="alert">{error}</p>}
      <div className="article-comments-list">
        {grouped.roots.map((comment) => {
          const replies = grouped.replies.get(comment._id) || [];
          const expanded = expandedReplies.includes(comment._id);
          return (
            <article className="article-comment-card" key={comment._id}>
              <div className="article-comment-author"><CommentAvatar comment={comment} /><div><strong>{comment.authorName || "Reader"}</strong><time>{new Date(comment.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</time></div></div>
              <p className="article-comment-body">{comment.body}</p>
              <div className="article-comment-actions">
                <button type="button" className={comment.isLiked ? "is-liked" : ""} aria-pressed={!!comment.isLiked} onClick={() => toggleLike(comment._id)}><span aria-hidden="true">♡</span> {comment.likesCount || 0} {comment.likesCount === 1 ? "Like" : "Likes"}</button>
                <button type="button" onClick={() => toggleReplies(comment._id)}>{replies.length} {replies.length === 1 ? "reply" : "replies"}</button>
                <button type="button" onClick={() => { if (requireSignIn()) { setReplyTo(replyTo === comment._id ? null : comment._id); setReplyBody(""); } }}>Reply</button>
              </div>
              {replyTo === comment._id && <form className="article-comment-reply-form" onSubmit={(event) => submitReply(event, comment._id)}><textarea aria-label={`Reply to ${comment.authorName}`} value={replyBody} onChange={(event) => setReplyBody(event.target.value)} placeholder="Write a reply…" rows={2} maxLength={2000} /><div><button type="button" className="article-comment-cancel" onClick={() => setReplyTo(null)}>Cancel</button><button type="submit" disabled={busy || replyBody.trim().length < 2}>{busy ? "Posting…" : "Reply"}</button></div></form>}
              {replies.length > 0 && expanded && <div className="article-comment-replies">{replies.map((reply) => <article className="article-comment-reply" key={reply._id}><div className="article-comment-author"><CommentAvatar comment={reply} /><div><strong>{reply.authorName || "Reader"}</strong><time>{new Date(reply.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</time></div></div><p className="article-comment-body">{reply.body}</p><div className="article-comment-actions"><button type="button" className={reply.isLiked ? "is-liked" : ""} aria-pressed={!!reply.isLiked} onClick={() => toggleLike(reply._id)}><span aria-hidden="true">♡</span> {reply.likesCount || 0} {reply.likesCount === 1 ? "Like" : "Likes"}</button></div></article>)}</div>}
            </article>
          );
        })}
        {grouped.roots.length === 0 && <p className="article-comments-empty">No responses yet. Start the conversation.</p>}
      </div>
    </section>
  );
}
