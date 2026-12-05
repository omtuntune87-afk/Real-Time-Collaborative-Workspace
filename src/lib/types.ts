import type { JSONContent } from "@tiptap/react";

export interface Stroke {
  color: string;
  size: number;
  /** Points normalised to 0..1 of the canvas width/height. */
  points: [number, number][];
}

export interface PageRow {
  id: string;
  title: string;
  icon: string | null;
  doc_content: JSONContent | null;
  canvas_data: Stroke[] | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export type PageSummary = Pick<PageRow, "id" | "title" | "icon">;

export const DEFAULT_DOC: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

export const WELCOME_PAGE_ID = "00000000-0000-0000-0000-000000000001";
