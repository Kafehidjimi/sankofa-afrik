-- V21.0 - Copropriete immobiliere / Syndic Sankofa

create table if not exists coproprietes (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    reference varchar(80) not null unique,
    name varchar(180) not null,
    description text,
    address varchar(255),
    city varchar(100),
    commune varchar(100),
    source_property_id uuid null references properties(id),
    syndic_name varchar(180) not null default 'SANKOFA AFRIK',
    bank_account_label varchar(180),
    bank_account_number varchar(120),
    management_fee numeric(19,2) not null default 0,
    reserve_fund_balance numeric(19,2) not null default 0,
    status varchar(30) not null default 'ACTIVE'
);

create table if not exists coproprietaires (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    user_id uuid null references users(id),
    full_name varchar(180) not null,
    email varchar(180),
    phone varchar(60),
    address varchar(255),
    id_document_url varchar(255),
    status varchar(30) not null default 'ACTIVE'
);

create table if not exists copropriete_lots (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    copropriete_id uuid not null references coproprietes(id) on delete cascade,
    owner_id uuid null references coproprietaires(id),
    source_property_id uuid null references properties(id),
    lot_reference varchar(80) not null,
    lot_type varchar(60) not null default 'APPARTEMENT',
    floor_label varchar(60),
    surface numeric(12,2),
    quote_part numeric(8,4) not null default 0,
    lot_value numeric(19,2) not null default 0,
    current_value numeric(19,2) not null default 0,
    estimated_rent numeric(19,2) not null default 0,
    monthly_charge numeric(19,2) not null default 0,
    status varchar(30) not null default 'OCCUPE',
    unique(copropriete_id, lot_reference)
);

create table if not exists copropriete_charges (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    copropriete_id uuid not null references coproprietes(id) on delete cascade,
    title varchar(180) not null,
    description text,
    charge_type varchar(30) not null default 'RECURRENT',
    frequency varchar(30) not null default 'MONTHLY',
    amount numeric(19,2) not null,
    due_day integer not null default 5,
    active boolean not null default true
);

create table if not exists copropriete_fund_calls (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    copropriete_id uuid not null references coproprietes(id) on delete cascade,
    period_label varchar(80) not null,
    due_date date not null,
    total_amount numeric(19,2) not null default 0,
    status varchar(30) not null default 'DRAFT'
);

create table if not exists copropriete_fund_call_lines (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    fund_call_id uuid not null references copropriete_fund_calls(id) on delete cascade,
    lot_id uuid not null references copropriete_lots(id),
    owner_id uuid null references coproprietaires(id),
    amount numeric(19,2) not null,
    paid_amount numeric(19,2) not null default 0,
    remaining_amount numeric(19,2) not null default 0,
    status varchar(30) not null default 'PENDING'
);

create table if not exists copropriete_payments (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    fund_call_line_id uuid null references copropriete_fund_call_lines(id),
    copropriete_id uuid not null references coproprietes(id),
    lot_id uuid null references copropriete_lots(id),
    owner_id uuid null references coproprietaires(id),
    reference varchar(80) not null unique,
    amount numeric(19,2) not null,
    payment_method varchar(40) not null,
    proof_url varchar(255),
    status varchar(30) not null default 'PENDING',
    validated_at timestamp,
    validated_by varchar(180)
);

create table if not exists copropriete_documents (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    copropriete_id uuid not null references coproprietes(id) on delete cascade,
    lot_id uuid null references copropriete_lots(id),
    title varchar(180) not null,
    document_type varchar(60) not null,
    file_url varchar(255) not null,
    status varchar(30) not null default 'ACTIVE'
);

insert into roles(id, name, description, created_at)
select uuid_generate_v4(), 'SYNDIC', 'Gestionnaire / syndic de copropriete', now()
where not exists (select 1 from roles where name = 'SYNDIC');
