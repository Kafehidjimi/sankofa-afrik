'use client';
import { openProtectedFile } from '@/lib/api';

import { useEffect, useState } from 'react';
import { Download, FileText, PenLine } from 'lucide-react';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import { getStoredUser } from '@/lib/auth';
import { getMyPurchases } from '@/features/acquisition/services/acquisitionService';
import type { Purchase } from '@/features/acquisition/entities/acquisition';
import { documentsByPurchase, legalDocumentPdfUrl, signLegalDocument, type LegalDocument } from '@/features/legal/services/legalService';

export default function MyDocumentsPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [documents, setDocuments] = useState<LegalDocument[]>([]);
  const [message, setMessage] = useState('');

  async function load() {
    const user = getStoredUser();
    if (!user?.email) { window.location.href = '/login'; return; }
    const myPurchases = await getMyPurchases(user.email).catch(() => []);
    setPurchases(myPurchases);
    const lists = await Promise.all(myPurchases.map((p) => documentsByPurchase(p.id).catch(() => [])));
    setDocuments(lists.flat());
  }

  useEffect(() => { load(); }, []);

  async function signAsClient(document: LegalDocument) {
    const user = getStoredUser();
    if (!confirm('Confirmer votre signature électronique du document ?')) return;
    await signLegalDocument(document.id, 'CLIENT', `SIGNATURE_CLIENT_${user?.firstName || ''}_${new Date().toISOString()}`, user?.id);
    setMessage('Document signé côté client. Le statut a été mis à jour.');
    await load();
  }

  return <ClientDashboardShell title="Mes documents">
    <div className="mb-6 rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-black text-sankofa-navy">Archivage documentaire</h2>
      <p className="text-sm text-slate-500">Contrats, attestations, reçus et actes définitifs seront rattachés à chaque dossier.</p>
    </div>

    {message && <div className="mb-4 rounded-xl bg-emerald-50 p-4 text-sm font-black text-emerald-700">{message}</div>}

    <div className="space-y-4">
      {documents.length === 0 && <div className="rounded-2xl border bg-white p-6 text-slate-500">Aucun document disponible pour le moment.</div>}
      {documents.map((doc) => {
        const clientSignature = doc.signatures?.find((s) => s.party === 'CLIENT');
        const purchase = purchases.find((p) => p.id === doc.purchaseId);
        return <div key={doc.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-3">
              <FileText className="mt-1 text-sankofa-blue" />
              <div>
                <p className="font-black text-sankofa-navy">{doc.title}</p>
                <p className="text-sm text-slate-500">{purchase?.propertyTitle} · Réf. {doc.reference} · Statut {doc.status}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {doc.signatures.map((s) => <span key={s.id} className="rounded-full bg-slate-50 px-3 py-1 text-xs font-black text-slate-600">{s.party}: {s.status}</span>)}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              {clientSignature?.status !== 'SIGNED' && <button onClick={() => signAsClient(doc)} className="inline-flex items-center gap-2 rounded-xl bg-sankofa-green px-4 py-2 text-sm font-black text-white"><PenLine size={16}/> Signer</button>}
              <a href={legalDocumentPdfUrl(doc.id)} onClick={(e) => { e.preventDefault(); openProtectedFile(legalDocumentPdfUrl(doc.id)); }} target="_blank" className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-black text-sankofa-blue"><Download size={16}/> PDF</a>
            </div>
          </div>
        </div>;
      })}
    </div>
  </ClientDashboardShell>;
}
