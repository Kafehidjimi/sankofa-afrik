'use client';

import { useEffect, useState } from 'react';
import { FileCheck2, RefreshCw, Search, CheckCircle2, XCircle, AlertCircle, Eye } from 'lucide-react';
import {
  getPendingKycDocuments,
  validateKycDocument,
  rejectKycDocument,
  requestKycComplement,
  type KycDocument,
} from '@/features/kyc/services/kycService';
import { API_ORIGIN, openProtectedFile } from '@/lib/api';
import { getStoredUser } from '@/lib/auth';

// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  if (status === 'PENDING')              return 'En attente';
  if (status === 'VALIDATED')            return 'Validé';
  if (status === 'APPROVED')             return 'Approuvé';
  if (status === 'REJECTED')             return 'Rejeté';
  if (status === 'COMPLEMENT_REQUESTED') return 'Complément demandé';
  return status;
}

function statusClass(status: string) {
  if (status === 'VALIDATED' || status === 'APPROVED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'REJECTED')             return 'bg-red-50 text-red-700';
  if (status === 'COMPLEMENT_REQUESTED') return 'bg-amber-50 text-amber-700';
  return 'bg-blue-50 text-blue-700';
}

function docTypeLabel(type: string) {
  const labels: Record<string, string> = {
    CNI:              'Carte d\'identité',
    PASSPORT:         'Passeport',
    DRIVER_LICENSE:   'Permis de conduire',
    PROOF_OF_INCOME:  'Justificatif de revenus',
    PROOF_OF_ADDRESS: 'Justificatif de domicile',
    PHOTO:            'Photo d\'identité',
    RIB:              'RIB / Mobile Money',
  };
  return labels[type] || type;
}

// ── Modal rejet / complément ───────────────────────────────
function ReasonModal({
  title, placeholder, onConfirm, onClose
}: {
  title: string;
  placeholder: string;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-black text-sankofa-navy">{title}</h2>
        <textarea
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder={placeholder}
          rows={4}
          className="mt-4 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sankofa-blue"
        />
        <div className="mt-4 flex gap-3">
          <button onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-black hover:bg-slate-50">
            Annuler
          </button>
          <button
            onClick={() => { if (reason.trim()) onConfirm(reason.trim()); }}
            disabled={!reason.trim()}
            className="flex-1 rounded-xl bg-sankofa-blue py-3 text-sm font-black text-white disabled:opacity-50"
          >
            Confirmer
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page principale ────────────────────────────────────────
export default function AdminKycPage() {
  const [documents, setDocuments] = useState<KycDocument[]>([]);
  const [loading, setLoading]     = useState(true);
  const [message, setMessage]     = useState('');
  const [error, setError]         = useState('');
  const [search, setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState('PENDING');
  const [modal, setModal]         = useState<{
    type: 'reject' | 'complement';
    docId: string;
  } | null>(null);

  const reviewerEmail = getStoredUser()?.email || 'admin@sankofa.local';

  function notify(text: string) {
    setMessage(text);
    setTimeout(() => setMessage(''), 3500);
  }

  function notifyError(text: string) {
    setError(text);
    setTimeout(() => setError(''), 4000);
  }

  async function loadDocuments() {
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const data = await getPendingKycDocuments();
      setDocuments(data || []);
    } catch {
      notifyError('Impossible de charger les documents KYC. Vérifiez la connexion.');
    } finally {
      setLoading(false);
    }
  }

  async function handleValidate(id: string) {
    if (!confirm('Valider ce document KYC ?')) return;
    try {
      await validateKycDocument(id, reviewerEmail);
      notify('Document validé avec succès.');
      await loadDocuments();
    } catch {
      notifyError('Impossible de valider ce document.');
    }
  }

  async function handleReject(id: string, reason: string) {
    try {
      await rejectKycDocument(id, reviewerEmail, reason);
      notify('Document rejeté.');
      await loadDocuments();
    } catch {
      notifyError('Impossible de rejeter ce document.');
    }
  }

  async function handleComplement(id: string, reason: string) {
    try {
      await requestKycComplement(id, reviewerEmail, reason);
      notify('Demande de complément envoyée au client.');
      await loadDocuments();
    } catch {
      notifyError('Impossible d\'envoyer la demande de complément.');
    }
  }

  useEffect(() => { loadDocuments(); }, []);

  // ── Filtres ──
  const filtered = documents.filter(doc => {
    const matchStatus = filterStatus === 'ALL' || doc.status === filterStatus;
    const matchSearch = !search ||
      doc.userName?.toLowerCase().includes(search.toLowerCase()) ||
      doc.userEmail?.toLowerCase().includes(search.toLowerCase()) ||
      doc.documentType?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  // ── Stats ──
  const pendingCount    = documents.filter(d => d.status === 'PENDING').length;
  const validatedCount  = documents.filter(d => d.status === 'VALIDATED' || d.status === 'APPROVED').length;
  const rejectedCount   = documents.filter(d => d.status === 'REJECTED').length;
  const complementCount = documents.filter(d => d.status === 'COMPLEMENT_REQUESTED').length;

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Validation KYC</h1>
          <p className="mt-1 text-sm text-slate-500">
            Documents clients en attente de validation.
          </p>
        </div>
        <button
          onClick={loadDocuments}
          className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white hover:opacity-90 transition"
        >
          <RefreshCw size={16}/> Actualiser
        </button>
      </div>

      {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">{message}</p>}
      {error   && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{error}</p>}

      {/* ── 4 cartes stats ── */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'En attente',          value: pendingCount,    color: 'bg-blue-50 text-sankofa-blue',   icon: FileCheck2    },
          { label: 'Validés',             value: validatedCount,  color: 'bg-emerald-50 text-emerald-600', icon: CheckCircle2  },
          { label: 'Rejetés',             value: rejectedCount,   color: 'bg-red-50 text-red-600',         icon: XCircle       },
          { label: 'Complément demandé',  value: complementCount, color: 'bg-amber-50 text-amber-600',     icon: AlertCircle   },
        ].map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-3xl font-black text-sankofa-navy">{stat.value}</p>
                </div>
                <div className={`grid h-12 w-12 place-items-center rounded-2xl ${stat.color}`}>
                  <Icon size={22}/>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Filtres + Recherche ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1">
          {[
            { key: 'PENDING',              label: 'En attente',         count: pendingCount    },
            { key: 'VALIDATED',            label: 'Validés',            count: validatedCount  },
            { key: 'REJECTED',             label: 'Rejetés',            count: rejectedCount   },
            { key: 'COMPLEMENT_REQUESTED', label: 'Complément',         count: complementCount },
            { key: 'ALL',                  label: 'Tous',               count: documents.length},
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
            placeholder="Rechercher un client..."
            className="w-44 text-sm outline-none"
          />
        </div>
      </div>

      {/* ── Tableau des documents ── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-sankofa-red">
            <FileCheck2 size={20}/>
          </div>
          <div>
            <h2 className="font-black text-sankofa-navy">Documents à traiter</h2>
            <p className="text-xs text-slate-500">{filtered.length} document{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}</p>
          </div>
        </div>

        {loading ? (
          <p className="p-8 text-center font-bold text-slate-400">Chargement...</p>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-center font-bold text-slate-400">Aucun document dans cette catégorie.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-400">
                  <th className="px-6 py-3">Client</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Type document</th>
                  <th className="px-6 py-3">Fichier</th>
                  <th className="px-6 py-3">Statut</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(doc => (
                  <tr key={doc.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-black text-sankofa-navy">{doc.userName}</td>
                    <td className="px-6 py-4 text-slate-600">{doc.userEmail}</td>
                    <td className="px-6 py-4 font-bold">{docTypeLabel(doc.documentType)}</td>
                    <td className="px-6 py-4 text-slate-500 text-xs">{doc.fileName}</td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-black ${statusClass(doc.status)}`}>
                        {statusLabel(doc.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Voir le fichier */}
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            openProtectedFile(
                              doc.fileUrl?.startsWith('/api')
                                ? `${API_ORIGIN}${doc.fileUrl}`
                                : `${API_ORIGIN}/api/files/kyc/${doc.fileName}`
                            );
                          }}
                          target="_blank"
                          className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-black text-sankofa-blue hover:bg-slate-50 transition"
                        >
                          <Eye size={12}/> Voir
                        </a>

                        {/* Valider */}
                        {doc.status === 'PENDING' && (
                          <button
                            onClick={() => handleValidate(doc.id)}
                            className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-black text-white hover:bg-emerald-700 transition"
                          >
                            <CheckCircle2 size={12}/> Valider
                          </button>
                        )}

                        {/* Rejeter */}
                        {(doc.status === 'PENDING' || doc.status === 'COMPLEMENT_REQUESTED') && (
                          <button
                            onClick={() => setModal({ type: 'reject', docId: doc.id })}
                            className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-black text-white hover:bg-red-700 transition"
                          >
                            <XCircle size={12}/> Rejeter
                          </button>
                        )}

                        {/* Demander complément */}
                        {doc.status === 'PENDING' && (
                          <button
                            onClick={() => setModal({ type: 'complement', docId: doc.id })}
                            className="flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-black text-white hover:bg-amber-600 transition"
                          >
                            <AlertCircle size={12}/> Complément
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Modal rejet / complément ── */}
      {modal && (
        <ReasonModal
          title={modal.type === 'reject' ? 'Motif du rejet' : 'Complément demandé au client'}
          placeholder={
            modal.type === 'reject'
              ? 'Ex: Document illisible, photo trop sombre...'
              : 'Ex: Merci de fournir un document plus récent...'
          }
          onConfirm={async (reason) => {
            if (modal.type === 'reject')     await handleReject(modal.docId, reason);
            if (modal.type === 'complement') await handleComplement(modal.docId, reason);
            setModal(null);
          }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}