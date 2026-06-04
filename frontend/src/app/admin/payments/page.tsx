'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, FileText, RefreshCw, ShieldCheck } from 'lucide-react';
import { confirmPayment, getAdminPayments } from '@/features/payment/services/paymentService';
import type { Payment } from '@/features/payment/entities/payment';
import { formatCurrency } from '@/features/property/services/propertyService';

function statusLabel(status: string) {
  if (status === 'PENDING') return 'En attente';
  if (status === 'PROCESSING') return 'En traitement';
  if (status === 'SUCCESS') return 'Validé';
  if (status === 'FAILED') return 'Rejeté';
  return status;
}

function typeLabel(type: string) {
  if (type === 'INITIAL_FEES') return 'Paiement initial obligatoire';
  if (type === 'INSTALLMENT') return 'Mensualité / versement libre';
  if (type === 'CASH_PAYMENT') return 'Paiement cash';
  if (type === 'FINAL_PAYMENT') return 'Paiement final';
  if (type === 'ADVANCE') return 'Avance complémentaire';
  if (type === 'RESERVATION') return 'Réservation';
  return type;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setPayments(await getAdminPayments());
    } catch {
      setMessage('Impossible de charger les paiements.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function validate(reference: string) {
    if (!confirm('Confirmer ce paiement après vérification de la preuve ?')) return;
    try {
      await confirmPayment(reference);
      setMessage('Paiement validé. Le compte séquestre et le solde ont été mis à jour si nécessaire.');
      await load();
    } catch (error: any) {
      setMessage(error?.response?.data?.message || error?.response?.data || 'Impossible de valider le paiement.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-sankofa-navy">Paiements</h1>
          <p className="text-sm text-slate-500">Validation administrative des paiements cash et virements avec preuve.</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white">
          <RefreshCw size={16} /> {loading ? 'Chargement...' : 'Actualiser'}
        </button>
      </div>

      {message && <p className="rounded-xl bg-slate-50 p-4 text-sm font-bold text-sankofa-navy">{message}</p>}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="text-sankofa-green" />
          <h2 className="text-xl font-black">Paiements à contrôler</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="py-3">Référence</th>
                <th>Client</th>
                <th>Dossier / bien</th>
                <th>Type</th>
                <th>Moyen</th>
                <th>Montant</th>
                <th>Preuve</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && <tr><td colSpan={9} className="py-8 text-center text-slate-500">Aucun paiement.</td></tr>}
              {payments.map((p) => (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="py-4 font-black">{p.reference}</td>
                  <td><p className="font-bold">{p.clientName || '—'}</p><p className="text-xs text-slate-500">{p.clientEmail}</p></td>
                  <td><p className="font-bold">{p.propertyTitle || '—'}</p><p className="text-xs text-slate-500">{p.dossierReference || p.escrowReference || ''}</p></td>
                  <td>{typeLabel(p.paymentType)}</td>
                  <td>{p.paymentMethod}</td>
                  <td className="font-black text-sankofa-green">{formatCurrency(p.amount)}</td>
                  <td>
                    {p.proofUrl ? <a href={p.proofUrl} target="_blank" className="inline-flex items-center gap-1 text-xs font-black text-sankofa-green"><FileText size={14}/> Voir</a> : <span className="text-xs text-slate-400">—</span>}
                    {p.externalTransactionId && <p className="mt-1 text-xs text-slate-500">Ref : {p.externalTransactionId}</p>}
                  </td>
                  <td><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black">{statusLabel(p.status)}</span></td>
                  <td>
                    {p.status === 'SUCCESS' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600"><CheckCircle2 size={15}/> Validé</span>
                    ) : p.canConfirm ? (
                      <button onClick={() => validate(p.reference)} className="rounded-xl bg-sankofa-green px-3 py-2 text-xs font-black text-white">Valider</button>
                    ) : (
                      <span className="text-xs font-bold text-slate-500">{p.blockedReason || 'En attente API'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
