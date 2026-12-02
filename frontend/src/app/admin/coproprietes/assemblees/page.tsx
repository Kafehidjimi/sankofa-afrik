'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Users, Search, RefreshCw, Plus,
  CheckCircle2, Clock,
  Calendar, FileText, MapPin
} from 'lucide-react';
import { getAssemblies, createAssembly, closeAssembly, type Assembly } from '@/features/copropriete/services/assembleeService';
import { getCoproprietes } from '@/features/copropriete/services/coproprieteService';

type Copropriete = { id: string; name: string };

// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  if (status === 'DRAFT' || status === 'PLANNED') return 'Planifiée';
  if (status === 'ONGOING')   return 'En cours';
  if (status === 'CLOSED')    return 'Clôturée';
  if (status === 'CANCELLED') return 'Annulée';
  return status;
}

function statusClass(status: string) {
  if (status === 'CLOSED')    return 'bg-emerald-50 text-emerald-700';
  if (status === 'ONGOING')   return 'bg-blue-50 text-sankofa-blue';
  if (status === 'CANCELLED') return 'bg-red-50 text-red-700';
  return 'bg-amber-50 text-amber-700';
}

function statusIcon(status: string) {
  if (status === 'CLOSED')    return <CheckCircle2 size={13} className="text-emerald-600"/>;
  if (status === 'ONGOING')   return <Clock        size={13} className="text-sankofa-blue"/>;
  return                             <Calendar     size={13} className="text-amber-500"/>;
}

function typeLabel(type: string) {
  if (type === 'ORDINARY')      return 'Ordinaire';
  if (type === 'EXTRAORDINARY') return 'Extraordinaire';
  if (type === 'EMERGENCY')     return 'Urgence';
  return type;
}

function typeClass(type: string) {
  if (type === 'EXTRAORDINARY') return 'bg-purple-50 text-purple-700';
  if (type === 'EMERGENCY')     return 'bg-red-50 text-red-700';
  return 'bg-slate-100 text-slate-500';
}

// ── Form vide ──────────────────────────────────────────────
const emptyForm = {
  id: '', coproprieteId: '', title: '',
  description: '', type: 'ORDINARY',
  scheduledDate: '', location: '',
  agenda: '', quorum: 50,
};

// ── Page principale ────────────────────────────────────────
export default function AdminAssembleesPage() {
  const [assemblees, setAssemblees]       = useState<Assembly[]>([]);
  const [coproprietes, setCoproprietes]   = useState<Copropriete[]>([]);
  const [loading, setLoading]             = useState(true);
  const [saving, setSaving]               = useState(false);
  const [actionSaving, setActionSaving]   = useState<string | null>(null);
  const [message, setMessage]             = useState('');
  const [error, setError]                 = useState('');
  const [search, setSearch]               = useState('');
  const [filterStatus, setFilterStatus]   = useState('ALL');
  const [filterType, setFilterType]       = useState('ALL');
  const [form, setForm]                   = useState<any>(emptyForm);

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
      const [a, c] = await Promise.all([
        getAssemblies().catch(() => []),
        getCoproprietes().catch(() => []),
      ]);
      setAssemblees(a || []);
      setCoproprietes(c || []);
    } catch {
      notifyError('Impossible de charger les données.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function reset() { setForm(emptyForm); }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim())         { notifyError('Le titre est obligatoire.'); return; }
    if (!form.coproprieteId)        { notifyError('Sélectionnez une copropriété.'); return; }
    if (!form.scheduledDate)        { notifyError('La date est obligatoire.'); return; }
    setSaving(true);
    try {
      await createAssembly({
        coproprieteId: form.coproprieteId,
        title: form.title.trim(),
        assemblyType: form.type,
        meetingDate: form.scheduledDate.slice(0, 10),
        meetingTime: form.scheduledDate.slice(11, 16) || undefined,
        location: form.location || undefined,
        agenda: form.agenda || undefined,
        quorumRequired: Number(form.quorum),
      });
      notify('Assemblée créée.');
      reset();
      await load();
    } catch {
      notifyError('Impossible d\'enregistrer l\'assemblée.');
    } finally {
      setSaving(false);
    }
  }

  async function close(a: Assembly) {
    if (!confirm(`Clôturer l'assemblée "${a.title}" ?`)) return;
    setActionSaving(a.id);
    try {
      await closeAssembly(a.id);
      notify(`Assemblée "${a.title}" clôturée.`);
      await load();
    } catch {
      notifyError('Impossible de clôturer cette assemblée.');
    } finally {
      setActionSaving(null);
    }
  }

  // ── Filtres ──
  const filtered = assemblees.filter(a => {
    const matchSearch = !search ||
      a.title?.toLowerCase().includes(search.toLowerCase()) ||
      a.coproprieteName?.toLowerCase().includes(search.toLowerCase()) ||
      a.location?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || a.status === filterStatus;
    const matchType   = filterType   === 'ALL' || a.assemblyType === filterType;
    return matchSearch && matchStatus && matchType;
  });

  // ── Stats ──
  const plannedCount   = assemblees.filter(a => a.status === 'DRAFT' || a.status === 'PLANNED').length;
  const ongoingCount   = assemblees.filter(a => a.status === 'ONGOING').length;
  const closedCount    = assemblees.filter(a => a.status === 'CLOSED').length;

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration · Copropriétés
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Assemblées Générales</h1>
          <p className="mt-1 text-sm text-slate-500">
            Planifiez et gérez les assemblées générales de copropriété.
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
          { label: 'Planifiées',  value: `${plannedCount}`,   icon: Calendar,    color: 'bg-amber-50 text-amber-600'     },
          { label: 'En cours',    value: `${ongoingCount}`,   icon: Clock,       color: 'bg-blue-50 text-sankofa-blue'   },
          { label: 'Clôturées',   value: `${closedCount}`,    icon: CheckCircle2,color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Total',       value: `${assemblees.length}`, icon: Users,     color: 'bg-slate-100 text-slate-500'    },
        ].map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-2xl font-black text-sankofa-navy">{stat.value}</p>
                </div>
                <div className={`grid h-12 w-12 place-items-center rounded-2xl ${stat.color}`}>
                  <Icon size={22}/>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[400px_1fr]">

        {/* ── Formulaire ── */}
        <form onSubmit={submit}
          className="h-max space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-black text-sankofa-navy">
            <Plus size={18}/>
            Planifier une assemblée
          </h2>

          <Field label="Copropriété *">
            <select value={form.coproprieteId}
              onChange={e => setForm({ ...form, coproprieteId: e.target.value })}
              className="input">
              <option value="">Choisir une copropriété...</option>
              {coproprietes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </Field>

          <Field label="Titre *">
            <input value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="input"
              placeholder="Ex: AG ordinaire 2025 - Résidence Les Jardins"/>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <select value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value })}
                className="input">
                <option value="ORDINARY">Ordinaire</option>
                <option value="EXTRAORDINARY">Extraordinaire</option>
                <option value="EMERGENCY">Urgence</option>
              </select>
            </Field>
            <Field label="Quorum (%)">
              <input type="number" min={0} max={100}
                value={form.quorum}
                onChange={e => setForm({ ...form, quorum: Number(e.target.value) })}
                className="input"/>
            </Field>
          </div>

          <Field label="Date et heure *">
            <input type="datetime-local"
              value={form.scheduledDate}
              onChange={e => setForm({ ...form, scheduledDate: e.target.value })}
              className="input"/>
          </Field>

          <Field label="Lieu">
            <input value={form.location}
              onChange={e => setForm({ ...form, location: e.target.value })}
              className="input"
              placeholder="Ex: Salle de réunion, Résidence Cocody..."/>
          </Field>

          <Field label="Ordre du jour">
            <textarea value={form.agenda} rows={4}
              onChange={e => setForm({ ...form, agenda: e.target.value })}
              className="input resize-none"
              placeholder="1. Approbation des comptes&#10;2. Élection du conseil syndical&#10;3. Travaux à prévoir&#10;..."/>
          </Field>

          <div className="flex gap-2 pt-2">
            <button disabled={saving}
              className="btn-primary flex-1 justify-center disabled:opacity-60">
              <CheckCircle2 size={16} className="mr-1 inline"/>
              {saving ? 'Enregistrement...' : form.id ? 'Modifier' : 'Planifier l\'assemblée'}
            </button>
          </div>
        </form>

        {/* ── Liste des assemblées ── */}
        <div className="space-y-4">

          {/* Filtres + Recherche */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Search size={16} className="text-slate-400"/>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Titre, copropriété, lieu..."
                className="w-44 text-sm outline-none"/>
            </div>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
              <option value="ALL">Tous statuts</option>
              <option value="DRAFT">Planifiée</option>
              <option value="ONGOING">En cours</option>
              <option value="CLOSED">Clôturée</option>
            </select>
            <select value={filterType} onChange={e => setFilterType(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
              <option value="ALL">Tous types</option>
              <option value="ORDINARY">Ordinaire</option>
              <option value="EXTRAORDINARY">Extraordinaire</option>
              <option value="EMERGENCY">Urgence</option>
            </select>
          </div>

          <p className="text-sm font-bold text-slate-500">
            {filtered.length} assemblée{filtered.length > 1 ? 's' : ''} affichée{filtered.length > 1 ? 's' : ''}
          </p>

          {loading ? (
            <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
              Chargement...
            </p>
          ) : filtered.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
              Aucune assemblée dans cette catégorie.
            </p>
          ) : (
            <div className="space-y-4">
              {filtered.map(a => (
                <div key={a.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                  {/* Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-black ${statusClass(a.status)}`}>
                          {statusIcon(a.status)}
                          {statusLabel(a.status)}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-black ${typeClass(a.assemblyType)}`}>
                          {typeLabel(a.assemblyType)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-lg font-black text-sankofa-navy">{a.title}</h3>
                      {a.coproprieteName && (
                        <p className="text-sm font-bold text-sankofa-blue">
                          <Users size={13} className="mr-1 inline"/>
                          {a.coproprieteName}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Détails */}
                  <div className="mt-3 grid gap-2 md:grid-cols-3 text-sm text-slate-500">
                    {a.meetingDate && (
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-slate-400 shrink-0"/>
                        <span>{new Date(`${a.meetingDate}T${a.meetingTime || '00:00'}`).toLocaleString('fr-FR', {
                          day: '2-digit', month: 'long', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}</span>
                      </div>
                    )}
                    {a.location && (
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-slate-400 shrink-0"/>
                        <span>{a.location}</span>
                      </div>
                    )}
                    {a.quorumRequired > 0 && (
                      <div className="flex items-center gap-2">
                        <Users size={14} className="text-slate-400 shrink-0"/>
                        <span>Quorum : {a.quorumRequired}%</span>
                      </div>
                    )}
                  </div>

                  {/* Ordre du jour */}
                  {a.agenda && (
                    <details className="mt-3">
                      <summary className="cursor-pointer text-xs font-black text-slate-400 hover:text-slate-600">
                        <FileText size={12} className="mr-1 inline"/> Voir l'ordre du jour
                      </summary>
                      <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-xs text-slate-600 font-sans">
                        {a.agenda}
                      </pre>
                    </details>
                  )}

                  {/* Actions */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(a.status === 'DRAFT' || a.status === 'PLANNED' || a.status === 'ONGOING') && (
                      <button
                        onClick={() => close(a)}
                        disabled={actionSaving === a.id}
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white disabled:opacity-60 hover:bg-emerald-700 transition">
                        <CheckCircle2 size={13}/>
                        {actionSaving === a.id ? 'Clôture...' : 'Clôturer'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Composant Field ────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}