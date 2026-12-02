'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Users, Search, RefreshCw, Plus,
  Pencil, CheckCircle2, XCircle,
  Building2, CreditCard, FileText
} from 'lucide-react';
import {
  getAllCoproprietes, createCopropriete, updateCopropriete, archiveCopropriete,
  getCoproprieteMembers, createAppelDeFonds,
  type Copropriete, type CoproMember,
} from '@/features/copropriete/services/coproprieteService';
import { formatCurrency } from '@/features/property/services/propertyService';

// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  if (status === 'ACTIVE')   return 'Active';
  if (status === 'INACTIVE') return 'Inactive';
  if (status === 'ARCHIVED') return 'Archivée';
  return status;
}

function statusClass(status: string) {
  if (status === 'ACTIVE')   return 'bg-emerald-50 text-emerald-700';
  if (status === 'INACTIVE') return 'bg-amber-50 text-amber-700';
  return 'bg-slate-100 text-slate-500';
}

function memberStatusLabel(status: string) {
  if (status === 'ACTIVE')    return 'Actif';
  if (status === 'INACTIVE')  return 'Inactif';
  if (status === 'SUSPENDED') return 'Suspendu';
  return status;
}

function memberStatusClass(status: string) {
  if (status === 'ACTIVE')    return 'bg-emerald-50 text-emerald-700';
  if (status === 'SUSPENDED') return 'bg-red-50 text-red-700';
  return 'bg-amber-50 text-amber-700';
}

// ── Form vide ──────────────────────────────────────────────
const emptyForm = {
  id: '', name: '', propertyId: '', address: '',
  city: 'Abidjan', totalUnits: 0, managementFeeRate: 5,
  status: 'ACTIVE', description: '',
};

const emptyAppelForm = {
  coproprieteId: '', amount: 0, description: '',
  dueDate: '', type: 'CHARGES',
};

// ── Page principale ────────────────────────────────────────
export default function AdminCopropriétésPage() {
  const [coproprietes, setCoproprietes] = useState<Copropriete[]>([]);
  const [members, setMembers]           = useState<CoproMember[]>([]);
  const [loading, setLoading]           = useState(true);
  const [saving, setSaving]             = useState(false);
  const [savingAppel, setSavingAppel]   = useState(false);
  const [message, setMessage]           = useState('');
  const [error, setError]               = useState('');
  const [search, setSearch]             = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [activeTab, setActiveTab]       = useState<'list' | 'members' | 'appel'>('list');
  const [form, setForm]                 = useState<any>(emptyForm);
  const [appelForm, setAppelForm]       = useState<any>(emptyAppelForm);
  const [selectedCopro, setSelectedCopro] = useState<Copropriete | null>(null);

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
      const data = await getAllCoproprietes();
      setCoproprietes(data || []);
    } catch {
      notifyError('Impossible de charger les copropriétés.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function loadMembers(coproId: string) {
    try {
      const data = await getCoproprieteMembers(coproId);
      setMembers(data || []);
    } catch {
      setMembers([]);
    }
  }

  function reset() { setForm(emptyForm); setSelectedCopro(null); }

  function edit(c: Copropriete) {
    setForm({
      id: c.id, name: c.name || '', propertyId: c.propertyId || '',
      address: c.address || '', city: c.city || 'Abidjan',
      totalUnits: Number(c.totalUnits || 0),
      managementFeeRate: Number(c.managementFeeRate || 5),
      status: c.status || 'ACTIVE', description: c.description || '',
    });
    setSelectedCopro(c);
    setAppelForm({ ...emptyAppelForm, coproprieteId: c.id });
    loadMembers(c.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { notifyError('Le nom est obligatoire.'); return; }
    setSaving(true);
    try {
      const wasEditing = Boolean(form.id);
      const editingId  = form.id;
      const payload    = { ...form };
      delete payload.id;

      if (wasEditing) {
        await updateCopropriete(editingId, payload);
        notify('Copropriété modifiée.');
      } else {
        await createCopropriete({ name: payload.name, description: payload.description || null, address: payload.address || null, city: payload.city || null, sourcePropertyId: payload.propertyId || null, managementFee: Number(payload.managementFeeRate || 0) });
        notify('Copropriété créée.');
      }
      reset();
      await load();
    } catch {
      notifyError('Impossible d\'enregistrer la copropriété.');
    } finally {
      setSaving(false);
    }
  }

  async function archive(c: Copropriete) {
    if (!confirm(`Archiver la copropriété "${c.name}" ?`)) return;
    try {
      await archiveCopropriete(c.id);
      notify(`"${c.name}" archivée.`);
      await load();
    } catch {
      notifyError('Impossible d\'archiver cette copropriété.');
    }
  }

  async function submitAppel(e: React.FormEvent) {
    e.preventDefault();
    if (!appelForm.coproprieteId) { notifyError('Sélectionnez une copropriété.'); return; }
    if (appelForm.amount <= 0)    { notifyError('Le montant doit être supérieur à 0.'); return; }
    setSavingAppel(true);
    try {
      await createAppelDeFonds(appelForm);
      notify('Appel de fonds créé et envoyé aux copropriétaires.');
      setAppelForm({ ...emptyAppelForm, coproprieteId: appelForm.coproprieteId });
    } catch {
      notifyError('Impossible de créer l\'appel de fonds.');
    } finally {
      setSavingAppel(false);
    }
  }

  // ── Filtres ──
  const filtered = coproprietes.filter(c => {
    const matchSearch = !search ||
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.city?.toLowerCase().includes(search.toLowerCase()) ||
      c.address?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  // ── Stats ──
  const activeCount   = coproprietes.filter(c => c.status === 'ACTIVE').length;
  const totalUnits    = coproprietes.reduce((s, c) => s + Number(c.totalUnits || 0), 0);
  const totalMembers  = coproprietes.reduce((s, c) => s + Number(c.membersCount || 0), 0);
  const totalBudget   = coproprietes.reduce((s, c) => s + Number(c.annualBudget || 0), 0);

  const tabs = [
    { key: 'list',    label: 'Copropriétés', count: coproprietes.length },
    { key: 'members', label: 'Membres',      count: members.length,     disabled: !selectedCopro },
    { key: 'appel',   label: 'Appel de fonds', count: null,             disabled: !selectedCopro },
  ];

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">Copropriétés</h1>
          <p className="mt-1 text-sm text-slate-500">
            Gérez les copropriétés, membres et appels de fonds.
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
          { label: 'Copropriétés actives', value: `${activeCount}`,           icon: Building2,  color: 'bg-blue-50 text-sankofa-blue'   },
          { label: 'Total lots',           value: `${totalUnits}`,            icon: FileText,   color: 'bg-purple-50 text-purple-600'   },
          { label: 'Total copropriétaires',value: `${totalMembers}`,          icon: Users,      color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Budget total annuel',  value: formatCurrency(totalBudget),icon: CreditCard, color: 'bg-amber-50 text-amber-600'     },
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

      <div className="grid gap-6 xl:grid-cols-[400px_1fr]">

        {/* ── Formulaire ── */}
        <form onSubmit={submit}
          className="h-max space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-black text-sankofa-navy">
            <Plus size={18}/>
            {form.id ? 'Modifier la copropriété' : 'Créer une copropriété'}
          </h2>

          <Field label="Nom de la copropriété *">
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="input" placeholder="Ex: Résidence Les Jardins"/>
          </Field>

          <Field label="Description">
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              className="input resize-none" rows={2} placeholder="Description..."/>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Ville">
              <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                className="input" placeholder="Abidjan"/>
            </Field>
            <Field label="Total lots">
              <input type="number" min={0} value={form.totalUnits}
                onChange={e => setForm({ ...form, totalUnits: Number(e.target.value) })}
                className="input"/>
            </Field>
          </div>

          <Field label="Adresse">
            <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
              className="input" placeholder="Cocody, Rue des Jardins..."/>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Frais de gestion (%)">
              <input type="number" min={0} max={100} value={form.managementFeeRate}
                onChange={e => setForm({ ...form, managementFeeRate: Number(e.target.value) })}
                className="input"/>
            </Field>
            <Field label="Statut">
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                className="input">
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="ARCHIVED">Archivée</option>
              </select>
            </Field>
          </div>

          <div className="flex gap-2 pt-2">
            <button disabled={saving}
              className="btn-primary flex-1 justify-center disabled:opacity-60">
              <CheckCircle2 size={16} className="mr-1 inline"/>
              {saving ? 'Enregistrement...' : form.id ? 'Modifier' : 'Créer'}
            </button>
            {form.id && (
              <button type="button" onClick={reset}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-black hover:bg-slate-50">
                Annuler
              </button>
            )}
          </div>
        </form>

        {/* ── Contenu principal ── */}
        <div className="space-y-4">

          {/* Onglets */}
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1 w-max">
            {tabs.map(tab => (
              <button key={tab.key}
                onClick={() => !tab.disabled && setActiveTab(tab.key as any)}
                disabled={Boolean(tab.disabled)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-black transition ${
                  activeTab === tab.key
                    ? 'bg-sankofa-blue text-white'
                    : tab.disabled
                    ? 'cursor-not-allowed text-slate-300'
                    : 'text-slate-500 hover:text-slate-700'
                }`}>
                {tab.label}
                {tab.count !== null && (
                  <span className={`rounded-full px-2 py-0.5 text-xs ${
                    activeTab === tab.key ? 'bg-white/20' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {selectedCopro && (
            <div className="rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-bold text-sankofa-blue">
              📋 Sélection : <b>{selectedCopro.name}</b>
              <button onClick={reset} className="ml-3 text-xs text-slate-400 hover:text-slate-600">
                (désélectionner)
              </button>
            </div>
          )}

          {/* ── Tab Liste copropriétés ── */}
          {activeTab === 'list' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                  <Search size={16} className="text-slate-400"/>
                  <input value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Nom, ville, adresse..."
                    className="w-44 text-sm outline-none"/>
                </div>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
                  <option value="ALL">Tous statuts</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="ARCHIVED">Archivée</option>
                </select>
              </div>

              {loading ? (
                <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
                  Chargement...
                </p>
              ) : filtered.length === 0 ? (
                <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
                  Aucune copropriété trouvée.
                </p>
              ) : (
                filtered.map(c => (
                  <div key={c.id}
                    className={`rounded-2xl border bg-white p-5 shadow-sm transition ${
                      selectedCopro?.id === c.id ? 'border-sankofa-blue' : 'border-slate-200'
                    }`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-black text-sankofa-navy text-lg">{c.name}</h3>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-black ${statusClass(c.status)}`}>
                            {statusLabel(c.status)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">
                          📍 {c.city}{c.address ? ` · ${c.address}` : ''}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                          <span>🏠 {c.totalUnits || 0} lots</span>
                          <span>👥 {c.membersCount || 0} copropriétaires</span>
                          <span>💰 Gestion : {c.managementFeeRate || 0}%</span>
                          {(c.annualBudget || 0) > 0 && (
                            <span>📊 Budget : {formatCurrency(c.annualBudget || 0)}/an</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button onClick={() => { edit(c); setActiveTab('list'); }}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-sankofa-blue hover:bg-blue-50 transition">
                        <Pencil size={13}/> Modifier
                      </button>
                      <button onClick={() => { edit(c); setActiveTab('members'); }}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-slate-600 hover:bg-slate-50 transition">
                        <Users size={13}/> Membres ({c.membersCount || 0})
                      </button>
                      <button onClick={() => { edit(c); setActiveTab('appel'); }}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-slate-600 hover:bg-slate-50 transition">
                        <CreditCard size={13}/> Appel de fonds
                      </button>
                      {c.status !== 'ARCHIVED' && (
                        <button onClick={() => archive(c)}
                          className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-slate-400 hover:bg-slate-50 transition">
                          <XCircle size={13}/> Archiver
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── Tab Membres ── */}
          {activeTab === 'members' && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              {members.length === 0 ? (
                <p className="p-8 text-center font-bold text-slate-400">
                  Aucun membre dans cette copropriété.
                </p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-left text-xs text-slate-400">
                      <th className="px-5 py-3">Copropriétaire</th>
                      <th className="px-5 py-3">Lots</th>
                      <th className="px-5 py-3">Quote-part</th>
                      <th className="px-5 py-3">Charges dues</th>
                      <th className="px-5 py-3">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map(m => (
                      <tr key={m.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                        <td className="px-5 py-4">
                          <p className="font-black text-sankofa-navy">{m.memberName}</p>
                          <p className="text-xs text-slate-500">{m.memberEmail}</p>
                        </td>
                        <td className="px-5 py-4 font-bold">{m.unitNumbers?.join(', ') || '—'}</td>
                        <td className="px-5 py-4 font-bold">{m.sharePercentage || 0}%</td>
                        <td className="px-5 py-4 font-black text-sankofa-red">
                          {formatCurrency(m.outstandingCharges || 0)}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-black ${memberStatusClass(m.status)}`}>
                            {memberStatusLabel(m.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* ── Tab Appel de fonds ── */}
          {activeTab === 'appel' && (
            <form onSubmit={submitAppel}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <h2 className="text-lg font-black text-sankofa-navy">
                <CreditCard size={18} className="mr-2 inline text-sankofa-blue"/>
                Créer un appel de fonds
              </h2>
              {selectedCopro && (
                <div className="rounded-xl bg-blue-50 p-3 text-sm font-bold text-sankofa-blue">
                  Copropriété : {selectedCopro.name}
                  ({selectedCopro.membersCount || 0} copropriétaires)
                </div>
              )}
              <Field label="Type d'appel">
                <select value={appelForm.type}
                  onChange={e => setAppelForm({ ...appelForm, type: e.target.value })}
                  className="input">
                  <option value="CHARGES">Charges courantes</option>
                  <option value="TRAVAUX">Travaux</option>
                  <option value="FONDS_RESERVE">Fonds de réserve</option>
                  <option value="EXCEPTIONNEL">Appel exceptionnel</option>
                </select>
              </Field>
              <Field label="Montant total (FCFA)">
                <input type="number" min={0} value={appelForm.amount}
                  onChange={e => setAppelForm({ ...appelForm, amount: Number(e.target.value) })}
                  className="input"/>
              </Field>
              <Field label="Description">
                <textarea value={appelForm.description} rows={3}
                  onChange={e => setAppelForm({ ...appelForm, description: e.target.value })}
                  className="input resize-none"
                  placeholder="Ex: Charges du 3e trimestre 2025..."/>
              </Field>
              <Field label="Date d'échéance">
                <input type="date" value={appelForm.dueDate}
                  onChange={e => setAppelForm({ ...appelForm, dueDate: e.target.value })}
                  className="input"/>
              </Field>
              <button disabled={savingAppel}
                className="btn-primary w-full justify-center disabled:opacity-60">
                <CheckCircle2 size={16} className="mr-1 inline"/>
                {savingAppel ? 'Création...' : 'Créer et envoyer aux copropriétaires'}
              </button>
            </form>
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