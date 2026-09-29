'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Scale, Search, RefreshCw, CheckCircle2,
  Clock, UserCheck, Building2, AlertCircle
} from 'lucide-react';
import {
  listAdminNotaryDossiers, assignNotary, updateAssignmentStatus,
  listActiveNotaries,
  type AdminNotaryDossier,
  type Notary,
} from '@/features/notary/services/notaryService';
import { formatCurrency } from '@/features/property/services/propertyService';

// ── Utilitaires ────────────────────────────────────────────
function assignStatusLabel(status: string) {
  if (status === 'PENDING')    return 'En attente';
  if (status === 'ASSIGNED')   return 'Affecté';
  if (status === 'UNDER_REVIEW') return 'En cours';
  if (status === 'COMPLEMENT_REQUESTED') return 'Complément demandé';
  if (status === 'APPOINTMENT_SCHEDULED') return 'Rendez-vous planifié';
  if (status === 'SIGNED')     return 'Signé';
  if (status === 'COMPLETED')  return 'Terminé';
  if (status === 'CANCELLED')  return 'Annulé';
  return status;
}

function assignStatusClass(status: string) {
  if (status === 'COMPLETED')  return 'bg-emerald-50 text-emerald-700';
  if (status === 'ASSIGNED' || status === 'UNDER_REVIEW' || status === 'APPOINTMENT_SCHEDULED' || status === 'SIGNED') return 'bg-blue-50 text-sankofa-blue';
  if (status === 'CANCELLED')  return 'bg-red-50 text-red-700';
  return 'bg-amber-50 text-amber-700';
}

function assignStatusIcon(status: string) {
  if (status === 'COMPLETED')   return <CheckCircle2 size={13} className="text-emerald-600"/>;
  if (status === 'ASSIGNED')    return <UserCheck    size={13} className="text-sankofa-blue"/>;
  if (status === 'UNDER_REVIEW' || status === 'APPOINTMENT_SCHEDULED' || status === 'SIGNED') return <Clock size={13} className="text-sankofa-blue"/>;
  if (status === 'CANCELLED')   return <AlertCircle  size={13} className="text-red-500"/>;
  return                               <Clock        size={13} className="text-amber-500"/>;
}

function dossierStatus(dossier: AdminNotaryDossier) {
  return dossier.assignmentStatus || (dossier.assigned ? 'ASSIGNED' : 'PENDING');
}

// ── Page principale ────────────────────────────────────────
export default function AdminNotaryAssignmentsPage() {
  const [assignments, setAssignments] = useState<AdminNotaryDossier[]>([]);
  const [notaries, setNotaries]       = useState<Notary[]>([]);
  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState<string | null>(null);
  const [message, setMessage]         = useState('');
  const [error, setError]             = useState('');
  const [search, setSearch]           = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selectedNotary, setSelectedNotary] = useState<Record<string, string>>({});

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
      const [a, n] = await Promise.all([
        listAdminNotaryDossiers().catch(() => []),
        listActiveNotaries().catch(() => []),
      ]);
      setAssignments(a || []);
      setNotaries(n || []);
    } catch {
      notifyError('Impossible de charger les données.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function assign(purchaseId: string) {
    const notaryId = selectedNotary[purchaseId];
    if (!notaryId) {
      notifyError('Veuillez sélectionner un notaire avant d\'affecter.');
      return;
    }
    setSaving(purchaseId);
    try {
      await assignNotary(purchaseId, notaryId);
      notify('Notaire affecté au dossier.');
      await load();
    } catch {
      notifyError('Impossible d\'affecter ce notaire.');
    } finally {
      setSaving(null);
    }
  }

  async function complete(dossier: AdminNotaryDossier) {
    if (!dossier.assignmentId) return;
    if (!confirm(`Marquer le dossier ${dossier.propertyTitle} comme terminé ?`)) return;
    setSaving(dossier.purchaseId);
    try {
      await updateAssignmentStatus(dossier.assignmentId, 'COMPLETED');
      notify('Dossier marqué comme terminé.');
      await load();
    } catch {
      notifyError('Impossible de terminer ce dossier.');
    } finally {
      setSaving(null);
    }
  }

  // ── Filtres ──
  const filtered = assignments.filter(a => {
    const matchSearch = !search ||
      a.purchaseId?.toLowerCase().includes(search.toLowerCase()) ||
      a.clientName?.toLowerCase().includes(search.toLowerCase()) ||
      a.clientEmail?.toLowerCase().includes(search.toLowerCase()) ||
      a.propertyTitle?.toLowerCase().includes(search.toLowerCase()) ||
      a.notaryName?.toLowerCase().includes(search.toLowerCase());
    const status = dossierStatus(a);
    const matchStatus = filterStatus === 'ALL' ||
      (filterStatus === 'PENDING' && !a.assigned) ||
      (filterStatus === 'ASSIGNED' && a.assigned && status !== 'COMPLETED' && status !== 'CANCELLED') ||
      (filterStatus === 'COMPLETED' && status === 'COMPLETED');
    return matchSearch && matchStatus;
  });

  // ── Stats ──
  const pendingCount    = assignments.filter(a => !a.assigned).length;
  const assignedCount   = assignments.filter(a => a.assigned && !['COMPLETED', 'CANCELLED'].includes(dossierStatus(a))).length;
  const completedCount  = assignments.filter(a => dossierStatus(a) === 'COMPLETED').length;
  const totalAmount     = assignments.reduce((s, a) => s + Number(a.totalAmount || 0), 0);

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Dossiers notaire</h1>
          <p className="mt-1 text-sm text-slate-500">
            Affectez les notaires aux dossiers d'acquisition en attente.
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
          { label: 'En attente d\'affectation', value: `${pendingCount}`,   color: 'bg-amber-50 text-amber-600',    icon: Clock       },
          { label: 'Dossiers en cours',          value: `${assignedCount}`,  color: 'bg-blue-50 text-sankofa-blue',  icon: UserCheck   },
          { label: 'Dossiers terminés',          value: `${completedCount}`, color: 'bg-emerald-50 text-emerald-600',icon: CheckCircle2},
          { label: 'Valeur totale dossiers',     value: formatCurrency(totalAmount), color: 'bg-purple-50 text-purple-600', icon: Building2 },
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
        <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1">
          {[
            { key: 'ALL',         label: 'Tous',       count: assignments.length },
            { key: 'PENDING',     label: 'En attente', count: pendingCount       },
            { key: 'ASSIGNED',    label: 'Affectés',   count: assignedCount      },
            { key: 'COMPLETED',   label: 'Terminés',   count: completedCount     },
          ].map(f => (
            <button key={f.key} onClick={() => setFilterStatus(f.key)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition ${
                filterStatus === f.key
                  ? 'bg-sankofa-blue text-white'
                  : 'text-slate-500 hover:text-slate-700'
              }`}>
              {f.label}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                filterStatus === f.key ? 'bg-white/20' : 'bg-slate-100'
              }`}>
                {f.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm font-bold text-slate-500">
        {filtered.length} dossier{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
      </p>

      {/* ── Liste des dossiers ── */}
      {loading ? (
        <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
          Chargement...
        </p>
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
          Aucun dossier dans cette catégorie.
        </p>
      ) : (
        <div className="space-y-4">
          {filtered.map(a => {
            const status = dossierStatus(a);
            return (
            <div key={a.purchaseId} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">

                {/* ── Infos dossier ── */}
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-black text-slate-400">Dossier {a.purchaseId.slice(0, 8)}</p>
                    <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-black ${assignStatusClass(status)}`}>
                      {assignStatusIcon(status)}
                      {assignStatusLabel(status)}
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-black text-sankofa-navy">
                    {a.propertyTitle || 'Bien non spécifié'}
                  </h3>
                  <p className="text-sm text-slate-500">
                    Client : <b>{a.clientName || a.clientEmail}</b>
                    {a.clientEmail && a.clientName && ` · ${a.clientEmail}`}
                  </p>
                  {a.notaryName && (
                    <p className="mt-1 text-sm font-bold text-sankofa-blue">
                      <Scale size={13} className="mr-1 inline"/>
                      Notaire : Me {a.notaryName}
                    </p>
                  )}
                </div>

                {/* ── Montant ── */}
                <div className="text-right">
                  <p className="text-xl font-black text-sankofa-green">
                    {formatCurrency(a.totalAmount)}
                  </p>
                  <p className="text-xs text-slate-400">Montant dossier</p>
                </div>
              </div>

              {/* ── Actions ── */}
              {!a.assigned && (
                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-amber-50 p-4">
                  <AlertCircle size={16} className="text-amber-600 shrink-0"/>
                  <p className="text-sm font-bold text-amber-700 flex-1">
                    Ce dossier est en attente d'affectation d'un notaire.
                  </p>
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedNotary[a.purchaseId] || ''}
                      onChange={e => setSelectedNotary({ ...selectedNotary, [a.purchaseId]: e.target.value })}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold"
                    >
                      <option value="">Choisir un notaire...</option>
                      {notaries
                        .filter(n => n.status === 'ACTIVE')
                        .map(n => (
                          <option key={n.id} value={n.id}>
                            Me {n.firstName} {n.lastName} · {n.city}
                          </option>
                        ))
                      }
                    </select>
                    <button
                      onClick={() => assign(a.purchaseId)}
                      disabled={saving === a.purchaseId || !selectedNotary[a.purchaseId]}
                      className="flex items-center gap-1.5 rounded-xl bg-sankofa-blue px-4 py-2 text-sm font-black text-white disabled:opacity-60 hover:opacity-90 transition"
                    >
                      <UserCheck size={15}/>
                      {saving === a.purchaseId ? 'Affectation...' : 'Affecter'}
                    </button>
                  </div>
                </div>
              )}

              {a.assigned && status !== 'COMPLETED' && status !== 'CANCELLED' && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-blue-50 p-4">
                  <p className="text-sm font-bold text-sankofa-blue">
                    <UserCheck size={14} className="mr-1.5 inline"/>
                    Notaire affecté — dossier en cours de traitement.
                  </p>
                  <button
                    onClick={() => complete(a)}
                    disabled={saving === a.purchaseId || !a.assignmentId}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-black text-white disabled:opacity-60 hover:bg-emerald-700 transition"
                  >
                    <CheckCircle2 size={15}/>
                    {saving === a.purchaseId ? 'Traitement...' : 'Marquer terminé'}
                  </button>
                </div>
              )}

              {status === 'COMPLETED' && (
                <div className="mt-4 rounded-xl bg-emerald-50 p-4">
                  <p className="text-sm font-bold text-emerald-700">
                    <CheckCircle2 size={14} className="mr-1.5 inline"/>
                    Dossier notarial terminé avec succès.
                  </p>
                </div>
              )}
            </div>
          );})}
        </div>
      )}
    </div>
  );
}