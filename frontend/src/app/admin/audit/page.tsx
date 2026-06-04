'use client';

import { useEffect, useState } from 'react';
import { latestAudit, type AuditLog } from '@/features/legal/services/legalService';

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  useEffect(() => { latestAudit().then(setLogs).catch(() => setLogs([])); }, []);
  return <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-black text-sankofa-navy">Journal d'audit</h1>
      <p className="text-slate-500">Historique des actions importantes : contrats, signatures, paiements, séquestres.</p>
    </div>
    <div className="rounded-2xl border bg-white shadow-sm">
      <table className="min-w-full text-sm">
        <thead><tr className="border-b text-left text-slate-500"><th className="p-4">Date</th><th className="p-4">Acteur</th><th className="p-4">Action</th><th className="p-4">Entité</th><th className="p-4">Détails</th></tr></thead>
        <tbody>{logs.length === 0 ? <tr><td className="p-6 text-slate-500" colSpan={5}>Aucun événement.</td></tr> : logs.map((log) => <tr key={log.id} className="border-b last:border-0"><td className="p-4">{new Date(log.createdAt).toLocaleString('fr-FR')}</td><td className="p-4 font-black">{log.actorType}</td><td className="p-4">{log.action}</td><td className="p-4">{log.entityType}</td><td className="p-4 text-slate-500">{log.details}</td></tr>)}</tbody>
      </table>
    </div>
  </div>;
}
