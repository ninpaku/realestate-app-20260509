-- =============================================
-- 不動産管理アプリ：Supabase スキーマ定義
-- =============================================

-- =============================================
-- propertiesテーブル（物件情報）
-- =============================================
create table properties (
  id         uuid        default gen_random_uuid() primary key,
  user_id    uuid        references auth.users(id) on delete cascade not null,
  name       text        not null,
  rent       integer     not null check (rent > 0),
  area       text        not null,
  layout     text        not null,
  created_at timestamptz default now() not null
);

-- =============================================
-- Row Level Security（RLS）を有効化
-- 全操作でユーザーは自分のデータのみ操作可能
-- =============================================
alter table properties enable row level security;

-- SELECT：自分が登録した物件のみ取得可能
create policy "自分の物件のみ参照可能"
  on properties for select
  using (auth.uid() = user_id);

-- INSERT：user_idが自分自身のデータのみ登録可能
create policy "自分の物件のみ登録可能"
  on properties for insert
  with check (auth.uid() = user_id);

-- UPDATE：自分が登録した物件のみ更新可能
create policy "自分の物件のみ更新可能"
  on properties for update
  using (auth.uid() = user_id);

-- DELETE：自分が登録した物件のみ削除可能
create policy "自分の物件のみ削除可能"
  on properties for delete
  using (auth.uid() = user_id);
