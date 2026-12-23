'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, mediaUrl } from '@/lib/api';
import { ArrowRight, CheckCircle2, Clock3 } from 'lucide-react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { Footer } from '@/components/layout/Footer';

export default function NosProjetsPage(){
 const [banner,setBanner]=useState('');
 useEffect(()=>{api.get('/cms/pages/nos-projets').then(r=>setBanner(mediaUrl(r.data?.imageUrl))).catch(()=>setBanner(''));},[]);
 return <><PublicHeader/><main className="sankofa-page">
  <section className="relative overflow-hidden bg-sankofa-navy py-24 text-white">
   <div className="absolute inset-0 bg-cover bg-center opacity-25" style={{backgroundImage:`url(${banner || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2200&auto=format&fit=crop'})`}} />
   <div className="full-shell relative z-10"><p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Nos projets</p><h1 className="mt-4 max-w-4xl text-5xl font-black">Des réalisations concrètes et des opportunités en cours.</h1><p className="mt-5 max-w-2xl text-lg font-bold text-white/80">Consultez les projets livrés par Sankofa et les projets actuellement ouverts à la collecte ou à la structuration.</p></div>
  </section>
  <section className="full-shell py-16">
   <div className="grid gap-8 lg:grid-cols-2">
    <Link href="/nos-projets/realisations" className="group overflow-hidden rounded-3xl bg-white shadow-sm"><div className="h-72 bg-cover bg-center" style={{backgroundImage:"url('https://images.unsplash.com/photo-1600607688969-a5bfcd646154?q=80&w=1600&auto=format&fit=crop')"}}/><div className="p-8"><CheckCircle2 className="text-sankofa-blue"/><h2 className="mt-4 text-3xl font-black text-sankofa-navy">Réalisations</h2><p className="mt-3 text-slate-500">Les projets déjà livrés, réalisés ou structurés par Sankofa Afrik.</p><span className="mt-6 inline-flex items-center gap-2 font-black text-sankofa-blue">Voir les réalisations <ArrowRight size={18}/></span></div></Link>
    <Link href="/nos-projets/projets-en-cours" className="group overflow-hidden rounded-3xl bg-white shadow-sm"><div className="h-72 bg-cover bg-center" style={{backgroundImage:"url('https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1600&auto=format&fit=crop')"}}/><div className="p-8"><Clock3 className="text-sankofa-blue"/><h2 className="mt-4 text-3xl font-black text-sankofa-navy">Projets en cours</h2><p className="mt-3 text-slate-500">Les projets actifs, collectes d’investissement, préfinancements et travaux contre lots.</p><span className="mt-6 inline-flex items-center gap-2 font-black text-sankofa-blue">Voir les projets en cours <ArrowRight size={18}/></span></div></Link>
   </div>
  </section>
 </main><Footer/></>
}
