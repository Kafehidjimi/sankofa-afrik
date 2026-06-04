'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, Send } from 'lucide-react';
import {
  assignNotary,
  listActiveNotaries,
  listAdminNotaryDossiers,
  type AdminNotaryDossier,
  type Notary,
} from '@/features/notary/services/notaryService';

export default function AdminNotaryAssignmentsPage() {
  const [dossiers, setDossiers] = useState<AdminNotaryDossier[]>([]);
  const [notaries, setNotaries] = useState<Notary[]>([]);
  const [selectedNotaries, setSelectedNotaries] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');

  async function load() {
    const [d, n] = await Promise.all([listAdminNotaryDossiers(), listActiveNotaries()]);
    setDossiers(d || []);
    setNotaries(n || []);
  }

  useEffect(() => { load().catch(() => setMessage('Impossible de charger les dossiers notaires.')); }, []);

  async function handleAssign(purchaseId: string) {
    const notaryId = selectedNotaries[purchaseId];
    if (!notaryId) {
      setMessage('Sélectionnez un notaire avant affectation.');
      return;
    }
    try {
      await assignNotary(purchaseId, notaryId, 'Affectation administrative');
      setMessage('Dossier affecté au notaire.');
      await load();
    } catch (error: any) {
      setMessage(error?.response?.data?.message || error?.response?.data || 'Impossible d’affecter le notaire.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-sankofa-navy">Dossiers notaire</h1>
          <p className="text-sm text-slate-500">Affectation des dossiers d'achat aux notaires partenaires.</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white">
          <RefreshCw size={16} /> Actualiser
        </button>
      </div>

      {message && <p className="rounded-xl bg-slate-50 p-4 text-sm font-bold text-sankofa-navy">{message}</p>}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3">Client</th>
                <th className="py-3">Bien</th>
                <th className="py-3">Montant</th>
                <th className="py-3">Statut achat</th>
                <th className="py-3">Notaire</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {dossiers.map((d) => (
                <tr key={d.purchaseId} className="border-b border-slate-100">
                  <td className="py-4 font-black text-sankofa-navy">{d.clientName}<p className="text-xs font-normal text-slate-500">{d.clientEmail}</p></td>
                  <td className="py-4">{d.propertyTitle}</td>
                  <td className="py-4 font-bold">{Number(d.totalAmount).toLocaleString('fr-FR')} FCFA</td>
                  <td className="py-4"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">{d.purchaseStatus}</span></td>
                  <td className="py-4">
                    {d.assigned ? (
                      <div className="font-bold text-emerald-700">{d.notaryName}<p className="text-xs text-slate-500">{d.assignmentStatus}</p></div>
                    ) : (
                      <select
                        className="input min-w-[220px]"
                        value={selectedNotaries[d.purchaseId] || ''}
                        onChange={(e) => setSelectedNotaries({ ...selectedNotaries, [d.purchaseId]: e.target.value })}
                      >
                        <option value="">Choisir un notaire</option>
                        {notaries.map((n) => <option key={n.id} value={n.id}>{n.fullName} — {n.officeName}</option>)}
                      </select>
                    )}
                  </td>
                  <td className="py-4">
                    {!d.assigned && (
                      <button onClick={() => handleAssign(d.purchaseId)} className="flex items-center gap-2 rounded-lg bg-sankofa-blue px-3 py-2 text-xs font-black text-white">
                        <Send size={14} /> Affecter
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {dossiers.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-slate-500">Aucun dossier d'achat disponible.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
