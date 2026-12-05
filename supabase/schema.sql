create table public.pages (
  id uuid default gen_random_uuid() primary key,
  title text not null default 'Untitled Page',
  icon text default '📄',
  doc_content jsonb default '{"type":"doc","content":[{"type":"paragraph"}]}'::jsonb,
  canvas_data jsonb default '[]'::jsonb,
  is_public boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.pages enable row level security;

create policy "Allow public read/write for collaborative demo"
on public.pages for all using (true) with check (true);

alter publication supabase_realtime add table public.pages;

insert into public.pages (id, title, icon)
values ('00000000-0000-0000-0000-000000000001', 'Welcome Workspace', '🚀')
on conflict (id) do nothing;
