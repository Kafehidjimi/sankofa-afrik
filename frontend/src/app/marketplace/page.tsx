export const dynamic = 'force-dynamic';
import Link from 'next/link';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { Footer } from '@/components/layout/Footer';
import { getMarketplaceProperties, getMarketplaceStats } from '@/features/property/services/propertyService';
import { PropertyCard } from '@/features/property/components/PropertyCard';
import { Filter, Grid2X2, Home, List, MapPin, RefreshCw, Search, TrendingUp, Users } from 'lucide-react';
import { OperationType } from '@/features/property/entities/property';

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

  const [properties, stats] = await Promise.all([
    getMarketplaceProperties({ q, operationType, city, minPrice, maxPrice }),
    getMarketplaceStats(),
  ]);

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

        <div className="mt-8 grid gap-6 xl:grid-cols-[290px_1fr_380px]">
          <aside className="card h-max p-5">
            <div className="flex items-center justify-between"><h2 className="text-lg font-black">Filtres</h2><Link href="/marketplace" className="text-xs text-black/45">Réinitialiser</Link></div>
            <form className="mt-5 space-y-5">
              <div><label className="text-xs font-black">Localisation</label><select className="input mt-2"><option>Côte d’Ivoire</option></select><input name="city" defaultValue={city} className="input mt-2" placeholder="Ville : Abidjan, Bassam..."/><input className="input mt-2" placeholder="Commune / quartier"/></div>
              <div><label className="text-xs font-black">Mode d’opération</label><select name="operationType" defaultValue={operationType || ''} className="input mt-2"><option value="">Tous</option><option value="DIRECT_PURCHASE">Achat direct</option><option value="COOWNERSHIP">Copropriété</option><option value="INVESTMENT">Investissement</option><option value="TONTINE">Épargne Pierre</option></select></div>
              <div><label className="text-xs font-black">Type de bien</label><div className="mt-2 space-y-2 text-sm text-black/70">{['Appartement', 'Maison / Villa', 'Terrain', 'Immeuble', 'Local commercial'].map(x=><label key={x} className="flex items-center gap-2"><input type="checkbox"/> {x}</label>)}</div></div>
              <div><label className="text-xs font-black">Fourchette de prix (FCFA)</label><div className="mt-2 grid grid-cols-2 gap-2"><input name="minPrice" defaultValue={minPrice} className="input" placeholder="Min"/><input name="maxPrice" defaultValue={maxPrice} className="input" placeholder="Max"/></div><div className="mt-4 h-1 rounded-full bg-sankofa-gold"/></div>
              <button className="btn-primary w-full"><Filter className="mr-2 inline" size={16}/>Afficher {properties.length} résultats</button>
            </form>
          </aside>

          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 rounded-2xl bg-sankofa-cream p-2 text-sm font-bold"><button className="rounded-xl bg-white px-4 py-2 shadow-sm">Trier par : Plus récent</button></div>
              <div className="flex items-center rounded-2xl border border-black/10 bg-white p-1 text-sm font-bold"><button className="rounded-xl bg-sankofa-green px-4 py-2 text-white"><Grid2X2 size={16} className="inline"/> Grille</button><button className="px-4 py-2"><List size={16} className="inline"/> Liste</button><button className="px-4 py-2"><MapPin size={16} className="inline"/> Carte</button></div>
            </div>
            <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">{properties.map(p => <PropertyCard key={p.id} property={p}/>)}</div>
            {properties.length === 0 && <div className="card p-10 text-center font-bold text-black/50">Aucun bien ne correspond aux filtres.</div>}
          </section>

          <aside className="hidden xl:block">
            <div className="card sticky top-28 overflow-hidden p-4">
              <div className="flex items-center gap-3 rounded-xl border px-4 py-3 text-sm text-black/40"><Search size={16}/> Rechercher sur la carte</div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-black"><span className="rounded-full bg-sankofa-green/10 px-3 py-1 text-sankofa-green">Tous</span><span className="rounded-full bg-black/5 px-3 py-1">Achat</span><span className="rounded-full bg-sankofa-gold/20 px-3 py-1">Copro.</span><span className="rounded-full bg-blue-100 px-3 py-1">Invest.</span><span className="rounded-full bg-orange-100 px-3 py-1">Épargne Pierre</span></div>
              <div className="map-bg relative mt-4 h-[560px] rounded-2xl border">
                {properties.slice(0,5).map((p,i)=><span key={p.id} className={`absolute grid h-10 w-10 place-items-center rounded-full text-white shadow-xl ${i%4===0?'top-20 left-20 bg-sankofa-green':i%4===1?'top-36 right-20 bg-sankofa-gold':i%4===2?'top-64 left-32 bg-blue-600':'bottom-28 right-32 bg-orange-600'}`}><Home size={18}/></span>)}
                <div className="absolute bottom-5 right-5 overflow-hidden rounded-xl bg-white shadow"><button className="block px-4 py-2 text-xl">+</button><button className="block border-t px-4 py-2 text-xl">−</button></div>
              </div>
              <p className="mt-4 text-sm"><b>{properties.length} biens disponibles</b> dans cette zone</p>
            </div>
          </aside>
        </div>
      </section>
    </main>
    <Footer/>
  </>;
}
