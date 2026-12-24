create table public.mk_salon(id integer primary key check(id=1),version integer not null default 0, body jsonb);
alter table public.mk_salon enable row level security;
revoke all on public.mk_salon from anon, authenticated;
grant select,update on public.mk_salon to service_role;
insert into public.mk_salon(id) values(1);
