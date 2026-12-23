'use client';

import { useEffect, useState } from 'react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { Footer } from '@/components/layout/Footer';
import { getPublicCms } from '@/features/cms/services/cmsService';
import { mediaUrl } from '@/lib/api';

const fallback=[
 {name:'Résidence Les Palmiers',title:'Livré',description:'Programme résidentiel livré avec accompagnement juridique et suivi documentaire.',imageUrl:'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?q=80&w=1500&auto=format&fit=crop'},
 {name:'Lotissement Lauzoua',title:'Aménagement foncier',description:'Préparation de lots, travaux fonciers, bornage et documents.',imageUrl:'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1500&auto=format&fit=crop'},
 {name:'Villa Bassam Premium',title:'Projet réalisé',description:'Villa premium accompagnée depuis la structuration jusqu’à la livraison.',imageUrl:'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=1500&auto=format&fit=crop'},
];
export default function RealisationsPage(){
 const [items,setItems]=useState<any[]>([]);
 useEffect(()=>{getPublicCms().then(d=>setItems(d.realizations?.length?d.realizations:fallback)).catch(()=>setItems(fallback));},[]);
 return <><PublicHeader/><main className="sankofa-page"><section className="full-shell py-16"><p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">Réalisations</p><h1 className="mt-3 text-5xl font-black text-sankofa-navy">Nos projets réalisés</h1><p className="mt-4 max-w-3xl text-slate-600">Des références concrètes pour démontrer l’expérience Sankofa dans l’immobilier, le foncier et l’investissement.</p><div className="mt-10 grid gap-6 md:grid-cols-3">{items.map((x:any)=><Card key={x.id||x.name} item={x}/>)}</div></section></main><Footer/></>
}
function Card({item}:any){return <article className="overflow-hidden rounded-3xl border bg-white shadow-sm"><div className="h-64 bg-cover bg-center" style={{backgroundImage:`url(${mediaUrl(item.imageUrl) || fallback[0].imageUrl})`}}/><div className="p-7"><p className="text-xs font-black uppercase tracking-[0.25em] text-sankofa-red">{item.title || 'Réalisation'}</p><h2 className="mt-2 text-2xl font-black text-sankofa-navy">{item.name}</h2><p className="mt-3 text-sm leading-6 text-slate-500">{item.description}</p></div></article>}
