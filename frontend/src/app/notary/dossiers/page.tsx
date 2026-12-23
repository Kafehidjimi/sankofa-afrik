'use client';
import { openProtectedFile } from '@/lib/api';

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import {
  listMyNotaryDossiers,
  notaryContractPdfUrl,
  signNotaryAssignment,
  type NotaryAssignment,
} from '@/features/notary/services/notaryService';

function assignmentStatusLabel(status: string) {
  if (status === 'ASSIGNED') return 'Affecté';
  if (status === 'UNDER_REVIEW') return 'En revue';
  if (status === 'COMPLEMENT_REQUESTED') return 'Complément demandé';
  if (status === 'APPOINTMENT_SCHEDULED') return 'RDV planifié';
  if (status === 'SIGNED') return 'Signé';
  if (status === 'COMPLETED') return 'Terminé';
  if (status === 'CANCELLED') return 'Annulé';
  return status;
}

function formatFcfa(value?: number | null) {
  return `${Number(value || 0).toLocaleString('fr-FR')} FCFA`;
}

export default function NotaryDossiersPage() {
  const [dossiers, setDossiers] = useState<NotaryAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState<NotaryAssignment | null>(null);
  const [form, setForm] = useState({
    finalSaleAmount: '',
    notaryFees: '0',
    registrationFees: '0',
    observations: '',
  });

  async function load() {
    try {
      setLoading(true);
      const raw = localStorage.getItem('sankofa_user');
      if (!raw) return;
      const user = JSON.parse(raw);
      const data = await listMyNotaryDossiers(user.email);
      setDossiers(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const finalTotal = useMemo(() => {
    const sale = Number(form.finalSaleAmount || 0);
    const notary = Number(form.notaryFees || 0);
    const registration = Number(form.registrationFees || 0);
    return sale + notary + registration;
  }, [form]);

  function openSignatureModal(item: NotaryAssignment) {
    setSelected(item);
    setForm({
      finalSaleAmount: String(item.finalSaleAmount || item.totalAmount || ''),
      notaryFees: String(item.notaryFees || 0),
      registrationFees: String(item.registrationFees || 0),
      observations: item.signatureObservations || '',
    });
  }

  async function handleSign() {
    if (!selected) return;

    const finalSaleAmount = Number(form.finalSaleAmount);
    const notaryFees = Number(form.notaryFees || 0);
    const registrationFees = Number(form.registrationFees || 0);

    if (!finalSaleAmount || finalSaleAmount <= 0) {
      setMessage('Le montant de vente final est obligatoire avant signature.');
      return;
    }

    if (!confirm('Confirmer la génération du contrat et la signature du dossier ?')) return;

    try {
      await signNotaryAssignment(selected.id, {
        finalSaleAmount,
        notaryFees,
        registrationFees,
        observations: form.observations,
      });
      setMessage('Dossier signé. Le contrat PDF est disponible et le paiement final est débloqué côté client.');
      setSelected(null);
      await load();
    } catch (error: any) {
      setMessage(error?.response?.data?.message || error?.response?.data || 'Impossible de signer le dossier.');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-sankofa-navy">Dossiers à traiter</h1>
        <p className="text-slate-500">Liste des dossiers clients affectés.</p>
      </div>

      {message && (
        <div className="rounded-xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">
          {message}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="px-6 py-4 text-left">Client</th>
                <th className="px-6 py-4 text-left">Bien</th>
                <th className="px-6 py-4 text-left">Montant</th>
                <th className="px-6 py-4 text-left">Payé</th>
                <th className="px-6 py-4 text-left">Reste</th>
                <th className="px-6 py-4 text-left">Statut</th>
                <th className="px-6 py-4 text-left">Contrat</th>
                <th className="px-6 py-4 text-left">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="p-6">Chargement...</td></tr>
              ) : dossiers.length === 0 ? (
                <tr><td colSpan={8} className="p-6">Aucun dossier affecté.</td></tr>
              ) : (
                dossiers.map((item) => (
                  <tr key={item.id} className="border-b last:border-0">
                    <td className="px-6 py-4">
                      <div className="font-black">{item.clientName}</div>
                      <div className="text-sm text-slate-500">{item.clientEmail}</div>
                    </td>
                    <td className="px-6 py-4">{item.propertyTitle}</td>
                    <td className="px-6 py-4 font-black">{formatFcfa(item.finalSaleAmount || item.totalAmount)}</td>
                    <td className="px-6 py-4">{formatFcfa(item.paidAmount)}</td>
                    <td className="px-6 py-4 font-black text-sankofa-green">
                      {item.finalAmountDue ? formatFcfa(item.remainingAmount) : 'À préciser'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">
                        {assignmentStatusLabel(item.assignmentStatus)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {item.contractReference ? (
                        <a
                          href={notaryContractPdfUrl(item.id)} onClick={(e) => { e.preventDefault(); openProtectedFile(notaryContractPdfUrl(item.id)); }}
                          target="_blank"
                          className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-black text-sankofa-blue"
                        >
                          <FileText size={14} /> PDF
                        </a>
                      ) : (
                        <span className="text-slate-400">Non généré</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {item.assignmentStatus === 'SIGNED' || item.assignmentStatus === 'COMPLETED' ? (
                        <span className="inline-flex items-center gap-1 text-sm font-black text-emerald-600">
                          <CheckCircle2 size={16} /> Signé
                        </span>
                      ) : (
                        <button
                          onClick={() => openSignatureModal(item)}
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-black text-white hover:bg-emerald-700"
                        >
                          Préparer contrat
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-2xl font-black text-sankofa-navy">Préparer le contrat</h2>
            <p className="mt-1 text-sm text-slate-500">
              Le montant final doit être validé avant signature et génération du contrat PDF.
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <label className="text-sm font-bold">
                Montant de vente final
                <input
                  type="number"
                  value={form.finalSaleAmount}
                  onChange={(e) => setForm({ ...form, finalSaleAmount: e.target.value })}
                  className="input mt-2"
                />
              </label>

              <label className="text-sm font-bold">
                Frais de notaire
                <input
                  type="number"
                  value={form.notaryFees}
                  onChange={(e) => setForm({ ...form, notaryFees: e.target.value })}
                  className="input mt-2"
                />
              </label>

              <label className="text-sm font-bold">
                Frais d'enregistrement
                <input
                  type="number"
                  value={form.registrationFees}
                  onChange={(e) => setForm({ ...form, registrationFees: e.target.value })}
                  className="input mt-2"
                />
              </label>
            </div>

            <label className="mt-4 block text-sm font-bold">
              Observations du notaire
              <textarea
                value={form.observations}
                onChange={(e) => setForm({ ...form, observations: e.target.value })}
                rows={4}
                placeholder="Ex : dossier complet, signature effectuée en présence des parties..."
                className="input mt-2"
              />
            </label>

            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">
              <p className="font-black text-sankofa-navy">Synthèse financière</p>
              <p>Montant global : <strong>{formatFcfa(finalTotal)}</strong></p>
              <p>Montant déjà payé : <strong>{formatFcfa(selected.paidAmount)}</strong></p>
              <p>Solde estimé : <strong>{formatFcfa(finalTotal - Number(selected.paidAmount || 0))}</strong></p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setSelected(null)}
                className="rounded-xl border px-4 py-2 font-black"
              >
                Annuler
              </button>

              <button
                onClick={handleSign}
                className="rounded-xl bg-emerald-600 px-4 py-2 font-black text-white"
              >
                Générer contrat et signer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
