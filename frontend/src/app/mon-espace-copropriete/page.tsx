'use client';

import { useEffect, useState } from 'react';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import {
  Users, CreditCard, FileText, Building2,
  CheckCircle2, Clock, AlertCircle
} from 'lucide-react';
import { getStoredUser } from '@/lib/auth';
import { formatCurrency } from '@/features/property/services/propertyService';
import {
  getOwnerDashboard, declareCoproPayment,
  type CoproFundCallLine, type CoproOwnerDashboard, type CoproPayment, type CoproprieteLot,
} from '@/features/copropriete/services/coproprieteService';

type CoproMembership = {
  id: string;
  coproprieteId: string;
  coproprieteNom: string;
  sharePercentage: number;
  unitNumbers: string[];
  outstandingCharges: number;
  lots: CoproprieteLot[];
  fundCallLines: CoproFundCallLine[];
};

// ── Utilitaires ────────────────────────────────────────────
function paymentStatusLabel(status: string) {
  if (status === 'VALIDATED') return 'Payé';
  if (status === 'PENDING') return 'En attente';
  if (status === 'REJECTED') return 'Rejeté';
  return status;
}

function paymentStatusClass(status: string) {
  if (status === 'VALIDATED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'REJECTED') return 'bg-red-50 text-red-700';
  return 'bg-amber-50 text-amber-700';
}

function paymentStatusIcon(status: string) {
  if (status === 'VALIDATED') return <CheckCircle2 size={13} className="text-emerald-600"/>;
  if (status === 'REJECTED') return <AlertCircle size={13} className="text-red-500"/>;
  return                           <Clock        size={13} className="text-amber-500"/>;
}

// ── Page principale ────────────────────────────────────────
export default function MonEspaceCopropriétéPage() {
  const [memberships, setMemberships] = useState<CoproMembership[]>([]);
  const [payments, setPayments]       = useState<CoproPayment[]>([]);
  const [loading, setLoading]         = useState(true);
  const [message, setMessage]         = useState('');
  const [error, setError]             = useState('');
  const [payMethod, setPayMethod]     = useState('WAVE');
  const [paying, setPaying]           = useState<string | null>(null);
  const [selected, setSelected]       = useState<CoproMembership | null>(null);
  const [totals, setTotals]           = useState({ paid: 0, remaining: 0 });

  function applyDashboard(data: CoproOwnerDashboard) {
    const grouped = new Map<string, CoproMembership>();
    data.lots.forEach(lot => {
      let membership = grouped.get(lot.coproprieteId);
      if (!membership) {
        membership = {
          id: lot.coproprieteId,
          coproprieteId: lot.coproprieteId,
          coproprieteNom: lot.coproprieteName,
          sharePercentage: 0,
          unitNumbers: [],
          outstandingCharges: 0,
          lots: [],
          fundCallLines: [],
        };
        grouped.set(lot.coproprieteId, membership);
      }
      membership.lots.push(lot);
      membership.sharePercentage += Number(lot.quotePart || 0);
      membership.unitNumbers.push(lot.lotReference);
    });

    data.fundCalls.forEach(line => {
      const membership = Array.from(grouped.values()).find(item =>
        item.lots.some(lot => lot.lotReference === line.lotReference && (!line.ownerEmail || lot.ownerEmail === line.ownerEmail))
      );
      if (membership) {
        membership.fundCallLines.push(line);
        membership.outstandingCharges += Number(line.remainingAmount || 0);
      }
    });

    const nextMemberships = Array.from(grouped.values());
    setMemberships(nextMemberships);
    setSelected(current => nextMemberships.find(item => item.id === current?.id) || nextMemberships[0] || null);
    setPayments(data.payments || []);
    setTotals({ paid: Number(data.totalPaid || 0), remaining: Number(data.totalRemaining || 0) });
  }

  function notify(text: string) {
    setMessage(text);
    setTimeout(() => setMessage(''), 3500);
  }

  function notifyError(text: string) {
    setError(text);
    setTimeout(() => setError(''), 4000);
  }

  useEffect(() => {
    const user = getStoredUser();
    if (!user?.email) {
      window.location.href = '/login';
      return;
    }

    getOwnerDashboard(user.email).then(applyDashboard).catch(() => {
      notifyError('Impossible de charger vos données de copropriété.');
    }).finally(() => setLoading(false));
  }, []);

  async function handlePay() {
    const line = selected?.fundCallLines.find(item => Number(item.remainingAmount) > 0);
    if (!selected || !line) {
      notifyError('Aucune charge en attente pour cette copropriété.');
      return;
    }
    const lot = selected.lots.find(item => item.lotReference === line.lotReference);
    setPaying(line.id);
    try {
      await declareCoproPayment({
        fundCallLineId: line.id,
        coproprieteId: selected.coproprieteId,
        lotId: lot?.id,
        ownerId: lot?.ownerId || undefined,
        amount: Number(line.remainingAmount),
        paymentMethod: payMethod,
      });
      notify('Paiement déclaré. Il sera validé par l\'administration.');
      const user = getStoredUser();
      if (user?.email) {
        const dashboard = await getOwnerDashboard(user.email);
        applyDashboard(dashboard);
      }
    } catch {
      notifyError('Impossible de déclarer ce paiement.');
    } finally {
      setPaying(null);
    }
  }

  // ── Stats ──
  const totalShares    = memberships.reduce((s, m) => s + Number(m.sharePercentage || 0), 0);
  const totalOutstanding = totals.remaining;
  const totalPaid = totals.paid;

  if (loading) {
    return (
      <ClientDashboardShell title="Mon espace copropriété">
        <div className="flex h-64 items-center justify-center">
          <p className="font-bold text-slate-400">Chargement de vos copropriétés...</p>
        </div>
      </ClientDashboardShell>
    );
  }

  return (
    <ClientDashboardShell title="Mon espace copropriété">
      <div className="space-y-6">

        {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">✅ {message}</p>}
        {error   && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">❌ {error}</p>}

        {/* ── Stats ── */}
        <div className="grid gap-5 md:grid-cols-4">
          {[
            { label: 'Copropriétés',      value: `${memberships.length}`,    icon: Building2,  color: 'bg-blue-50 text-sankofa-blue'   },
            { label: 'Quote-part totale', value: `${totalShares.toFixed(2)}%`,icon: Users,     color: 'bg-purple-50 text-purple-600'   },
            { label: 'Total payé',        value: formatCurrency(totalPaid),   icon: CheckCircle2,color:'bg-emerald-50 text-emerald-600' },
            { label: 'Charges en attente',value: formatCurrency(totalOutstanding), icon: Clock, color: totalOutstanding > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400' },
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

        {/* ── Aucune copropriété ── */}
        {memberships.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Building2 size={36} className="mx-auto text-slate-300 mb-3"/>
            <p className="font-bold text-slate-500">Vous n'êtes membre d'aucune copropriété.</p>
            <p className="mt-1 text-sm text-slate-400">
              Parcourez la marketplace pour découvrir nos biens en copropriété.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-[1fr_380px]">

            {/* ── Mes copropriétés ── */}
            <div className="space-y-4">
              <h2 className="text-lg font-black text-sankofa-navy">Mes copropriétés</h2>
              {memberships.map(m => (
                <div
                  key={m.id}
                  onClick={() => setSelected(m)}
                  className={`cursor-pointer rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 ${
                    selected?.id === m.id ? 'border-sankofa-green' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-black text-sankofa-navy">{m.coproprieteNom}</h3>
                      <p className="text-sm text-slate-500">
                        {m.lots.length} lot{m.lots.length > 1 ? 's' : ''}
                      </p>
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        <div className="rounded-xl bg-slate-50 p-2.5 text-center">
                          <p className="text-xs text-slate-400">Quote-part</p>
                          <p className="font-black text-sankofa-navy">{m.sharePercentage}%</p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-2.5 text-center">
                          <p className="text-xs text-slate-400">Lots</p>
                          <p className="font-black text-sankofa-navy">{m.unitNumbers.join(', ') || '—'}</p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-2.5 text-center">
                          <p className="text-xs text-slate-400">Charges dues</p>
                          <p className={`font-black ${Number(m.outstandingCharges) > 0 ? 'text-sankofa-red' : 'text-emerald-600'}`}>
                            {formatCurrency(m.outstandingCharges)}
                          </p>
                        </div>
                      </div>
                    </div>
                    {Number(m.outstandingCharges) > 0 && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-black text-amber-700">
                        <AlertCircle size={11} className="mr-1 inline"/>
                        Charges dues
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {/* ── Historique paiements ── */}
              {payments.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="text-lg font-black text-sankofa-navy">
                    <FileText size={18} className="mr-2 inline text-sankofa-blue"/>
                    Historique des charges
                  </h2>
                  <div className="mt-4 space-y-3">
                    {payments.map(p => (
                      <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
                        <div>
                          <p className="font-black text-sankofa-navy text-sm">{p.reference}</p>
                          <p className="text-xs text-slate-500">
                            {p.coproprieteName}{p.lotReference ? ` · Lot ${p.lotReference}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <p className="font-black text-sankofa-green">{formatCurrency(p.amount)}</p>
                          <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black ${paymentStatusClass(p.status)}`}>
                            {paymentStatusIcon(p.status)}
                            {paymentStatusLabel(p.status)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Payer une charge ── */}
            <aside className="h-max rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-black text-sankofa-navy">
                <CreditCard size={18} className="mr-2 inline text-sankofa-blue"/>
                Payer une charge
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Déclarez votre paiement de charges. Il sera validé par l'administration.
              </p>

              <div className="mt-5 space-y-4">
                <label className="block">
                  <span className="text-sm font-bold text-slate-600">Copropriété</span>
                  <select
                    value={selected?.id || ''}
                    onChange={e => {
                      const m = memberships.find(x => x.id === e.target.value);
                      setSelected(m || null);
                    }}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
                  >
                    {memberships.map(m => (
                      <option key={m.id} value={m.id}>{m.coproprieteNom}</option>
                    ))}
                  </select>
                </label>

                {selected && Number(selected.outstandingCharges) > 0 && (
                  <div className="rounded-xl bg-amber-50 p-3 text-sm">
                    <p className="font-black text-amber-700">
                      <AlertCircle size={13} className="mr-1 inline"/>
                      Charges dues : {formatCurrency(selected.outstandingCharges)}
                    </p>
                  </div>
                )}

                <label className="block">
                  <span className="text-sm font-bold text-slate-600">Moyen de paiement</span>
                  <select
                    value={payMethod}
                    onChange={e => setPayMethod(e.target.value)}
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

                <button
                  onClick={() => {
                    handlePay();
                  }}
                  disabled={Boolean(paying) || !selected || !selected.fundCallLines.some(line => Number(line.remainingAmount) > 0)}
                  className="btn-primary w-full disabled:opacity-60"
                >
                  <CreditCard size={18} className="mr-2 inline"/>
                  {paying ? 'Traitement...' : 'Déclarer le paiement'}
                </button>

                <p className="text-xs text-slate-400 text-center">
                  Le paiement sera confirmé par l'administration après vérification.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </ClientDashboardShell>
  );
}