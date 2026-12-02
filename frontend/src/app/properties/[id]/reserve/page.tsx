'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import { getStoredUser } from '@/lib/auth';
import { getProperty, formatCurrency } from '@/features/property/services/propertyService';
import type { Property } from '@/features/property/entities/property';
import { createPurchase } from '@/features/acquisition/services/acquisitionService';

export default function ReservePropertyPage() {
  const params = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [method, setMethod] = useState('WAVE');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getProperty(params.id).then((data) => {
      if (data) setProperty(data);
    });
  }, [params.id]);

  const dossierFees = property?.dossierFees ?? 100000;
  const notaryFees = property?.notaryFees ?? 0;
  const advanceRate = property?.advanceRate ?? 10;
  const advanceAmount = useMemo(
    () => property ? Math.round((property.price * advanceRate) / 100) : 0,
    [property, advanceRate]
  );
  const initialTotal = property?.initialRequiredAmount ?? (dossierFees + notaryFees + advanceAmount);

  async function submitReservationDossier() {
    const user = getStoredUser();
    if (!user?.email) { window.location.href = '/login'; return; }
    if (!property) return;

    setLoading(true);
    setMessage('');
    try {
      const res = await createPurchase({
        propertyId: params.id,
        userEmail: user.email,
        paymentMethod: method,
        acquisitionMode: 'UNDEFINED',
      });
      setMessage(`Dossier ${res.dossierReference} créé. Paiement initial obligatoire : ${formatCurrency(res.initialRequiredAmount)}. Référence paiement : ${res.paymentReference}. Après vérification du paiement initial, l’admin affectera le dossier à un notaire. Le compte séquestre sera ouvert après validation/signature notaire.`);
    } catch (error: any) {
      setMessage(error?.response?.data?.message || error?.response?.data || 'Impossible de créer le dossier de réservation.');
    } finally { setLoading(false); }
  }

  if (property && property.operationType !== 'DIRECT_PURCHASE') {
    return (
      <ClientDashboardShell title="Souscription / Collecte">
        <Link href={`/properties/${params.id}`} className="inline-flex items-center gap-2 text-sm font-black text-sankofa-blue"><ArrowLeft size={16}/> Retour au projet</Link>
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="text-2xl font-black">Ce projet n’est pas une vente directe</h2>
          <p className="mt-2 text-slate-600">Pour une copropriété par parts, un investissement ou l’Épargne Pierre, le client doit choisir un nombre de parts ou un montant à souscrire. Le parcours réservation/acquisition est réservé aux ventes directes.</p>
          <Link href={`/properties/${params.id}/subscribe`} className="btn-primary mt-5 inline-flex">Aller à la souscription</Link>
        </div>
      </ClientDashboardShell>
    );
  }

  return (
    <ClientDashboardShell title="Réservation / Dossier d’acquisition">
      <Link href={`/properties/${params.id}`} className="inline-flex items-center gap-2 text-sm font-black text-sankofa-blue"><ArrowLeft size={16}/> Retour au bien</Link>
      <div className="mt-5 grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black">Réserver ce bien</h2>
          <p className="mt-2 text-slate-500">Le client crée uniquement une réservation avec dossier. Les frais de dossier, frais notaire et avance obligatoire sont définis par l’admin lors de la création du bien et restent non modifiables.</p>

          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {['Dossier créé', 'Paiement initial', 'Affectation notaire', 'Compte séquestre'].map((item, i) => <div key={item} className="rounded-2xl bg-slate-50 p-4"><CheckCircle2 className="text-emerald-600"/><p className="mt-3 font-black">{i+1}. {item}</p></div>)}
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <label className="block"><span className="text-sm font-bold text-slate-600">Frais dossier</span><input readOnly type="number" value={dossierFees} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-700" /></label>
            <label className="block"><span className="text-sm font-bold text-slate-600">Frais notaire</span><input readOnly type="number" value={notaryFees} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-700" /></label>
            <label className="block"><span className="text-sm font-bold text-slate-600">Avance obligatoire (%)</span><input readOnly type="number" value={advanceRate} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-700" /></label>
            <label className="block"><span className="text-sm font-bold text-slate-600">Avance calculée</span><input readOnly type="text" value={formatCurrency(advanceAmount)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-700" /></label>
            <label className="block md:col-span-2"><span className="text-sm font-bold text-slate-600">Moyen prévu pour le paiement initial</span><select value={method} onChange={e=>setMethod(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"><option value="WAVE">Wave</option><option value="ORANGE_MONEY">Orange Money</option><option value="MTN_MONEY">MTN Money</option><option value="MOOV_MONEY">Moov Money</option><option value="BANK_TRANSFER">Virement bancaire</option><option value="CASH">Cash</option></select></label>
          </div>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4">
            <p className="font-black">Paiement initial obligatoire : {formatCurrency(initialTotal)}</p>
            <p className="mt-1 text-sm text-slate-500">Frais dossier + frais notaire + avance. Le compte séquestre n’est pas encore ouvert à cette étape.</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={submitReservationDossier} disabled={loading || !property} className="btn-primary"><FileText size={18}/> Réserver et créer mon dossier</button>
          </div>
          {message && <div className="mt-5 rounded-2xl bg-emerald-50 p-4 font-bold text-emerald-700">{message}</div>}
        </section>
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {property && <><div className="h-44 rounded-2xl bg-cover bg-center" style={{backgroundImage:`url(${property.mainImageUrl})`}}/><h3 className="mt-4 text-xl font-black">{property.title}</h3><p className="text-sm text-slate-500">{property.city}, {property.district}</p><p className="mt-4 text-2xl font-black text-sankofa-green">{formatCurrency(property.price)}</p><p className="mt-2 text-sm text-slate-500">Avance calculée : {formatCurrency(advanceAmount)}</p></>}
          <div className="mt-6 space-y-3 text-sm text-slate-600"><p className="flex gap-2"><ShieldCheck size={18} className="text-emerald-600"/> 1 dossier créé dès réservation</p><p className="flex gap-2"><ShieldCheck size={18} className="text-emerald-600"/> Frais définis uniquement par l’admin</p><p className="flex gap-2"><ShieldCheck size={18} className="text-emerald-600"/> Séquestre ouvert après validation notaire</p></div>
        </aside>
      </div>
    </ClientDashboardShell>
  );
}
