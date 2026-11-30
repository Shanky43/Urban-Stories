"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

type Comment = {
  _id: string;
  body: string;
  createdAt: string;
  authorName: string;
  authorImage?: string;
  clerkUserId?: string;
};

export function ArticleComments({ articleId }: { articleId: string }) {
  const { isSignedIn, isLoaded, userId } = useAuth();
  const router = useRouter();
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadComments = useCallback(async () => {
    try {
      const response = await fetch(`/api/community/comments?articleId=${encodeURIComponent(articleId)}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load comments.");
      setComments(data.comments || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load comments.");
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  // Fetch the existing Sanity discussion when the article changes.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadComments(); }, [loadComments]);

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isSignedIn) {
      router.push(`/sign-in?redirect_url=${encodeURIComponent(window.location.pathname + "#comments")}`);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/community/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, body }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to post your comment.");
      setBody("");
      await loadComments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to post your comment.");
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteComment(id: string) {
    if (!window.confirm("Delete this comment?")) return;
    try {
      const response = await fetch(`/api/community/comments/${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to delete comment.");
      setComments((current) => current.filter((comment) => comment._id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete comment.");
    }
  }

  return (
    <section id="comments" className="article-comments" aria-labelledby="article-comments-title">
      <div className="article-comments-heading">
        <h2 id="article-comments-title">Discussion</h2>
        <span>{comments.length} {comments.length === 1 ? "comment" : "comments"}</span>
      </div>
      <form className="article-comment-form" onSubmit={submitComment}>
        <label htmlFor="article-comment-body">Share your thoughts</label>
        <textarea id="article-comment-body" value={body} onChange={(event) => setBody(event.target.value)} minLength={2} maxLength={2000} rows={4} placeholder={isLoaded && isSignedIn ? "Add to the discussion…" : "Sign in to join the discussion…"} required />
        <div className="article-comment-form-footer">
          <small>{body.length}/2000</small>
          <button type="submit" disabled={submitting || body.trim().length < 2}>{submitting ? "Posting…" : isSignedIn ? "Post comment" : "Sign in to comment"}</button>
        </div>
      </form>
      {error && <p className="article-comments-error" role="alert">{error}</p>}
      {loading ? <p>Loading discussion…</p> : comments.length ? (
        <div className="article-comment-list">
          {comments.map((comment) => (
            <article className="article-comment" key={comment._id}>
              {comment.authorImage && <img src={comment.authorImage} alt="" />}
              <div className="article-comment-content">
                <div className="article-comment-meta"><strong>{comment.authorName || "Reader"}</strong><time>{new Date(comment.createdAt).toLocaleDateString()}</time></div>
                <p>{comment.body}</p>
                {isSignedIn && userId === comment.clerkUserId && <button type="button" className="article-comment-delete" onClick={() => deleteComment(comment._id)}>Delete</button>}
              </div>
            </article>
          ))}
        </div>
      ) : <p className="article-comments-empty">No comments yet. Start the conversation.</p>}
    </section>
  );
}
