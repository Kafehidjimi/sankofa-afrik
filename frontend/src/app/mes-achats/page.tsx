'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, FileText } from 'lucide-react';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import { getStoredUser } from '@/lib/auth';
import { getMyPurchases, getMyReservations } from '@/features/acquisition/services/acquisitionService';
import type { Purchase, Reservation } from '@/features/acquisition/entities/acquisition';
import { formatCurrency } from '@/features/property/services/propertyService';

export default function MyPurchasesPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);

  useEffect(() => {
    const user = getStoredUser();
    if (!user?.email) { window.location.href = '/login'; return; }
    getMyReservations(user.email).then(setReservations).catch(()=>setReservations([]));
    getMyPurchases(user.email).then(setPurchases).catch(()=>setPurchases([]));
  }, []);

  return <ClientDashboardShell title="Mes achats immobiliers">
    <div className="mb-5 flex items-center justify-between"><p className="text-slate-500">Suivi des réservations, dossiers d’achat, paiements et étapes notaire.</p><Link href="/marketplace" className="btn-primary">Trouver un bien</Link></div>
    <section className="grid gap-6 xl:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-black">Réservations</h2><div className="mt-5 space-y-3">{reservations.length===0 && <p className="text-sm text-slate-500">Aucune réservation pour le moment.</p>}{reservations.map(r=><div key={r.id} className="flex items-center justify-between rounded-2xl bg-slate-50 p-4"><div className="flex gap-3"><Building2 className="text-sankofa-blue"/><div><p className="font-black">{r.propertyTitle}</p><p className="text-sm text-slate-500">{formatCurrency(r.reservationAmount)}</p></div></div><span className="rounded-full bg-white px-3 py-1 text-xs font-black text-sankofa-green">{r.status}</span></div>)}</div></div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-black">Dossiers d’achat et comptes séquestres</h2><div className="mt-5 space-y-3">{purchases.length===0 && <p className="text-sm text-slate-500">Aucun dossier d’achat pour le moment.</p>}{purchases.map(p=><div key={p.id} className="flex items-center justify-between rounded-2xl bg-slate-50 p-4"><div className="flex gap-3"><FileText className="text-sankofa-blue"/><div><p className="font-black">{p.propertyTitle}</p><p className="text-sm text-slate-500">Dossier : {p.dossierReference} · Payé : {formatCurrency(p.paidAmount)} / {formatCurrency(p.totalAmount)} · Reste : {formatCurrency(p.remainingAmount)}</p></div></div><span className="rounded-full bg-white px-3 py-1 text-xs font-black text-sankofa-green">{p.status}</span></div>)}</div></div>
    </section>
  </ClientDashboardShell>;
}
