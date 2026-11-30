"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  HandHeartIcon,
  MessageCircleIcon,
  Repeat2Icon,
  BookmarkIcon,
  BookmarkCheckIcon,
  HeadphonesIcon,
  ShareIcon,
} from "@animateicons/react/lucide";

type Engagement = {
  totalClaps: number;
  totalReposts: number;
  userClaps: number;
  hasReposted: boolean;
  isBookmarked: boolean;
};

type Props = { articleId: string; title: string; url: string; listenText: string };
const initialState: Engagement = { totalClaps: 0, totalReposts: 0, userClaps: 0, hasReposted: false, isBookmarked: false };

export function ArticleEngagement({ articleId, title, url, listenText }: Props) {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const [state, setState] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      let active = true;
      Promise.resolve().then(() => { if (active) { setState(initialState); setNotice(""); } });
      return () => { active = false; };
    }
    let active = true;
    fetch(`/api/articles/${encodeURIComponent(articleId)}/engagement`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to sync article activity. Please refresh and try again.");
        return response.json();
      })
      .then((data: Engagement) => { if (active) setState(data); })
      .catch((error: Error) => { if (active) setNotice(error.message); });
    return () => { active = false; };
  }, [articleId, isLoaded, isSignedIn]);

  async function update(action: "clap" | "repost" | "bookmark") {
    if (!isSignedIn) {
      router.push(`/sign-in?redirect_url=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setLoading(true);
    setNotice("");
    try {
      const response = await fetch(`/api/articles/${encodeURIComponent(articleId)}/engagement`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update article activity.");
      setState((current) => ({ ...current, ...data }));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to update article activity.");
    } finally { setLoading(false); }
  }

  function listen() {
    if (!("speechSynthesis" in window)) { setNotice("Audio playback is not supported in this browser."); return; }
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    const utterance = new SpeechSynthesisUtterance(listenText);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  async function share() {
    const shareData = { title, url };
    try {
      if (navigator.share) await navigator.share(shareData);
      else { await navigator.clipboard.writeText(url); setNotice("Article link copied."); }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try { await navigator.clipboard.writeText(url); setNotice("Article link copied."); }
      catch { setNotice("Unable to share this article from this browser."); }
    }
  }

  return (
    <section className="article-engagement" aria-label="Article actions">
      <div className="article-engagement-group">
        <button type="button" className={`article-action${state.userClaps > 0 ? " is-active" : ""}`} onClick={() => update("clap")} disabled={loading} aria-label={`Appreciate, ${state.totalClaps} appreciations`} data-tooltip={`Appreciate · ${state.totalClaps}`}>
          <HandHeartIcon size={23} />
          <span className="article-action-count">{state.totalClaps}</span>
        </button>
        <a className="article-action" href="#comments" aria-label="Comments" data-tooltip="Comments">
          <MessageCircleIcon size={23} />
        </a>
        <button type="button" className={`article-action${state.hasReposted ? " is-active" : ""}`} onClick={() => update("repost")} disabled={loading} aria-label={`Repost, ${state.totalReposts} reposts`} data-tooltip={`Repost · ${state.totalReposts}`}>
          <Repeat2Icon size={23} />
          <span className="article-action-count">{state.totalReposts}</span>
        </button>
      </div>
      <span className="article-action-divider" aria-hidden="true" />
      <div className="article-engagement-group">
        <button type="button" className={`article-action${state.isBookmarked ? " is-active" : ""}`} onClick={() => update("bookmark")} disabled={loading} aria-label={state.isBookmarked ? "Remove bookmark" : "Save article"} data-tooltip={state.isBookmarked ? "Remove bookmark" : "Save article"}>
          <BookmarkIcon size={23} />
        </button>
        <Link href="/saved-articles" className="article-action" aria-label="My saved articles" data-tooltip="My saved articles">
          <BookmarkCheckIcon size={23} />
        </Link>
      </div>
      <span className="article-action-divider" aria-hidden="true" />
      <div className="article-engagement-group">
        <button type="button" className={`article-action${speaking ? " is-active" : ""}`} onClick={listen} aria-label={speaking ? "Stop listening" : "Listen to article"} data-tooltip={speaking ? "Stop listening" : "Listen to article"}>
          <HeadphonesIcon size={23} />
        </button>
        <button type="button" className="article-action" onClick={share} aria-label="Share article" data-tooltip="Share article">
          <ShareIcon size={23} />
        </button>
      </div>
      {!isLoaded ? null : !isSignedIn ? (
        <p className="article-engagement-auth-note">Sign in to sync your article activity.</p>
      ) : notice ? (
        <p className="article-engagement-notice" role="status">{notice}</p>
      ) : null}
    </section>
  );
}
