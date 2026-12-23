'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { Award, BarChart3, Building2, HandCoins, Home, Play, Plus, ShieldCheck, Sofa, TrendingUp, Users, Wallet } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { getPublicCms } from "@/features/cms/services/cmsService";
import { mediaUrl } from "@/lib/api";
import { DEFAULT_SOCIAL_PROOF, DEFAULT_STATS } from "@/lib/siteStats";

const fallbackSlides=[
 {title:"Investissez, devenez propriétaire", subtitle:"Achetez, investissez et construisez votre patrimoine immobilier avec Sankofa Afrik.", imageUrl:"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2400&auto=format&fit=crop", ctaLabel:"Découvrir les biens", ctaUrl:"/marketplace"}
];

const defaultServices = [
  { title: "Achat immobilier",          description: "Achetez seul votre bien immobilier en toute sécurité.",                                    icon: "Home"       },
  { title: "Investissement immobilier", description: "Investissez dans des projets immobiliers structurés.",                                      icon: "TrendingUp" },
  { title: "Copropriété",              description: "Gérez lots, charges et assemblées générales.",                                               icon: "Users"      },
  { title: "Épargne Pierre",           description: "Épargnez progressivement pour accéder à la propriété immobilière en toute sécurité.",       icon: "Wallet"     },
  { title: "Architecture intérieure",   description: "Décoration intérieure et finitions de vos maisons, par notre spécialiste.",               icon: "Sofa"       },
];

const icons:any={Home,TrendingUp,Users,Wallet,ShieldCheck,Building2,HandCoins,BarChart3,Award,Shield:ShieldCheck,Sofa};

function parseHomepageContent(value: unknown) {
  if (typeof value !== 'string') return value && typeof value === 'object' ? value as Record<string, any> : {};
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === 'object' ? parsed as Record<string, any> : {};
  } catch {
    return {};
  }
}

export default function HomePage(){
 const [cms,setCms]=useState<any>({});
 useEffect(()=>{getPublicCms().then(setCms).catch(()=>setCms({}));},[]);
 const homepageContent = parseHomepageContent(cms.settings?.homepageContent);
 const slides=cms.sliders?.length?cms.sliders:fallbackSlides;
 const configuredHero = homepageContent.hero || {};
 const hero={
   ...slides[0],
   title: configuredHero.title || slides[0].title,
   subtitle: configuredHero.subtitle || slides[0].subtitle,
   ctaLabel: configuredHero.ctaPrimary || slides[0].ctaLabel,
   secondaryCtaLabel: configuredHero.ctaSecondary,
   socialProof: configuredHero.socialProof,
 };
  const allServices = homepageContent.services?.length
    ? homepageContent.services
    : cms.services?.length ? cms.services : defaultServices;
 const services = allServices.map((s: any) =>
   s.title === 'Tontine immobilière'
     ? { ...s, title: 'Épargne Pierre', description: 'Épargnez progressivement pour accéder à la propriété immobilière en toute sécurité.', icon: 'Wallet' }
     : s
 );
 const stats=(homepageContent.stats?.length ? homepageContent.stats : DEFAULT_STATS)
   .map((stat: any) => ({ i: icons[stat.icon] || Building2, v: stat.value, t: stat.label }));
 const whyUs = homepageContent.whyUs?.length ? homepageContent.whyUs : [
   { title: 'Notaire', description: 'Un accompagnement notarial à chaque étape.' },
   { title: 'Contrats digitaux', description: 'Des documents accessibles et traçables.' },
   { title: 'Comptes séquestres', description: 'Des fonds suivis dans un cadre sécurisé.' },
   { title: 'Paiements traçables', description: 'Un historique clair de vos paiements.' },
 ];

 return <><PublicHeader/><main className="sankofa-page">
  <section className="hero-premium relative overflow-hidden text-white">
   <div className="absolute inset-0 bg-cover bg-center" style={{backgroundImage:`url(${mediaUrl(hero.imageUrl) || fallbackSlides[0].imageUrl})`}} />
   <div className="hero-blue-overlay" />
   <button className="hero-arrow hero-arrow-left" aria-label="Image précédente">‹</button>
   <button className="hero-arrow hero-arrow-right" aria-label="Image suivante">›</button>
   <div className="brand-watermark"><img src="/brand/logo-mark.png" alt=""/></div>
   <div className="hero-content relative z-10 flex min-h-[680px] items-center">
    <div className="hero-copy max-w-[760px]">
    <h1 className="hero-title text-[64px] font-black leading-[1.08] tracking-[-1.8px]">{configuredHero.title ? hero.title : <>{hero.title || "Investissez, devenez propriétaire"}<br/><span className="text-sankofa-red">avec Sankofa Afrik.</span></>}</h1>
     <p className="mt-9 max-w-[680px] text-[19px] font-bold leading-[1.65] text-white/95">{hero.subtitle || "La plateforme immobilière sécurisée qui vous permet d'acheter, d'investir, de devenir copropriétaire ou d'épargner pour accéder à la propriété."}</p>
     <div className="mt-9 flex flex-wrap gap-5">
      <Link className="btn-red" href={hero.ctaUrl || "/marketplace"}>{hero.ctaLabel || "Découvrir les biens"}</Link>
      <Link className="btn-outline-white" href="/comment-ca-marche">{hero.secondaryCtaLabel || 'Comment ça marche'} <Play size={15} className="ml-4 fill-white"/></Link>
     </div>
    <div className="mt-11 flex items-center gap-6"><div className="flex -space-x-3">{[1,2,3,4].map((a)=><span key={a} className="grid h-10 w-10 place-items-center rounded-full border-2 border-white bg-white text-xs font-black text-sankofa-navy">{a}</span>)}<span className="grid h-10 w-10 place-items-center rounded-full border-2 border-white bg-sankofa-blue"><Plus size={20}/></span></div><p className="max-w-[310px] text-sm font-bold leading-tight text-white/95">{hero.socialProof || DEFAULT_SOCIAL_PROOF}</p></div>
    </div>
   </div>
  </section>

  <section className="full-shell -mt-12 relative z-20">
   <div className="grid rounded-2xl bg-white p-6 shadow-xl md:grid-cols-5">
    {stats.map((s: { i: typeof Building2; v: string; t: string })=>{const I=s.i;return <div key={s.t} className="flex items-center justify-center gap-4 border-slate-200 py-3 md:border-r last:border-r-0"><I className="text-sankofa-blue"/><div><p className="text-3xl font-black text-sankofa-navy">{s.v}</p><p className="text-sm text-slate-500">{s.t}</p></div></div>})}
   </div>
  </section>

  <section className="full-shell py-20">
   <div className="mb-10 flex items-end justify-between">
    <div><p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Solutions</p><h2 className="mt-2 text-4xl font-black text-sankofa-navy">Nos services immobiliers</h2></div>
    <Link href="/services" className="btn-primary">Voir tous les services</Link>
   </div>
   <div className="grid gap-5 md:grid-cols-4">
    {services.map((item:any)=>{const I=icons[item.icon || 'Home'] || Home;return <div key={item.id || item.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
     <div className="grid h-12 w-12 place-items-center rounded-2xl bg-sankofa-blue/10 text-sankofa-blue"><I size={24}/></div>
     <h3 className="mt-5 text-xl font-black text-sankofa-navy">{item.title}</h3>
     <p className="mt-3 text-sm leading-6 text-slate-500">{item.description}</p>
    </div>})}
   </div>
  </section>

  <section className="bg-sankofa-navy py-20 text-white">
   <div className="full-shell grid gap-8 md:grid-cols-2">
    <div><p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Sécurité</p><h2 className="mt-2 text-4xl font-black">Un parcours sécurisé de bout en bout</h2><p className="mt-5 text-white/75">Dossiers, contrats premium, notaires, comptes séquestres, paiements validés et audit global.</p></div>
    <div className="grid gap-4 sm:grid-cols-2">{whyUs.map((item: any, index: number)=><div key={`${item.title}-${index}`} className="rounded-2xl bg-white/8 p-5"><p className="font-black">{item.title}</p><p className="mt-2 text-sm text-white/75">{item.description}</p></div>)}</div>
   </div>
  </section>

  <section className="full-shell py-20">
   <div className="grid gap-6 md:grid-cols-3">
    {(homepageContent.testimonials?.length ? homepageContent.testimonials : cms.testimonials || []).slice(0,3).map((t:any, index:number)=><div key={t.id || index} className="rounded-3xl border bg-white p-6 shadow-sm"><p className="text-slate-600">“{t.text || t.description}”</p><p className="mt-4 font-black text-sankofa-navy">{t.name}</p><p className="text-sm text-slate-500">{t.role || t.title}</p></div>)}
   </div>
  </section>
 </main><Footer/></>
}