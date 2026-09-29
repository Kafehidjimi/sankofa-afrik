'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import {
  Building2, CheckCircle2, Clock, FileText,
  MapPin, Wallet, XCircle, Eye
} from 'lucide-react';
import { getStoredUser } from '@/lib/auth';
import { getMyPurchases } from '@/features/acquisition/services/acquisitionService';
import { formatCurrency } from '@/features/property/services/propertyService';
import type { Purchase } from '@/features/acquisition/entities/acquisition';

// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  if (status === 'EN_ATTENTE_PAIEMENT_INITIAL') return 'En attente paiement';
  if (status === 'PAIEMENT_INITIAL_VALIDE')     return 'Paiement validé';
  if (status === 'AFFECTABLE_NOTAIRE')          return 'En attente notaire';
  if (status === 'NOTAIRE_AFFECTE')             return 'Notaire affecté';
  if (status === 'EN_COURS_SIGNATURE')          return 'En cours de signature';
  if (status === 'SIGNE')                       return 'Signé';
  if (status === 'SEQUESTRE_OUVERT')            return 'Séquestre ouvert';
  if (status === 'EN_COURS_PAIEMENT')           return 'En cours de paiement';
  if (status === 'SOLDE')                       return 'Soldé';
  if (status === 'ANNULE')                      return 'Annulé';
  return status.replaceAll('_', ' ');
}

function statusIcon(status: string) {
  if (status === 'SOLDE')   return <CheckCircle2 size={16} className="text-emerald-600"/>;
  if (status === 'ANNULE')  return <XCircle      size={16} className="text-red-500"/>;
  return                           <Clock        size={16} className="text-amber-500"/>;
}

function statusClass(status: string) {
  if (status === 'SOLDE')   return 'bg-emerald-50 text-emerald-700';
  if (status === 'ANNULE')  return 'bg-red-50 text-red-700';
  if (status === 'SIGNE' || status === 'SEQUESTRE_OUVERT') return 'bg-blue-50 text-sankofa-blue';
  return 'bg-amber-50 text-amber-700';
}

function modeLabel(mode: string) {
  if (mode === 'CASH')        return 'Paiement cash';
  if (mode === 'INSTALLMENT') return 'Paiement échelonné';
  if (mode === 'UNDEFINED')   return 'Mode à définir';
  return mode;
}

// ── Données de démonstration ───────────────────────────────
const fallbackPurchases: Purchase[] = [
  {
    id: '1',
    dossierReference: 'DOS-001',
    propertyId: '1',
    propertyTitle: 'Villa Riviera Golf 4',
    totalAmount: 85000000,
    dossierFees: 500000,
    notaryFees: 1000000,
    advanceAmount: 8500000,
    initialRequiredAmount: 10000000,
    initialPaidAmount: 10000000,
    paidAmount: 42500000,
    remainingAmount: 42500000,
    acquisitionMode: 'INSTALLMENT',
    status: 'EN_COURS_PAIEMENT',
    paymentReference: 'PAY-001',
  },
  {
    id: '2',
    dossierReference: 'DOS-002',
    propertyId: '5',
    propertyTitle: 'Terrain Bingerville 600m²',
    totalAmount: 18000000,
    dossierFees: 100000,
    notaryFees: 500000,
    advanceAmount: 1800000,
    initialRequiredAmount: 2400000,
    initialPaidAmount: 2400000,
    paidAmount: 18000000,
    remainingAmount: 0,
    acquisitionMode: 'CASH',
    status: 'SOLDE',
    paymentReference: 'PAY-002',
  },
];

// ── Page principale ────────────────────────────────────────
export default function MesAchatsPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    const user = getStoredUser();
    if (!user?.email) {
      window.location.href = '/login';
      return;
    }
    getMyPurchases(user.email)
      .then(data => setPurchases(data?.length ? data : fallbackPurchases))
      .catch(() => setPurchases(fallbackPurchases))
      .finally(() => setLoading(false));
  }, []);

  // ── Filtres ──
  const filtered = purchases.filter(p => {
    if (filter === 'active')    return p.status !== 'SOLDE' && p.status !== 'ANNULE';
    if (filter === 'completed') return p.status === 'SOLDE';
    return true;
  });

  // ── Stats globales ──
  const totalDepense  = purchases.reduce((s, p) => s + Number(p.paidAmount    || 0), 0);
  const totalRestant  = purchases.reduce((s, p) => s + Number(p.remainingAmount || 0), 0);
  const totalAchats   = purchases.length;
  const soldéCount    = purchases.filter(p => p.status === 'SOLDE').length;

  if (loading) {
    return (
      <ClientDashboardShell title="Mes achats">
        <div className="flex h-64 items-center justify-center">
          <p className="font-bold text-slate-400">Chargement de vos achats...</p>
        </div>
      </ClientDashboardShell>
    );
  }

  return (
    <ClientDashboardShell title="Mes achats">
      <div className="space-y-6">

        {/* ── Cartes résumé ── */}
        <div className="grid gap-5 md:grid-cols-4">
          {[
            { label: 'Total dossiers',  value: `${totalAchats}`,              icon: FileText,   color: 'bg-blue-50 text-sankofa-blue'   },
            { label: 'Achats soldés',   value: `${soldéCount}`,               icon: CheckCircle2,color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Total payé',      value: formatCurrency(totalDepense),  icon: Wallet,     color: 'bg-purple-50 text-purple-600'   },
            { label: 'Reste à payer',   value: formatCurrency(totalRestant),  icon: Clock,      color: totalRestant > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400' },
          ].map(stat => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{stat.label}</p>
                    <p className="mt-2 text-xl font-black text-sankofa-navy">{stat.value}</p>
                  </div>
                  <div className={`grid h-12 w-12 place-items-center rounded-2xl ${stat.color}`}>
                    <Icon size={22}/>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Filtres ── */}
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1 w-max">
          {([
            { key: 'all',       label: 'Tous',      count: purchases.length },
            { key: 'active',    label: 'En cours',  count: purchases.filter(p => p.status !== 'SOLDE' && p.status !== 'ANNULE').length },
            { key: 'completed', label: 'Soldés',    count: soldéCount },
          ] as const).map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-black transition ${
                filter === f.key
                  ? 'bg-sankofa-blue text-white'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {f.label}
              <span className={`rounded-full px-2 py-0.5 text-xs ${
                filter === f.key ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {f.count}
              </span>
            </button>
          ))}
        </div>

        {/* ── Liste des achats ── */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Building2 size={36} className="mx-auto text-slate-300 mb-3"/>
            <p className="font-bold text-slate-500">Aucun achat dans cette catégorie.</p>
            <p className="mt-1 text-sm text-slate-400">
              Parcourez la marketplace pour trouver votre bien.
            </p>
            <Link href="/marketplace" className="btn-primary mt-5 inline-flex">
              Voir la marketplace
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(purchase => {
              const progression = purchase.totalAmount > 0
                ? Math.round((Number(purchase.paidAmount) / Number(purchase.totalAmount)) * 100)
                : 0;

              return (
                <div key={purchase.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4">

                    {/* ── Infos principales ── */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <p className="text-xs font-black text-slate-400">{purchase.dossierReference}</p>
                        <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black ${statusClass(purchase.status)}`}>
                          {statusIcon(purchase.status)}
                          {statusLabel(purchase.status)}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-500">
                          {modeLabel(purchase.acquisitionMode)}
                        </span>
                      </div>

                      <h3 className="mt-2 text-xl font-black text-sankofa-navy">
                        {purchase.propertyTitle}
                      </h3>
                    </div>

                    {/* ── Prix total ── */}
                    <div className="text-right">
                      <p className="text-2xl font-black text-sankofa-green">
                        {formatCurrency(purchase.totalAmount)}
                      </p>
                      <p className="text-xs text-slate-400">Prix total du bien</p>
                    </div>
                  </div>

                  {/* ── Détails financiers ── */}
                  <div className="mt-4 grid gap-3 md:grid-cols-4">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Frais dossier</p>
                      <p className="font-black text-sankofa-navy">{formatCurrency(purchase.dossierFees)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Frais notaire</p>
                      <p className="font-black text-sankofa-navy">{formatCurrency(purchase.notaryFees)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Total payé</p>
                      <p className="font-black text-emerald-600">{formatCurrency(purchase.paidAmount)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Reste à payer</p>
                      <p className={`font-black ${Number(purchase.remainingAmount) > 0 ? 'text-sankofa-red' : 'text-emerald-600'}`}>
                        {Number(purchase.remainingAmount) > 0 ? formatCurrency(purchase.remainingAmount) : '✅ Soldé'}
                      </p>
                    </div>
                  </div>

                  {/* ── Barre de progression ── */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-bold text-slate-500">Progression du paiement</span>
                      <span className="font-black text-sankofa-blue">{progression}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-2.5 rounded-full transition-all duration-700 ${
                          progression === 100 ? 'bg-emerald-500' : 'bg-sankofa-green'
                        }`}
                        style={{ width: `${progression}%` }}
                      />
                    </div>
                  </div>

                  {/* ── Actions ── */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/properties/${purchase.propertyId}`}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-black text-slate-600 hover:bg-slate-50 transition"
                    >
                      <Eye size={15}/> Voir le bien
                    </Link>
                    <Link
                      href="/mes-comptes-sequestres"
                      className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-black text-sankofa-blue hover:bg-blue-50 transition"
                    >
                      <Wallet size={15}/> Compte séquestre
                    </Link>
                    <Link
                      href="/mes-documents"
                      className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-black text-slate-600 hover:bg-slate-50 transition"
                    >
                      <FileText size={15}/> Mes documents
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </ClientDashboardShell>
  );
}
