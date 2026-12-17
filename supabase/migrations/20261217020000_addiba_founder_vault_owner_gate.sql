-- ADDIBA FOUNDER VAULT — verrou d'identité exclusif.
-- Aucun propriétaire n'est préconfiguré : la désignation doit être faite
-- après confirmation explicite du compte ADDIBA de la fondatrice.
-- Cette migration ne crée aucun portefeuille et ne déplace aucun fonds.
-- Le schéma addiba_internal existe déjà et n'est pas exposé à la Data API.

create table if not exists addiba_internal.addiba_founder_vault_owner (
  singleton boolean primary key default true check (singleton is true),
  owner_user_id uuid not null unique references auth.users(id) on delete restrict,
  assigned_at timestamptz not null default now(),
  assigned_by text not null default 'manual_verified_assignment'
);

alter table addiba_internal.addiba_founder_vault_owner enable row level security;

-- Aucun accès direct depuis le navigateur, même pour les utilisateurs connectés.
revoke all on table addiba_internal.addiba_founder_vault_owner from public, anon, authenticated, service_role;

create or replace function addiba_internal.addiba_founder_vault_is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from addiba_internal.addiba_founder_vault_owner o
    where o.singleton is true
      and o.owner_user_id = (select auth.uid())
  );
$$;

revoke all on function addiba_internal.addiba_founder_vault_is_owner() from public, anon;
grant execute on function addiba_internal.addiba_founder_vault_is_owner() to authenticated;

-- RPC exposée : elle ne révèle aucune donnée et retourne false tant que
-- le compte unique n'a pas été attribué.
create or replace function public.addiba_founder_vault_is_owner()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select addiba_internal.addiba_founder_vault_is_owner();
$$;

revoke all on function public.addiba_founder_vault_is_owner() from public, anon;
grant execute on function public.addiba_founder_vault_is_owner() to authenticated;

comment on table addiba_internal.addiba_founder_vault_owner is
  'Compte unique autorisé à accéder à ADDIBA FOUNDER VAULT. Table interne, aucune lecture/écriture directe via Data API.';
comment on function public.addiba_founder_vault_is_owner() is
  'Retourne true uniquement pour le compte utilisateur explicitement attribué au coffre fondateur.';
