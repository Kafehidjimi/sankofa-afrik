import Link from 'next/link';
import { Bath, BedDouble, Heart, MapPin, Ruler, Users } from 'lucide-react';
import { Property } from '../entities/property';
import { formatCurrency } from '../services/propertyService';

const labels: Record<string, string> = {
  DIRECT_PURCHASE: 'Achat direct',
  COOWNERSHIP: 'Copropriété',
  INVESTMENT: 'Investissement',
  TONTINE: 'Épargne Pierre',
  MIXED: 'Mixte',
};
const badgeClass: Record<string, string> = {
  DIRECT_PURCHASE: 'badge-direct',
  COOWNERSHIP: 'badge-copro',
  INVESTMENT: 'badge-invest',
  TONTINE: 'badge-tontine',
  MIXED: 'badge-direct',
};

export function PropertyCard({ property }: { property: Property }) {
  const isCopro = property.operationType === 'COOWNERSHIP';
  const isInvest = property.operationType === 'INVESTMENT';
  const isTontine = property.operationType === 'TONTINE';
  const detailsHref = `/properties/${property.id}`;
  return (
    <Link href={detailsHref} className="group block overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-[190px] bg-cover bg-center" style={{ backgroundImage: `url(${property.mainImageUrl})` }}>
        <span className={`badge absolute left-3 top-3 ${badgeClass[property.operationType]}`}>{labels[property.operationType]}</span>
        {isInvest && <span className="absolute right-12 top-3 rounded-full bg-white px-3 py-1 text-xs font-black text-sankofa-black">{property.fundingPercent || 0}% financé</span>}
        <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-sankofa-green"><Heart size={17}/></span>
      </div>
      <div className="space-y-3 p-4">
        <h3 className="font-black text-sankofa-black">{property.title}</h3>
        <p className="flex items-center gap-1 text-xs text-black/55"><MapPin size={14}/> {property.city}, {property.district}</p>
        <div className="flex items-center gap-4 text-xs text-black/70">
          <span className="flex items-center gap-1"><BedDouble size={14}/> {property.propertyType === 'LAND' ? '—' : property.bedrooms || 0}</span>
          <span className="flex items-center gap-1"><Bath size={14}/> {property.propertyType === 'LAND' ? '—' : property.bathrooms || 0}</span>
          <span className="flex items-center gap-1"><Ruler size={14}/> {property.surface || '—'} m²</span>
          {isTontine && <span className="flex items-center gap-1"><Users size={14}/> {property.membersCount || 0}/{property.maxMembers || 0}</span>}
        </div>
        <div className="pt-1 min-h-[48px]">
          {isCopro ? <p className="text-sm text-black/55">À partir de <b className="text-sankofa-gold">{formatCurrency(property.sharePrice)} / part</b></p>
          : isTontine ? <><p className="text-xs text-black/55">Mensualité</p><p className="font-black text-sankofa-black">{formatCurrency(property.monthlyContribution)}</p></>
          : isInvest ? <><p className="text-xs text-black/55">Rendement estimé</p><p className="font-black text-sankofa-green">{property.expectedRoi || 0}% / an</p></>
          : <p className="font-black text-sankofa-green">{formatCurrency(property.price)}</p>}
        </div>
        <div className="rounded-xl border border-sankofa-green/30 px-4 py-2 text-center text-xs font-black text-sankofa-green transition group-hover:bg-sankofa-green group-hover:text-white">
          {isInvest ? 'Voir le projet' : isTontine ? 'Voir l’Épargne Pierre' : 'Voir le bien'}
        </div>
      </div>
    </Link>
  );
}
