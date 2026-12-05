"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { JSONContent } from "@tiptap/react";
import { Check, FileDown, Moon, PenTool, FileText, Share2, Sun } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { PageRow, Stroke } from "@/lib/types";
import Sidebar from "@/components/Sidebar";
import Editor from "@/components/Editor";
import Whiteboard from "@/components/Whiteboard";
import LiveCursors from "@/components/LiveCursors";

type Mode = "doc" | "canvas";

export default function WorkspacePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [page, setPage] = useState<PageRow | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");
  const [mode, setMode] = useState<Mode>("doc");
  const [title, setTitle] = useState("");
  const [copied, setCopied] = useState(false);
  const [dark, setDark] = useState(false);
  const titleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleFocused = useRef(false);

  // Theme: restore from localStorage / system preference.
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem("theme");
    } catch {
      /* ignore */
    }
    const isDark =
      stored === "dark" ||
      (stored === null && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDark(isDark);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const toggleTheme = () => {
    setDark((d) => {
      try {
        localStorage.setItem("theme", d ? "light" : "dark");
      } catch {
        /* ignore */
      }
      return !d;
    });
  };

  // Load page + subscribe to realtime updates.
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    setStatus("loading");
    setPage(null);

    void (async () => {
      const { data } = await supabase
        .from("pages")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (cancelled) return;
      if (!data) {
        setStatus("missing");
        return;
      }
      const row = data as PageRow;
      setPage(row);
      setTitle(row.title);
      setStatus("ready");
    })();

    const channel = supabase
      .channel(`page:${id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "pages", filter: `id=eq.${id}` },
        (payload) => {
          const row = payload.new as PageRow;
          setPage(row);
          if (!titleFocused.current) setTitle(row.title);
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [id]);

  const patch = useCallback(
    async (fields: Partial<Pick<PageRow, "title" | "doc_content" | "canvas_data">>) => {
      await supabase
        .from("pages")
        .update({ ...fields, updated_at: new Date().toISOString() })
        .eq("id", id);
    },
    [id]
  );

  const saveDoc = useCallback(
    (doc: JSONContent) => void patch({ doc_content: doc }),
    [patch]
  );
  const saveCanvas = useCallback(
    (strokes: Stroke[]) => void patch({ canvas_data: strokes }),
    [patch]
  );

  const onTitleChange = (value: string) => {
    setTitle(value);
    if (titleTimer.current) clearTimeout(titleTimer.current);
    titleTimer.current = setTimeout(() => {
      void patch({ title: value.trim() === "" ? "Untitled Page" : value });
    }, 500);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this link:", window.location.href);
    }
  };

  const exportJson = () => {
    if (!page) return;
    const blob = new Blob([JSON.stringify({ ...page, title }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(title || "page").replace(/[^\w-]+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tab = (active: boolean) =>
    `flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
      active
        ? "bg-white text-indigo-700 shadow-sm dark:bg-neutral-700 dark:text-indigo-200"
        : "text-gray-600 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-neutral-100"
    }`;

  const headerBtn =
    "flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-100 dark:border-neutral-700 dark:hover:bg-neutral-800";

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar activeId={id} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-3 border-b border-gray-200 px-5 py-3 dark:border-neutral-800">
          <span className="text-xl">{page?.icon ?? "📄"}</span>
          <input
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            onFocus={() => (titleFocused.current = true)}
            onBlur={() => (titleFocused.current = false)}
            placeholder="Untitled Page"
            aria-label="Page title"
            disabled={status !== "ready"}
            className="min-w-0 flex-1 bg-transparent text-xl font-semibold outline-none placeholder:text-gray-400"
          />
          <div className="flex rounded-lg bg-gray-100 p-1 dark:bg-neutral-800">
            <button type="button" className={tab(mode === "doc")} onClick={() => setMode("doc")}>
              <FileText size={14} /> Doc
            </button>
            <button
              type="button"
              className={tab(mode === "canvas")}
              onClick={() => setMode("canvas")}
            >
              <PenTool size={14} /> Canvas
            </button>
          </div>
          <button type="button" onClick={share} className={headerBtn}>
            {copied ? <Check size={14} className="text-green-600" /> : <Share2 size={14} />}
            {copied ? "Copied!" : "Share"}
          </button>
          <button type="button" onClick={exportJson} disabled={!page} className={headerBtn}>
            <FileDown size={14} /> Export JSON
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
            className={headerBtn}
          >
            {dark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
          {!isSupabaseConfigured && (
            <div className="mx-auto max-w-xl rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
              <p className="mb-1 font-semibold">Supabase is not configured</p>
              <p>
                Copy <code>.env.example</code> to <code>.env.local</code>, set{" "}
                <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, run{" "}
                <code>supabase/schema.sql</code> in the Supabase SQL editor, then restart the
                dev server.
              </p>
            </div>
          )}
          {isSupabaseConfigured && status === "loading" && (
            <p className="text-sm text-gray-500">Loading…</p>
          )}
          {isSupabaseConfigured && status === "missing" && (
            <p className="text-sm text-gray-500">
              This page doesn&apos;t exist. Did you run <code>supabase/schema.sql</code>?
            </p>
          )}
          {status === "ready" && page && mode === "doc" && (
            <Editor key={`doc-${id}`} content={page.doc_content} onSave={saveDoc} />
          )}
          {status === "ready" && page && mode === "canvas" && (
            <div className="h-full">
              <Whiteboard
                key={`canvas-${id}`}
                strokes={page.canvas_data}
                onSave={saveCanvas}
                fileName={title}
              />
            </div>
          )}
        </main>
      </div>
      <LiveCursors roomId={id} />
    </div>
  );
}
