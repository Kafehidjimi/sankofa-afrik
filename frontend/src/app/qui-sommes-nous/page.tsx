'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, Building2, Handshake, ShieldCheck, Target, Users } from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { Footer } from '@/components/layout/Footer';
import { api, mediaUrl } from '@/lib/api';
import { getPublicCms } from '@/features/cms/services/cmsService';
import { DEFAULT_STATS } from '@/lib/siteStats';

const statIcons: Record<string, any> = { Building2, Users, Award, Handshake, ShieldCheck, HandCoins: Handshake, TrendingUp: Handshake, BarChart3: Handshake, Shield: ShieldCheck };

function homepageStats(cms: any) {
  try {
    const raw = cms?.settings?.homepageContent;
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (Array.isArray(parsed?.stats) && parsed.stats.length) return parsed.stats;
  } catch {}
  return DEFAULT_STATS;
}

const fallbackRealizations = [
  { name: 'Résidence Les Palmiers', title: 'Projet livré', description: 'Programme résidentiel sécurisé avec lots, contrats et accompagnement juridique.', imageUrl: 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?q=80&w=1400&auto=format&fit=crop' },
  { name: 'Lotissement Lauzoua', title: 'Aménagement foncier', description: 'Travaux, bornage et préparation de lots fonciers avec suivi documentaire.', imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1400&auto=format&fit=crop' },
  { name: 'Immeuble Yopougon', title: 'Projet structuré', description: 'Actif immobilier destiné à l’investissement collectif et à la création de valeur.', imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1400&auto=format&fit=crop' },
];

export default function Page(){
 const [page,setPage]=useState<any>(null);
 const [cms,setCms]=useState<any>({});
 useEffect(()=>{
  api.get('/cms/pages/qui-sommes-nous').then(r=>setPage(r.data)).catch(()=>setPage(null));
  getPublicCms().then(setCms).catch(()=>setCms({}));
 },[]);
 const realizations = cms.realizations?.length ? cms.realizations : fallbackRealizations;
 const stats = homepageStats(cms).slice(0, 4);
 const values = [
  { icon: ShieldCheck, title: 'Sécurité', text: 'Contrats, notaires, documents et paiements suivis.' },
  { icon: Handshake, title: 'Confiance', text: 'Un cadre clair pour clients, investisseurs et partenaires.' },
  { icon: Target, title: 'Impact', text: 'Rendre l’accès à la propriété plus accessible.' },
  { icon: Award, title: 'Excellence', text: 'Une expérience premium, traçable et professionnelle.' },
 ];
 return <><PublicHeader/><main className="sankofa-page">
  <section className="relative overflow-hidden bg-sankofa-navy py-24 text-white">
   <div className="absolute inset-0 bg-cover bg-center opacity-25" style={{backgroundImage:`url(${mediaUrl(page?.imageUrl) || 'https://images.unsplash.com/photo-1556761175-b413da4baf72?q=80&w=2000&auto=format&fit=crop'})`}} />
   <div className="full-shell relative z-10">
    <p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Sankofa Afrik</p>
    <h1 className="mt-4 max-w-4xl text-5xl font-black">{page?.title || 'Qui sommes-nous ?'}</h1>
    <p className="mt-5 max-w-2xl text-lg font-bold text-white/80">{page?.subtitle || 'Une plateforme immobilière africaine fondée sur la confiance.'}</p>
   </div>
  </section>

  <section className="full-shell py-16">
   <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
    <div className="rounded-3xl bg-white p-8 shadow-sm">
     <p className="text-xs font-black uppercase tracking-[0.3em] text-sankofa-red">Notre mission</p>
     <h2 className="mt-3 text-4xl font-black text-sankofa-navy">Démocratiser l’accès à la propriété et à l’investissement immobilier.</h2>
     <p className="mt-6 whitespace-pre-line text-lg leading-8 text-slate-600">{page?.content || `Sankofa Afrik démocratise l’accès à la propriété et à l’investissement immobilier en Afrique.\n\nNotre mission est de sécuriser les parcours d’achat, d’investissement, de copropriété et d’Épargne Pierre grâce aux contrats, notaires, paiements traçables et comptes financiers séparés.`}</p>
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
     {stats.map((s: any) => <Stat key={s.label} icon={statIcons[s.icon] || Building2} value={s.value} label={s.label} />)}
    </div>
   </div>
  </section>

  <section className="full-shell pb-16">
   <div className="mb-8"><p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Nos valeurs</p><h2 className="mt-2 text-4xl font-black text-sankofa-navy">Une plateforme fondée sur la transparence.</h2></div>
   <div className="grid gap-5 md:grid-cols-4">{values.map(v=>{const I=v.icon;return <div key={v.title} className="rounded-3xl border bg-white p-6 shadow-sm"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-sankofa-blue/10 text-sankofa-blue"><I/></div><h3 className="mt-5 text-xl font-black text-sankofa-navy">{v.title}</h3><p className="mt-3 text-sm leading-6 text-slate-500">{v.text}</p></div>})}</div>
  </section>

  <section className="bg-white py-16">
   <div className="full-shell">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Preuves terrain</p><h2 className="mt-2 text-4xl font-black text-sankofa-navy">Nos réalisations récentes</h2></div><Link href="/nos-projets/realisations" className="btn-primary">Voir toutes les réalisations</Link></div>
    <div className="grid gap-6 md:grid-cols-3">{realizations.slice(0,3).map((r:any)=><ProjectCard key={r.id || r.name} item={r}/>)}</div>
   </div>
  </section>

  <section className="full-shell py-16">
   <div className="rounded-3xl bg-sankofa-navy p-10 text-white lg:flex lg:items-center lg:justify-between"><div><h2 className="text-3xl font-black">Besoin d’un accompagnement ?</h2><p className="mt-3 max-w-2xl text-white/70">Un conseiller Sankofa peut vous accompagner dans votre projet immobilier, d’investissement ou de copropriété.</p></div><Link href="/contact" className="mt-6 inline-flex rounded-xl bg-sankofa-red px-7 py-4 font-black text-white lg:mt-0">Nous contacter</Link></div>
  </section>
 </main><Footer/></>
}

function Stat({icon:Icon,value,label}:any){return <div className="rounded-3xl border bg-white p-6 shadow-sm"><Icon className="text-sankofa-blue"/><p className="mt-4 text-3xl font-black text-sankofa-navy">{value}</p><p className="text-sm font-bold text-slate-500">{label}</p></div>}
function ProjectCard({item}:any){return <div className="overflow-hidden rounded-3xl border bg-white shadow-sm"><div className="h-52 bg-cover bg-center" style={{backgroundImage:`url(${mediaUrl(item.imageUrl) || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1400&auto=format&fit=crop'})`}}/><div className="p-6"><p className="text-xs font-black uppercase tracking-[0.25em] text-sankofa-red">{item.title || 'Réalisation'}</p><h3 className="mt-2 text-2xl font-black text-sankofa-navy">{item.name}</h3><p className="mt-3 line-clamp-4 text-sm leading-6 text-slate-500">{item.description}</p></div></div>}
