'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Clock3, FileText } from 'lucide-react';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import { getStoredUser } from '@/lib/auth';
import { getMyPayments } from '@/features/payment/services/paymentService';
import type { Payment } from '@/features/payment/entities/payment';
import { formatCurrency } from '@/features/property/services/propertyService';

function paymentTypeLabel(type: string) {
  if (type === 'RESERVATION') return 'Réservation';
  if (type === 'PURCHASE') return 'Achat';
  if (type === 'INITIAL_FEES') return 'Paiement initial';
  if (type === 'INSTALLMENT') return 'Mensualité / versement libre';
  if (type === 'CASH_PAYMENT') return 'Paiement cash';
  if (type === 'FINAL_PAYMENT') return 'Paiement final';
  if (type === 'ADVANCE') return 'Avance complémentaire';
  return type;
}

function paymentStatusLabel(status: string) {
  if (status === 'PENDING') return 'En attente admin';
  if (status === 'PROCESSING') return 'En traitement';
  if (status === 'SUCCESS') return 'Validé';
  if (status === 'FAILED') return 'Rejeté';
  if (status === 'CANCELLED') return 'Annulé';
  if (status === 'REFUNDED') return 'Remboursé';
  return status;
}

export default function MyPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    const u = getStoredUser();
    if (!u?.email) {
      window.location.href = '/login';
      return;
    }
    getMyPayments(u.email).then(setPayments).catch(() => setPayments([]));
  }, []);

  return (
    <ClientDashboardShell title="Mes paiements">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-black">Historique des paiements</h2>
        <p className="mt-1 text-sm text-slate-500">
          Vous suivez ici vos demandes de paiement. La validation est faite par l’administration après vérification de la preuve, ou automatiquement par l’API Mobile Money lorsqu’elle sera branchée.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="py-3">Référence</th>
                <th>Dossier / bien</th>
                <th>Type</th>
                <th>Moyen</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Preuve</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">Aucun paiement enregistré.</td>
                </tr>
              )}

              {payments.map((p) => (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="py-4 font-black">{p.reference}</td>
                  <td>
                    <p className="font-bold">{p.propertyTitle || '—'}</p>
                    <p className="text-xs text-slate-500">{p.dossierReference || p.escrowReference || ''}</p>
                  </td>
                  <td>{paymentTypeLabel(p.paymentType)}</td>
                  <td>{p.paymentMethod}</td>
                  <td className="font-black text-sankofa-green">{formatCurrency(p.amount)}</td>
                  <td>
                    {p.status === 'SUCCESS' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">
                        <CheckCircle2 size={14} /> {paymentStatusLabel(p.status)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">
                        <Clock3 size={14} /> {paymentStatusLabel(p.status)}
                      </span>
                    )}
                  </td>
                  <td>
                    {p.proofUrl ? (
                      <a href={p.proofUrl} target="_blank" className="inline-flex items-center gap-1 text-xs font-black text-sankofa-green">
                        <FileText size={14} /> Voir
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ClientDashboardShell>
  );
}
