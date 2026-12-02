'use client';

import { useEffect, useState } from 'react';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import {
  Wallet, Users, TrendingUp, CreditCard,
  CheckCircle2, Clock, AlertCircle, PiggyBank
} from 'lucide-react';
import { getStoredUser } from '@/lib/auth';
import { api } from '@/lib/api';
import { formatCurrency } from '@/features/property/services/propertyService';

// ── Types ──────────────────────────────────────────────────
type EpargnePlan = {
  id: string;
  reference: string;
  groupName: string;
  propertyTitle: string;
  propertyCity?: string;
  targetAmount: number;
  savedAmount: number;
  monthlyContribution: number;
  membersCount: number;
  maxMembers: number;
  myRank: number;
  status: string;
  nextPaymentDate?: string;
};

type EpargnePayment = {
  id: string;
  reference: string;
  amount: number;
  paymentMethod: string;
  status: string;
  createdAt?: string;
};


// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  if (status === 'ACTIVE')    return 'Actif';
  if (status === 'COMPLETED') return 'Terminé';
  if (status === 'PAUSED')    return 'En pause';
  return status;
}

function statusClass(status: string) {
  if (status === 'ACTIVE' || status === 'VALIDATED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'PENDING')   return 'bg-amber-50 text-amber-700';
  if (status === 'PAUSED')    return 'bg-slate-100 text-slate-500';
  return 'bg-slate-100 text-slate-500';
}

function paymentMethodLabel(method: string) {
  if (method === 'WAVE')          return 'Wave';
  if (method === 'ORANGE_MONEY')  return 'Orange Money';
  if (method === 'MTN_MONEY')     return 'MTN Money';
  if (method === 'MOOV_MONEY')    return 'Moov Money';
  if (method === 'BANK_TRANSFER') return 'Virement bancaire';
  if (method === 'CASH')          return 'Cash';
  return method;
}

// ── Page principale ────────────────────────────────────────
export default function EpargnePierrePage() {
  const [plans, setPlans]             = useState<EpargnePlan[]>([]);
  const [payments, setPayments]       = useState<EpargnePayment[]>([]);
  const [loading, setLoading]         = useState(true);
  const [selected, setSelected]       = useState<EpargnePlan | null>(null);
  const [amount, setAmount]           = useState(0);
  const [method, setMethod]           = useState('WAVE');
  const [proofUrl, setProofUrl]       = useState('');
  const [message, setMessage]         = useState('');
  const [sending, setSending]         = useState(false);
  const [openGroups, setOpenGroups]   = useState<EpargnePlan[]>([]);
  const [joining, setJoining]         = useState('');

  async function loadAll() {
    const [plansRes, paymentsRes, openRes] = await Promise.all([
      api.get('/epargne-pierre/plans').catch(() => ({ data: [] })),
      api.get('/epargne-pierre/payments').catch(() => ({ data: [] })),
      api.get('/epargne-pierre/groups/open').catch(() => ({ data: [] })),
    ]);
    const p: EpargnePlan[] = plansRes.data || [];
    setPlans(p);
    setPayments(paymentsRes.data || []);
    const mine = new Set(p.map(x => x.id));
    setOpenGroups(((openRes.data || []) as EpargnePlan[]).filter(g => !mine.has(g.id)));
    setSelected(prev => p.find(x => x.id === prev?.id) || p[0] || null);
    setAmount(prev => prev || p[0]?.monthlyContribution || 0);
    setLoading(false);
  }

  async function joinGroup(id: string) {
    setJoining(id);
    setMessage('');
    try {
      await api.post(`/epargne-pierre/groups/${id}/join`);
      setMessage('Bienvenue dans le groupe ! Vous pouvez maintenant déclarer vos versements.');
      await loadAll();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setMessage(e.response?.data?.message || 'Impossible de rejoindre ce groupe pour le moment.');
    } finally {
      setJoining('');
    }
  }

  useEffect(() => {
    const user = getStoredUser();
    if (!user?.email) {
      window.location.href = '/login';
      return;
    }

    loadAll();
  }, []);

  async function submitPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || amount <= 0) {
      setMessage('Sélectionnez un plan et saisissez un montant valide.');
      return;
    }
    setSending(true);
    setMessage('');
    try {
      await api.post('/epargne-pierre/payments', {
        planId: selected.id,
        amount,
        paymentMethod: method,
        proofUrl: proofUrl || undefined,
      });
      setMessage('Versement déclaré avec succès. Il sera validé par l\'administration.');
      setProofUrl('');
      await loadAll();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setMessage(e.response?.data?.message || 'Le versement n\'a pas pu être enregistré. Réessayez ou contactez-nous.');
    } finally {
      setSending(false);
    }
  }

  // ── Calculs globaux ──
  const totalSaved   = plans.reduce((sum, p) => sum + p.savedAmount, 0);
  const totalTarget  = plans.reduce((sum, p) => sum + p.targetAmount, 0);
  const totalMonthly = plans.reduce((sum, p) => sum + p.monthlyContribution, 0);
  const globalPct    = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  if (loading) {
    return (
      <ClientDashboardShell title="Épargne Pierre">
        <div className="flex h-64 items-center justify-center">
          <p className="font-bold text-slate-400">Chargement de vos plans d'épargne...</p>
        </div>
      </ClientDashboardShell>
    );
  }

  return (
    <ClientDashboardShell title="Épargne Pierre">
      <div className="space-y-6">

        {/* ── Bannière explicative ── */}
        <div className="rounded-2xl bg-gradient-to-r from-sankofa-navy to-sankofa-blue p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15">
              <PiggyBank size={28}/>
            </div>
            <div>
              <h2 className="text-xl font-black">Épargne Pierre — Groupe sécurisé</h2>
              <p className="mt-1 text-sm text-white/75">
                Épargnez collectivement chaque mois avec un groupe sécurisé pour accéder progressivement à la propriété immobilière.
              </p>
            </div>
          </div>
        </div>

        {/* ── Cartes résumé ── */}
        <div className="grid gap-5 md:grid-cols-4">
          {[
            { label: 'Total épargné',       value: formatCurrency(totalSaved),   icon: Wallet,     color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Objectif total',      value: formatCurrency(totalTarget),  icon: TrendingUp, color: 'bg-blue-50 text-sankofa-blue'   },
            { label: 'Cotisation mensuelle',value: formatCurrency(totalMonthly), icon: CreditCard, color: 'bg-amber-50 text-amber-600'     },
            { label: 'Groupes actifs',      value: `${plans.length}`,            icon: Users,      color: 'bg-purple-50 text-purple-600'   },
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

        {/* ── Progression globale ── */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="font-black text-sankofa-navy">Progression globale de votre épargne</p>
            <p className="text-2xl font-black text-sankofa-green">{globalPct}%</p>
          </div>
          <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-3 rounded-full bg-sankofa-green transition-all duration-700"
              style={{ width: `${globalPct}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-slate-500">
            {formatCurrency(totalSaved)} épargnés sur {formatCurrency(totalTarget)}
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_380px]">

          {/* ── Plans d'épargne ── */}
          <div className="space-y-4">
            {openGroups.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-black text-sankofa-navy">Groupes ouverts</h2>
                <div className="mt-3 space-y-3">
                  {openGroups.map(g => (
                    <div key={g.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
                      <div>
                        <p className="font-black text-sankofa-navy">{g.groupName}</p>
                        <p className="text-sm text-slate-500">{g.propertyTitle} · {formatCurrency(g.monthlyContribution)} / mois · {g.membersCount}/{g.maxMembers} membres</p>
                      </div>
                      <button type="button" disabled={joining === g.id} onClick={() => joinGroup(g.id)} className="btn-primary disabled:opacity-60">
                        {joining === g.id ? 'Inscription...' : 'Rejoindre'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <h2 className="text-lg font-black text-sankofa-navy">Mes groupes d'épargne</h2>

            {plans.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <PiggyBank size={36} className="mx-auto text-slate-300 mb-3"/>
                <p className="font-bold text-slate-500">Aucun plan d'épargne actif.</p>
                <p className="mt-1 text-sm text-slate-400">
                  {openGroups.length ? 'Choisissez un groupe ci-dessous pour commencer à épargner.' : 'Aucun groupe ouvert pour le moment. Contactez-nous pour être informé du prochain.'}
                </p>
              </div>
            ) : (
              plans.map(plan => {
                const pct = plan.targetAmount > 0
                  ? Math.round((plan.savedAmount / plan.targetAmount) * 100)
                  : 0;
                const isSelected = selected?.id === plan.id;

                return (
                  <div
                    key={plan.id}
                    onClick={() => { setSelected(plan); setAmount(plan.monthlyContribution); }}
                    className={`cursor-pointer rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 ${
                      isSelected ? 'border-sankofa-green' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <p className="text-xs font-black text-slate-400">{plan.reference}</p>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-black ${statusClass(plan.status)}`}>
                            {statusLabel(plan.status)}
                          </span>
                        </div>
                        <h3 className="mt-1 text-lg font-black text-sankofa-navy">{plan.groupName}</h3>
                        <p className="text-sm text-slate-500">{plan.propertyTitle} · {plan.propertyCity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-sankofa-green">{formatCurrency(plan.savedAmount)}</p>
                        <p className="text-xs text-slate-400">sur {formatCurrency(plan.targetAmount)}</p>
                      </div>
                    </div>

                    {/* Barre de progression */}
                    <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-sankofa-green transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{pct}% atteint</p>

                    {/* Infos groupe */}
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      <div className="rounded-xl bg-slate-50 p-3 text-center">
                        <p className="text-xs text-slate-500">Cotisation</p>
                        <p className="font-black text-sankofa-navy text-sm">{formatCurrency(plan.monthlyContribution)}</p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3 text-center">
                        <p className="text-xs text-slate-500">Membres</p>
                        <p className="font-black text-sankofa-navy text-sm">{plan.membersCount}/{plan.maxMembers}</p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3 text-center">
                        <p className="text-xs text-slate-500">Mon rang</p>
                        <p className="font-black text-sankofa-navy text-sm">#{plan.myRank}</p>
                      </div>
                    </div>

                    {plan.nextPaymentDate && (
                      <p className="mt-3 flex items-center gap-2 text-xs font-bold text-amber-600">
                        <Clock size={13}/>
                        Prochain versement : {new Date(plan.nextPaymentDate).toLocaleDateString('fr-FR')}
                      </p>
                    )}
                  </div>
                );
              })
            )}

            {/* ── Historique des paiements ── */}
            {payments.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-black text-sankofa-navy">Historique de mes versements</h2>
                <div className="mt-4 space-y-3">
                  {payments.map(pay => (
                    <div key={pay.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
                      <div>
                        <p className="font-black text-sankofa-navy text-sm">{pay.reference}</p>
                        <p className="text-xs text-slate-500">
                          {paymentMethodLabel(pay.paymentMethod)}
                          {pay.createdAt && ` · ${new Date(pay.createdAt).toLocaleDateString('fr-FR')}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="font-black text-sankofa-green">{formatCurrency(pay.amount)}</p>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-black ${statusClass(pay.status)}`}>
                          {pay.status === 'VALIDATED' ? (
                            <span className="flex items-center gap-1"><CheckCircle2 size={11}/> Validé</span>
                          ) : (
                            <span className="flex items-center gap-1"><Clock size={11}/> En attente</span>
                          )}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Déclarer un versement ── */}
          <aside className="h-max rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-black text-sankofa-navy">Déclarer un versement</h2>
            <p className="mt-2 text-sm text-slate-500">
              Déclarez votre cotisation mensuelle. L'administration validera après vérification.
            </p>

            <form onSubmit={submitPayment} className="mt-5 space-y-4">
              <label className="block">
                <span className="text-sm font-bold text-slate-600">Groupe d'épargne</span>
                <select
                  value={selected?.id || ''}
                  onChange={e => {
                    const plan = plans.find(p => p.id === e.target.value);
                    setSelected(plan || null);
                    setAmount(plan?.monthlyContribution || 0);
                  }}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
                >
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>{p.groupName} — {p.reference}</option>
                  ))}
                </select>
              </label>

              {selected && (
                <div className="rounded-xl bg-slate-50 p-3 text-sm">
                  <p className="font-black text-sankofa-navy">{selected.propertyTitle}</p>
                  <p className="text-slate-500 mt-1">Cotisation suggérée : <b>{formatCurrency(selected.monthlyContribution)}</b></p>
                </div>
              )}

              <label className="block">
                <span className="text-sm font-bold text-slate-600">Montant versé (FCFA)</span>
                <input
                  type="number"
                  min={0}
                  value={amount}
                  onChange={e => setAmount(Number(e.target.value))}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
                />
              </label>

              <label className="block">
                <span className="text-sm font-bold text-slate-600">Moyen de paiement</span>
                <select
                  value={method}
                  onChange={e => setMethod(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
                >
                  <option value="WAVE">Wave</option>
                  <option value="ORANGE_MONEY">Orange Money</option>
                  <option value="MTN_MONEY">MTN Money</option>
                  <option value="MOOV_MONEY">Moov Money</option>
                  <option value="BANK_TRANSFER">Virement bancaire</option>
                  <option value="CASH">Cash</option>
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-bold text-slate-600">Preuve de paiement (lien ou référence)</span>
                <input
                  value={proofUrl}
                  onChange={e => setProofUrl(e.target.value)}
                  placeholder="Ex: WAVE-12345 ou URL du reçu"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
                />
              </label>

              <button
                type="submit"
                disabled={sending || !selected}
                className="btn-primary w-full disabled:opacity-60"
              >
                <CreditCard size={18} className="mr-2 inline"/>
                {sending ? 'Envoi en cours...' : 'Envoyer à l\'administration'}
              </button>

              {message && (
                <p className={`rounded-xl p-3 text-sm font-bold ${
                  message.includes('succès') || message.includes('localement')
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-red-50 text-red-700'
                }`}>
                  {message}
                </p>
              )}

              <p className="text-xs text-slate-400 text-center">
                Le client ne valide jamais son propre paiement.
                La validation est faite par l'administration.
              </p>
            </form>
          </aside>
        </div>

      </div>
    </ClientDashboardShell>
  );
}