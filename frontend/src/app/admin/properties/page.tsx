'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Building2, CheckCircle2, ImageIcon, Pencil,
  Plus, RefreshCw, Search, Upload, XCircle
} from 'lucide-react';
import {
  getAdminProperties, createProperty, updateProperty,
  uploadPropertyPhoto, uploadPropertyDocument,
} from '@/features/property/services/propertyService';
import { formatCurrency } from '@/features/property/services/propertyService';
import type { Property } from '@/features/property/entities/property';
import { API_ORIGIN } from '@/lib/api';

// ── Utilitaires ────────────────────────────────────────────
function statusLabel(status: string) {
  const labels: Record<string, string> = {
    AVAILABLE: 'Disponible', RESERVED: 'Réservé',
    SOLD: 'Vendu', ARCHIVED: 'Archivé', DRAFT: 'Brouillon',
  };
  return labels[status] || status;
}

function statusClass(status: string) {
  if (status === 'AVAILABLE') return 'bg-emerald-50 text-emerald-700';
  if (status === 'RESERVED')  return 'bg-amber-50 text-amber-700';
  if (status === 'SOLD')      return 'bg-blue-50 text-sankofa-blue';
  if (status === 'ARCHIVED')  return 'bg-slate-100 text-slate-500';
  return 'bg-slate-100 text-slate-500';
}

function opTypeLabel(type: string) {
  const labels: Record<string, string> = {
    DIRECT_PURCHASE: 'Achat direct',
    COOWNERSHIP: 'Copropriété',
    INVESTMENT: 'Investissement',
    TONTINE: 'Épargne Pierre',
    MIXED: 'Mixte',
  };
  return labels[type] || type;
}

function propTypeLabel(type: string) {
  const labels: Record<string, string> = {
    VILLA: 'Villa', APARTMENT: 'Appartement', LAND: 'Terrain',
    BUILDING: 'Immeuble', COMMERCIAL_SPACE: 'Local commercial',
  };
  return labels[type] || type;
}

// ── Form vide ──────────────────────────────────────────────
const emptyForm = {
  id: '',
  title: '',
  description: '',
  propertyType: 'VILLA',
  operationType: 'DIRECT_PURCHASE',
  price: 0,
  surface: 0,
  city: 'Abidjan',
  district: '',
  address: '',
  bedrooms: 0,
  bathrooms: 0,
  parkingSpaces: 0,
  status: 'AVAILABLE',
  legalStatus: 'IN_REVIEW',
  mainImageUrl: '',
  dossierFees: 0,
  notaryFees: 0,
  advanceRate: 10,
  eligibleCopropriete: false,
  eligibleInvestissement: false,
  isFeatured: false,
  isPublished: false,
  totalShares: 0,
  sharePrice: 0,
  expectedRoi: 0,
  monthlyContribution: 0,
  maxMembers: 0,
  fundingTarget: 0,
};

// ── Page principale ────────────────────────────────────────
export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [message, setMessage]       = useState('');
  const [error, setError]           = useState('');
  const [search, setSearch]         = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterType, setFilterType]     = useState('ALL');
  const [form, setForm]             = useState<any>(emptyForm);
  const [photoFile, setPhotoFile]   = useState<File | null>(null);
  const [docFile, setDocFile]       = useState<File | null>(null);
  const [uploading, setUploading]   = useState(false);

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
      const data = await getAdminProperties();
      setProperties(data || []);
    } catch {
      notifyError('Impossible de charger les biens.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function reset() { setForm(emptyForm); setPhotoFile(null); setDocFile(null); }

  function edit(p: Property) {
    setForm({
      ...emptyForm,
      id: p.id, title: p.title, description: p.description || '',
      propertyType: p.propertyType, operationType: p.operationType,
      price: Number(p.price || 0), surface: Number(p.surface || 0),
      city: p.city || '', district: p.district || '', address: p.address || '',
      bedrooms: Number(p.bedrooms || 0), bathrooms: Number(p.bathrooms || 0),
      parkingSpaces: Number(p.parkingSpaces || 0),
      status: p.status, legalStatus: p.legalStatus,
      mainImageUrl: p.mainImageUrl || '',
      dossierFees: Number(p.dossierFees || 0),
      notaryFees: Number(p.notaryFees || 0),
      advanceRate: Number(p.advanceRate || 10),
      eligibleCopropriete: Boolean(p.eligibleCopropriete),
      eligibleInvestissement: Boolean(p.eligibleInvestissement),
      isFeatured: Boolean(p.isFeatured),
      isPublished: Boolean(p.isPublished),
      totalShares: Number(p.totalShares || 0),
      sharePrice: Number(p.sharePrice || 0),
      expectedRoi: Number(p.expectedRoi || 0),
      monthlyContribution: Number(p.monthlyContribution || 0),
      maxMembers: Number(p.maxMembers || 0),
      fundingTarget: Number(p.fundingTarget || 0),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) { notifyError('Le titre est obligatoire.'); return; }
    setSaving(true);
    try {
      const wasEditing = Boolean(form.id);
      const editingId  = form.id;
      const payload    = { ...form };
      delete payload.id;

      let propertyId = editingId;
      if (wasEditing) {
        await updateProperty(editingId, payload);
        notify('Bien modifié avec succès.');
      } else {
        const created = await createProperty(payload);
        propertyId = created.id;
        notify('Bien créé avec succès.');
      }

      // Upload photo si sélectionnée
      if (photoFile && propertyId) {
        setUploading(true);
        await uploadPropertyPhoto(propertyId, photoFile, { category: 'MAIN', primary: true });
        setUploading(false);
      }

      // Upload document si sélectionné
      if (docFile && propertyId) {
        setUploading(true);
        await uploadPropertyDocument(propertyId, docFile, 'LEGAL');
        setUploading(false);
      }

      reset();
      await load();
    } catch {
      notifyError('Impossible d\'enregistrer le bien. Vérifiez les champs saisis.');
      setUploading(false);
    } finally {
      setSaving(false);
    }
  }

  // ── Filtres ──
  const filtered = properties.filter(p => {
    const matchSearch = !search ||
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.city?.toLowerCase().includes(search.toLowerCase()) ||
      p.district?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || p.status === filterStatus;
    const matchType   = filterType   === 'ALL' || p.operationType === filterType;
    return matchSearch && matchStatus && matchType;
  });

  // ── Stats ──
  const availableCount = properties.filter(p => p.status === 'AVAILABLE').length;
  const publishedCount = properties.filter(p => p.isPublished).length;
  const featuredCount  = properties.filter(p => p.isFeatured).length;
  const totalValue     = properties.reduce((s, p) => s + Number(p.price || 0), 0);

  const isCollective = ['COOWNERSHIP', 'INVESTMENT', 'TONTINE'].includes(form.operationType);

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">Administration</p>
          <h1 className="text-3xl font-black text-sankofa-navy">Gestion des biens</h1>
          <p className="mt-1 text-sm text-slate-500">
            Créez, modifiez et publiez les biens immobiliers de SANKOFA AFR'K.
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
          { label: 'Total biens',    value: `${properties.length}`, icon: Building2,   color: 'bg-blue-50 text-sankofa-blue'   },
          { label: 'Disponibles',    value: `${availableCount}`,    icon: CheckCircle2,color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Publiés',        value: `${publishedCount}`,    icon: RefreshCw,   color: 'bg-purple-50 text-purple-600'   },
          { label: 'Valeur totale',  value: formatCurrency(totalValue), icon: Building2, color: 'bg-amber-50 text-amber-600'  },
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

      <div className="grid gap-6 xl:grid-cols-[480px_1fr]">

        {/* ── Formulaire ── */}
        <form onSubmit={submit} className="h-max space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-black text-sankofa-navy">
            <Plus size={18}/>
            {form.id ? 'Modifier le bien' : 'Ajouter un bien'}
          </h2>

          {/* Infos de base */}
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">Informations générales</p>
            <Field label="Titre *">
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                className="input" placeholder="Ex: Villa Riviera Golf 4"/>
            </Field>
            <Field label="Description">
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                className="input resize-none" rows={3} placeholder="Description du bien..."/>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Type de bien">
                <select value={form.propertyType} onChange={e => setForm({ ...form, propertyType: e.target.value })} className="input">
                  <option value="VILLA">Villa</option>
                  <option value="APARTMENT">Appartement</option>
                  <option value="LAND">Terrain</option>
                  <option value="BUILDING">Immeuble</option>
                  <option value="COMMERCIAL_SPACE">Local commercial</option>
                </select>
              </Field>
              <Field label="Type d'opération">
                <select value={form.operationType} onChange={e => setForm({ ...form, operationType: e.target.value })} className="input">
                  <option value="DIRECT_PURCHASE">Achat direct</option>
                  <option value="COOWNERSHIP">Copropriété</option>
                  <option value="INVESTMENT">Investissement</option>
                  <option value="TONTINE">Épargne Pierre</option>
                  <option value="MIXED">Mixte</option>
                </select>
              </Field>
            </div>
          </div>

          {/* Localisation */}
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">Localisation</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Ville">
                <input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                  className="input" placeholder="Abidjan"/>
              </Field>
              <Field label="Commune / Quartier">
                <input value={form.district} onChange={e => setForm({ ...form, district: e.target.value })}
                  className="input" placeholder="Cocody"/>
              </Field>
            </div>
            <Field label="Adresse complète">
              <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                className="input" placeholder="Rue, lot, résidence..."/>
            </Field>
          </div>

          {/* Prix et surface */}
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">Prix & Surface</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Prix (FCFA)">
                <input type="number" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })}
                  className="input" min={0}/>
              </Field>
              <Field label="Surface (m²)">
                <input type="number" value={form.surface} onChange={e => setForm({ ...form, surface: Number(e.target.value) })}
                  className="input" min={0}/>
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Chambres">
                <input type="number" value={form.bedrooms} onChange={e => setForm({ ...form, bedrooms: Number(e.target.value) })}
                  className="input" min={0}/>
              </Field>
              <Field label="Douches">
                <input type="number" value={form.bathrooms} onChange={e => setForm({ ...form, bathrooms: Number(e.target.value) })}
                  className="input" min={0}/>
              </Field>
              <Field label="Parking">
                <input type="number" value={form.parkingSpaces} onChange={e => setForm({ ...form, parkingSpaces: Number(e.target.value) })}
                  className="input" min={0}/>
              </Field>
            </div>
          </div>

          {/* Frais */}
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">Frais & Avance</p>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Frais dossier">
                <input type="number" value={form.dossierFees} onChange={e => setForm({ ...form, dossierFees: Number(e.target.value) })}
                  className="input" min={0}/>
              </Field>
              <Field label="Frais notaire">
                <input type="number" value={form.notaryFees} onChange={e => setForm({ ...form, notaryFees: Number(e.target.value) })}
                  className="input" min={0}/>
              </Field>
              <Field label="Taux avance (%)">
                <input type="number" value={form.advanceRate} onChange={e => setForm({ ...form, advanceRate: Number(e.target.value) })}
                  className="input" min={0} max={100}/>
              </Field>
            </div>
          </div>

          {/* Collectif (si applicable) */}
          {isCollective && (
            <div className="space-y-3">
              <p className="text-xs font-black uppercase tracking-wider text-slate-400">Paramètres collectifs</p>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Objectif collecte">
                  <input type="number" value={form.fundingTarget} onChange={e => setForm({ ...form, fundingTarget: Number(e.target.value) })}
                    className="input" min={0}/>
                </Field>
                <Field label="ROI estimé (%)">
                  <input type="number" value={form.expectedRoi} onChange={e => setForm({ ...form, expectedRoi: Number(e.target.value) })}
                    className="input" min={0}/>
                </Field>
                <Field label="Total de parts">
                  <input type="number" value={form.totalShares} onChange={e => setForm({ ...form, totalShares: Number(e.target.value) })}
                    className="input" min={0}/>
                </Field>
                <Field label="Prix par part">
                  <input type="number" value={form.sharePrice} onChange={e => setForm({ ...form, sharePrice: Number(e.target.value) })}
                    className="input" min={0}/>
                </Field>
                <Field label="Cotisation mensuelle">
                  <input type="number" value={form.monthlyContribution} onChange={e => setForm({ ...form, monthlyContribution: Number(e.target.value) })}
                    className="input" min={0}/>
                </Field>
                <Field label="Membres max">
                  <input type="number" value={form.maxMembers} onChange={e => setForm({ ...form, maxMembers: Number(e.target.value) })}
                    className="input" min={0}/>
                </Field>
              </div>
            </div>
          )}

          {/* Statut */}
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">Statut & Publication</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Statut">
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="input">
                  <option value="AVAILABLE">Disponible</option>
                  <option value="RESERVED">Réservé</option>
                  <option value="SOLD">Vendu</option>
                  <option value="ARCHIVED">Archivé</option>
                  <option value="DRAFT">Brouillon</option>
                </select>
              </Field>
              <Field label="Statut juridique">
                <select value={form.legalStatus} onChange={e => setForm({ ...form, legalStatus: e.target.value })} className="input">
                  <option value="IN_REVIEW">En revue</option>
                  <option value="VERIFIED">Vérifié</option>
                  <option value="DISPUTED">Contesté</option>
                </select>
              </Field>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              {[
                { key: 'isPublished',         label: 'Publié'               },
                { key: 'isFeatured',          label: 'En vedette'           },
                { key: 'eligibleCopropriete', label: 'Éligible copropriété' },
                { key: 'eligibleInvestissement', label: 'Éligible investissement' },
              ].map(opt => (
                <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form[opt.key])}
                    onChange={e => setForm({ ...form, [opt.key]: e.target.checked })}
                    className="h-4 w-4 rounded"
                  />
                  <span className="font-bold text-slate-600">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Médias */}
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">Médias</p>
            <Field label="URL image principale">
              <input value={form.mainImageUrl} onChange={e => setForm({ ...form, mainImageUrl: e.target.value })}
                className="input" placeholder="https://..."/>
            </Field>
            <Field label="Photo à uploader">
              <input type="file" accept=".jpg,.jpeg,.png,.webp"
                onChange={e => setPhotoFile(e.target.files?.[0] || null)}
                className="input text-sm"/>
              {photoFile && <p className="mt-1 text-xs text-slate-400">📷 {photoFile.name}</p>}
            </Field>
            <Field label="Document à uploader (PDF)">
              <input type="file" accept=".pdf,.doc,.docx"
                onChange={e => setDocFile(e.target.files?.[0] || null)}
                className="input text-sm"/>
              {docFile && <p className="mt-1 text-xs text-slate-400">📄 {docFile.name}</p>}
            </Field>
          </div>

          {/* Boutons */}
          <div className="flex gap-2 pt-2">
            <button disabled={saving || uploading}
              className="btn-primary flex-1 justify-center disabled:opacity-60">
              <CheckCircle2 size={16} className="mr-1 inline"/>
              {uploading ? 'Upload en cours...' : saving ? 'Enregistrement...' : form.id ? 'Modifier' : 'Créer le bien'}
            </button>
            {form.id && (
              <button type="button" onClick={reset}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-black hover:bg-slate-50">
                Annuler
              </button>
            )}
          </div>
        </form>

        {/* ── Liste des biens ── */}
        <div className="space-y-4">

          {/* Filtres + Recherche */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Search size={16} className="text-slate-400"/>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Titre, ville, quartier..."
                className="w-44 text-sm outline-none"/>
            </div>
            <div className="flex items-center gap-2">
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
                <option value="ALL">Tous statuts</option>
                <option value="AVAILABLE">Disponible</option>
                <option value="RESERVED">Réservé</option>
                <option value="SOLD">Vendu</option>
                <option value="ARCHIVED">Archivé</option>
              </select>
              <select value={filterType} onChange={e => setFilterType(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
                <option value="ALL">Tous types</option>
                <option value="DIRECT_PURCHASE">Achat direct</option>
                <option value="COOWNERSHIP">Copropriété</option>
                <option value="INVESTMENT">Investissement</option>
              </select>
            </div>
          </div>

          <p className="text-sm font-bold text-slate-500">
            {filtered.length} bien{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
          </p>

          {loading && (
            <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
              Chargement des biens...
            </p>
          )}

          {!loading && filtered.length === 0 && (
            <p className="rounded-2xl border border-dashed p-8 text-center font-bold text-slate-400">
              Aucun bien ne correspond aux filtres.
            </p>
          )}

          {filtered.map(p => (
            <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex gap-4">
                {/* Image */}
                {p.mainImageUrl ? (
                  <div className="h-24 w-24 shrink-0 rounded-xl bg-cover bg-center"
                    style={{ backgroundImage: `url(${p.mainImageUrl.startsWith('/') ? `${API_ORIGIN}${p.mainImageUrl}` : p.mainImageUrl})` }}/>
                ) : (
                  <div className="grid h-24 w-24 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-300">
                    <ImageIcon size={24}/>
                  </div>
                )}

                {/* Infos */}
                <div className="flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-black ${statusClass(p.status)}`}>
                          {statusLabel(p.status)}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-500">
                          {opTypeLabel(p.operationType)}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-500">
                          {propTypeLabel(p.propertyType)}
                        </span>
                        {p.isFeatured  && <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-black text-amber-600">⭐ Vedette</span>}
                        {p.isPublished && <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-black text-emerald-600">✅ Publié</span>}
                      </div>
                      <h3 className="mt-1.5 text-lg font-black text-sankofa-navy">{p.title}</h3>
                      <p className="text-sm text-slate-500">
                        {p.city}{p.district ? `, ${p.district}` : ''} · {p.surface ? `${p.surface} m²` : '—'}
                      </p>
                    </div>
                    <p className="font-black text-sankofa-green text-lg">{formatCurrency(p.price)}</p>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <button onClick={() => edit(p)}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-black text-sankofa-blue hover:bg-blue-50 transition">
                      <Pencil size={13}/> Modifier
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Composant Field réutilisable ───────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}