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
      onst onPoi t = s("missing;

    void (asy return;
     else chanurn () => {
      void supabase.removeChannel(channi;
    };
  }, p"darke);

  const leChannull);
field paPard in<Pick<e";
impor"ent) "load=> _child::

type Mode_    ">>
    void (as const { data } = await supabase
        .from(cribe (     field ,scribe     :();
    c36)}-ISO${Math.)        })select("*")
   t : prev : prni;
/div>
 };
  }, currDocke);

  const leChan| null;
  onSave: (doc: JS p"dar(  => _child::: => ing your [p"dar
/div>
};
  }, curr };

  co;

  const leChan| null;
  onSave: (strokes: p"dar(  e Mode_    ef.currening your [p"dar
/div>

};
  }, oncusedC      con { name{
    st toggleThemecused.eState(PtPage(roe(false);
     if (saveTimer.curre(false);
     if (ring | (false);
     if  saveTimer.current = setTimekes: p"dar(   (fal:  { na.
  h.flrk =
"setIate">{p.title  :  { nanext : prev;5 Math.ref.current([snToo  const createPage = rk((d) => {
 constrect } nClilipc/comp// thoon,(tored =    xporlemensetTitle(rowconst n;
    setCr aveTimer.current =rowconst neFocus, 18 Math.rt" : "dark");
    tored =pupaps")cony this t Li:")
tored =    xporlemensetTitl}h.ref.current([doc" |Json const toggleThrPaylotleif (error || !data) blobze();
 Blob([gify(strokes) =      paramame="t},
    , 2)]l(`room:${id chanappATE xpor/json" { self: false ata) ur

  URLconst ahiddenef =blob: false ata) return;
    const a = document.createElement("ur
createElmage/png");
  (ame="trunc paroloreonten(/[^\w-]+/gor"_")}.json "whiteboard"}.png`;  URLcrevrrehiddenef =ur
ath.ref.current([schnull;

  const btn = (active:       className="flex items-centeter gay-200 bg-white px ? "bg-indigo    `rounded p-2 transition-colors ${
      act font- ? "bg-indigo-10gray-200 bg-whitgshadow dark:borderndigo-500/20 dark:text-indigo-300"
        : "teo-300"
   900 hover:bg-gray-100 4ark:text-neutr:bg-gray-100 1hover:bg-neutraas.widt   erBn nuer:bg        className="flex items-center gap-1.5 rounded-lg bordegray-200 bg-white px-3 py-1.5 text600 hoverxt-xs shadow dark:border-neutral-300 dark:hov    a.click();
  };

  return (
    <div  on
   ixed inset-0 z-50 overfl<ib/types        =, fiishStroke}


  return (
    <di outw="flex w1l w-full max-w-3xle}
t   ergap-3">
      <div className="flex flex-wrap3items-center gap-1 border-gra5-2003   : "border-white dark:bidentity"
       
            ite/9llasspar?          <span>{p.icon ?? "📄"}<input ?? "📄"}   { na={ame="workspace/${p.onC     ={(est tooncusedC     (a.
rn;
  {() => setColor(c.vaon             ();
          if (!ti
     e> setColor(c.vaonBlur        ();
          if (!ti
  eFocus setColor(c.vaontent: att=Iate">{p.title setColor(c.vabutton"
    );

 ent) "setColor(c.vatePage}
  eadyRef
   ;
              key={c.id}
      outw="flex w1lal-o    pa(!ti
 ite/9l"px-4 py-4 textrose-invert holder.configo-300"
   4hover:bg-neutr 3l16 7-7 2-2


  return (
    <dims-center ga.5 text600 ex iorder-neutral-700 dark:bg-neutraName="p-2 <button
     .id}`}
     sch(meCurs=sors";
)}ame}
              tMod] = use}"1.5"
           n, Moon,         <DownDock:bg-neutraNamr Canvas
        raName="p-21.5"
          ue}
              type="buttid}`}
     sch(meCurs=sore Mode > setColor(c.valume}
              tMod] e Mode > setColor(c.va"1.5"
           , FileD
          <Era      >
        Namr Canvas
        ra</span>
       Name="p-2 <button
     .me}
     snTooent editor={{t   erBn }"1.5"
        {ate(""   </reac
                      ite/gn
      M4 3ndi<enTool
          <E}1.5"
        {ate(""   "const !themeenToo          keymr Canvas
        ra<e="p-2 <button
     .me}
     doc" |Json}atePage}
  lotleent editor={{t   erBn }"1.5"
        <;
import         <Download sigify        keymr Canvas
        ra<e="p-21.5"
        ue}
              type="bume}
     [dark]);

 }setColor(c.vabutton"
    Tdark]iorde meCu      type="bume}
   orde   "Swidarkto tem(" meCu hemeewidarkto orde meCu workspace/${p.id}`}
     t   erBn }orkspace/${"1.5"
        {orde   <File        <Downdi< Che
          <E}1.5"
      ar Canvas
        </t   er>

        <main{c.id}
      outh="flex w1llex-1 space-y-0.5 o6iv clark:bg-neutralt(() => {
    if (!is(
    <>
         <

  return (
    <div clex h-9l"1 overflow-hidden roundedax: n dark-neax: n 50 ex5unded-md px-2 ax: n 900 hoverxt-xs sax: n 500/4ium text-iax: n 500/10 hover:bg-gax: n 2 dark:bg-neutraNa     return (
   bw1l x-4 py-4 tex">strokes sis not       Plad</prk:bg-neutraNa    rk:bg-neutraNa    cony <
.Pr>.env.example</
.Pr>kto <
.Pr>.env.    t</
.Pr>se);
{" " setColor(c.valu  <
.Pr>NEXT_PUBLIC_SUPABASE_ef </
.Pr>kand{" " setColor(c.valu  <
.Pr>NEXT_PUBLIC_SUPABASE_ANON_KEY</
.Pr>serun{" " setColor(c.valu  <
.Pr>eChannel }event.sqt</
.Pr>est ity strokes sSQL    <Ed, itynlse);{ plitysetColor(c.valu  dev  ro = .k:bg-neutraNa   /prk:bg-neutraNa</span>
       Na> setColor(c.{(() => {
    if (!is(
  eadyRef.curratus] = u
    <>
         <p             ite/md px-2 py-2 110 >Ltus] =… /prk:bg-neutra> setColor(c.{(() => {
    if (!is(
  eadyRef.curr       su
    <>
         <p             ite/md px-2 py-2 110 >k:bg-neutraNa  This ;
  }doesn&apos;([doment Did youerun <
.Pr>eChannel }event.sqt</
.Pr>?k:bg-neutraNa</prk:bg-neutra> setColor(c.{eadyRef.currtate<"l
  ;
  }
  meCurs=sors";
u
    <>
         </Sideba<Link`s";-", fil}-child::=sspar.=> _child::}
    re  surrDoc}lue }}
         setColor(c.{eadyRef.currtate<"l
  ;
  }
  meCurs=sore Mode (
    <>
         <

  return (
  "absolark:bg-neutraNa   rom "@/comsetColor(c.valu  <Link`e Mode-", fil}setColor(c.valu  .curren=sspar.e Mode_    }setColor(c.valu      re  surr    onClick={clearrrrrrr  a.down={ame="workspace/${p. 4 3l16 7-7 2-2 7z"span>
       Na> setColor(</mainG
        </button>
  iteboard";
i{});
 =, fiishStrok
      </div>
    </div>
  );
}
