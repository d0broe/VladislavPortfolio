create table public.reviews(
  id bigint generated always as identity primary key,
  name text not null check(char_length(trim(name)) between 2 and 50),
  email text check(char_length(email)<=80),
  topic text not null check(topic in('Учебные работы','Дизайн сайта','Вопрос автору')),
  rating int not null check(rating between 1 and 5),
  message text not null check(char_length(trim(message)) between 5 and 500),
  created_at timestamptz not null default now());
create table public.admins(user_id uuid primary key references auth.users on delete cascade);
alter table public.reviews enable row level security;
alter table public.admins enable row level security;
create policy own_admin on public.admins for select to authenticated using(user_id=auth.uid());
create policy anyone_adds on public.reviews for insert to anon,authenticated with check(true);
create policy owner_all on public.reviews for all to authenticated
  using(exists(select 1 from public.admins where user_id=auth.uid()))
  with check(exists(select 1 from public.admins where user_id=auth.uid()));
create view public.public_reviews as select id,name,topic,rating,message,created_at from public.reviews;
revoke all on public.public_reviews from anon,authenticated;
grant select on public.public_reviews to anon,authenticated;
insert into public.reviews(name,topic,rating,message) values
('Тест 1','Учебные работы',5,'Тестовая запись: таблицы удобно читать.'),
('Тест 2','Дизайн сайта',4,'Тестовая запись: понятное меню.'),
('Тест 3','Вопрос автору',5,'Тестовая запись: какие программы вы используете?'),
('Тест 4','Учебные работы',4,'Тестовая запись: полезный раздел о безопасности.'),
('Тест 5','Дизайн сайта',3,'Тестовая запись: проверить вид на телефоне.');
-- После создания пользователя в Authentication > Users выполните отдельно:
-- insert into public.admins select id from auth.users where email='ВАШ_EMAIL';
