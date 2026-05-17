-- 文件名称：supabase/schema.sql
-- 文件作用：为当前项目创建“测算记录”数据表及最小可用权限策略。

create extension if not exists pgcrypto;

create table if not exists public.fortune_readings (
  id uuid primary key default gen_random_uuid(),
  module text not null,
  answers jsonb not null default '{}'::jsonb,
  core_result text not null default '',
  analysis jsonb not null default '[]'::jsonb,
  advice jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.fortune_readings is 'AI命理项目的匿名测算记录表';
comment on column public.fortune_readings.module is '命理模块标识，例如 meihua、bazi';
comment on column public.fortune_readings.answers is '用户在测算流程中填写的答案快照';
comment on column public.fortune_readings.core_result is '解读核心结果';
comment on column public.fortune_readings.analysis is '结构化分析内容';
comment on column public.fortune_readings.advice is '建议列表';
comment on column public.fortune_readings.created_at is '记录创建时间';

alter table public.fortune_readings enable row level security;

drop policy if exists "anon_insert_fortune_readings" on public.fortune_readings;
create policy "anon_insert_fortune_readings"
on public.fortune_readings
for insert
to anon, authenticated
with check (true);

-- 当前阶段只开放写入，不开放公开查询，避免通过 publishable key 直接读取全部记录。
