"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";

export type NewsletterContent = {
  visible?: boolean;
  heading?: string;
  description?: string;
  submitLabel?: string;
  successMessage?: string;
  lightArtwork?: { asset?: { url?: string } };
  darkArtwork?: { asset?: { url?: string } };
};

export function NewsletterSection({ content, articleSlug }: { content?: NewsletterContent | null; articleSlug: string }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  if (content?.visible === false) return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage(""); setError(false);
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, articleSlug }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn't process your subscription.");
      setMessage(result.message || content?.successMessage || "Check your inbox to confirm your subscription.");
      setEmail("");
    } catch (reason) {
      setError(true);
      setMessage(reason instanceof Error ? reason.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <>
      <section className="article-newsletter" aria-labelledby="article-newsletter-title">
        <div className="article-newsletter-copy">
          <p className="article-newsletter-eyebrow">URBAN STORIES · THE WEEKLY EDIT</p>
          <h2 id="article-newsletter-title">{content?.heading || "Subscribe to the Urban Stories Newsletter"}</h2>
          <p>{content?.description || "Get the best stories, new perspectives, and curated reads delivered to your inbox."}</p>
          <button type="button" className="article-newsletter-cta" onClick={() => { setOpen(true); setMessage(""); }}>
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></svg> {content?.submitLabel || "Subscribe Now"}
          </button>
        </div>
        <div className="article-newsletter-art" aria-hidden="true">
          <Image className="article-newsletter-art-light" src={content?.lightArtwork?.asset?.url || "/images/urban-stories-newsletter-light.webp"} width={620} height={310} unoptimized alt="" />
          <Image className="article-newsletter-art-dark" src={content?.darkArtwork?.asset?.url || "/images/urban-stories-newsletter-dark.webp"} width={620} height={310} unoptimized alt="" />
        </div>
      </section>

      {open && (
        <div className="newsletter-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <section className="newsletter-modal" role="dialog" aria-modal="true" aria-labelledby="newsletter-modal-title">
            <button type="button" className="newsletter-modal-close" onClick={() => setOpen(false)} aria-label="Close subscription dialog"><span aria-hidden="true">×</span></button>
            <div className="newsletter-modal-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></svg></div>
            <p className="article-newsletter-eyebrow">THE URBAN STORIES WEEKLY</p>
            <h2 id="newsletter-modal-title">A little inspiration, delivered.</h2>
            <p>Enter your email address. We&apos;ll send you a confirmation link before adding you to the newsletter.</p>
            <form onSubmit={submit}>
              <label htmlFor="article-newsletter-email">Email address</label>
              <input id="article-newsletter-email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
              <button type="submit" disabled={busy}>{busy ? <><span className="newsletter-spinner" aria-hidden="true" /> Sending…</> : "Subscribe"}</button>
            </form>
            {message && <p className={`newsletter-modal-feedback${error ? " is-error" : ""}`} role="status">{message}</p>}
            <small>No spam. Unsubscribe whenever you like.</small>
          </section>
        </div>
      )}
    </>
  );
}
