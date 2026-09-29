'use client';

import { useEffect, useState } from 'react';
import {
  Search, ShieldCheck, XCircle,
  CheckCircle2, Clock, Wallet, RefreshCw, TrendingUp
} from 'lucide-react';
import {
  getAdminPayments,
} from '@/features/payment/services/paymentService';
import { confirmPayment } from '@/features/payment/services/paymentService';
import type { Payment } from '@/features/payment/entities/payment';
import { formatCurrency } from '@/features/property/services/propertyService';

// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  if (status === 'PENDING')   return 'En attente';
  if (status === 'SUCCESS')   return 'Validé';
  if (status === 'REJECTED')  return 'Rejeté';
  if (status === 'CANCELLED') return 'Annulé';
  return status;
}

function statusClass(status: string) {
  if (status === 'SUCCESS')   return 'bg-emerald-50 text-emerald-700';
  if (status === 'REJECTED')  return 'bg-red-50 text-red-700';
  if (status === 'CANCELLED') return 'bg-slate-100 text-slate-500';
  return 'bg-amber-50 text-amber-700';
}

function statusIcon(status: string) {
  if (status === 'SUCCESS')   return <CheckCircle2 size={13} className="text-emerald-600"/>;
  if (status === 'REJECTED')  return <XCircle      size={13} className="text-red-500"/>;
  return                             <Clock        size={13} className="text-amber-500"/>;
}

function paymentMethodLabel(method: string) {
  const labels: Record<string, string> = {
    WAVE: 'Wave', ORANGE_MONEY: 'Orange Money',
    MTN_MONEY: 'MTN Money', MOOV_MONEY: 'Moov Money',
    BANK_TRANSFER: 'Virement', CASH: 'Cash',
  };
  return labels[method] || method;
}

// ── Composant ligne paiement ───────────────────────────────
function PaymentRow({
  payment,
  onValidate,
}: {
  payment: Payment;
  onValidate: (ref: string) => void;
}) {
  return (
    <tr className="border-b border-slate-50 hover:bg-slate-50 transition">
      <td className="px-5 py-4">
        <p className="text-xs font-black text-slate-400">{payment.reference}</p>
        <p className="font-black text-sankofa-navy">{payment.clientName || payment.clientEmail}</p>
        <p className="text-xs text-slate-500">{payment.clientEmail}</p>
      </td>
      <td className="px-5 py-4 text-sm text-slate-600">{payment.propertyTitle || '—'}</td>
      <td className="px-5 py-4 text-sm">{paymentMethodLabel(payment.paymentMethod)}</td>
      <td className="px-5 py-4 font-black text-sankofa-green">{formatCurrency(payment.amount)}</td>
      <td className="px-5 py-4">
        <span className={`flex w-max items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-black ${statusClass(payment.status)}`}>
          {statusIcon(payment.status)}
          {statusLabel(payment.status)}
        </span>
      </td>
      <td className="px-5 py-4">
        {payment.canConfirm ? (
          <button
            onClick={() => onValidate(payment.reference)}
            className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-black text-white hover:bg-emerald-700 transition"
          >
            <ShieldCheck size={12}/> Valider
          </button>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        )}
      </td>
    </tr>
  );
}

// ── Page principale ────────────────────────────────────────
export default function AdminPaymentsPage() {
  const [payments, setPayments]       = useState<Payment[]>([]);
  const [loading, setLoading]         = useState(true);
  const [message, setMessage]         = useState('');
  const [error, setError]             = useState('');
  const [search, setSearch]           = useState('');
  const [filterStatus, setFilterStatus] = useState('PENDING');

  function notify(text: string) {
    setMessage(text);
    setTimeout(() => setMessage(''), 3500);
  }

  function notifyError(text: string) {
    setError(text);
    setTimeout(() => setError(''), 4000);
  }

  async function load() {
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const data = await getAdminPayments();
      setPayments(data || []);
    } catch {
      notifyError('Impossible de charger les données. Vérifiez la connexion.');
    } finally {
      setLoading(false);
    }
  }

  async function handleValidate(ref: string) {
    if (!confirm(`Valider le paiement ${ref} ?`)) return;
    try {
      await confirmPayment(ref);
      notify(`Paiement ${ref} validé.`);
      await load();
    } catch {
      notifyError('Impossible de valider ce paiement.');
    }
  }

  useEffect(() => { load(); }, []);

  // ── Filtres ──
  const filtered = payments.filter(p => {
    const matchStatus = filterStatus === 'ALL' || p.status === filterStatus;
    const matchSearch = !search ||
      p.reference?.toLowerCase().includes(search.toLowerCase()) ||
      p.clientEmail?.toLowerCase().includes(search.toLowerCase()) ||
      p.clientName?.toLowerCase().includes(search.toLowerCase()) ||
      p.propertyTitle?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  // ── Stats ──
  const pendingCount   = payments.filter(p => p.status === 'PENDING').length;
  const validatedCount = payments.filter(p => p.status === 'SUCCESS').length;
  const totalValidated = payments
    .filter(p => p.status === 'SUCCESS')
    .reduce((s, p) => s + Number(p.amount || 0), 0);
  const totalPending   = payments
    .filter(p => p.status === 'PENDING')
    .reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Paiements</h1>
          <p className="mt-1 text-sm text-slate-500">
            Validation des paiements déclarés par les clients.
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white hover:opacity-90 transition"
        >
          <RefreshCw size={16}/> Actualiser
        </button>
      </div>

      {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">{message}</p>}
      {error   && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{error}</p>}

      {/* ── Stats globales ── */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'En attente',       value: `${pendingCount}`,           icon: Clock,       color: 'bg-amber-50 text-amber-600'     },
          { label: 'Validés',          value: `${validatedCount}`,         icon: CheckCircle2,color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Total validé',     value: formatCurrency(totalValidated),icon: Wallet,    color: 'bg-blue-50 text-sankofa-blue'   },
          { label: 'Montant en attente',value: formatCurrency(totalPending),icon: TrendingUp, color: 'bg-purple-50 text-purple-600'   },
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

      <div className="space-y-4">

          {/* Filtres + Recherche */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1">
              {[
                { key: 'PENDING',   label: 'En attente', count: pendingCount   },
                { key: 'SUCCESS',   label: 'Validés',    count: validatedCount },
                { key: 'ALL',       label: 'Tous',       count: payments.length},
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilterStatus(f.key)}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition ${
                    filterStatus === f.key
                      ? 'bg-sankofa-blue text-white'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {f.label}
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    filterStatus === f.key ? 'bg-white/20' : 'bg-slate-100'
                  }`}>
                    {f.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Search size={16} className="text-slate-400"/>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Référence, client, bien..."
                className="w-48 text-sm outline-none"
              />
            </div>
          </div>

          {/* Tableau */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {loading ? (
              <p className="p-8 text-center font-bold text-slate-400">Chargement...</p>
            ) : filtered.length === 0 ? (
              <p className="p-8 text-center font-bold text-slate-400">Aucun paiement dans cette catégorie.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-left text-xs text-slate-400">
                      <th className="px-5 py-3">Client</th>
                      <th className="px-5 py-3">Bien</th>
                      <th className="px-5 py-3">Moyen</th>
                      <th className="px-5 py-3">Montant</th>
                      <th className="px-5 py-3">Statut</th>
                      <th className="px-5 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(payment => (
                      <PaymentRow
                        key={payment.id}
                        payment={payment}
                        onValidate={handleValidate}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
      </div>
    </div>
  );
}