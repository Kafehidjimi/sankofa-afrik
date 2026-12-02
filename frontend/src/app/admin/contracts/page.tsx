'use client';
import { openProtectedFile } from '@/lib/api';

import { useCallback, useEffect, useState } from 'react';
import {
  FileText, Search, RefreshCw, CheckCircle2,
  Clock, Download, XCircle, AlertCircle
} from 'lucide-react';
import {
  listContracts, legalDocumentPdfUrl,
  type LegalDocument,
} from '@/features/legal/services/legalService';

// ── Utilitaires ────────────────────────────────────────────
function contractStatusLabel(status: string) {
  if (status === 'DRAFT')     return 'Brouillon';
  if (status === 'GENERATED') return 'Généré';
  if (status === 'CLIENT_SIGNED') return 'Signé par le client';
  if (status === 'NOTARY_SIGNED') return 'Signé par le notaire';
  if (status === 'FULLY_SIGNED' || status === 'SIGNED') return 'Signé';
  if (status === 'ARCHIVED')  return 'Archivé';
  if (status === 'CANCELLED') return 'Annulé';
  return status;
}

function contractStatusClass(status: string) {
  if (status === 'FULLY_SIGNED' || status === 'SIGNED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'GENERATED' || status === 'CLIENT_SIGNED' || status === 'NOTARY_SIGNED') return 'bg-blue-50 text-sankofa-blue';
  if (status === 'CANCELLED') return 'bg-red-50 text-red-700';
  if (status === 'ARCHIVED')  return 'bg-slate-100 text-slate-500';
  return 'bg-amber-50 text-amber-700';
}

function contractStatusIcon(status: string) {
  if (status === 'FULLY_SIGNED' || status === 'SIGNED') return <CheckCircle2 size={13} className="text-emerald-600"/>;
  if (status === 'GENERATED') return <FileText     size={13} className="text-sankofa-blue"/>;
  if (status === 'CLIENT_SIGNED' || status === 'NOTARY_SIGNED') return <Clock size={13} className="text-sankofa-blue"/>;
  if (status === 'CANCELLED') return <XCircle      size={13} className="text-red-500"/>;
  if (status === 'ARCHIVED')  return <XCircle      size={13} className="text-slate-400"/>;
  return                             <AlertCircle  size={13} className="text-amber-500"/>;
}

function signaturePartyLabel(party: string) {
  if (party === 'CLIENT') return 'Client';
  if (party === 'NOTARY') return 'Notaire';
  if (party === 'SANKOFA') return 'Sankofa';
  return party;
}

// ── Page principale ────────────────────────────────────────
export default function AdminContractsPage() {
  const [contracts, setContracts] = useState<LegalDocument[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [search, setSearch]       = useState('');
  const [filterStatus, setFilterStatus]   = useState('ALL');

  function notifyError(text: string) {
    setError(text);
    setTimeout(() => setError(''), 4000);
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listContracts();
      setContracts(data || []);
    } catch {
      notifyError('Impossible de charger les contrats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Filtres ──
  const filtered = contracts.filter(c => {
    const matchSearch = !search ||
      c.reference?.toLowerCase().includes(search.toLowerCase()) ||
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.purchaseId?.toLowerCase().includes(search.toLowerCase()) ||
      c.assignmentId?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  // ── Stats ──
  const generatedCount = contracts.filter(c => c.status === 'GENERATED').length;
  const signedCount = contracts.filter(c => c.status === 'FULLY_SIGNED' || c.status === 'SIGNED').length;
  const awaitingSignaturesCount = contracts.filter(c => c.signatures.some(signature => signature.status === 'PENDING')).length;

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Contrats</h1>
          <p className="mt-1 text-sm text-slate-500">
            Consultez les contrats générés et l’état de leurs signatures.
          </p>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white hover:opacity-90 transition">
          <RefreshCw size={16}/> Actualiser
        </button>
      </div>

      {error   && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">❌ {error}</p>}

      {/* ── Stats ── */}
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Contrats',         value: `${contracts.length}`,        icon: FileText,    color: 'bg-blue-50 text-sankofa-blue'   },
          { label: 'Générés',          value: `${generatedCount}`,          icon: Clock,       color: 'bg-amber-50 text-amber-600'     },
          { label: 'Signés',           value: `${signedCount}`,             icon: CheckCircle2,color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Avec signature attendue', value: `${awaitingSignaturesCount}`, icon: AlertCircle, color: 'bg-slate-100 text-slate-600' },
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

      {/* ── Filtres + Recherche ── */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
          <Search size={16} className="text-slate-400"/>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Référence, client, bien, notaire..."
            className="w-52 text-sm outline-none"
          />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
          <option value="ALL">Tous statuts</option>
          <option value="DRAFT">Brouillon</option>
          <option value="GENERATED">Généré</option>
          <option value="CLIENT_SIGNED">Signé par le client</option>
          <option value="NOTARY_SIGNED">Signé par le notaire</option>
          <option value="FULLY_SIGNED">Signé</option>
          <option value="ARCHIVED">Archivé</option>
          <option value="CANCELLED">Annulé</option>
        </select>
      </div>

      <p className="text-sm font-bold text-slate-500">
        {filtered.length} contrat{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
      </p>

      {/* ── Liste des contrats ── */}
      {loading ? (
        <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
          Chargement...
        </p>
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
          Aucun contrat dans cette catégorie.
        </p>
      ) : (
        <div className="space-y-4">
          {filtered.map(c => (
            <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">

                {/* ── Infos contrat ── */}
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-black text-slate-400">{c.reference}</p>
                    <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-black ${contractStatusClass(c.status)}`}>
                      {contractStatusIcon(c.status)}
                      {contractStatusLabel(c.status)}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-lg font-black text-sankofa-navy">
                    {c.title}
                  </h3>

                  <div className="mt-1 space-y-0.5 text-sm text-slate-500">
                    <p>Dossier d’achat : <b className="text-sankofa-navy">{c.purchaseId.slice(0, 8)}</b></p>
                    {c.assignmentId && <p>Affectation notaire : {c.assignmentId.slice(0, 8)}</p>}
                  </div>
                  {c.signatures.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {c.signatures.map(signature => (
                        <span key={signature.id} className={`rounded-full px-2.5 py-1 text-xs font-bold ${signature.status === 'SIGNED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                          {signaturePartyLabel(signature.party)} : {signature.status === 'SIGNED' ? 'signé' : 'en attente'}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* ── Date ── */}
                <div className="text-right">
                  <p className="text-xs text-slate-400">Créé le</p>
                  <p className="font-bold text-slate-600">{new Date(c.createdAt).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>

              {/* ── Actions ── */}
              <div className="mt-4 flex flex-wrap gap-2">
                {/* Télécharger */}
                {c.fileUrl && (
                  <a
                    href={legalDocumentPdfUrl(c.id)} onClick={(e) => { e.preventDefault(); openProtectedFile(legalDocumentPdfUrl(c.id)); }}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-slate-600 hover:bg-slate-50 transition"
                  >
                    <Download size={13}/> Télécharger
                  </a>
                )}

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}