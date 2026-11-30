"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";

type Engagement = {
  totalClaps: number;
  totalReposts: number;
  userClaps: number;
  hasReposted: boolean;
  isBookmarked: boolean;
};

type Props = {
  articleId: string;
  title: string;
  url: string;
  listenText: string;
};

const initialState: Engagement = {
  totalClaps: 0,
  totalReposts: 0,
  userClaps: 0,
  hasReposted: false,
  isBookmarked: false,
};

export function ArticleEngagement({ articleId, title, url, listenText }: Props) {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const [state, setState] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const articleUrl = useMemo(() => url, [url]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let active = true;
    fetch(`/api/articles/${encodeURIComponent(articleId)}/engagement`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load article activity");
        return response.json();
      })
      .then((data: Engagement) => {
        if (active) setState(data);
      })
      .catch(() => {
        if (active) setNotice("Sign in again to sync your article activity.");
      });
    return () => {
      active = false;
    };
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
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update article activity");
      setState((current) => ({ ...current, ...data }));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title, url: articleUrl });
      else {
        await navigator.clipboard.writeText(articleUrl);
        setNotice("Article link copied.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(articleUrl);
        setNotice("Article link copied.");
      } catch {
        setNotice("Unable to share this link from this browser.");
      }
    }
  }

  function listen() {
    if (!("speechSynthesis" in window)) {
      setNotice("Text-to-speech is not supported in this browser.");
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(listenText || title);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  return (
    <section className="article-engagement" aria-label="Article actions">
      <div className="article-engagement-actions">
        <button type="button" onClick={() => update("clap")} disabled={loading} aria-pressed={state.userClaps > 0}>
          <span aria-hidden="true">👏</span> Appreciate <strong>{state.totalClaps}</strong>
        </button>
        <a href="#comments"><span aria-hidden="true">💬</span> Comment</a>
        <button type="button" onClick={() => update("repost")} disabled={loading} aria-pressed={state.hasReposted}>
          <span aria-hidden="true">↗</span> Repost <strong>{state.totalReposts}</strong>
        </button>
        <button type="button" onClick={() => update("bookmark")} disabled={loading} aria-pressed={state.isBookmarked}>
          <span aria-hidden="true">{state.isBookmarked ? "🔖" : "📑"}</span> {state.isBookmarked ? "Saved" : "Save"}
        </button>
        {isSignedIn && <Link href="/saved-articles">My saved articles</Link>}
        <button type="button" onClick={listen} aria-pressed={speaking}>
          <span aria-hidden="true">{speaking ? "⏹" : "▶"}</span> {speaking ? "Stop listening" : "Listen"}
        </button>
        <button type="button" onClick={share}><span aria-hidden="true">⤴</span> Share</button>
      </div>
      {notice && <p className="article-engagement-notice" role="status">{notice}</p>}
    </section>
  );
}
