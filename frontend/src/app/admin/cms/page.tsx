'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  RefreshCw, Save, Eye, EyeOff,
  Plus, Trash2, CheckCircle2, Globe
} from 'lucide-react';
import { getCmsContent, saveCmsContent } from '@/features/cms/services/cmsService';

// ── Page principale ────────────────────────────────────────
export default function AdminCmsPage() {
  const [cms, setCms]         = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError]     = useState('');
  const [preview, setPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<
    'hero' | 'stats' | 'services' | 'why' | 'testimonials' | 'contact'
  >('hero');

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
      const data = await getCmsContent();
      setCms(data || defaultCms());
    } catch {
      setCms(defaultCms());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function save() {
    setSaving(true);
    try {
      await saveCmsContent(cms);
      notify('Contenu du site mis à jour avec succès.');
    } catch {
      notifyError('Impossible de sauvegarder. Vérifiez la connexion.');
    } finally {
      setSaving(false);
    }
  }

  function resetSection(section: keyof ReturnType<typeof defaultCms>) {
    if (!confirm(`Réinitialiser la section "${section}" ?`)) return;
    const defaults = defaultCms();
    setCms({ ...cms, [section]: defaults[section] });
    notify(`Section "${section}" réinitialisée.`);
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="font-bold text-slate-400">Chargement du contenu...</p>
      </div>
    );
  }

  const tabs = [
    { key: 'hero',         label: '🏠 Hero'          },
    { key: 'stats',        label: '📊 Stats'         },
    { key: 'services',     label: '⚙️ Services'      },
    { key: 'why',          label: '✅ Pourquoi nous' },
    { key: 'testimonials', label: '💬 Témoignages'   },
    { key: 'contact',      label: '📞 Contact'       },
  ];

  return (
    <div className="space-y-6">

      {/* ── En-tête ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-sankofa-red">
            Administration
          </p>
          <h1 className="text-3xl font-black text-sankofa-navy">CMS — Contenu du site</h1>
          <p className="mt-1 text-sm text-slate-500">
            Modifiez le contenu affiché sur la page d'accueil publique.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setPreview(!preview)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-600 hover:bg-slate-50 transition">
            {preview ? <EyeOff size={16}/> : <Eye size={16}/>}
            {preview ? 'Masquer aperçu' : 'Aperçu'}
          </button>
          <button onClick={load}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-600 hover:bg-slate-50 transition">
            <RefreshCw size={16}/> Recharger
          </button>
          <button onClick={save} disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white hover:opacity-90 disabled:opacity-60 transition">
            <Save size={16}/>
            {saving ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
        </div>
      </div>

      {message && <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">✅ {message}</p>}
      {error   && <p className="rounded-xl bg-red-50 p-3 font-bold text-red-700">❌ {error}</p>}

      {/* ── Lien vers le site ── */}
      <a href="http://localhost:3000" target="_blank"
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-sankofa-blue hover:bg-blue-50 transition w-max">
        <Globe size={16}/> Voir le site public →
      </a>

      {/* ── Onglets ── */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
            className={`rounded-xl px-4 py-2 text-sm font-black transition ${
              activeTab === tab.key
                ? 'bg-sankofa-blue text-white'
                : 'text-slate-500 hover:text-slate-700'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">

        {/* ── Contenu de l'onglet ── */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          {/* ── Tab Hero ── */}
          {activeTab === 'hero' && (
            <Section title="Section Hero" onReset={() => resetSection('hero')}>
              <Field label="Titre principal">
                <input value={cms.hero?.title || ''}
                  onChange={e => setCms({ ...cms, hero: { ...cms.hero, title: e.target.value } })}
                  className="input" placeholder="Investissez dans l'immobilier..."/>
              </Field>
              <Field label="Sous-titre">
                <textarea value={cms.hero?.subtitle || ''} rows={3}
                  onChange={e => setCms({ ...cms, hero: { ...cms.hero, subtitle: e.target.value } })}
                  className="input resize-none" placeholder="La plateforme immobilière..."/>
              </Field>
              <Field label="Texte bouton principal">
                <input value={cms.hero?.ctaPrimary || ''}
                  onChange={e => setCms({ ...cms, hero: { ...cms.hero, ctaPrimary: e.target.value } })}
                  className="input" placeholder="Investir maintenant"/>
              </Field>
              <Field label="Texte bouton secondaire">
                <input value={cms.hero?.ctaSecondary || ''}
                  onChange={e => setCms({ ...cms, hero: { ...cms.hero, ctaSecondary: e.target.value } })}
                  className="input" placeholder="Comment ça marche"/>
              </Field>
              <Field label="Texte social proof">
                <input value={cms.hero?.socialProof || ''}
                  onChange={e => setCms({ ...cms, hero: { ...cms.hero, socialProof: e.target.value } })}
                  className="input" placeholder="Plus de 1200+ investisseurs nous font confiance"/>
              </Field>
            </Section>
          )}

          {/* ── Tab Stats ── */}
          {activeTab === 'stats' && (
            <Section title="Chiffres clés" onReset={() => resetSection('stats')}>
              <p className="text-xs text-slate-400 mb-4">
                Ces chiffres sont affichés dans la bande de statistiques sous le hero.
              </p>
              {(cms.stats || []).map((stat: any, i: number) => (
                <div key={i} className="rounded-xl border border-slate-100 p-4 space-y-2 mb-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black text-slate-400">Stat #{i + 1}</p>
                    <button type="button"
                      onClick={() => {
                        const newStats = [...(cms.stats || [])];
                        newStats.splice(i, 1);
                        setCms({ ...cms, stats: newStats });
                      }}
                      className="text-red-400 hover:text-red-600 transition">
                      <Trash2 size={14}/>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Valeur">
                      <input value={stat.value || ''}
                        onChange={e => {
                          const newStats = [...(cms.stats || [])];
                          newStats[i] = { ...newStats[i], value: e.target.value };
                          setCms({ ...cms, stats: newStats });
                        }}
                        className="input" placeholder="450+"/>
                    </Field>
                    <Field label="Label">
                      <input value={stat.label || ''}
                        onChange={e => {
                          const newStats = [...(cms.stats || [])];
                          newStats[i] = { ...newStats[i], label: e.target.value };
                          setCms({ ...cms, stats: newStats });
                        }}
                        className="input" placeholder="Biens disponibles"/>
                    </Field>
                  </div>
                </div>
              ))}
              <button type="button"
                onClick={() => setCms({ ...cms, stats: [...(cms.stats || []), { value: '', label: '', icon: 'Building2' }] })}
                className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-black text-slate-500 hover:border-sankofa-blue hover:text-sankofa-blue transition w-full justify-center">
                <Plus size={14}/> Ajouter une stat
              </button>
            </Section>
          )}

          {/* ── Tab Services ── */}
          {activeTab === 'services' && (
            <Section title="Nos services" onReset={() => resetSection('services')}>
              {(cms.services || []).map((service: any, i: number) => (
                <div key={i} className="rounded-xl border border-slate-100 p-4 space-y-2 mb-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black text-slate-400">Service #{i + 1}</p>
                    <button type="button"
                      onClick={() => {
                        const newServices = [...(cms.services || [])];
                        newServices.splice(i, 1);
                        setCms({ ...cms, services: newServices });
                      }}
                      className="text-red-400 hover:text-red-600 transition">
                      <Trash2 size={14}/>
                    </button>
                  </div>
                  <Field label="Titre">
                    <input value={service.title || ''}
                      onChange={e => {
                        const s = [...(cms.services || [])];
                        s[i] = { ...s[i], title: e.target.value };
                        setCms({ ...cms, services: s });
                      }}
                      className="input" placeholder="Ex: Achat immobilier"/>
                  </Field>
                  <Field label="Description">
                    <textarea value={service.description || ''} rows={2}
                      onChange={e => {
                        const s = [...(cms.services || [])];
                        s[i] = { ...s[i], description: e.target.value };
                        setCms({ ...cms, services: s });
                      }}
                      className="input resize-none" placeholder="Description du service..."/>
                  </Field>
                  <Field label="URL image">
                    <input value={service.imageUrl || ''}
                      onChange={e => {
                        const s = [...(cms.services || [])];
                        s[i] = { ...s[i], imageUrl: e.target.value };
                        setCms({ ...cms, services: s });
                      }}
                      className="input" placeholder="https://images.unsplash.com/..."/>
                  </Field>
                </div>
              ))}
              <button type="button"
                onClick={() => setCms({ ...cms, services: [...(cms.services || []), { title: '', description: '', icon: 'Home', imageUrl: '' }] })}
                className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-black text-slate-500 hover:border-sankofa-blue hover:text-sankofa-blue transition w-full justify-center">
                <Plus size={14}/> Ajouter un service
              </button>
            </Section>
          )} 
         
          {/* ── Tab Pourquoi nous ── */}
          {activeTab === 'why' && (
            <Section title="Pourquoi choisir Sankofa" onReset={() => resetSection('whyUs')}>
              {(cms.whyUs || []).map((item: any, i: number) => (
                <div key={i} className="rounded-xl border border-slate-100 p-4 space-y-2 mb-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black text-slate-400">Raison #{i + 1}</p>
                    <button type="button"
                      onClick={() => {
                        const newItems = [...(cms.whyUs || [])];
                        newItems.splice(i, 1);
                        setCms({ ...cms, whyUs: newItems });
                      }}
                      className="text-red-400 hover:text-red-600 transition">
                      <Trash2 size={14}/>
                    </button>
                  </div>
                  <Field label="Titre">
                    <input value={item.title || ''}
                      onChange={e => {
                        const items = [...(cms.whyUs || [])];
                        items[i] = { ...items[i], title: e.target.value };
                        setCms({ ...cms, whyUs: items });
                      }}
                      className="input" placeholder="Ex: Sécurité garantie"/>
                  </Field>
                  <Field label="Description">
                    <textarea value={item.description || ''} rows={2}
                      onChange={e => {
                        const items = [...(cms.whyUs || [])];
                        items[i] = { ...items[i], description: e.target.value };
                        setCms({ ...cms, whyUs: items });
                      }}
                      className="input resize-none" placeholder="Pourquoi c'est un avantage..."/>
                  </Field>
                </div>
              ))}
              <button type="button"
                onClick={() => setCms({ ...cms, whyUs: [...(cms.whyUs || []), { title: '', description: '', icon: 'Shield' }] })}
                className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-black text-slate-500 hover:border-sankofa-blue hover:text-sankofa-blue transition w-full justify-center">
                <Plus size={14}/> Ajouter une raison
              </button>
            </Section>
          )}

          {/* ── Tab Témoignages ── */}
          {activeTab === 'testimonials' && (
            <Section title="Témoignages clients" onReset={() => resetSection('testimonials')}>
              {(cms.testimonials || []).map((t: any, i: number) => (
                <div key={i} className="rounded-xl border border-slate-100 p-4 space-y-2 mb-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black text-slate-400">Témoignage #{i + 1}</p>
                    <button type="button"
                      onClick={() => {
                        const items = [...(cms.testimonials || [])];
                        items.splice(i, 1);
                        setCms({ ...cms, testimonials: items });
                      }}
                      className="text-red-400 hover:text-red-600 transition">
                      <Trash2 size={14}/>
                    </button>
                  </div>
                  <Field label="Nom">
                    <input value={t.name || ''}
                      onChange={e => {
                        const items = [...(cms.testimonials || [])];
                        items[i] = { ...items[i], name: e.target.value };
                        setCms({ ...cms, testimonials: items });
                      }}
                      className="input" placeholder="Ex: Emmanuel K."/>
                  </Field>
                  <Field label="Rôle / Ville">
                    <input value={t.role || ''}
                      onChange={e => {
                        const items = [...(cms.testimonials || [])];
                        items[i] = { ...items[i], role: e.target.value };
                        setCms({ ...cms, testimonials: items });
                      }}
                      className="input" placeholder="Ex: Investisseur · Abidjan"/>
                  </Field>
                  <Field label="Témoignage">
                    <textarea value={t.text || ''} rows={3}
                      onChange={e => {
                        const items = [...(cms.testimonials || [])];
                        items[i] = { ...items[i], text: e.target.value };
                        setCms({ ...cms, testimonials: items });
                      }}
                      className="input resize-none" placeholder="Ce que le client dit..."/>
                  </Field>
                  <Field label="Note (1-5)">
                    <select value={t.rating || 5}
                      onChange={e => {
                        const items = [...(cms.testimonials || [])];
                        items[i] = { ...items[i], rating: Number(e.target.value) };
                        setCms({ ...cms, testimonials: items });
                      }}
                      className="input">
                      {[5, 4, 3, 2, 1].map(r => (
                        <option key={r} value={r}>{'⭐'.repeat(r)} ({r}/5)</option>
                      ))}
                    </select>
                  </Field>
                </div>
              ))}
              <button type="button"
                onClick={() => setCms({ ...cms, testimonials: [...(cms.testimonials || []), { name: '', role: '', text: '', rating: 5 }] })}
                className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-black text-slate-500 hover:border-sankofa-blue hover:text-sankofa-blue transition w-full justify-center">
                <Plus size={14}/> Ajouter un témoignage
              </button>
            </Section>
          )}

          {/* ── Tab Contact ── */}
          {activeTab === 'contact' && (
            <Section title="Informations de contact" onReset={() => resetSection('contact')}>
              <Field label="Adresse">
                <input value={cms.contact?.address || ''}
                  onChange={e => setCms({ ...cms, contact: { ...cms.contact, address: e.target.value } })}
                  className="input" placeholder="Cocody, Abidjan, Côte d'Ivoire"/>
              </Field>
              <Field label="Téléphone">
                <input value={cms.contact?.phone || ''}
                  onChange={e => setCms({ ...cms, contact: { ...cms.contact, phone: e.target.value } })}
                  className="input" placeholder="+225 27 22 24 75 07"/>
              </Field>
              <Field label="Email">
                <input value={cms.contact?.email || ''}
                  onChange={e => setCms({ ...cms, contact: { ...cms.contact, email: e.target.value } })}
                  className="input" placeholder="Sankofaafrik@gmail.com"/>
              </Field>
              <Field label="WhatsApp (numéro international)">
                <input value={cms.contact?.whatsapp || ''}
                  onChange={e => setCms({ ...cms, contact: { ...cms.contact, whatsapp: e.target.value } })}
                  className="input" placeholder="2250749781485"/>
              </Field>
              <Field label="Horaires d'ouverture">
                <input value={cms.contact?.hours || ''}
                  onChange={e => setCms({ ...cms, contact: { ...cms.contact, hours: e.target.value } })}
                  className="input" placeholder="Lun-Ven 8h-18h · Sam 9h-14h"/>
              </Field>
            </Section>
          )}
        </div>

        {/* ── Panneau aperçu ── */}
        {preview && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-black text-sankofa-navy">
              <Eye size={16} className="mr-2 inline"/>
              Aperçu — {tabs.find(t => t.key === activeTab)?.label}
            </h2>

            {activeTab === 'hero' && (
              <div className="rounded-xl bg-sankofa-navy p-5 text-white">
                <h3 className="text-2xl font-black">{cms.hero?.title || '—'}</h3>
                <p className="mt-2 text-sm text-white/75">{cms.hero?.subtitle || '—'}</p>
                <div className="mt-4 flex gap-2">
                  <span className="rounded-lg bg-sankofa-red px-3 py-1.5 text-xs font-black">
                    {cms.hero?.ctaPrimary || 'Bouton 1'}
                  </span>
                  <span className="rounded-lg border border-white/40 px-3 py-1.5 text-xs font-black">
                    {cms.hero?.ctaSecondary || 'Bouton 2'}
                  </span>
                </div>
                <p className="mt-3 text-xs text-white/60">{cms.hero?.socialProof || '—'}</p>
              </div>
            )}

            {activeTab === 'stats' && (
              <div className="grid grid-cols-2 gap-2">
                {(cms.stats || []).map((s: any, i: number) => (
                  <div key={i} className="rounded-xl bg-slate-50 p-3 text-center">
                    <p className="text-xl font-black text-sankofa-navy">{s.value || '—'}</p>
                    <p className="text-xs text-slate-500">{s.label || '—'}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'services' && (
              <div className="space-y-2">
                {(cms.services || []).map((s: any, i: number) => (
                  <div key={i} className="rounded-xl bg-slate-50 p-3">
                    <p className="font-black text-sankofa-navy">{s.title || '—'}</p>
                    <p className="mt-1 text-xs text-slate-500">{s.description || '—'}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'testimonials' && (
              <div className="space-y-3">
                {(cms.testimonials || []).map((t: any, i: number) => (
                  <div key={i} className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500 italic">"{t.text || '—'}"</p>
                    <p className="mt-2 text-xs font-black text-sankofa-navy">{t.name || '—'}</p>
                    <p className="text-xs text-slate-400">{t.role || '—'}</p>
                    <p className="mt-1 text-xs">{'⭐'.repeat(t.rating || 5)}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="space-y-2 text-sm">
                {[
                  { label: '📍 Adresse',  value: cms.contact?.address  },
                  { label: '📞 Téléphone',value: cms.contact?.phone     },
                  { label: '📧 Email',    value: cms.contact?.email     },
                  { label: '💬 WhatsApp', value: cms.contact?.whatsapp  },
                  { label: '🕐 Horaires', value: cms.contact?.hours     },
                ].map(row => (
                  <div key={row.label} className="flex justify-between rounded-xl bg-slate-50 px-3 py-2">
                    <span className="font-bold text-slate-500">{row.label}</span>
                    <span className="text-sankofa-navy font-bold">{row.value || '—'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Composants utilitaires ─────────────────────────────────
function Section({ title, children, onReset }: {
  title: string;
  children: React.ReactNode;
  onReset: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-sankofa-navy">{title}</h2>
        <button type="button" onClick={onReset}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-black text-slate-400 hover:bg-slate-50 transition">
          <RefreshCw size={12}/> Réinitialiser
        </button>
      </div>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

// ── Contenu CMS par défaut ─────────────────────────────────
function defaultCms() {
  return {
    hero: {
      title: 'Investissez dans l\'immobilier avec Sankofa Afrik.',
      subtitle: 'La plateforme immobilière sécurisée qui vous permet d\'acheter, d\'investir, de devenir copropriétaire ou d\'épargner pour accéder à la propriété.',
      ctaPrimary: 'Investir',
      ctaSecondary: 'Comment ça marche',
      socialProof: 'Plus de 1200+ investisseurs nous font confiance',
    },
    stats: [
      { value: '450+',   label: 'Biens disponibles', icon: 'Building2'  },
      { value: '3,5 Mds+',label: 'FCFA investis',   icon: 'TrendingUp' },
      { value: '1200+',  label: 'Investisseurs',     icon: 'Users'      },
      { value: '98%',    label: 'Taux de satisfaction',icon: 'Shield'   },
      { value: '250 M+', label: 'Revenus distribués', icon: 'BarChart3' },
    ],
    services: [
      { title: 'Achat immobilier',          description: 'Achetez seul votre bien immobilier en toute sécurité.',                          icon: 'Home',      imageUrl: '' },
      { title: 'Investissement immobilier', description: 'Investissez dans des projets immobiliers structurés.',                           icon: 'TrendingUp',imageUrl: '' },
      { title: 'Copropriété',              description: 'Gérez lots, charges et assemblées générales.',                                    icon: 'Users',     imageUrl: '' },
      { title: 'Épargne Pierre',           description: 'Épargnez collectivement pour accéder progressivement à la propriété.',           icon: 'Wallet',    imageUrl: '' },
    ],
    whyUs: [
      { title: 'Sécurité maximale',    description: 'Compte séquestre et notaire partenaire pour chaque transaction.', icon: 'Shield'     },
      { title: 'Transparence totale',  description: 'Suivi en temps réel de vos dossiers et paiements.',               icon: 'Eye'        },
      { title: 'Accompagnement dédié', description: 'Une équipe disponible pour vous guider à chaque étape.',           icon: 'HeartHandshake' },
    ],
    testimonials: [
      { name: 'Emmanuel K.', role: 'Investisseur · Abidjan',   text: 'Sankofa Afrik m\'a permis d\'investir sereinement dans l\'immobilier.',  rating: 5 },
      { name: 'Marie D.',    role: 'Copropriétaire · Bassam',  text: 'Le suivi est exemplaire et l\'équipe très réactive.',                    rating: 5 },
    ],
    contact: {
      address: '2 Plateaux Vallon, rue Émile Boga Doudou, Immeuble Vanda RDC Appartement 01',
      phone: '+225 27 22 24 75 07',
      email: 'Sankofaafrik@gmail.com',
      whatsapp: '2250749781485',
      hours: 'Lun-Ven 8h-18h · Sam 9h-14h',
    },
  };
}