'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import { getStoredUser } from '@/lib/auth';
import { getProperty, formatCurrency } from '@/features/property/services/propertyService';
import type { Property } from '@/features/property/entities/property';
import { createPropertyCollectiveSubscription } from '@/features/investment/services/propertyCollectiveService';

function isCollectiveOperation(operationType?: string) {
  return operationType === 'COOWNERSHIP' || operationType === 'INVESTMENT' || operationType === 'TONTINE';
}

function operationTitle(operationType?: string) {
  if (operationType === 'COOWNERSHIP') return 'Achat de parts de copropriété';
  if (operationType === 'INVESTMENT') return 'Souscription investissement';
  if (operationType === 'TONTINE') return 'Adhésion Épargne Pierre';
  return 'Souscription';
}

function actionLabel(operationType?: string) {
  if (operationType === 'COOWNERSHIP') return 'Acheter mes parts';
  if (operationType === 'INVESTMENT') return 'Souscrire à ce projet';
  if (operationType === 'TONTINE') return 'Rejoindre l’Épargne Pierre';
  return 'Souscrire';
}

function fundingTarget(property?: Property | null) {
  return Number(property?.fundingTarget || property?.price || 0);
}

function collectedAmount(property?: Property | null) {
  return Number(property?.fundingCollected || 0);
}

function remainingAmount(property?: Property | null) {
  return Math.max(0, fundingTarget(property) - collectedAmount(property));
}

export default function PropertySubscribePage() {
  const params = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [partsCount, setPartsCount] = useState(1);
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState('WAVE');
  const [proofUrl, setProofUrl] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getProperty(params.id).then((data) => {
      if (data) {
        setProperty(data);
        const defaultAmount = Number(data.sharePrice || data.minimumTicket || data.monthlyContribution || 100000);
        setAmount(defaultAmount);
      }
    });
  }, [params.id]);

  const sharePrice = Number(property?.sharePrice || property?.minimumTicket || property?.monthlyContribution || 0);
  const percent = useMemo(() => {
    const target = fundingTarget(property);
    return target > 0 ? (Number(amount || 0) / target) * 100 : 0;
  }, [amount, property]);

  function updateParts(nextParts: number) {
    const p = Math.max(1, Number(nextParts || 1));
    setPartsCount(p);
    if (sharePrice > 0) setAmount(p * sharePrice);
  }

  function updateAmount(nextAmount: number) {
    const value = Math.max(0, Number(nextAmount || 0));
    setAmount(value);
    if (sharePrice > 0) setPartsCount(Math.max(1, Math.floor(value / sharePrice)));
  }

  async function submit() {
    const user = getStoredUser();
    if (!user?.email) { window.location.href = '/login'; return; }
    if (!property) return;
    if (!isCollectiveOperation(property.operationType)) {
      setMessage('Ce bien est une vente directe. Utilisez le parcours Réservation / Dossier d’acquisition.');
      return;
    }

    setLoading(true);
    setMessage('');
    try {
      const res = await createPropertyCollectiveSubscription({
        propertyId: property.id,
        subscriberName: user.name || 'Client Sankofa',
        subscriberEmail: user.email,
        subscriberPhone: user.phone || '',
        amount: Number(amount),
        partsCount: property.operationType === 'TONTINE' ? 0 : Number(partsCount),
        paymentMethod: method,
        proofUrl,
      });
      setMessage(`Souscription ${res.reference} créée. Montant déclaré : ${formatCurrency(res.amount)}. Le paiement sera validé par l’administration ou par API Mobile Money plus tard.`);
    } catch (error: any) {
      setMessage(error?.response?.data?.message || error?.response?.data || 'Impossible de créer la souscription.');
    } finally { setLoading(false); }
  }

  return (
    <ClientDashboardShell title={operationTitle(property?.operationType)}>
      <Link href={`/properties/${params.id}`} className="inline-flex items-center gap-2 text-sm font-black text-sankofa-blue"><ArrowLeft size={16}/> Retour au projet</Link>
      <div className="mt-5 grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black">{operationTitle(property?.operationType)}</h2>
          <p className="mt-2 text-slate-500">
            Ce parcours concerne une collecte. Le client choisit un nombre de parts ou un montant à souscrire. Il ne s’agit pas d’une réservation ni d’un achat direct du bien.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {['Souscription créée', 'Paiement déclaré', 'Validation admin/API', 'Contrat / Attribution'].map((item, i) => <div key={item} className="rounded-2xl bg-slate-50 p-4"><CheckCircle2 className="text-emerald-600"/><p className="mt-3 font-black">{i+1}. {item}</p></div>)}
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <label className="block"><span className="text-sm font-bold text-slate-600">Objectif de collecte</span><input readOnly value={formatCurrency(fundingTarget(property))} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-700" /></label>
            <label className="block"><span className="text-sm font-bold text-slate-600">Reste à collecter</span><input readOnly value={formatCurrency(remainingAmount(property))} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-700" /></label>

            {property?.operationType !== 'TONTINE' && <>
              <label className="block"><span className="text-sm font-bold text-slate-600">Prix par part</span><input readOnly value={formatCurrency(sharePrice)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-700" /></label>
              <label className="block"><span className="text-sm font-bold text-slate-600">Parts disponibles</span><input readOnly value={property?.availableShares || 0} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-700" /></label>
              <label className="block"><span className="text-sm font-bold text-slate-600">Nombre de parts à acheter</span><input type="number" min={1} value={partsCount} onChange={e=>updateParts(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold" /></label>
            </>}

            <label className="block"><span className="text-sm font-bold text-slate-600">Montant à souscrire</span><input type="number" min={0} value={amount} onChange={e=>updateAmount(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold" /></label>
            <label className="block"><span className="text-sm font-bold text-slate-600">Pourcentage estimé du projet</span><input readOnly value={`${percent.toFixed(4)} %`} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-700" /></label>

            <label className="block md:col-span-2"><span className="text-sm font-bold text-slate-600">Moyen de paiement déclaré</span><select value={method} onChange={e=>setMethod(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"><option value="WAVE">Wave</option><option value="ORANGE_MONEY">Orange Money</option><option value="MTN_MONEY">MTN Money</option><option value="MOOV_MONEY">Moov Money</option><option value="BANK_TRANSFER">Virement bancaire</option><option value="CASH">Cash</option></select></label>
            <label className="block md:col-span-2"><span className="text-sm font-bold text-slate-600">Lien preuve de paiement / référence</span><input value={proofUrl} onChange={e=>setProofUrl(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold" /></label>
          </div>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4">
            <p className="font-black">Montant de la souscription : {formatCurrency(amount)}</p>
            <p className="mt-1 text-sm text-slate-500">La souscription est transmise à l’administration. Le client ne valide jamais lui-même le paiement.</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={submit} disabled={loading || !property} className="btn-primary"><FileText size={18}/> {actionLabel(property?.operationType)}</button>
          </div>
          {message && <div className="mt-5 rounded-2xl bg-emerald-50 p-4 font-bold text-emerald-700">{message}</div>}
        </section>
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {property && <><div className="h-44 rounded-2xl bg-cover bg-center" style={{backgroundImage:`url(${property.mainImageUrl})`}}/><h3 className="mt-4 text-xl font-black">{property.title}</h3><p className="text-sm text-slate-500">{property.city}, {property.district}</p><p className="mt-4 text-2xl font-black text-sankofa-green">{formatCurrency(fundingTarget(property))}</p><p className="mt-2 text-sm text-slate-500">Objectif de collecte</p></>}
          <div className="mt-6 space-y-3 text-sm text-slate-600"><p className="flex gap-2"><ShieldCheck size={18} className="text-emerald-600"/> Collecte programmée par l’admin</p><p className="flex gap-2"><ShieldCheck size={18} className="text-emerald-600"/> Paiement validé par admin/API</p><p className="flex gap-2"><ShieldCheck size={18} className="text-emerald-600"/> Contrat spécifique selon le type de projet</p></div>
        </aside>
      </div>
    </ClientDashboardShell>
  );
}
