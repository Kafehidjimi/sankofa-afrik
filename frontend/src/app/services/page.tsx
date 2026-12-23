'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, FileCheck2, HandCoins, Home, Landmark, ShieldCheck, Sofa, TrendingUp, Users, Wallet } from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { Footer } from '@/components/layout/Footer';
import { getPublicCms } from '@/features/cms/services/cmsService';
import { api, mediaUrl } from '@/lib/api';

const icons:any={Home,TrendingUp,Users,Wallet,ShieldCheck,Building2,HandCoins,Landmark,FileCheck2,Sofa};
const fallbackServices=[
 {title:'Acquisition immobilière',description:'Achat sécurisé de terrains, villas, appartements et immeubles avec dossier, notaire, contrat et compte séquestre.',icon:'Home',imageUrl:'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=1000&auto=format&fit=crop'},
 {title:'Investissement immobilier',description:'Souscription à des projets par parts, préfinancement foncier ou travaux contre lots avec suivi de collecte.',icon:'TrendingUp',imageUrl:'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=1000&auto=format&fit=crop'},
 {title:'Copropriété',description:'Gestion de lots, charges, appels de fonds, paiements, documents et assemblées générales.',icon:'Users',imageUrl:'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?q=80&w=1000&auto=format&fit=crop'},
 {title:'Épargne Pierre',description:'Épargnez collectivement chaque mois avec un groupe sécurisé pour accéder progressivement à la propriété immobilière.',icon:'Wallet',imageUrl:'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?q=80&w=1000&auto=format&fit=crop'},
 {title:'Assistance notariale',description:'Affectation notaire, vérification juridique, rendez-vous, signatures et génération de contrats premium.',icon:'FileCheck2',imageUrl:'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=1000&auto=format&fit=crop'},
 {title:'Comptes séquestres',description:'Séparation des fonds client, suivi du reste à payer, paiements validés et traçabilité comptable.',icon:'Landmark',imageUrl:'https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=1000&auto=format&fit=crop'},
 {title:'Architecture intérieure',description:'Décoration intérieure et finitions de vos maisons, assurées par notre spécialiste en architecture intérieure.',icon:'Sofa',imageUrl:'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1000&auto=format&fit=crop'},
];

export default function Page(){
 const [cms,setCms]=useState<any>({});
 const [banner,setBanner]=useState('');
 useEffect(()=>{getPublicCms().then(setCms).catch(()=>setCms({}));api.get('/cms/pages/services').then(r=>setBanner(mediaUrl(r.data?.imageUrl))).catch(()=>setBanner(''));},[]);
 const services=cms.services?.length?cms.services:fallbackServices;
 return <><PublicHeader/><main className="sankofa-page">
  <section className="relative overflow-hidden bg-white py-20">
   <div className="full-shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
    <div><p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Nos services</p><h1 className="mt-4 text-5xl font-black leading-tight text-sankofa-navy">Des solutions immobilières qui créent de la valeur.</h1><p className="mt-6 text-lg leading-8 text-slate-600">Sankofa accompagne l'achat, l'investissement, la copropriété, l'épargne pierre, les contrats et les paiements dans un environnement sécurisé.</p><Link href="/contact" className="btn-primary mt-7">Parler à un conseiller</Link></div>
    <div className="min-h-[360px] rounded-[36px] bg-cover bg-center shadow-xl" style={{backgroundImage:`url(${banner || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1800&auto=format&fit=crop'})`}} />
   </div>
  </section>
  <section className="full-shell py-16">
   <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{services.map((s:any,index:number)=>{const I=icons[s.icon || 'Home'] || Home;return <article key={s.id || s.title} className="group overflow-hidden rounded-3xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"><div className="h-56 bg-cover bg-center" style={{backgroundImage:`url(${mediaUrl(s.imageUrl) || fallbackServices[index%fallbackServices.length].imageUrl})`}}/><div className="p-7"><div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-sankofa-blue/10 text-sankofa-blue"><I/></span><span className="text-xs font-black uppercase tracking-[0.25em] text-sankofa-red">0{index+1}</span></div><h2 className="mt-5 text-2xl font-black text-sankofa-navy">{s.title}</h2><p className="mt-3 min-h-[96px] text-sm leading-6 text-slate-500">{s.description}</p><div className="mt-5 flex items-center justify-between border-t pt-5"><span className="text-sm font-black text-sankofa-blue">En savoir plus</span><span className="grid h-9 w-9 place-items-center rounded-full border border-sankofa-blue text-sankofa-blue">›</span></div></div></article>})}</div>
  </section>
  <section className="bg-sankofa-navy py-16 text-white"><div className="full-shell grid gap-6 md:grid-cols-3"><Info title="Contrats" text="Documents premium, signatures et archivage."/><Info title="Paiements" text="Encaissements validés, comptes séparés et audit."/><Info title="Reporting" text="Suivi admin, client, investisseur et comptabilité."/></div></section>
 </main><Footer/></>
}
function Info({title,text}:any){return <div className="rounded-3xl bg-white/8 p-7"><h3 className="text-2xl font-black">{title}</h3><p className="mt-3 text-white/70">{text}</p></div>}
