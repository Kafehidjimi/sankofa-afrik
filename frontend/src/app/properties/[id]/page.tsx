export const dynamic = 'force-dynamic';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Bath, BedDouble, Building2, CheckCircle2, Download, FileText, Heart, MapPin, Ruler, ShieldCheck } from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { Footer } from '@/components/layout/Footer';
import { formatCurrency, getProperty } from '@/features/property/services/propertyService';

const operationLabels: Record<string, string> = { DIRECT_PURCHASE: 'Achat direct', COOWNERSHIP: 'Copropriété', INVESTMENT: 'Investissement', TONTINE: 'Épargne Pierre', MIXED: 'Mixte' };
const propertyTypeLabels: Record<string, string> = { LAND: 'Terrain', AGRICULTURAL_LAND: 'Terrain agricole', HOUSE: 'Maison', VILLA: 'Villa', LOW_VILLA: 'Villa basse', DUPLEX: 'Villa duplex', APARTMENT: 'Appartement', BUILDING: 'Immeuble', RESIDENCE: 'Résidence / programme', COMMERCIAL_SPACE: 'Local commercial', OFFICE: 'Bureau', WAREHOUSE: 'Entrepôt' };
const detailLabels: Record<string, string> = { lotissement: 'Lotissement', lotNumber: 'Numéro lot', landTitle: 'Titre foncier / ACD', isServiced: 'Viabilisé', roadAccess: 'Accès route', landUse: 'Usage prévu', village: 'Village / zone', cultureType: 'Usage agricole', waterAccess: 'Accès eau', bedrooms: 'Chambres', masterBedrooms: 'Chambres autonomes', livingRooms: 'Salons', bathrooms: 'Douches', kitchen: 'Cuisine', garage: 'Garage', garden: 'Jardin', builtArea: 'Surface bâtie', floors: 'Nombre niveaux / étages', balcony: 'Balcon / terrasse', pool: 'Piscine', floor: 'Étage', residence: 'Résidence', elevator: 'Ascenseur', parking: 'Parking', apartments: 'Appartements', shops: 'Magasins', offices: 'Bureaux', parkingSpaces: 'Places parking', estimatedRentalIncome: 'Revenus locatifs estimés', totalLots: 'Nombre total de lots', villas: 'Nombre villas', commonFacilities: 'Équipements communs', deliveryDate: 'Livraison prévue', frontage: 'Façade', activityType: 'Activité autorisée', rooms: 'Bureaux / pièces', height: 'Hauteur sous plafond', loadingDock: 'Quai chargement', truckAccess: 'Accès camion' };
function showValue(v: any) { if (v === true) return 'Oui'; if (v === false) return 'Non'; if (v === undefined || v === null || v === '') return '—'; return String(v); }
function remainingAmount(property: any) { return Math.max(0, Number(property.fundingTarget || property.price || 0) - Number(property.fundingCollected || 0)); }
function fundingPercent(property: any) { const target = Number(property.fundingTarget || property.price || 0); if (!target) return 0; return Math.min(100, Math.round((Number(property.fundingCollected || 0) / target) * 100)); }
function collectionLabel(operationType: string) {
  if (operationType === 'COOWNERSHIP') return 'Collecte par parts de copropriété';
  if (operationType === 'INVESTMENT') return 'Collecte investissement';
  if (operationType === 'TONTINE') return 'Épargne Pierre';
  return 'Acquisition directe';
}
function actionLabel(operationType: string) {
  if (operationType === 'COOWNERSHIP') return 'Acheter des parts';
  if (operationType === 'INVESTMENT') return 'Investir maintenant';
  if (operationType === 'TONTINE') return 'Rejoindre le groupe';
  return 'Réserver ce bien';
}


export default async function PropertyDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) notFound();

  const gallery = property.images?.length ? property.images : [property.mainImageUrl].filter(Boolean) as string[];
  const isCopro = property.operationType === 'COOWNERSHIP';
  const isInvest = property.operationType === 'INVESTMENT';
  const isTontine = property.operationType === 'TONTINE';
  const isCollective = isCopro || isInvest || isTontine;
  const details = property.details || {};

  return <>
    <PublicHeader/>
    <main className="bg-white">
      <section className="page-shell py-8">
        <div className="text-xs text-black/45">Accueil / Marketplace / {property.title}</div>
        <div className="mt-5 grid gap-7 xl:grid-cols-[1fr_380px]">
          <section>
            <div className="grid gap-3 md:grid-cols-[1fr_120px]">
              <div className="relative h-[460px] overflow-hidden rounded-3xl bg-slate-100 bg-cover bg-center shadow-lg" style={{ backgroundImage: gallery[0] ? `url(${gallery[0]})` : undefined }}>
                <span className="absolute left-5 top-5 rounded-full bg-white px-4 py-2 text-xs font-black text-sankofa-green">{operationLabels[property.operationType]}</span>
                <span className="absolute bottom-5 right-5 rounded-full bg-white/95 px-4 py-2 text-xs font-black">{gallery.length} Photos</span>
              </div>
              <div className="hidden space-y-3 md:block">{gallery.slice(0,4).map((img, idx) => <div key={idx} className="h-[106px] rounded-2xl bg-cover bg-center shadow-sm" style={{ backgroundImage: `url(${img})` }}/>)}</div>
            </div>

            <div className="mt-8 flex flex-wrap items-start justify-between gap-6">
              <div><h1 className="text-4xl font-black text-sankofa-navy">{property.title}</h1><p className="mt-2 flex items-center gap-2 text-sm text-black/55"><MapPin size={17}/> {property.city}, {property.district} {property.address ? `· ${property.address}` : ''}</p></div>
              <button className="grid h-12 w-12 place-items-center rounded-2xl border text-sankofa-green"><Heart size={21}/></button>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-5">
              <div className="card p-4 text-center"><Building2 className="mx-auto text-sankofa-green"/><b>{propertyTypeLabels[property.propertyType] || property.propertyType}</b><p className="text-xs text-black/50">Type de bien</p></div>
              <div className="card p-4 text-center"><Ruler className="mx-auto text-sankofa-green"/><b>{property.surface || '—'} m²</b><p className="text-xs text-black/50">Surface</p></div>
              <div className="card p-4 text-center"><BedDouble className="mx-auto text-sankofa-green"/><b>{showValue(details.bedrooms ?? property.bedrooms)}</b><p className="text-xs text-black/50">Chambres</p></div>
              <div className="card p-4 text-center"><Bath className="mx-auto text-sankofa-green"/><b>{showValue(details.bathrooms ?? property.bathrooms)}</b><p className="text-xs text-black/50">Douches</p></div>
              <div className="card p-4 text-center"><ShieldCheck className="mx-auto text-sankofa-green"/><b>{property.legalStatus === 'VERIFIED' ? 'Vérifié' : 'En revue'}</b><p className="text-xs text-black/50">Juridique</p></div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.8fr]">
              <article className="card p-6"><h2 className="text-xl font-black">Description</h2><p className="mt-4 leading-8 text-black/65">{property.description || 'Aucune description renseignée.'}</p></article>
              <article className="card p-6"><h2 className="text-xl font-black">Garanties</h2><div className="mt-4 space-y-3 text-sm font-bold text-black/65">{['Documents vérifiés', 'Notaire partenaire', 'Compte séquestre disponible après signature', 'Audit documentaire', 'Suivi des paiements'].map((g)=><p key={g} className="flex items-center gap-2"><CheckCircle2 size={18} className="text-emerald-600"/>{g}</p>)}</div></article>
            </div>

            <article className="card mt-6 p-6"><h2 className="text-xl font-black">Caractéristiques détaillées</h2><div className="mt-4 grid gap-3 md:grid-cols-2">{Object.entries(details).length ? Object.entries(details).map(([k,v]) => <div key={k} className="flex justify-between rounded-xl bg-slate-50 p-3 text-sm"><span className="font-bold text-slate-500">{detailLabels[k] || k}</span><b>{showValue(v)}</b></div>) : <p className="text-sm text-slate-500">Aucune caractéristique spécifique renseignée.</p>}</div></article>

            <article className="card mt-6 p-6"><h2 className="text-xl font-black">Documents du bien</h2><div className="mt-4 grid gap-3 md:grid-cols-2">{property.documents?.length ? property.documents.map((doc) => <a key={doc.id || doc.fileUrl} href={doc.fileUrl} target="_blank" className="flex items-center justify-between rounded-xl border border-slate-200 p-4 font-bold"><span><FileText size={18} className="mr-2 inline text-sankofa-green"/>{doc.category || doc.fileName}</span><Download size={17}/></a>) : <p className="text-sm text-slate-500">Aucun document public chargé pour ce bien.</p>}</div></article>
          </section>

          <aside className="h-max rounded-3xl border border-black/10 bg-white p-6 shadow-xl">
            <p className="text-sm font-black text-black/50">{isCollective ? collectionLabel(property.operationType) : 'Faire une réservation'}</p>
            <p className="mt-3 text-3xl font-black text-sankofa-green">
              {isCollective ? formatCurrency(property.sharePrice || property.minimumTicket || 0) : formatCurrency(property.price)}
            </p>
            <p className="mt-1 text-xs text-black/50">{isCollective ? 'Prix par part / ticket programmé par l’admin' : 'Valeur du bien'}</p>

            {isCollective ? (
              <div className="mt-6 space-y-4 rounded-2xl bg-sankofa-cream p-4 text-sm">
                <div className="flex justify-between"><span>Objectif collecte</span><b>{formatCurrency(property.fundingTarget || property.price)}</b></div>
                <div className="flex justify-between"><span>Déjà collecté</span><b>{formatCurrency(property.fundingCollected)}</b></div>
                <div className="flex justify-between"><span>Reste à collecter</span><b>{formatCurrency(remainingAmount(property))}</b></div>
                <div className="h-2 rounded-full bg-white"><div className="h-2 rounded-full bg-sankofa-green" style={{ width: `${property.fundingPercent || fundingPercent(property)}%` }}/></div>
                {(isCopro || isInvest) && <>
                  <div className="border-t border-black/10 pt-3 flex justify-between"><span>Prix par part</span><b>{formatCurrency(property.sharePrice)}</b></div>
                  <div className="flex justify-between"><span>Parts disponibles</span><b>{property.availableShares || 0}</b></div>
                  <div className="flex justify-between"><span>Total parts</span><b>{property.totalShares || 0}</b></div>
                </>}
                {isTontine && <>
                  <div className="border-t border-black/10 pt-3 flex justify-between"><span>Cotisation mensuelle</span><b>{formatCurrency(property.monthlyContribution)}</b></div>
                  <div className="flex justify-between"><span>Membres</span><b>{property.membersCount}/{property.maxMembers}</b></div>
                </>}
                <p className="border-t border-black/10 pt-3 text-xs text-black/55">
                  Ce parcours est une collecte. Le client choisit un nombre de parts ou un montant à souscrire. Il ne s’agit pas d’un achat direct du bien.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4 rounded-2xl bg-sankofa-cream p-4 text-sm">
                <div className="flex justify-between"><span>Frais dossier</span><b>{formatCurrency(property.dossierFees)}</b></div>
                <div className="flex justify-between"><span>Frais notaire</span><b>{formatCurrency(property.notaryFees)}</b></div>
                <div className="flex justify-between"><span>Avance obligatoire</span><b>{property.advanceRate || 0}%</b></div>
                <div className="flex justify-between"><span>Montant avance</span><b>{formatCurrency(property.advanceAmount)}</b></div>
                <div className="border-t border-black/10 pt-3 flex justify-between"><span>Initial requis</span><b>{formatCurrency(property.initialRequiredAmount)}</b></div>
              </div>
            )}

            <Link href={isCollective ? `/properties/${property.id}/subscribe` : `/properties/${property.id}/reserve`} className="btn-primary mt-6 w-full">{actionLabel(property.operationType)}</Link>
            <Link href="/kyc" className="mt-3 flex w-full items-center justify-center rounded-xl border border-black/10 px-4 py-3 text-sm font-black"><FileText size={17} className="mr-2"/> Déposer mon dossier</Link>
          </aside>
        </div>
      </section>
    </main>
    <Footer/>
  </>;
}
