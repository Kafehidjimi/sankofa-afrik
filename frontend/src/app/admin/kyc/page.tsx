'use client';

import { useEffect, useState } from 'react';
import { FileCheck2, RefreshCw } from 'lucide-react';
import {
  getPendingKycDocuments,
  validateKycDocument,
  rejectKycDocument,
  requestKycComplement,
  type KycDocument,
} from '@/features/kyc/services/kycService';
import { API_ORIGIN } from '@/lib/api';

export default function AdminKycPage() {
  const [documents, setDocuments] = useState<KycDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function loadDocuments() {
    setLoading(true);
    setMessage('');

    try {
      const data = await getPendingKycDocuments();
      setDocuments(data || []);
    } catch {
      setMessage('Impossible de charger les documents KYC.');
    } finally {
      setLoading(false);
    }
  }


  const reviewerEmail = 'admin@sankofa.local';

async function handleValidate(id: string) {
  if (!confirm('Valider ce document KYC ?')) return;

  await validateKycDocument(id, reviewerEmail);
  await loadDocuments();
}

async function handleReject(id: string) {
  const reason = prompt('Motif du rejet :');

  if (!reason) return;

  await rejectKycDocument(id, reviewerEmail, reason);
  await loadDocuments();
}

async function handleComplement(id: string) {
  const reason = prompt('Complément demandé au client :');

  if (!reason) return;

  await requestKycComplement(id, reviewerEmail, reason);
  await loadDocuments();
}
  useEffect(() => {
    loadDocuments();
  }, []);

  return (

    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">
            Validation KYC
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Documents clients en attente de validation.
          </p>
        </div>

        <button
          onClick={loadDocuments}
          className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white"
        >
          <RefreshCw size={16} />
          Actualiser
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Documents en attente</p>
          <p className="mt-2 text-3xl font-black text-sankofa-navy">
            {documents.length}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-red-50 text-sankofa-red">
            <FileCheck2 size={22} />
          </div>
          <div>
            <h2 className="text-xl font-black text-sankofa-navy">
              Documents à traiter
            </h2>
            <p className="text-sm text-slate-500">
              Validation, rejet ou demande de complément.
            </p>
          </div>
        </div>

        {message && (
          <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
            {message}
          </div>
        )}

        {loading ? (
          <p className="text-slate-500">Chargement...</p>
        ) : documents.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-6 text-slate-500">
            Aucun document KYC en attente.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-3">Client</th>
                  <th className="py-3">Email</th>
                  <th className="py-3">Type</th>
                  <th className="py-3">Fichier</th>
                  <th className="py-3">Statut</th>
                  <th className="py-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id} className="border-b border-slate-100">
                    <td className="py-4 font-black text-sankofa-navy">
                      {doc.userName}
                    </td>
                    <td className="py-4 text-slate-600">{doc.userEmail}</td>
                    <td className="py-4 font-bold">{doc.documentType}</td>
                    <td className="py-4 text-slate-600">{doc.fileName}</td>
                    <td className="py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <a
                        href={
                            doc.fileUrl.startsWith('/api')
                                ? `${API_ORIGIN}${doc.fileUrl}`
                                : `${API_ORIGIN}/api/files/kyc/${doc.fileName}`
                            }
                        target="_blank"
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-black text-sankofa-blue hover:bg-slate-50"
                        >
                        Voir
                        </a>

                        <button
                        onClick={() => handleValidate(doc.id)}
                        className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-black text-white hover:bg-emerald-700"
                        >
                        Valider
                        </button>

                        <button
                        onClick={() => handleReject(doc.id)}
                        className="rounded-lg bg-red-600 px-3 py-2 text-xs font-black text-white hover:bg-red-700"
                        >
                        Rejeter
                        </button>

                        <button
                        onClick={() => handleComplement(doc.id)}
                        className="rounded-lg bg-amber-500 px-3 py-2 text-xs font-black text-white hover:bg-amber-600"
                        >
                        Complément
                        </button>
                    </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
