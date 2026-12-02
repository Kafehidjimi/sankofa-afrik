
-- V22.0.2 - Liaison claire entre biens physiques et opportunités d'investissement.
-- Un bien éligible investissement devient une opportunité financière et ne doit plus être traité comme une vente directe.

alter table investment_opportunities
    add column if not exists property_id uuid references properties(id) on delete set null;

create unique index if not exists ux_investment_opportunities_property_id
    on investment_opportunities(property_id)
    where property_id is not null;

-- Normalise les biens déjà marqués éligibles investissement.
update properties
set operation_type = 'INVESTMENT',
    funding_target = coalesce(funding_target, price),
    funding_collected = coalesce(funding_collected, 0),
    share_price = coalesce(share_price, 100000),
    total_shares = coalesce(total_shares, greatest(1, round(price / coalesce(nullif(share_price,0),100000))::int)),
    available_shares = coalesce(available_shares, greatest(1, round((price - coalesce(funding_collected,0)) / coalesce(nullif(share_price,0),100000))::int)),
    updated_at = now()
where eligible_investissement = true;

insert into investment_opportunities(
    id, reference, property_id, title, description, project_type, location, city, status,
    target_amount, collected_amount, minimum_ticket, total_parts, available_parts, share_price,
    expected_roi, contract_template, cover_image_url, created_at
)
select uuid_generate_v4(),
       'INV-PROP-' || substring(p.id::text, 1, 8),
       p.id,
       p.title || ' - Projet investissement',
       coalesce(p.description, 'Opportunité d’investissement créée automatiquement depuis un bien éligible.'),
       'FINANCIAL_INVESTMENT',
       coalesce(p.address, p.district, p.city),
       p.city,
       'OPEN',
       coalesce(p.funding_target, p.price),
       coalesce(p.funding_collected, 0),
       coalesce(p.share_price, 100000),
       coalesce(p.total_shares, greatest(1, round(p.price / coalesce(nullif(p.share_price,0),100000))::int)),
       coalesce(p.available_shares, greatest(1, round((p.price - coalesce(p.funding_collected,0)) / coalesce(nullif(p.share_price,0),100000))::int)),
       coalesce(p.share_price, 100000),
       p.expected_roi,
       'FINANCIAL_INVESTMENT_CONTRACT',
       p.main_image_url,
       now()
from properties p
where p.eligible_investissement = true
  and not exists (select 1 from investment_opportunities io where io.property_id = p.id);

insert into investment_project_accounts(id, opportunity_id, account_reference, balance, status, created_at)
select uuid_generate_v4(), io.id, 'ACC-' || io.reference, 0, 'ACTIVE', now()
from investment_opportunities io
where io.property_id is not null
  and not exists (select 1 from investment_project_accounts a where a.opportunity_id = io.id);
