'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ImagePlus, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { api, mediaUrl } from '@/lib/api';
import {
  createCmsService, createCmsSimple, createCmsSlider, deleteCmsService, deleteCmsSimple, deleteCmsSlider,
  getCmsList, getCmsPages, getCmsServices, getCmsSliders, saveCmsPage, updateCmsService, updateCmsSimple, updateCmsSlider,
  type CmsPage,
} from '@/features/cms/services/cmsService';

type Tab = 'sliders' | 'realizations' | 'services' | 'pages';

const tabs: { key: Tab; label: string; help: string }[] = [
  { key: 'sliders',      label: "Photos de l'accueil", help: "Les grandes photos en haut de la page d'accueil. La première affichée est celle avec le plus petit numéro d'ordre." },
  { key: 'realizations', label: 'Réalisations',        help: 'Vos projets terminés, affichés sur « Nos projets → Réalisations » et sur « Qui sommes-nous ».' },
  { key: 'services',     label: 'Services',            help: 'Les cartes de la page « Services » (titre, texte et photo).' },
  { key: 'pages',        label: 'Bannières des pages', help: 'La photo de fond en haut de chaque page.' },
];

const bannerPages = [
  { slug: 'qui-sommes-nous',   title: 'Qui sommes-nous ?' },
  { slug: 'comment-ca-marche', title: 'Comment ça marche' },
  { slug: 'nos-projets',       title: 'Nos projets' },
  { slug: 'services',          title: 'Services' },
];

const serviceIcons = ['Home', 'TrendingUp', 'Users', 'Wallet', 'FileCheck2', 'Landmark', 'Building2', 'ShieldCheck', 'Sofa'];

type Item = Record<string, any>;

function errorText(err: any, fallback: string) {
  return err?.response?.data?.message || fallback;
}

async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/files/cms/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  return data.fileUrl;
}

// ── Choix d'une photo (envoi depuis l'ordinateur ou le téléphone) ──
function ImagePicker({ value, onChange, onError }: { value?: string; onChange: (url: string) => void; onError: (m: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 9 * 1024 * 1024) { onError('Photo trop lourde (9 Mo maximum).'); return; }
    setBusy(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      onError(errorText(err, "La photo n'a pas pu être envoyée."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="h-24 w-36 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 bg-cover bg-center"
        style={value ? { backgroundImage: `url(${mediaUrl(value)})` } : undefined}>
        {!value && <div className="grid h-full place-items-center text-xs font-bold text-slate-400">Aucune photo</div>}
      </div>
      <div className="space-y-2">
        <button type="button" onClick={() => input.current?.click()} disabled={busy}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-black text-sankofa-blue hover:bg-blue-50 disabled:opacity-60">
          <ImagePlus size={16}/> {busy ? 'Envoi...' : value ? 'Changer la photo' : 'Choisir une photo'}
        </button>
        <p className="text-xs text-slate-400">JPG, PNG ou WEBP · 9 Mo maximum</p>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pick}/>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="text-sm font-bold text-slate-600">{label}</span><div className="mt-1">{children}</div></label>;
}

const inputCls = 'w-full rounded-xl border border-slate-200 px-4 py-2.5 font-bold outline-none focus:border-sankofa-blue';

export default function AdminCmsPhotosPage() {
  const [tab, setTab] = useState<Tab>('sliders');
  const [items, setItems] = useState<Item[]>([]);
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [editing, setEditing] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function notify(m: string) { setError(''); setMessage(m); setTimeout(() => setMessage(''), 3500); }
  function fail(m: string) { setMessage(''); setError(m); setTimeout(() => setError(''), 6000); }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === 'sliders') setItems(await getCmsSliders());
      else if (tab === 'realizations') setItems(await getCmsList('realizations'));
      else if (tab === 'services') setItems(await getCmsServices());
      else setPages(await getCmsPages());
    } catch (err) {
      fail(errorText(err, 'Chargement impossible.'));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => { setEditing(null); load(); }, [load]);

  function newItem(): Item {
    const order = items.length + 1;
    if (tab === 'sliders') return { title: '', subtitle: '', imageUrl: '', ctaLabel: 'Découvrir les biens', ctaUrl: '/marketplace', displayOrder: order, active: true };
    if (tab === 'services') return { title: '', description: '', icon: 'Home', imageUrl: '', displayOrder: order, active: true };
    return { name: '', title: '', description: '', imageUrl: '', displayOrder: order, active: true };
  }

  async function save() {
    if (!editing) return;
    const titleKey = tab === 'realizations' ? 'name' : 'title';
    if (!String(editing[titleKey] || '').trim()) { fail('Le titre est obligatoire.'); return; }
    if (tab === 'services' && !String(editing.description || '').trim()) { fail('La description est obligatoire.'); return; }
    setSaving(true);
    try {
      const payload = { ...editing, displayOrder: Number(editing.displayOrder) || 0 };
      const id = editing.id as string | undefined;
      if (tab === 'sliders') await (id ? updateCmsSlider(id, payload as any) : createCmsSlider(payload as any));
      if (tab === 'services') await (id ? updateCmsService(id, payload as any) : createCmsService(payload as any));
      if (tab === 'realizations') await (id ? updateCmsSimple('realizations', id, payload as any) : createCmsSimple('realizations', payload as any));
      notify('Enregistré. Le site public est à jour.');
      setEditing(null);
      await load();
    } catch (err) {
      fail(errorText(err, "L'enregistrement a échoué."));
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: Item) {
    if (!confirm('Supprimer cet élément du site ?')) return;
    try {
      if (tab === 'sliders') await deleteCmsSlider(item.id);
      if (tab === 'services') await deleteCmsService(item.id);
      if (tab === 'realizations') await deleteCmsSimple('realizations', item.id);
      notify('Supprimé.');
      await load();
    } catch (err) {
      fail(errorText(err, 'Suppression impossible.'));
    }
  }

  async function saveBanner(slug: string, defaultTitle: string, imageUrl: string) {
    const existing = pages.find(p => p.slug === slug);
    try {
      await saveCmsPage({ ...(existing || { slug, title: defaultTitle, status: 'PUBLISHED' }), slug, title: existing?.title || defaultTitle, imageUrl });
      notify('Bannière mise à jour.');
      await load();
    } catch (err) {
      fail(errorText(err, "La bannière n'a pas pu être enregistrée."));
    }
  }

  const current = tabs.find(t => t.key === tab)!;
  const isRealization = tab === 'realizations';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/cms" className="flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-sankofa-blue"><ArrowLeft size={14}/> CMS Site</Link>
          <h1 className="mt-1 text-3xl font-black text-sankofa-navy">Photos et réalisations</h1>
          <p className="text-sm text-slate-500">Changez vous-même les photos du site et ajoutez vos réalisations.</p>
        </div>
        <a href="/" target="_blank" rel="noreferrer" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-sankofa-blue hover:bg-blue-50">Voir le site public →</a>
      </div>

      {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">{message}</p>}
      {error && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{error}</p>}

      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`rounded-xl px-4 py-2 text-sm font-black transition ${tab === t.key ? 'bg-sankofa-blue text-white' : 'text-slate-500 hover:text-slate-700'}`}>
            {t.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-500">{current.help}</p>

      {loading ? <p className="text-sm font-bold text-slate-400">Chargement...</p> : tab === 'pages' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {bannerPages.map(bp => {
            const page = pages.find(p => p.slug === bp.slug);
            return (
              <div key={bp.slug} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="mb-3 font-black text-sankofa-navy">{bp.title}</p>
                <ImagePicker value={page?.imageUrl} onChange={url => saveBanner(bp.slug, bp.title, url)} onError={fail}/>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          {!editing && (
            <button onClick={() => setEditing(newItem())}
              className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white hover:opacity-90">
              <Plus size={16}/> Ajouter
            </button>
          )}

          {editing && (
            <div className="space-y-4 rounded-2xl border-2 border-sankofa-blue/30 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-sankofa-navy">{editing.id ? 'Modifier' : 'Ajouter'}</h2>
                <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-600"><X size={18}/></button>
              </div>
              <ImagePicker value={editing.imageUrl} onChange={url => setEditing({ ...editing, imageUrl: url })} onError={fail}/>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label={isRealization ? 'Nom du projet *' : 'Titre *'}>
                  <input className={inputCls} value={editing[isRealization ? 'name' : 'title'] || ''}
                    onChange={e => setEditing({ ...editing, [isRealization ? 'name' : 'title']: e.target.value })}/>
                </Field>
                {isRealization && (
                  <Field label="Étiquette (ex. Projet livré)">
                    <input className={inputCls} value={editing.title || ''} onChange={e => setEditing({ ...editing, title: e.target.value })}/>
                  </Field>
                )}
                {tab === 'sliders' && (
                  <Field label="Sous-titre">
                    <input className={inputCls} value={editing.subtitle || ''} onChange={e => setEditing({ ...editing, subtitle: e.target.value })}/>
                  </Field>
                )}
                {tab === 'services' && (
                  <Field label="Icône">
                    <select className={inputCls} value={editing.icon || 'Home'} onChange={e => setEditing({ ...editing, icon: e.target.value })}>
                      {serviceIcons.map(i => <option key={i} value={i}>{i}</option>)}
                    </select>
                  </Field>
                )}
                {tab === 'sliders' && (<>
                  <Field label="Texte du bouton">
                    <input className={inputCls} value={editing.ctaLabel || ''} onChange={e => setEditing({ ...editing, ctaLabel: e.target.value })}/>
                  </Field>
                  <Field label="Lien du bouton">
                    <input className={inputCls} value={editing.ctaUrl || ''} onChange={e => setEditing({ ...editing, ctaUrl: e.target.value })} placeholder="/marketplace"/>
                  </Field>
                </>)}
                <Field label="Ordre d'affichage">
                  <input type="number" className={inputCls} value={editing.displayOrder ?? 0} onChange={e => setEditing({ ...editing, displayOrder: e.target.value })}/>
                </Field>
                <label className="flex items-center gap-2 self-end pb-3 text-sm font-bold text-slate-600">
                  <input type="checkbox" checked={editing.active !== false} onChange={e => setEditing({ ...editing, active: e.target.checked })}/>
                  Visible sur le site
                </label>
              </div>
              {tab !== 'sliders' && (
                <Field label={tab === 'services' ? 'Description *' : 'Description'}>
                  <textarea rows={3} className={`${inputCls} resize-none`} value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })}/>
                </Field>
              )}
              <button onClick={save} disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-5 py-3 text-sm font-black text-white hover:opacity-90 disabled:opacity-60">
                <Save size={16}/> {saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          )}

          {items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
              Rien pour l&apos;instant : le site affiche encore les photos d&apos;exemple. Dès que vous ajoutez un élément ici, il remplace les exemples.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[...items].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)).map(item => (
                <div key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="h-40 bg-slate-100 bg-cover bg-center" style={item.imageUrl ? { backgroundImage: `url(${mediaUrl(item.imageUrl)})` } : undefined}/>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-black text-sankofa-navy">{item.name || item.title}</p>
                      {item.active === false && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-black text-slate-500">Masqué</span>}
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">{item.subtitle || item.description}</p>
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => setEditing({ ...item })} className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-black text-sankofa-blue hover:bg-blue-50"><Pencil size={12}/> Modifier</button>
                      <button onClick={() => remove(item)} className="flex items-center gap-1 rounded-lg border border-red-100 px-3 py-1.5 text-xs font-black text-red-600 hover:bg-red-50"><Trash2 size={12}/> Supprimer</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
