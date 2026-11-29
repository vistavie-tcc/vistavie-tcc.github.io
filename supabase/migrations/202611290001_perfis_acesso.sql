begin;
create table public.perfis_acesso (
  usuario_id uuid primary key references auth.users(id) on delete cascade,
  papel text not null check (papel in ('rh', 'colaborador')),
  ativo boolean not null default true
);
alter table public.perfis_acesso enable row level security;
revoke all on table public.perfis_acesso from public, anon, authenticated;
grant select (usuario_id, papel) on table public.perfis_acesso to authenticated;
create policy "Cada usuário ativo consulta seu próprio perfil" on public.perfis_acesso
for select to authenticated using ((select auth.uid()) = usuario_id and ativo);
commit;
