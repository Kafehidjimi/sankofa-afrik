
-- V22.0 - Opportunites d'investissement : parts, prefinancement foncier, travaux contre lots
create table if not exists investment_opportunities (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    reference varchar(80) not null unique,
    title varchar(180) not null,
    description text,
    project_type varchar(50) not null,
    location varchar(180),
    city varchar(100),
    status varchar(50) not null default 'DRAFT',
    target_amount numeric(19,2) not null default 0,
    collected_amount numeric(19,2) not null default 0,
    minimum_ticket numeric(19,2) not null default 0,
    total_parts integer,
    available_parts integer,
    share_price numeric(19,2),
    expected_roi numeric(8,2),
    project_surface_hectares numeric(12,2),
    work_nature text,
    lot_reward_rule varchar(80),
    promised_lot_count numeric(12,2),
    promised_lot_surface numeric(12,2),
    estimated_delivery_delay varchar(120),
    guarantee_terms text,
    contract_template varchar(80),
    cover_image_url varchar(255)
);

create table if not exists investment_subscriptions (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    reference varchar(80) not null unique,
    opportunity_id uuid not null references investment_opportunities(id) on delete cascade,
    investor_name varchar(180) not null,
    investor_email varchar(180),
    investor_phone varchar(60),
    subscription_type varchar(50) not null,
    amount numeric(19,2) not null default 0,
    parts_count integer not null default 0,
    promised_lots numeric(12,2) not null default 0,
    promised_surface numeric(12,2) not null default 0,
    status varchar(50) not null default 'PENDING_PAYMENT',
    contract_status varchar(50) not null default 'PENDING_GENERATION'
);

create table if not exists investment_payments (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    reference varchar(80) not null unique,
    subscription_id uuid not null references investment_subscriptions(id) on delete cascade,
    amount numeric(19,2) not null,
    payment_method varchar(40) not null,
    proof_url varchar(255),
    status varchar(40) not null default 'PENDING',
    validated_at timestamp,
    validated_by varchar(180)
);

create table if not exists investment_project_accounts (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    opportunity_id uuid not null unique references investment_opportunities(id) on delete cascade,
    account_reference varchar(80) not null unique,
    balance numeric(19,2) not null default 0,
    status varchar(40) not null default 'ACTIVE'
);

create table if not exists investment_lot_allocations (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    subscription_id uuid not null references investment_subscriptions(id) on delete cascade,
    lot_reference varchar(120),
    surface numeric(12,2),
    allocation_status varchar(40) not null default 'PENDING',
    document_url varchar(255)
);

create table if not exists investment_distributions (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    opportunity_id uuid not null references investment_opportunities(id) on delete cascade,
    subscription_id uuid references investment_subscriptions(id),
    period_label varchar(80),
    gross_revenue numeric(19,2) not null default 0,
    charges numeric(19,2) not null default 0,
    net_amount numeric(19,2) not null default 0,
    distributed_amount numeric(19,2) not null default 0,
    status varchar(40) not null default 'DRAFT'
);

insert into roles(id, name, description, created_at)
select uuid_generate_v4(), 'INVESTOR', 'Investisseur Sankofa', now()
where not exists (select 1 from roles where name = 'INVESTOR');
