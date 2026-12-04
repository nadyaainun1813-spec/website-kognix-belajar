alter table public.pertemuan add column if not exists rumus text not null default '';
alter table public.pertemuan add column if not exists teori text not null default '';
alter table public.videos add column if not exists transkrip text not null default '';
