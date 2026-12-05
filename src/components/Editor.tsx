"use client";

import { useEffect, useRef } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import type { JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  List,
  Code2,
} from "lucide-react";
import { DEFAULT_DOC } from "@/lib/types";

interface EditorProps {
  /** Latest document stored in Supabase (initial load and remote updates). */
  content: JSONContent | null;
  onSave: (doc: JSONContent) => void;
}

const SAVE_DEBOUNCE_MS = 600;
// Ignore echoes / remote updates for a short window after local typing so
// they never overwrite what the user is currently writing.
const LOCAL_QUIET_MS = 1500;

export default function Editor({ content, onSave }: EditorProps) {
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLocalEdit = useRef(0);
  const onSaveRef = useRef(onSave);
  onSaveRef.current = onSave;

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: "Start writing your notes…" }),
    ],
    content: content ?? DEFAULT_DOC,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose prose-neutral max-w-none dark:prose-invert focus:outline-none",
      },
    },
    onUpdate: ({ editor: ed }) => {
      lastLocalEdit.current = Date.now();
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        saveTimer.current = null;
        onSaveRef.current(ed.getJSON());
      }, SAVE_DEBOUNCE_MS);
    },
  });

  // Apply incoming remote changes.
  useEffect(() => {
    if (!editor || !content) return;
    if (saveTimer.current) return;
    if (Date.now() - lastLocalEdit.current < LOCAL_QUIET_MS) return;
    if (JSON.stringify(editor.getJSON()) === JSON.stringify(content)) return;
    editor.commands.setContent(content, false);
  }, [content, editor]);

  // Flush pending save on unmount.
  useEffect(() => {
    return () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
        saveTimer.current = null;
        if (editor && !editor.isDestroyed) onSaveRef.current(editor.getJSON());
      }
    };
  }, [editor]);

  if (!editor) return null;

  const btn = (active: boolean) =>
    `rounded p-2 transition-colors ${
      active
        ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
        : "text-gray-600 hover:bg-gray-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
    }`;

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col">
      <div className="sticky top-0 z-10 mb-4 flex items-center gap-1 border-b border-gray-200 bg-white/90 py-2 backdrop-blur dark:border-neutral-700 dark:bg-neutral-900/90">
        <button
          type="button"
          aria-label="Bold"
          title="Bold"
          className={btn(editor.isActive("bold"))}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold size={16} />
        </button>
        <button
          type="button"
          aria-label="Italic"
          title="Italic"
          className={btn(editor.isActive("italic"))}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic size={16} />
        </button>
        <span className="mx-1 h-5 w-px bg-gray-200 dark:bg-neutral-700" />
        <button
          type="button"
          aria-label="Heading 1"
          title="Heading 1"
          className={btn(editor.isActive("heading", { level: 1 }))}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          <Heading1 size={16} />
        </button>
        <button
          type="button"
          aria-label="Heading 2"
          title="Heading 2"
          className={btn(editor.isActive("heading", { level: 2 }))}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 size={16} />
        </button>
        <span className="mx-1 h-5 w-px bg-gray-200 dark:bg-neutral-700" />
        <button
          type="button"
          aria-label="Bullet list"
          title="Bullet list"
          className={btn(editor.isActive("bulletList"))}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List size={16} />
        </button>
        <button
          type="button"
          aria-label="Code block"
          title="Code block"
          className={btn(editor.isActive("codeBlock"))}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <Code2 size={16} />
        </button>
      </div>
      <EditorContent editor={editor} className="flex-1 pb-24" />
    </div>
  );
}
