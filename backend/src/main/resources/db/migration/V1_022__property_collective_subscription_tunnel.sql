-- V22.0.1 - Tunnel collecte par parts / investissement distinct de l'acquisition directe
-- Objectif: ne plus traiter les projets COOWNERSHIP / INVESTMENT / LAND_PREFINANCING / WORK_FOR_LOTS comme une vente directe.

create table if not exists property_collective_subscriptions (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    reference varchar(80) not null unique,
    property_id uuid not null references properties(id) on delete cascade,
    subscriber_name varchar(180) not null,
    subscriber_email varchar(180),
    subscriber_phone varchar(60),
    operation_type varchar(50) not null,
    amount numeric(19,2) not null default 0,
    parts_count integer not null default 0,
    percent_of_project numeric(10,4) not null default 0,
    payment_method varchar(40),
    proof_url varchar(255),
    status varchar(50) not null default 'PENDING_ADMIN_VALIDATION',
    payment_status varchar(50) not null default 'DECLARED',
    validated_at timestamp,
    validated_by varchar(180)
);

create index if not exists idx_property_collective_subscriptions_property on property_collective_subscriptions(property_id);
create index if not exists idx_property_collective_subscriptions_email on property_collective_subscriptions(lower(coalesce(subscriber_email,'')));

-- Normalisation des données de seed : pour les biens par parts, l'avance/frais acquisition ne doivent pas être utilisés comme tunnel client.
-- On conserve les colonnes pour compatibilité, mais le frontend affichera désormais Prix par part / Montant à souscrire / Parts disponibles.
update properties
set share_price = coalesce(share_price, 100000),
    total_shares = coalesce(total_shares, greatest(1, round(price / 100000)::int)),
    available_shares = coalesce(available_shares, greatest(1, round((price - coalesce(funding_collected,0)) / 100000)::int)),
    funding_target = coalesce(funding_target, price),
    funding_collected = coalesce(funding_collected, 0),
    updated_at = now()
where operation_type in ('COOWNERSHIP','INVESTMENT');
