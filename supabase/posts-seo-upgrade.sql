-- =====================================================================
-- CONIC COMPUTER - NÂNG CẤP SEO BÀI VIẾT + ĐỔI TÀI KHOẢN ADMIN
-- Chạy file này trong Supabase Dashboard -> SQL Editor -> New query -> Run
-- =====================================================================

-- 1. Thêm cột focus_keyword và gallery_images cho bảng posts
alter table public.posts
  add column if not exists focus_keyword text not null default '',
  add column if not exists gallery_images jsonb not null default '[]'::jsonb;

-- 2. Đổi/cập nhật mật khẩu tài khoản Admin thành icepham89@gmail.com / icepham89
-- (Nếu tài khoản icepham89@gmail.com đã tồn tại trong Authentication -> Users)
update auth.users
set
  encrypted_password = extensions.crypt('icepham89', extensions.gen_salt('bf')),
  email_confirmed_at = coalesce(email_confirmed_at, now()),
  updated_at = now()
where email = 'icepham89@gmail.com';
