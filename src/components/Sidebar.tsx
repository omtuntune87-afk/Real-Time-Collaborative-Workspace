"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { PageSummary } from "@/lib/types";

export default function Sidebar({ activeId }: { activeId: string }) {
  const router = useRouter();
  const [pages, setPages] = useState<PageSummary[]>([]);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("pages")
      .select("id,title,icon")
      .order("created_at", { ascending: true });
    if (data) setPages(data as PageSummary[]);
  }, []);

  useEffect(() => {
    void load();
    const channel = supabase
      .channel("pages-list")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "pages" },
        () => void load()
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [load]);

  const createPage = async () => {
    if (creating) return;
    setCreating(true);
    const { data, error } = await supabase
      .from("pages")
      .insert({})
      .select("id,title,icon")
      .single();
    setCreating(false);
    if (error || !data) return;
    const row = data as PageSummary;
    setPages((prev) => (prev.some((p) => p.id === row.id) ? prev : [...prev, row]));
    router.push(`/workspace/${row.id}`);
  };

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-gray-200 bg-gray-50 dark:border-neutral-800 dark:bg-neutral-950">
      <div className="px-4 py-4 text-sm font-semibold tracking-tight">
        Workspace
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2">
        {pages.map((p) => (
          <Link
            key={p.id}
            href={`/workspace/${p.id}`}
            className={`flex items-center gap-2 truncate rounded-md px-2 py-1.5 text-sm ${
              p.id === activeId
                ? "bg-indigo-100 font-medium text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-200"
                : "text-gray-700 hover:bg-gray-200/70 dark:text-neutral-300 dark:hover:bg-neutral-800"
            }`}
          >
            <span>{p.icon ?? "📄"}</span>
            <span className="truncate">{p.title || "Untitled Page"}</span>
          </Link>
        ))}
      </nav>
      <div className="p-2">
        <button
          type="button"
          onClick={createPage}
          disabled={creating}
          className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-gray-700 hover:bg-gray-200/70 disabled:opacity-50 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <Plus size={16} /> New Page
        </button>
      </div>
    </aside>
  );
}
