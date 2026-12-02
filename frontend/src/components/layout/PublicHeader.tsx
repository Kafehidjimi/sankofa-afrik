'use client';

import Link from "next/link";
import { useState } from "react";
import { Menu, Search, X } from "lucide-react";

const nav = [
  ['/', 'Accueil'],
  ['/qui-sommes-nous', 'Qui sommes-nous'],
  ['/services', 'Services'],
  ['/nos-projets', 'Nos projets'],
  ['/marketplace', 'Marketplace'],
  ['/comment-ca-marche', 'Comment ça marche'],
  ['/contact', 'Contact'],
];

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  return <header className="sankofa-header sticky top-0 z-50">
    <div className="full-shell flex h-[88px] items-center justify-between gap-4">
      <Link href="/" className="flex shrink-0 items-center">
        <img src="/brand/logo-white.png" alt="Sankofa Afrik" className="h-[44px] w-auto object-contain xl:h-[54px]" />
      </Link>
      <nav className="hidden items-center gap-5 whitespace-nowrap text-[14px] font-black xl:flex">
        {nav.map(([h, l]) => <Link key={l} href={h} className="nav-link">{l}</Link>)}
      </nav>
      <div className="flex items-center gap-3">
        <Search className="hidden text-white/85 xl:block" size={22} />
        <Link href="/login" className="hidden whitespace-nowrap rounded-lg border border-white/35 px-5 py-3 text-[14px] font-black text-white hover:border-sankofa-red sm:inline-flex">Se connecter</Link>
        <Link href="/register" className="hidden whitespace-nowrap rounded-lg bg-sankofa-red px-5 py-3 text-[14px] font-black text-white md:inline-flex">Créer un compte</Link>
        <button
          type="button"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/35 text-white xl:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </div>
    {open && (
      <nav className="border-t border-white/10 bg-sankofa-navy/95 px-6 pb-6 pt-2 xl:hidden">
        {nav.map(([h, l]) => (
          <Link key={l} href={h} onClick={() => setOpen(false)} className="block border-b border-white/10 py-3 text-base font-black text-white">{l}</Link>
        ))}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Link href="/login" className="rounded-lg border border-white/35 px-4 py-3 text-center text-sm font-black text-white">Se connecter</Link>
          <Link href="/register" className="rounded-lg bg-sankofa-red px-4 py-3 text-center text-sm font-black text-white">Créer un compte</Link>
        </div>
      </nav>
    )}
  </header>;
}
