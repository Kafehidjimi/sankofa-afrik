'use client';
import { openProtectedFile } from '@/lib/api';

import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, PenLine } from 'lucide-react';
import { getStoredUser } from '@/lib/auth';
import { listMyNotaryDossiers, type NotaryAssignment } from '@/features/notary/services/notaryService';
import { documentsByPurchase, generateContract, legalDocumentPdfUrl, signLegalDocument, type LegalDocument } from '@/features/legal/services/legalService';

const CONTRACT_READY_PURCHASE_STATUSES = new Set([
  'DOSSIER_VALIDE',
  'PRET_SIGNATURE',
  'SIGNED',
  'SOLDE_A_ZERO',
  'COMPLETED',
]);

const SIGNED_ASSIGNMENT_STATUSES = new Set(['SIGNED', 'COMPLETED']);

function canGenerateContract(dossier: NotaryAssignment) {
  return CONTRACT_READY_PURCHASE_STATUSES.has(dossier.purchaseStatus) || SIGNED_ASSIGNMENT_STATUSES.has(dossier.assignmentStatus);
}

function contractBlockedReason(dossier: NotaryAssignment) {
  if (dossier.purchaseStatus === 'AFFECTE_NOTAIRE') return 'Dossier affecté : faire d’abord la vérification/validation notaire.';
  if (dossier.purchaseStatus === 'PAIEMENT_INITIAL_VALIDE') return 'Paiement initial validé : dossier à valider par le notaire avant contrat.';
  return `Contrat indisponible pour le statut ${dossier.purchaseStatus}.`;
}

export default function NotaryContractsPage() {
  const [dossiers, setDossiers] = useState<NotaryAssignment[]>([]);
  const [documents, setDocuments] = useState<Record<string, LegalDocument[]>>({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function load() {
    const user = getStoredUser();
    if (!user?.email) return;
    const data = await listMyNotaryDossiers(user.email).catch(() => []);
    setDossiers(data);
    const pairs = await Promise.all(data.map(async (d) => [d.purchaseId, await documentsByPurchase(d.purchaseId).catch(() => [])] as const));
    setDocuments(Object.fromEntries(pairs));
  }

  useEffect(() => { load(); }, []);

  async function handleGenerate(dossier: NotaryAssignment) {
    setMessage('');
    setError('');
    if (!canGenerateContract(dossier)) {
      setError(contractBlockedReason(dossier));
      return;
    }
    try {
      await generateContract(dossier.id, dossier.signatureObservations || undefined);
      setMessage('Contrat généré. Les signatures client, notaire et Sankofa sont maintenant attendues.');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.response?.data || 'Impossible de générer le contrat pour ce dossier.');
    }
  }

  async function handleSign(doc: LegalDocument) {
    const user = getStoredUser();
    if (!confirm('Confirmer la signature notaire de ce contrat ?')) return;
    setMessage('');
    setError('');
    try {
      await signLegalDocument(doc.id, 'NOTARY', `SIGNATURE_NOTAIRE_${user?.firstName || ''}_${new Date().toISOString()}`, user?.id);
      setMessage('Contrat signé côté notaire.');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.response?.data || 'Impossible de signer ce contrat.');
    }
  }

  return <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-black text-sankofa-navy">Contrats & signatures</h1>
      <p className="text-slate-500">Génération des contrats, signature notaire et suivi du statut juridique.</p>
    </div>
    {message && <div className="rounded-xl bg-emerald-50 p-4 text-sm font-black text-emerald-700">{message}</div>}
    {error && <div className="rounded-xl bg-red-50 p-4 text-sm font-black text-red-700">{error}</div>}
    <div className="space-y-4">
      {dossiers.length === 0 && <div className="rounded-2xl border bg-white p-6 text-slate-500">Aucun dossier affecté.</div>}
      {dossiers.map((dossier) => {
        const docs = documents[dossier.purchaseId] || [];
        const contract = docs.find((d) => d.documentType === 'CONTRACT');
        const notarySignature = contract?.signatures.find((s) => s.party === 'NOTARY');
        const ready = canGenerateContract(dossier);
        return <div key={dossier.id} className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-black text-sankofa-navy">{dossier.propertyTitle}</p>
              <p className="text-sm text-slate-500">Client : {dossier.clientName} · Statut dossier : {dossier.purchaseStatus} · Statut notaire : {dossier.assignmentStatus}</p>
              {contract && <div className="mt-2 flex flex-wrap gap-2">{contract.signatures.map((s) => <span key={s.id} className="rounded-full bg-slate-50 px-3 py-1 text-xs font-black text-slate-600">{s.party}: {s.status}</span>)}</div>}
              {!contract && !ready && <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700"><AlertTriangle size={14}/> {contractBlockedReason(dossier)}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              {!contract && ready && <button onClick={() => handleGenerate(dossier)} className="inline-flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-2 text-sm font-black text-white"><FileText size={16}/> Générer contrat</button>}
              {!contract && !ready && <a href="/notary/dossiers" className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-black text-sankofa-blue"><CheckCircle2 size={16}/> Valider dans dossiers</a>}
              {contract && notarySignature?.status !== 'SIGNED' && <button onClick={() => handleSign(contract)} className="inline-flex items-center gap-2 rounded-xl bg-sankofa-green px-4 py-2 text-sm font-black text-white"><PenLine size={16}/> Signer notaire</button>}
              {contract && <a href={legalDocumentPdfUrl(contract.id)} onClick={(e) => { e.preventDefault(); openProtectedFile(legalDocumentPdfUrl(contract.id)); }} target="_blank" className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-black text-sankofa-blue"><FileText size={16}/> PDF</a>}
            </div>
          </div>
        </div>;
      })}
    </div>
  </div>;
}
