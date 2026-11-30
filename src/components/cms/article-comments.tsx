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

function CommentCard({ comment, replies, onLike, onReply, }: { comment: Comment; replies: Comment[]; onLike: (id: string) => void; onReply: (id: string, body: string) => Promise<void> }) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);
  const [replyError, setReplyError] = useState("");
  async function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setReplyBusy(true); setReplyError("");
    try { await onReply(comment._id, replyBody); setReplyBody(""); setReplyOpen(false); }
    catch (error) { setReplyError(error instanceof Error ? error.message : "Unable to post reply."); }
    finally { setReplyBusy(false); }
  }
  return (
    <article className="article-comment-card">
      <div className="article-comment-author">
        {comment.authorImage ? <Image src={comment.authorImage} alt="" width={38} height={38} unoptimized /> : <span className="article-comment-avatar">{comment.authorName?.[0]?.toUpperCase() || "R"}</span>}
        <div><strong>{comment.authorName || "Reader"}</strong><time>{new Date(comment.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</time></div>
      </div>
      <p className="article-comment-body">{comment.body}</p>
      <div className="article-comment-actions">
        <button type="button" className={comment.isLiked ? "is-liked" : ""} onClick={() => onLike(comment._id)} aria-pressed={!!comment.isLiked}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v11H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3Zm0 11h9.2a3 3 0 0 0 2.9-2.2l2-7A2.2 2.2 0 0 0 19 9h-5l.7-3.2A2.3 2.3 0 0 0 12.5 3L7 10v11Z" /></svg>
          {comment.likesCount || 0} {comment.likesCount === 1 ? "Like" : "Likes"}
        </button>
        <button type="button" onClick={() => setReplyOpen((value) => !value)}>{replies.length} {replies.length === 1 ? "Reply" : "Replies"}</button>
        <button type="button" onClick={() => setReplyOpen(true)}>Reply</button>
      </div>
      {replyOpen && <form className="article-comment-reply-form" onSubmit={submitReply}><textarea value={replyBody} onChange={(event) => setReplyBody(event.target.value)} placeholder={`Reply to ${comment.authorName}...`} rows={2} maxLength={2000} required /><div><button type="button" className="article-comment-cancel" onClick={() => setReplyOpen(false)}>Cancel</button><button type="submit" disabled={replyBusy || replyBody.trim().length < 2}>{replyBusy ? "Posting…" : "Reply"}</button></div>{replyError && <p role="alert">{replyError}</p>}</form>}
      {replies.length > 0 && <div className="article-comment-replies">{replies.map((reply) => <div className="article-comment-reply" key={reply._id}><div className="article-comment-author">{reply.authorImage ? <Image src={reply.authorImage} alt="" width={30} height={30} unoptimized /> : <span className="article-comment-avatar">{reply.authorName?.[0]?.toUpperCase() || "R"}</span>}<div><strong>{reply.authorName || "Reader"}</strong><time>{new Date(reply.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</time></div></div><p className="article-comment-body">{reply.body}</p><div className="article-comment-actions"><button type="button" className={reply.isLiked ? "is-liked" : ""} onClick={() => onLike(reply._id)} aria-pressed={!!reply.isLiked}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v11H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3Zm0 11h9.2a3 3 0 0 0 2.9-2.2l2-7A2.2 2.2 0 0 0 19 9h-5l.7-3.2A2.3 2.3 0 0 0 12.5 3L7 10v11Z" /></svg>{reply.likesCount || 0} Likes</button></div></div>)}</div>}
    </article>
  );
}

export function ArticleComments({ articleId }: { articleId: string }) {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const roots = useMemo(() => comments.filter((comment) => !comment.parentComment?._ref), [comments]);
  const repliesByParent = useMemo(() => comments.reduce<Record<string, Comment[]>>((groups, comment) => { const parentId = comment.parentComment?._ref; if (parentId) (groups[parentId] ||= []).push(comment); return groups; }, {}), [comments]);

  const loadComments = useCallback(async () => {
    try { const response = await fetch(`/api/community/comments?articleId=${encodeURIComponent(articleId)}`, { cache: "no-store" }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to load comments."); setComments(data.comments || []); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to load comments."); }
    finally { setLoading(false); }
  }, [articleId]);
  // Load the persisted Sanity discussion when the article changes.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadComments(); }, [loadComments]);

  async function post(bodyText: string, parentCommentId?: string) {
    if (!isSignedIn) { router.push(`/sign-in?redirect_url=${encodeURIComponent(window.location.pathname + "#comments")}`); throw new Error("Please sign in to join the discussion."); }
    const response = await fetch("/api/community/comments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ articleId, body: bodyText, ...(parentCommentId ? { parentCommentId } : {}) }) });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to post comment."); await loadComments();
  }
  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSubmitting(true); setError("");
    try { await post(body); setBody(""); } catch (err) { setError(err instanceof Error ? err.message : "Unable to post comment."); } finally { setSubmitting(false); }
  }
  async function toggleLike(id: string) {
    if (!isSignedIn) { router.push(`/sign-in?redirect_url=${encodeURIComponent(window.location.pathname + "#comments")}`); return; }
    setComments((current) => current.map((comment) => comment._id === id ? { ...comment, isLiked: !comment.isLiked, likesCount: Math.max(0, (comment.likesCount || 0) + (comment.isLiked ? -1 : 1)) } : comment));
    try { const response = await fetch(`/api/community/comments/${encodeURIComponent(id)}/like`, { method: "POST" }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to like comment."); setComments((current) => current.map((comment) => comment._id === id ? { ...comment, isLiked: data.isLiked, likesCount: data.likesCount } : comment)); }
    catch { await loadComments(); }
  }

  return (
    <section className="article-comments" id="comments">
      <h2>Responses ({comments.length})</h2>
      <form className="article-comment-form" onSubmit={submitComment}><textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder={isSignedIn ? "What are your thoughts?" : "Sign in to write a response"} rows={2} maxLength={2000} required /><button type="submit" disabled={submitting || body.trim().length < 2}>{submitting ? "Posting…" : "Respond"}</button></form>
      {error && <p className="article-comments-error" role="alert">{error}</p>}
      {loading ? <p>Loading discussion…</p> : roots.length === 0 ? <p>Be the first to respond.</p> : <div className="article-comment-list">{roots.map((comment) => <CommentCard key={comment._id} comment={comment} replies={repliesByParent[comment._id] || []} onLike={toggleLike} onReply={(parentId, replyBody) => post(replyBody, parentId)} />)}</div>}
    </section>
  );
}
