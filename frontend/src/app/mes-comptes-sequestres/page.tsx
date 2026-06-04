'use client';

import { useEffect, useMemo, useState } from 'react';
import { CreditCard, LockKeyhole, ReceiptText } from 'lucide-react';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import { getStoredUser } from '@/lib/auth';
import { createEscrowPayment, getMyEscrowAccounts } from '@/features/acquisition/services/acquisitionService';
import type { EscrowAccount } from '@/features/acquisition/entities/acquisition';
import { formatCurrency } from '@/features/property/services/propertyService';

function progress(e: EscrowAccount) {
  if (!e.totalExpectedAmount) return 0;
  return Math.min(100, Math.round((e.totalPaidAmount / e.totalExpectedAmount) * 100));
}

function escrowStatusLabel(status: string) {
  if (status === 'SOLDE_A_ZERO') return 'SOLDÉ';
  if (status === 'EN_COURS' || status === 'FONDS_EN_SEQUESTRE') return 'EN COURS';
  if (status === 'CLOTURE') return 'CLÔTURÉ';
  return status.replaceAll('_', ' ');
}

export default function MyEscrowAccountsPage() {
  const [accounts, setAccounts] = useState<EscrowAccount[]>([]);
  const [email, setEmail] = useState('');
  const [selectedPurchaseId, setSelectedPurchaseId] = useState('');
  const [amount, setAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('WAVE');
  const [paymentType, setPaymentType] = useState('INSTALLMENT');
  const [proofUrl, setProofUrl] = useState('');
  const [externalTransactionId, setExternalTransactionId] = useState('');
  const [message, setMessage] = useState('');

  const selectedAccount = useMemo(
    () => accounts.find((a) => a.purchaseId === selectedPurchaseId),
    [accounts, selectedPurchaseId]
  );

  async function refresh(currentEmail: string) {
    setAccounts(await getMyEscrowAccounts(currentEmail));
  }

  useEffect(() => {
    const u = getStoredUser();
    if (!u?.email) { window.location.href = '/login'; return; }
    setEmail(u.email);
    refresh(u.email).catch(() => setAccounts([]));
  }, []);

  async function submitPayment() {
    if (!email || !selectedPurchaseId || amount <= 0) {
      setMessage('Sélectionnez un compte séquestre et saisissez un montant valide.');
      return;
    }
    try {
      const result = await createEscrowPayment({
        purchaseId: selectedPurchaseId,
        userEmail: email,
        amount,
        paymentMethod,
        paymentType,
        proofUrl: proofUrl || undefined,
        externalTransactionId: externalTransactionId || undefined,
      });
      setMessage(`Versement envoyé à l’administration pour vérification. Référence : ${result.paymentReference}`);
      await refresh(email);
      setAmount(0);
      setProofUrl('');
      setExternalTransactionId('');
    } catch (error: any) {
      setMessage(error?.response?.data?.message || error?.response?.data || 'Impossible d’enregistrer le versement.');
    }
  }

  return (
    <ClientDashboardShell title="Mes comptes séquestres">
      <div className="grid gap-6 xl:grid-cols-[1fr_410px]">
        <section className="space-y-4">
          {accounts.length === 0 && <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">Aucun compte séquestre pour le moment.</div>}
          {accounts.map((e) => {
            const pct = progress(e);
            return (
              <div key={e.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex gap-3">
                    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-sankofa-green"><LockKeyhole /></div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">{e.escrowReference} · {e.dossierReference}</p>
                      <h2 className="text-xl font-black">{e.propertyTitle}</h2>
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-black ${e.status === 'SOLDE_A_ZERO' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-sankofa-navy'}`}>{escrowStatusLabel(e.status)}</span>
                </div>
                <div className="mt-5 grid gap-3 md:grid-cols-4">
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Prix total du bien</p><p className="font-black">{formatCurrency(e.totalExpectedAmount)}</p></div>
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Déjà payé</p><p className="font-black text-sankofa-green">{formatCurrency(e.totalPaidAmount)}</p></div>
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Frais dossier/notaire réglés</p><p className="font-black">{formatCurrency(e.feesPaidAmount)}</p></div>
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Reste à payer</p><p className="font-black text-sankofa-red">{formatCurrency(e.remainingAmount)}</p></div>
                </div>
                <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-sankofa-green" style={{ width: `${pct}%` }} /></div>
                <p className="mt-2 text-sm font-bold text-slate-500">Progression : {pct}%</p>
              </div>
            );
          })}
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
          <div className="flex items-center gap-2"><ReceiptText className="text-sankofa-green"/><h2 className="text-lg font-black">Déclarer un versement</h2></div>
          <p className="mt-2 text-sm text-slate-500">Le client déclare le versement. L’administration valide après contrôle de la preuve, sauf paiement API automatisé.</p>
          <div className="mt-5 space-y-4">
            <label className="block"><span className="text-sm font-bold text-slate-600">Compte séquestre</span><select value={selectedPurchaseId} onChange={e=>setSelectedPurchaseId(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"><option value="">Sélectionner</option>{accounts.map(e=><option key={e.id} value={e.purchaseId}>{e.escrowReference} — {e.propertyTitle}</option>)}</select></label>

            {selectedAccount && (
              <div className="rounded-2xl bg-slate-50 p-4 text-sm">
                <p className="font-black text-sankofa-navy">{selectedAccount.propertyTitle}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <p>Prix total<br/><b>{formatCurrency(selectedAccount.totalExpectedAmount)}</b></p>
                  <p>Déjà payé<br/><b className="text-sankofa-green">{formatCurrency(selectedAccount.totalPaidAmount)}</b></p>
                  <p>Reste<br/><b className="text-sankofa-red">{formatCurrency(selectedAccount.remainingAmount)}</b></p>
                  <p>Statut<br/><b>{escrowStatusLabel(selectedAccount.status)}</b></p>
                </div>
              </div>
            )}

            <label className="block"><span className="text-sm font-bold text-slate-600">Montant versé</span><input type="number" value={amount} onChange={e=>setAmount(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold" /></label>
            <label className="block"><span className="text-sm font-bold text-slate-600">Type paiement</span><select value={paymentType} onChange={e=>setPaymentType(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"><option value="INSTALLMENT">Mensualité / versement libre</option><option value="CASH_PAYMENT">Paiement cash</option><option value="FINAL_PAYMENT">Paiement final</option><option value="ADVANCE">Avance complémentaire</option></select></label>
            <label className="block"><span className="text-sm font-bold text-slate-600">Moyen</span><select value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"><option value="WAVE">Wave</option><option value="ORANGE_MONEY">Orange Money</option><option value="MTN_MONEY">MTN Money</option><option value="MOOV_MONEY">Moov Money</option><option value="BANK_TRANSFER">Virement bancaire</option><option value="CASH">Cash</option></select></label>
            <label className="block"><span className="text-sm font-bold text-slate-600">Référence transaction / reçu</span><input value={externalTransactionId} onChange={e=>setExternalTransactionId(e.target.value)} placeholder="Ex : WAVE-12345, reçu caisse..." className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold" /></label>
            <label className="block"><span className="text-sm font-bold text-slate-600">Lien preuve de paiement</span><input value={proofUrl} onChange={e=>setProofUrl(e.target.value)} placeholder="URL du reçu ou justificatif" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold" /></label>
            <button onClick={submitPayment} className="btn-primary w-full"><CreditCard size={18}/> Envoyer à l’administration</button>
            {message && <p className="rounded-xl bg-slate-50 p-3 text-sm font-bold text-sankofa-navy">{message}</p>}
          </div>
        </aside>
      </div>
    </ClientDashboardShell>
  );
}
