-- VAHelpNow schema v1
-- project_memory: .rag/ entries with optional embeddings for agent retrieval

create extension if not exists vector with schema extensions;

-- ---------------------------------------------------------------------------
-- project_memory
-- ---------------------------------------------------------------------------
create table public.project_memory (
  id            bigint generated always as identity primary key,
  source        text not null check (source in ('mistakes', 'changes', 'goals')),
  content       text not null,
  content_hash  text not null unique,
  embedding     extensions.vector(1536),
  created_at    timestamptz not null default now()
);

create index project_memory_embedding_idx
  on public.project_memory
  using hnsw (embedding extensions.vector_cosine_ops);

alter table public.project_memory enable row level security;
-- No policies: only the service role (agents, CI) reads or writes memory.

create or replace function public.match_project_memory(
  query_embedding extensions.vector(1536),
  match_count int default 8,
  filter_source text default null
)
returns table (id bigint, source text, content text, similarity float)
language sql
stable
security invoker
set search_path = public, extensions
as $$
  select
    pm.id,
    pm.source,
    pm.content,
    1 - (pm.embedding <=> query_embedding) as similarity
  from public.project_memory pm
  where pm.embedding is not null
    and (filter_source is null or pm.source = filter_source)
  order by pm.embedding <=> query_embedding
  limit match_count;
$$;

revoke execute on function public.match_project_memory from anon, authenticated;
