
-- V21.1 - Assemblees generales de copropriete
create table if not exists copropriete_assemblies (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    reference varchar(80) not null unique,
    copropriete_id uuid not null references coproprietes(id) on delete cascade,
    title varchar(180) not null,
    assembly_type varchar(40) not null default 'ORDINARY',
    meeting_date date not null,
    meeting_time varchar(20),
    location varchar(255),
    agenda text,
    status varchar(40) not null default 'DRAFT',
    quorum_required numeric(6,2) not null default 50,
    quorum_reached boolean not null default false
);

create table if not exists copropriete_assembly_resolutions (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    assembly_id uuid not null references copropriete_assemblies(id) on delete cascade,
    title varchar(220) not null,
    description text,
    resolution_order integer not null default 1,
    status varchar(40) not null default 'OPEN',
    votes_for integer not null default 0,
    votes_against integer not null default 0,
    votes_abstention integer not null default 0
);

create table if not exists copropriete_assembly_attendance (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    assembly_id uuid not null references copropriete_assemblies(id) on delete cascade,
    owner_id uuid not null references coproprietaires(id),
    lot_id uuid references copropriete_lots(id),
    attendance_status varchar(40) not null default 'ABSENT',
    proxy_name varchar(180),
    signed_at timestamp,
    unique(assembly_id, owner_id, lot_id)
);

create table if not exists copropriete_assembly_votes (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    resolution_id uuid not null references copropriete_assembly_resolutions(id) on delete cascade,
    owner_id uuid not null references coproprietaires(id),
    vote_value varchar(20) not null,
    unique(resolution_id, owner_id)
);

create table if not exists copropriete_assembly_documents (
    id uuid primary key,
    created_at timestamp not null default now(),
    updated_at timestamp,
    assembly_id uuid not null references copropriete_assemblies(id) on delete cascade,
    title varchar(180) not null,
    document_type varchar(60) not null default 'PV',
    file_url varchar(255),
    status varchar(40) not null default 'GENERATED'
);
