"use client";

import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

interface CursorState {
  id: string;
  name: string;
  color: string;
  /** Fractions of the viewport (0..1). */
  x: number;
  y: number;
  seen: number;
}

interface CursorPayload {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
}

const COLORS = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
];

const STALE_MS = 6000;

function randomIdentity() {
  const n = Math.floor(100 + Math.random() * 900);
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name: `Guest-${n}`,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  };
}

export default function LiveCursors({ roomId }: { roomId: string }) {
  const [cursors, setCursors] = useState<Record<string, CursorState>>({});
  const [me, setMe] = useState<{ id: string; name: string; color: string } | null>(
    null
  );
  const channelRef = useRef<RealtimeChannel | null>(null);
  const readyRef = useRef(false);

  // Identity is created on the client only, to avoid hydration mismatches.
  useEffect(() => {
    setMe(randomIdentity());
  }, []);

  useEffect(() => {
    if (!me) return;
    readyRef.current = false;

    const channel = supabase.channel(`room:${roomId}`, {
      config: { broadcast: { self: false } },
    });
    channelRef.current = channel;

    channel
      .on("broadcast", { event: "cursor" }, ({ payload }) => {
        const p = payload as CursorPayload;
        if (!p || p.id === me.id) return;
        setCursors((prev) => ({
          ...prev,
          [p.id]: { ...p, seen: Date.now() },
        }));
      })
      .subscribe((status) => {
        readyRef.current = status === "SUBSCRIBED";
      });

    let last = 0;
    const onMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - last < 40 || !readyRef.current) return;
      last = now;
      const payload: CursorPayload = {
        id: me.id,
        name: me.name,
        color: me.color,
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };
      void channel.send({ type: "broadcast", event: "cursor", payload });
    };
    window.addEventListener("mousemove", onMove);

    const prune = window.setInterval(() => {
      const cutoff = Date.now() - STALE_MS;
      setCursors((prev) => {
        const next: Record<string, CursorState> = {};
        let changed = false;
        for (const [k, v] of Object.entries(prev)) {
          if (v.seen >= cutoff) next[k] = v;
          else changed = true;
        }
        return changed ? next : prev;
      });
    }, 2000);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.clearInterval(prune);
      readyRef.current = false;
      void supabase.removeChannel(channel);
      channelRef.current = null;
      setCursors({});
    };
  }, [roomId, me]);

  return (
    <>
      {me && (
        <div
          className="fixed bottom-3 right-3 z-40 flex items-center gap-2 rounded-full border border-gray-200 bg-white/90 px-3 py-1 text-xs shadow dark:border-neutral-700 dark:bg-neutral-800/90"
          title="Your guest identity"
        >
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: me.color }}
          />
          You are {me.name} · {Object.keys(cursors).length + 1} online
        </div>
      )}
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        {Object.values(cursors).map((c) => (
          <div
            key={c.id}
            className="absolute left-0 top-0 transition-transform duration-100 ease-linear"
            style={{
              transform: `translate(${c.x * 100}vw, ${c.y * 100}vh)`,
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill={c.color}
              stroke="white"
              strokeWidth="1.5"
            >
              <path d="M4 3l16 7-7 2-2 7z" />
            </svg>
            <span
              className="ml-4 -mt-1 inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium text-white shadow"
              style={{ backgroundColor: c.color }}
            >
              {c.name}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
