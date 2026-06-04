'use client';

import { useEffect, useMemo, useState } from 'react';
import { Download, FileCheck2, PenLine, RefreshCw, ShieldCheck } from 'lucide-react';
import { getStoredUser } from '@/lib/auth';
import {
  latestAudit,
  legalDocumentPdfUrl,
  listContracts,
  signContractForSankofa,
  type AuditLog,
  type LegalDocument,
} from '@/features/legal/services/legalService';

function signatureStatus(doc: LegalDocument, party: 'CLIENT' | 'NOTARY' | 'SANKOFA') {
  return doc.signatures.find((s) => s.party === party)?.status || 'PENDING';
}

function signatureBadge(status: string) {
  if (status === 'SIGNED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'REJECTED') return 'bg-red-50 text-red-700';
  return 'bg-amber-50 text-amber-700';
}

function canSignSankofa(doc: LegalDocument) {
  return signatureStatus(doc, 'CLIENT') === 'SIGNED'
    && signatureStatus(doc, 'NOTARY') === 'SIGNED'
    && signatureStatus(doc, 'SANKOFA') !== 'SIGNED';
}

export default function AdminContractsPage() {
  const [contracts, setContracts] = useState<LegalDocument[]>([]);
  const [audit, setAudit] = useState<AuditLog[]>([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('ALL');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function load() {
    const [docs, logs] = await Promise.all([
      listContracts().catch(() => []),
      latestAudit().catch(() => []),
    ]);
    setContracts(docs);
    setAudit(logs);
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => contracts.filter((doc) => {
    const text = `${doc.reference} ${doc.title} ${doc.status}`.toLowerCase();
    const matchesQuery = text.includes(query.toLowerCase());
    const matchesStatus = status === 'ALL' || doc.status === status;
    return matchesQuery && matchesStatus;
  }), [contracts, query, status]);

  async function handleSankofaSignature(doc: LegalDocument) {
    const user = getStoredUser();
    setMessage('');
    setError('');
    if (!canSignSankofa(doc)) {
      setError('La signature Sankofa est disponible uniquement après signature du client et du notaire.');
      return;
    }
    if (!confirm('Confirmer la signature Sankofa de ce contrat ?')) return;
    try {
      await signContractForSankofa(doc.id, `SIGNATURE_SANKOFA_${user?.firstName || 'ADMIN'}_${new Date().toISOString()}`, user?.id);
      setMessage('Contrat signé par Sankofa. Le compte séquestre est activé automatiquement si les trois signatures sont complètes.');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.response?.data || 'Impossible de signer ce contrat pour Sankofa.');
    }
  }

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-3xl font-black text-sankofa-navy">Contrats</h1>
        <p className="text-slate-500">Validation finale Sankofa, suivi des signatures et activation du compte séquestre.</p>
      </div>
      <button onClick={load} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-sankofa-blue">
        <RefreshCw size={16}/> Actualiser
      </button>
    </div>

    {message && <div className="rounded-xl bg-emerald-50 p-4 text-sm font-black text-emerald-700">{message}</div>}
    {error && <div className="rounded-xl bg-red-50 p-4 text-sm font-black text-red-700">{error}</div>}

    <div className="grid gap-4 md:grid-cols-4">
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <p className="text-xs font-bold uppercase text-slate-400">Contrats</p>
        <p className="text-2xl font-black text-sankofa-navy">{contracts.length}</p>
      </div>
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <p className="text-xs font-bold uppercase text-slate-400">Client signé</p>
        <p className="text-2xl font-black text-sankofa-blue">{contracts.filter((d) => signatureStatus(d, 'CLIENT') === 'SIGNED').length}</p>
      </div>
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <p className="text-xs font-bold uppercase text-slate-400">Notaire signé</p>
        <p className="text-2xl font-black text-sankofa-blue">{contracts.filter((d) => signatureStatus(d, 'NOTARY') === 'SIGNED').length}</p>
      </div>
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <p className="text-xs font-bold uppercase text-slate-400">Full signed</p>
        <p className="text-2xl font-black text-emerald-700">{contracts.filter((d) => d.status === 'FULLY_SIGNED').length}</p>
      </div>
    </div>

    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_220px]">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher référence, titre, statut..." className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold outline-none focus:border-sankofa-blue" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold outline-none focus:border-sankofa-blue">
          <option value="ALL">Tous les statuts</option>
          <option value="GENERATED">Généré</option>
          <option value="CLIENT_SIGNED">Client signé</option>
          <option value="NOTARY_SIGNED">Notaire signé</option>
          <option value="FULLY_SIGNED">Complètement signé</option>
          <option value="SIGNED">Signé ancien statut</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-slate-400">
            <tr className="border-b">
              <th className="py-3">Contrat</th>
              <th className="py-3">Client</th>
              <th className="py-3">Notaire</th>
              <th className="py-3">Sankofa</th>
              <th className="py-3">Statut</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((doc) => <tr key={doc.id} className="border-b last:border-0">
              <td className="py-4">
                <p className="font-black text-sankofa-navy">{doc.reference}</p>
                <p className="text-xs text-slate-500">{doc.title}</p>
              </td>
              {(['CLIENT', 'NOTARY', 'SANKOFA'] as const).map((party) => {
                const sig = doc.signatures.find((s) => s.party === party);
                return <td key={party} className="py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-black ${signatureBadge(sig?.status || 'PENDING')}`}>{sig?.status || 'PENDING'}</span>
                  {sig?.signedAt && <p className="mt-1 text-[11px] text-slate-400">{new Date(sig.signedAt).toLocaleString()}</p>}
                </td>;
              })}
              <td className="py-4"><span className="rounded-full bg-slate-50 px-3 py-1 text-xs font-black text-slate-700">{doc.status}</span></td>
              <td className="py-4">
                <div className="flex flex-wrap gap-2">
                  {canSignSankofa(doc) && <button onClick={() => handleSankofaSignature(doc)} className="inline-flex items-center gap-2 rounded-xl bg-sankofa-blue px-3 py-2 text-xs font-black text-white"><PenLine size={14}/> Signer Sankofa</button>}
                  {doc.status === 'FULLY_SIGNED' && <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-black text-emerald-700"><ShieldCheck size={14}/> Juridiquement valide</span>}
                  <a href={legalDocumentPdfUrl(doc.id)} target="_blank" className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-black text-sankofa-blue"><Download size={14}/> PDF</a>
                </div>
              </td>
            </tr>)}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="p-8 text-center text-slate-500">Aucun contrat trouvé.</div>}
      </div>
    </div>

    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <FileCheck2 className="text-sankofa-blue" />
        <h2 className="text-lg font-black text-sankofa-navy">Derniers événements d’audit</h2>
      </div>
      <div className="space-y-3">
        {audit.slice(0, 8).map((log) => <div key={log.id} className="rounded-xl bg-slate-50 p-3 text-sm">
          <p className="font-black text-sankofa-navy">{log.action}</p>
          <p className="text-xs text-slate-500">{new Date(log.createdAt).toLocaleString()} · {log.actorType} · {log.details}</p>
        </div>)}
        {audit.length === 0 && <p className="text-sm text-slate-500">Aucun audit disponible.</p>}
      </div>
    </div>
  </div>;
}
