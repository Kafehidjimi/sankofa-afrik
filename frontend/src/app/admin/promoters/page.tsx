'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Building2, Search, RefreshCw, Plus,
  Pencil, CheckCircle2, XCircle, Phone, Mail, MapPin
} from 'lucide-react';
import {
  getPromoters, createPromoter, updatePromoter, archivePromoter,
  type Promoter, type PromoterPayload,
} from '@/features/promoter/services/promoterService';

// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  if (status === 'ACTIVE')   return 'Actif';
  if (status === 'ARCHIVED') return 'Archivé';
  return status;
}

function statusClass(status: string) {
  if (status === 'ACTIVE')    return 'bg-emerald-50 text-emerald-700';
  if (status === 'ARCHIVED')  return 'bg-slate-100 text-slate-500';
  return 'bg-slate-100 text-slate-500';
}

// ── Form vide ──────────────────────────────────────────────
const emptyForm = {
  id: '', name: '', email: '', phone: '', address: '',
};

// ── Page principale ────────────────────────────────────────
export default function AdminPromotersPage() {
  const [promoters, setPromoters] = useState<Promoter[]>([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [message, setMessage]     = useState('');
  const [error, setError]         = useState('');
  const [search, setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [form, setForm]           = useState<typeof emptyForm>(emptyForm);
  const [selected, setSelected]   = useState<Promoter | null>(null);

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
      const data = await getPromoters();
      setPromoters(data || []);
    } catch {
      notifyError('Impossible de charger les promoteurs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function reset() { setForm(emptyForm); setSelected(null); }

  function edit(p: Promoter) {
    setForm({
      id: p.id,
      name: p.name || '',
      email: p.email || '',
      phone: p.phone || '',
      address: p.address || '',
    });
    setSelected(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      notifyError('Le nom de la société est obligatoire.');
      return;
    }
    setSaving(true);
    try {
      const wasEditing = Boolean(form.id);
      const editingId  = form.id;
      const payload: PromoterPayload = {
        name: form.name.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
      };

      if (wasEditing) {
        await updatePromoter(editingId, payload);
        notify('Promoteur modifié avec succès.');
      } else {
        await createPromoter(payload);
        notify('Promoteur créé avec succès.');
      }
      reset();
      await load();
    } catch {
      notifyError('Impossible d\'enregistrer le promoteur.');
    } finally {
      setSaving(false);
    }
  }

  async function archive(p: Promoter) {
    if (!confirm(`Archiver le promoteur "${p.name}" ?`)) return;
    try {
      await archivePromoter(p.id);
      notify(`"${p.name}" archivé.`);
      await load();
    } catch {
      notifyError('Impossible d\'archiver ce promoteur.');
    }
  }

  // ── Filtres ──
  const filtered = promoters.filter(p => {
    const matchSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email?.toLowerCase().includes(search.toLowerCase()) ||
      p.phone?.toLowerCase().includes(search.toLowerCase()) ||
      p.address?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  // ── Stats ──
  const activeCount   = promoters.filter(p => p.status === 'ACTIVE').length;
  const archivedCount = promoters.filter(p => p.status === 'ARCHIVED').length;

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Promoteurs</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gérez les promoteurs immobiliers partenaires de SANKOFA AFR'K.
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
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: 'Total promoteurs', value: `${promoters.length}`, color: 'bg-blue-50 text-sankofa-blue'   },
          { label: 'Actifs',           value: `${activeCount}`,      color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Archivés',         value: `${archivedCount}`,    color: 'bg-slate-100 text-slate-500'    },
        ].map(stat => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="mt-2 text-2xl font-black text-sankofa-navy">{stat.value}</p>
              </div>
              <div className={`grid h-12 w-12 place-items-center rounded-2xl ${stat.color}`}>
                <Building2 size={22}/>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[400px_1fr]">

        {/* ── Formulaire ── */}
        <form onSubmit={submit}
          className="h-max space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-black text-sankofa-navy">
            <Plus size={18}/>
            {form.id ? 'Modifier le promoteur' : 'Ajouter un promoteur'}
          </h2>

          <Field label="Nom du promoteur *">
            <input value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="input" placeholder="Ex: Groupe Immobilier Abidjan"/>
          </Field>

          <Field label="Email">
            <input type="email" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="input" placeholder="contact@promoteur.ci"/>
          </Field>

          <Field label="Téléphone">
            <input value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              className="input" placeholder="+225 07 00 00 00 00"/>
          </Field>

          <Field label="Adresse">
            <input value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
              className="input" placeholder="Plateau, Avenue Lamblin..."/>
          </Field>

          <div className="flex gap-2 pt-2">
            <button disabled={saving}
              className="btn-primary flex-1 justify-center disabled:opacity-60">
              <CheckCircle2 size={16} className="mr-1 inline"/>
              {saving ? 'Enregistrement...' : form.id ? 'Modifier' : 'Ajouter le promoteur'}
            </button>
            {form.id && (
              <button type="button" onClick={reset}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-black hover:bg-slate-50">
                Annuler
              </button>
            )}
          </div>
        </form>

        {/* ── Liste des promoteurs ── */}
        <div className="space-y-4">

          {/* Filtres + Recherche */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Search size={16} className="text-slate-400"/>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Nom, email, téléphone, adresse..."
                className="w-44 text-sm outline-none"/>
            </div>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
              <option value="ALL">Tous statuts</option>
              <option value="ACTIVE">Actifs</option>
              <option value="ARCHIVED">Archivés</option>
            </select>
          </div>

          <p className="text-sm font-bold text-slate-500">
            {filtered.length} promoteur{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
          </p>

          {loading ? (
            <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
              Chargement...
            </p>
          ) : filtered.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
              Aucun promoteur trouvé.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map(p => (
                <div key={p.id}
                  className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 ${
                    selected?.id === p.id ? 'border-sankofa-blue' : 'border-slate-200'
                  }`}>

                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-12 w-12 place-items-center rounded-xl bg-sankofa-blue/10 text-lg font-black text-sankofa-blue">
                        {p.name?.[0]}
                      </div>
                      <div>
                        <p className="font-black text-sankofa-navy">{p.name}</p>
                      </div>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-black ${statusClass(p.status)}`}>
                      {statusLabel(p.status)}
                    </span>
                  </div>

                  {/* Infos */}
                  <div className="mt-4 space-y-1.5 text-sm">
                    {p.email && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mail size={13} className="text-slate-400"/>
                        {p.email}
                      </div>
                    )}
                    {p.phone && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Phone size={13} className="text-slate-400"/>
                        {p.phone}
                      </div>
                    )}
                    {p.address && (
                      <div className="flex items-center gap-2 text-slate-500 text-xs">
                        <MapPin size={13} className="text-slate-400"/>
                        {p.address}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => edit(p)}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-sankofa-blue hover:bg-blue-50 transition">
                      <Pencil size={13}/> Modifier
                    </button>
                    {p.status !== 'ARCHIVED' && (
                      <button onClick={() => archive(p)}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-slate-400 hover:bg-slate-50 transition">
                        <XCircle size={13}/> Archiver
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