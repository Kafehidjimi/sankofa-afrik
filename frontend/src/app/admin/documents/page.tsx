'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  FileText, Search, RefreshCw, Download,
  CheckCircle2, XCircle, Clock, Eye, Filter
} from 'lucide-react';
import { api, API_ORIGIN, openProtectedFile } from '@/lib/api';
import { formatCurrency } from '@/features/property/services/propertyService';

// ── Types ──────────────────────────────────────────────────
type Document = {
  id: string;
  reference?: string;
  userEmail: string;
  userName?: string;
  documentType: string;
  category: string;
  fileName: string;
  fileUrl: string;
  fileSize?: number;
  mimeType?: string;
  status: string;
  propertyTitle?: string;
  createdAt?: string;
};

// ── Données de démonstration ───────────────────────────────
const fallbackDocs: Document[] = [
  { id: '1', reference: 'DOC-001', userEmail: 'e.agani@mail.com',   userName: 'Emmanuel Agani', documentType: 'CONTRACT',    category: 'LEGAL',    fileName: 'contrat_villa_riviera.pdf',    fileUrl: '', status: 'VALIDATED', propertyTitle: 'Villa Riviera Golf 4',   createdAt: '2025-10-01' },
  { id: '2', reference: 'DOC-002', userEmail: 'm.kone@mail.com',    userName: 'Marie Koné',     documentType: 'KYC',         category: 'IDENTITY', fileName: 'cni_marie_kone.pdf',           fileUrl: '', status: 'PENDING',   propertyTitle: '',                        createdAt: '2025-10-05' },
  { id: '3', reference: 'DOC-003', userEmail: 'j.kouassi@mail.com', userName: 'Jean Kouassi',   documentType: 'TITLE_DEED',  category: 'PROPERTY', fileName: 'titre_foncier_terrain.pdf',    fileUrl: '', status: 'VALIDATED', propertyTitle: 'Terrain Bingerville 600m²',createdAt: '2025-09-15' },
  { id: '4', reference: 'DOC-004', userEmail: 'f.diallo@mail.com',  userName: 'Fatou Diallo',   documentType: 'INVOICE',     category: 'FINANCIAL',fileName: 'facture_dossier_001.pdf',      fileUrl: '', status: 'ARCHIVED',  propertyTitle: 'Résidence Prestige',      createdAt: '2025-08-20' },
];

// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  if (status === 'PENDING')   return 'En attente';
  if (status === 'VALIDATED') return 'Validé';
  if (status === 'REJECTED')  return 'Rejeté';
  if (status === 'ARCHIVED')  return 'Archivé';
  return status;
}

function statusClass(status: string) {
  if (status === 'VALIDATED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'REJECTED')  return 'bg-red-50 text-red-700';
  if (status === 'ARCHIVED')  return 'bg-slate-100 text-slate-500';
  return 'bg-amber-50 text-amber-700';
}

function statusIcon(status: string) {
  if (status === 'VALIDATED') return <CheckCircle2 size={13} className="text-emerald-600"/>;
  if (status === 'REJECTED')  return <XCircle      size={13} className="text-red-500"/>;
  if (status === 'ARCHIVED')  return <XCircle      size={13} className="text-slate-400"/>;
  return                             <Clock        size={13} className="text-amber-500"/>;
}

function docTypeLabel(type: string) {
  const labels: Record<string, string> = {
    CONTRACT:    'Contrat',
    KYC:         'Document KYC',
    TITLE_DEED:  'Titre foncier',
    INVOICE:     'Facture',
    RECEIPT:     'Reçu de paiement',
    LEGAL:       'Document juridique',
    NOTARY:      'Acte notarié',
    OTHER:       'Autre',
  };
  return labels[type] || type;
}

function categoryLabel(cat: string) {
  const labels: Record<string, string> = {
    LEGAL:    'Juridique',
    IDENTITY: 'Identité',
    PROPERTY: 'Immobilier',
    FINANCIAL:'Financier',
    OTHER:    'Autre',
  };
  return labels[cat] || cat;
}

function categoryClass(cat: string) {
  if (cat === 'LEGAL')     return 'bg-purple-50 text-purple-700';
  if (cat === 'IDENTITY')  return 'bg-blue-50 text-sankofa-blue';
  if (cat === 'PROPERTY')  return 'bg-emerald-50 text-emerald-700';
  if (cat === 'FINANCIAL') return 'bg-amber-50 text-amber-700';
  return 'bg-slate-100 text-slate-500';
}

function formatSize(bytes?: number) {
  if (!bytes) return '—';
  if (bytes < 1024)        return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

// ── Page principale ────────────────────────────────────────
export default function AdminDocumentsPage() {
  const [docs, setDocs]           = useState<Document[]>([]);
  const [loading, setLoading]     = useState(true);
  const [message, setMessage]     = useState('');
  const [error, setError]         = useState('');
  const [search, setSearch]       = useState('');
  const [filterStatus, setFilterStatus]   = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');

  function notify(text: string) {
    setMessage(text);
    setTimeout(() => setMessage(''), 3500);
  }

  function notifyError(text: string) {
    setError(text);
    setTimeout(() => setError(''), 4000);
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/documents');
      setDocs(data?.length ? data : fallbackDocs);
    } catch {
      setDocs(fallbackDocs);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function validate(id: string) {
    try {
      await api.patch(`/documents/${id}/validate`);
      notify('Document validé.');
      await load();
    } catch {
      notifyError('Impossible de valider ce document.');
    }
  }

  async function reject(id: string) {
    if (!confirm('Rejeter ce document ?')) return;
    try {
      await api.patch(`/documents/${id}/reject`);
      notify('Document rejeté.');
      await load();
    } catch {
      notifyError('Impossible de rejeter ce document.');
    }
  }

  // ── Filtres ──
  const filtered = docs.filter(d => {
    const matchSearch = !search ||
      d.fileName?.toLowerCase().includes(search.toLowerCase()) ||
      d.userEmail?.toLowerCase().includes(search.toLowerCase()) ||
      d.userName?.toLowerCase().includes(search.toLowerCase()) ||
      d.reference?.toLowerCase().includes(search.toLowerCase()) ||
      d.propertyTitle?.toLowerCase().includes(search.toLowerCase());
    const matchStatus   = filterStatus   === 'ALL' || d.status   === filterStatus;
    const matchCategory = filterCategory === 'ALL' || d.category === filterCategory;
    return matchSearch && matchStatus && matchCategory;
  });

  // ── Stats ──
  const pendingCount   = docs.filter(d => d.status === 'PENDING').length;
  const validatedCount = docs.filter(d => d.status === 'VALIDATED').length;
  const rejectedCount  = docs.filter(d => d.status === 'REJECTED').length;

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Documents</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gérez tous les documents de la plateforme.
          </p>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white hover:opacity-90 transition">
          <RefreshCw size={16}/> Actualiser
        </button>
      </div>

      {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">✅ {message}</p>}
      {error   && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">❌ {error}</p>}

      {/* ── Stats ── */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total documents', value: `${docs.length}`,    color: 'bg-blue-50 text-sankofa-blue'   },
          { label: 'En attente',      value: `${pendingCount}`,   color: 'bg-amber-50 text-amber-600'     },
          { label: 'Validés',         value: `${validatedCount}`, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Rejetés',         value: `${rejectedCount}`,  color: 'bg-red-50 text-red-600'         },
        ].map(stat => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="mt-2 text-2xl font-black text-sankofa-navy">{stat.value}</p>
              </div>
              <div className={`grid h-12 w-12 place-items-center rounded-2xl ${stat.color}`}>
                <FileText size={22}/>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filtres ── */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
          <Search size={16} className="text-slate-400"/>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Fichier, client, référence..."
            className="w-44 text-sm outline-none"/>
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
          <option value="ALL">Tous statuts</option>
          <option value="PENDING">En attente</option>
          <option value="VALIDATED">Validés</option>
          <option value="REJECTED">Rejetés</option>
          <option value="ARCHIVED">Archivés</option>
        </select>
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
          <option value="ALL">Toutes catégories</option>
          <option value="LEGAL">Juridique</option>
          <option value="IDENTITY">Identité</option>
          <option value="PROPERTY">Immobilier</option>
          <option value="FINANCIAL">Financier</option>
        </select>
      </div>

      <p className="text-sm font-bold text-slate-500">
        {filtered.length} document{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
      </p>

      {/* ── Tableau ── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <p className="p-8 text-center font-bold text-slate-400">Chargement...</p>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-center font-bold text-slate-400">Aucun document trouvé.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs text-slate-400">
                  <th className="px-5 py-3">Document</th>
                  <th className="px-5 py-3">Client</th>
                  <th className="px-5 py-3">Catégorie</th>
                  <th className="px-5 py-3">Taille</th>
                  <th className="px-5 py-3">Statut</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(doc => (
                  <tr key={doc.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-slate-400 shrink-0"/>
                        <div>
                          <p className="font-black text-sankofa-navy text-xs">{doc.fileName}</p>
                          <p className="text-xs text-slate-400">{docTypeLabel(doc.documentType)}</p>
                          {doc.propertyTitle && (
                            <p className="text-xs text-sankofa-blue">{doc.propertyTitle}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-black text-sankofa-navy text-xs">{doc.userName || '—'}</p>
                      <p className="text-xs text-slate-400">{doc.userEmail}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-black ${categoryClass(doc.category)}`}>
                        {categoryLabel(doc.category)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400">
                      {formatSize(doc.fileSize)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`flex w-max items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-black ${statusClass(doc.status)}`}>
                        {statusIcon(doc.status)}
                        {statusLabel(doc.status)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400">
                      {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('fr-FR') : '—'}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        {doc.fileUrl && (
                          <a
                            href={doc.fileUrl.startsWith('/') ? `${API_ORIGIN}${doc.fileUrl}` : doc.fileUrl} onClick={(e) => { e.preventDefault(); openProtectedFile(doc.fileUrl.startsWith('/') ? `${API_ORIGIN}${doc.fileUrl}` : doc.fileUrl); }}
                            target="_blank"
                            className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-black text-slate-600 hover:bg-slate-50 transition">
                            <Eye size={12}/> Voir
                          </a>
                        )}
                        {doc.status === 'PENDING' && (
                          <>
                            <button onClick={() => validate(doc.id)}
                              className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-black text-white hover:bg-emerald-700 transition">
                              <CheckCircle2 size={12}/> Valider
                            </button>
                            <button onClick={() => reject(doc.id)}
                              className="flex items-center gap-1 rounded-lg bg-red-500 px-2.5 py-1.5 text-xs font-black text-white hover:bg-red-600 transition">
                              <XCircle size={12}/> Rejeter
                            </button>
                          </>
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
    </div>
  );
}