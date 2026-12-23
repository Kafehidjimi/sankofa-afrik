export const dynamic = 'force-dynamic';
import Link from 'next/link';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { Footer } from '@/components/layout/Footer';
import { getMarketplaceProperties, getMarketplaceStats } from '@/features/property/services/propertyService';
import { PropertyCard } from '@/features/property/components/PropertyCard';
import { Filter, Grid2X2, Home, List, RefreshCw, Search, TrendingUp, Users } from 'lucide-react';
import { OperationType } from '@/features/property/entities/property';

const typeGroups: Array<{ key: string; label: string; types: string[] }> = [
  { key: 'appartement', label: 'Appartement', types: ['APARTMENT', 'RESIDENCE'] },
  { key: 'maison', label: 'Maison / Villa', types: ['HOUSE', 'VILLA', 'LOW_VILLA', 'DUPLEX'] },
  { key: 'terrain', label: 'Terrain', types: ['LAND', 'AGRICULTURAL_LAND'] },
  { key: 'immeuble', label: 'Immeuble', types: ['BUILDING'] },
  { key: 'commercial', label: 'Local commercial / bureau', types: ['COMMERCIAL_SPACE', 'OFFICE', 'WAREHOUSE'] },
];

const sortOptions = [
  { value: 'recent', label: 'Plus récent' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' },
];

const operationLinks: Array<{ label: string; value?: OperationType; icon: any; key: keyof Awaited<ReturnType<typeof getMarketplaceStats>> | 'total' }> = [
  { label: 'Tous les biens', icon: Grid2X2, key: 'total' },
  { label: 'Achat direct', value: 'DIRECT_PURCHASE', icon: Home, key: 'directPurchase' },
  { label: 'Copropriété', value: 'COOWNERSHIP', icon: Users, key: 'coownership' },
  { label: 'Investissement', value: 'INVESTMENT', icon: TrendingUp, key: 'investment' },
  { label: 'Épargne Pierre', value: 'TONTINE', icon: RefreshCw, key: 'tontine' },
];

export default async function MarketplacePage({ searchParams }: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = (await searchParams) || {};
  const operationType = typeof sp.operationType === 'string' ? (sp.operationType as OperationType) : undefined;
  const q = typeof sp.q === 'string' ? sp.q : undefined;
  const city = typeof sp.city === 'string' ? sp.city : undefined;
  const minPrice = typeof sp.minPrice === 'string' && sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = typeof sp.maxPrice === 'string' && sp.maxPrice ? Number(sp.maxPrice) : undefined;

  const district = typeof sp.district === 'string' ? sp.district.trim() : '';
  const sort = typeof sp.sort === 'string' ? sp.sort : 'recent';
  const view = sp.view === 'list' ? 'list' : 'grid';
  const selectedTypes = (Array.isArray(sp.type) ? sp.type : sp.type ? [sp.type] : []) as string[];

  const [allProperties, stats] = await Promise.all([
    getMarketplaceProperties({ q, operationType, city, minPrice, maxPrice }),
    getMarketplaceStats(),
  ]);

  const allowedTypes = typeGroups.filter(g => selectedTypes.includes(g.key)).flatMap(g => g.types);
  const properties = allProperties
    .filter(p => !allowedTypes.length || allowedTypes.includes(p.propertyType))
    .filter(p => !district || `${p.district || ''} ${p.address || ''}`.toLowerCase().includes(district.toLowerCase()))
    .sort((a, b) => sort === 'price-asc' ? a.price - b.price : sort === 'price-desc' ? b.price - a.price : 0);

  // Garde les filtres actuels quand on change le tri ou l'affichage
  const keep = (extra: Record<string, string>) => {
    const params = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => (Array.isArray(v) ? v : v ? [v] : []).forEach(x => params.append(k, x)));
    Object.entries(extra).forEach(([k, v]) => params.set(k, v));
    return `/marketplace?${params.toString()}`;
  };

  return <>
    <PublicHeader/>
    <main className="bg-white">
      <section className="page-shell py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-black/45">Accueil / Marketplace</p>
            <h1 className="mt-3 text-4xl font-black">Marketplace</h1>
            <p className="mt-1 text-sm text-black/55">Trouvez le bien qui correspond à vos objectifs</p>
          </div>
          <form className="flex min-w-[340px] items-center gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 shadow-sm">
            <Search size={18} className="text-black/40"/>
            <input name="q" defaultValue={q} className="w-full outline-none text-sm" placeholder="Rechercher un bien, une ville, un quartier..." />
            {operationType && <input type="hidden" name="operationType" value={operationType}/>} 
          </form>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-5">
          {operationLinks.map((t) => {
            const Icon = t.icon;
            const active = operationType === t.value || (!operationType && !t.value);
            const href = t.value ? `/marketplace?operationType=${t.value}` : '/marketplace';
            return <Link key={t.label} href={href} className={`card flex items-center gap-4 p-4 transition hover:-translate-y-1 ${active ? 'border-sankofa-green text-sankofa-green' : ''}`}><Icon size={22}/><div><p className="text-sm font-black">{t.label}</p><p className="text-xs text-black/45">{Number(stats[t.key] || 0).toLocaleString('fr-FR')}</p></div></Link>;
          })}
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[290px_1fr]">
          <aside className="card h-max p-5">
            <div className="flex items-center justify-between"><h2 className="text-lg font-black">Filtres</h2><Link href="/marketplace" className="text-xs text-black/45">Réinitialiser</Link></div>
            <form className="mt-5 space-y-5">
              <div><label className="text-xs font-black">Localisation</label><input name="city" defaultValue={city} className="input mt-2" placeholder="Ville : Abidjan, Bassam..."/><input name="district" defaultValue={district} className="input mt-2" placeholder="Commune / quartier"/></div>
              <div><label className="text-xs font-black">Mode d’opération</label><select name="operationType" defaultValue={operationType || ''} className="input mt-2"><option value="">Tous</option><option value="DIRECT_PURCHASE">Achat direct</option><option value="COOWNERSHIP">Copropriété</option><option value="INVESTMENT">Investissement</option><option value="TONTINE">Épargne Pierre</option></select></div>
              <div><label className="text-xs font-black">Type de bien</label><div className="mt-2 space-y-2 text-sm text-black/70">{typeGroups.map(g=><label key={g.key} className="flex items-center gap-2"><input type="checkbox" name="type" value={g.key} defaultChecked={selectedTypes.includes(g.key)}/> {g.label}</label>)}</div></div>
              <div><label className="text-xs font-black">Fourchette de prix (FCFA)</label><div className="mt-2 grid grid-cols-2 gap-2"><input name="minPrice" defaultValue={minPrice} className="input" placeholder="Min"/><input name="maxPrice" defaultValue={maxPrice} className="input" placeholder="Max"/></div></div>
              {q && <input type="hidden" name="q" value={q}/>}<input type="hidden" name="sort" value={sort}/><input type="hidden" name="view" value={view}/>
              <button className="btn-primary w-full"><Filter className="mr-2 inline" size={16}/>Afficher {properties.length} résultats</button>
            </form>
          </aside>

          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-sankofa-cream p-2 text-sm font-bold"><span className="px-2 text-black/50">Trier par :</span>{sortOptions.map(o=><Link key={o.value} href={keep({ sort: o.value })} className={`rounded-xl px-3 py-2 ${sort === o.value ? 'bg-white shadow-sm' : 'text-black/55'}`}>{o.label}</Link>)}</div>
              <div className="flex items-center rounded-2xl border border-black/10 bg-white p-1 text-sm font-bold"><Link href={keep({ view: 'grid' })} className={`rounded-xl px-4 py-2 ${view === 'grid' ? 'bg-sankofa-green text-white' : ''}`}><Grid2X2 size={16} className="inline"/> Grille</Link><Link href={keep({ view: 'list' })} className={`rounded-xl px-4 py-2 ${view === 'list' ? 'bg-sankofa-green text-white' : ''}`}><List size={16} className="inline"/> Liste</Link></div>
            </div>
            <div className={view === 'list' ? 'grid max-w-3xl gap-6' : 'grid gap-6 md:grid-cols-2 2xl:grid-cols-3'}>{properties.map(p => <PropertyCard key={p.id} property={p}/>)}</div>
            {properties.length === 0 && <div className="card p-10 text-center font-bold text-black/50">Aucun bien ne correspond aux filtres.</div>}
          </section>

        </div>
      </section>
    </main>
    <Footer/>
  </>;
}
