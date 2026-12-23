'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Scale, Search, RefreshCw, Plus,
  Pencil, CheckCircle2, XCircle, Phone, Mail
} from 'lucide-react';
import {
  listNotaries, createNotary, updateNotary,
  type Notary,
} from '@/features/notary/services/notaryService';

// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  if (status === 'ACTIVE')   return 'Actif';
  if (status === 'INACTIVE') return 'Inactif';
  if (status === 'SUSPENDED') return 'Suspendu';
  return status;
}

function statusClass(status: string) {
  if (status === 'ACTIVE')   return 'bg-emerald-50 text-emerald-700';
  if (status === 'INACTIVE') return 'bg-amber-50 text-amber-700';
  if (status === 'SUSPENDED') return 'bg-slate-100 text-slate-500';
  return 'bg-slate-100 text-slate-500';
}

// ── Form vide ──────────────────────────────────────────────
const emptyForm = {
  id: '', firstName: '', lastName: '', email: '',
  phone: '', officeName: '', address: '', city: 'Abidjan',
  licenseNumber: '', status: 'ACTIVE', password: '',
};

// ── Page principale ────────────────────────────────────────
export default function AdminNotariesPage() {
  const [notaries, setNotaries] = useState<Notary[]>([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [message, setMessage]   = useState('');
  const [error, setError]       = useState('');
  const [search, setSearch]     = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [form, setForm]         = useState<any>(emptyForm);
  const [selected, setSelected] = useState<Notary | null>(null);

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
      const data = await listNotaries();
      setNotaries(data || []);
    } catch {
      notifyError('Impossible de charger les notaires.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function reset() { setForm(emptyForm); setSelected(null); }

  function edit(n: Notary) {
    setForm({
      id: n.id, firstName: n.firstName || '',
      lastName: n.lastName || '', email: n.email || '',
      phone: n.phone || '', officeName: n.officeName || '',
      address: n.address || '', city: n.city || 'Abidjan',
      licenseNumber: n.licenseNumber || '', status: n.status || 'ACTIVE',
    });
    setSelected(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      notifyError('Le prénom et le nom sont obligatoires.');
      return;
    }
    if (!form.email.trim()) {
      notifyError('L\'email est obligatoire.');
      return;
    }
    setSaving(true);
    try {
      const wasEditing = Boolean(form.id);
      const editingId  = form.id;
      const payload    = { ...form };
      delete payload.id;
      if (wasEditing || !payload.password) delete payload.password;

      if (wasEditing) {
        await updateNotary(editingId, payload);
        notify('Notaire modifié avec succès.');
      } else {
        await createNotary(payload);
        notify('Notaire créé avec succès.');
      }
      reset();
      await load();
    } catch {
      notifyError('Impossible d\'enregistrer le notaire.');
    } finally {
      setSaving(false);
    }
  }

  async function deactivate(n: Notary) {
    if (!confirm(`Désactiver le notaire ${n.firstName} ${n.lastName} ?`)) return;
    try {
      await updateNotary(n.id, { status: 'INACTIVE' });
      notify(`${n.firstName} ${n.lastName} désactivé.`);
      await load();
    } catch {
      notifyError('Impossible de désactiver ce notaire.');
    }
  }

  // ── Filtres ──
  const filtered = notaries.filter(n => {
    const matchSearch = !search ||
      n.firstName?.toLowerCase().includes(search.toLowerCase()) ||
      n.lastName?.toLowerCase().includes(search.toLowerCase()) ||
      n.email?.toLowerCase().includes(search.toLowerCase()) ||
      n.city?.toLowerCase().includes(search.toLowerCase()) ||
      n.licenseNumber?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || n.status === filterStatus;
    return matchSearch && matchStatus;
  });

  // ── Stats ──
  const activeCount   = notaries.filter(n => n.status === 'ACTIVE').length;
  const inactiveCount = notaries.filter(n => n.status === 'INACTIVE').length;
  const suspendedCount = notaries.filter(n => n.status === 'SUSPENDED').length;

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Notaires</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gérez les notaires partenaires de SANKOFA AFR'K.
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
          { label: 'Total notaires', value: `${notaries.length}`, color: 'bg-blue-50 text-sankofa-blue'   },
          { label: 'Actifs',         value: `${activeCount}`,     color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Inactifs',       value: `${inactiveCount}`,   color: 'bg-amber-50 text-amber-600'     },
          { label: 'Suspendus',      value: `${suspendedCount}`,  color: 'bg-slate-100 text-slate-500'    },
        ].map(stat => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="mt-2 text-2xl font-black text-sankofa-navy">{stat.value}</p>
              </div>
              <div className={`grid h-12 w-12 place-items-center rounded-2xl ${stat.color}`}>
                <Scale size={22}/>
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
            {form.id ? 'Modifier le notaire' : 'Ajouter un notaire'}
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Prénom *">
              <input value={form.firstName}
                onChange={e => setForm({ ...form, firstName: e.target.value })}
                className="input" placeholder="Ex: Kouamé"/>
            </Field>
            <Field label="Nom *">
              <input value={form.lastName}
                onChange={e => setForm({ ...form, lastName: e.target.value })}
                className="input" placeholder="Ex: Assouan"/>
            </Field>
          </div>

          <Field label="Email *">
            <input type="email" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="input" placeholder="notaire@cabinet.ci"/>
          </Field>

          {!form.id && (
            <Field label="Mot de passe initial * (8 caractères min.)">
              <input type="password" value={form.password || ''} minLength={8}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="input" placeholder="À transmettre au notaire"/>
            </Field>
          )}

          <Field label="Téléphone">
            <input value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              className="input" placeholder="+225 07 00 00 00 00"/>
          </Field>

          <Field label="Ville">
            <input value={form.city}
              onChange={e => setForm({ ...form, city: e.target.value })}
              className="input" placeholder="Abidjan"/>
          </Field>

          <Field label="Nom du cabinet">
            <input value={form.officeName}
              onChange={e => setForm({ ...form, officeName: e.target.value })}
              className="input" placeholder="Cabinet notarial..."/>
          </Field>

          <Field label="Adresse du cabinet">
            <input value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
              className="input" placeholder="Cocody, Boulevard Latrille..."/>
          </Field>

          <Field label="Numéro de licence">
            <input value={form.licenseNumber}
              onChange={e => setForm({ ...form, licenseNumber: e.target.value })}
              className="input" placeholder="NOT-CI-2024-001"/>
          </Field>

          <Field label="Statut">
            <select value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value })}
              className="input">
              <option value="ACTIVE">Actif</option>
              <option value="INACTIVE">Inactif</option>
              <option value="SUSPENDED">Suspendu</option>
            </select>
          </Field>

          <div className="flex gap-2 pt-2">
            <button disabled={saving}
              className="btn-primary flex-1 justify-center disabled:opacity-60">
              <CheckCircle2 size={16} className="mr-1 inline"/>
              {saving ? 'Enregistrement...' : form.id ? 'Modifier' : 'Ajouter le notaire'}
            </button>
            {form.id && (
              <button type="button" onClick={reset}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-black hover:bg-slate-50">
                Annuler
              </button>
            )}
          </div>
        </form>

        {/* ── Liste des notaires ── */}
        <div className="space-y-4">

          {/* Filtres + Recherche */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Search size={16} className="text-slate-400"/>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Nom, email, ville, licence..."
                className="w-44 text-sm outline-none"/>
            </div>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
              <option value="ALL">Tous statuts</option>
              <option value="ACTIVE">Actifs</option>
              <option value="INACTIVE">Inactifs</option>
              <option value="SUSPENDED">Suspendus</option>
            </select>
          </div>

          <p className="text-sm font-bold text-slate-500">
            {filtered.length} notaire{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
          </p>

          {loading && (
            <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
              Chargement...
            </p>
          )}

          {!loading && filtered.length === 0 && (
            <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
              Aucun notaire trouvé.
            </p>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map(n => (
              <div key={n.id}
                className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 ${
                  selected?.id === n.id ? 'border-sankofa-blue' : 'border-slate-200'
                }`}>

                {/* Header carte */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 place-items-center rounded-full bg-sankofa-blue/10 text-lg font-black text-sankofa-blue">
                      {n.firstName?.[0]}{n.lastName?.[0]}
                    </div>
                    <div>
                      <p className="font-black text-sankofa-navy">
                        Me {n.firstName} {n.lastName}
                      </p>
                      {n.officeName && (
                        <p className="text-xs text-slate-500">{n.officeName}</p>
                      )}
                      {n.licenseNumber && (
                        <p className="text-xs text-slate-400">{n.licenseNumber}</p>
                      )}
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-black ${statusClass(n.status)}`}>
                    {statusLabel(n.status)}
                  </span>
                </div>

                {/* Détails */}
                <div className="mt-4 space-y-2 text-sm">
                  {n.email && (
                    <div className="flex items-center gap-2 text-slate-600">
                      <Mail size={14} className="text-slate-400"/>
                      {n.email}
                    </div>
                  )}
                  {n.phone && (
                    <div className="flex items-center gap-2 text-slate-600">
                      <Phone size={14} className="text-slate-400"/>
                      {n.phone}
                    </div>
                  )}
                  {(n.city || n.address) && (
                    <p className="text-slate-500 text-xs">
                      📍 {[n.city, n.address].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  <button onClick={() => edit(n)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-sankofa-blue hover:bg-blue-50 transition">
                    <Pencil size={13}/> Modifier
                  </button>
                  {n.status !== 'INACTIVE' && (
                    <button onClick={() => deactivate(n)}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-slate-500 hover:bg-slate-50 transition">
                      <XCircle size={13}/> Désactiver
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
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