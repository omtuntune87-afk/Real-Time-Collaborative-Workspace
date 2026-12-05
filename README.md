# Real-Time Collaborative Workspace

A Notion + Figma Lite workspace: create pages, write rich-text notes, sketch on a shared whiteboard, and see other people's cursors live.
Works instantly in Guest Sandbox mode (no login) and saves everything to Supabase.
Changes sync across all open browsers in real time.

## Tech Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase · Tiptap

## Quick Setup

1. `npm install`
2. Create a Supabase project, then paste `supabase/schema.sql` into the SQL Editor and run it.
3. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. `npm run dev` and open http://localhost:3000 (deploy to Vercel by adding the same two env vars).
