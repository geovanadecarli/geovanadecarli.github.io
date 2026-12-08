-- =====================================================================
-- MENTORIA ESTRELA · segurança e aceite dos riscos (dezembro de 2026)
-- Cole tudo no Supabase: SQL Editor → New query → Run.
-- Pode rodar de novo sem problema. Não apaga nenhuma resposta.
-- =====================================================================

-- 1) Só entra quem você cadastrou.
--    O site cria os logins pelo cadastro do painel. Esta trava impede que um estranho
--    crie uma conta sozinho com um e-mail que não está cadastrado por você.
create or replace function trava_cadastro() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.alunos where email = lower(new.email))
     and not exists (select 1 from public.admins where email = lower(new.email)) then
    raise exception 'Cadastro não autorizado';
  end if;
  return new;
end $$;

drop trigger if exists trava_cadastro on auth.users;
create trigger trava_cadastro before insert on auth.users
  for each row execute function trava_cadastro();

-- 2) Ninguém troca o próprio e-mail de login pelo site
--    (impede alguém de "virar" outra pessoa trocando o e-mail).
create or replace function trava_troca_email() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if lower(coalesce(new.email, '')) <> lower(coalesce(old.email, '')) then
    raise exception 'Troca de e-mail não permitida';
  end if;
  return new;
end $$;

drop trigger if exists trava_troca_email on auth.users;
create trigger trava_troca_email before update of email on auth.users
  for each row execute function trava_troca_email();

-- 3) Aceite dos riscos: data em que cada pessoa marcou a caixinha.
--    Quem já usa o site fica sem data e vê a caixinha no próximo acesso.
alter table alunos add column if not exists aceite_riscos timestamptz;

create or replace function aceitar_riscos() returns void
language sql security definer set search_path = public as $$
  update alunos set aceite_riscos = now()
  where email = meu_email() and aceite_riscos is null
$$;
revoke execute on function aceitar_riscos() from anon, public;
grant execute on function aceitar_riscos() to authenticated;

-- 4) Conferência: deve mostrar 2 travas e a coluna nova.
select 'travas ativas' as item, count(*)::text as valor
  from pg_trigger where tgname in ('trava_cadastro', 'trava_troca_email')
union all
select 'coluna aceite_riscos', count(*)::text
  from information_schema.columns where table_name = 'alunos' and column_name = 'aceite_riscos';
