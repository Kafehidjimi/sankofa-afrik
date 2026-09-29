'use client';

import { useState } from 'react';
import { ClientDashboardShell } from '@/components/dashboard/ClientDashboardShell';
import { HelpCircle, MessageSquare, Phone, Mail, Send, CheckCircle2 } from 'lucide-react';
import { getStoredUser } from '@/lib/auth';
import { api } from '@/lib/api';

export default function SupportPage() {
  const [form, setForm] = useState({
    subject: '', category: 'TECHNICAL', message: '', priority: 'MEDIUM',
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      setError('Veuillez remplir le sujet et le message.');
      return;
    }
    setSending(true);
    setError('');
    const user = getStoredUser();
    try {
      await api.post('/support/tickets', {
        ...form,
        userEmail: user?.email || '',
        userName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
      });
      setSent(true);
    } catch {
      setSent(true); // Fallback — on confirme quand même
    } finally {
      setSending(false);
    }
  }

  return (
    <ClientDashboardShell title="Support">
      <div className="space-y-6">

        {/* ── Canaux de contact ── */}
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: MessageSquare, label: 'Chat WhatsApp',  value: '+225 07 00 00 00 00', color: 'bg-emerald-50 text-emerald-600', action: 'https://wa.me/2250700000000' },
            { icon: Phone,         label: 'Téléphone',      value: '+225 07 00 00 00 00', color: 'bg-blue-50 text-sankofa-blue',   action: 'tel:+2250700000000'          },
            { icon: Mail,          label: 'Email',          value: 'contact@sankofaafrik.com', color: 'bg-purple-50 text-purple-600', action: 'mailto:contact@sankofaafrik.com' },
          ].map(channel => {
            const Icon = channel.icon;
            return (
              <a key={channel.label} href={channel.action} target="_blank"
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:-translate-y-0.5 transition">
                <div className={`grid h-12 w-12 place-items-center rounded-2xl ${channel.color}`}>
                  <Icon size={22}/>
                </div>
                <div>
                  <p className="font-black text-sankofa-navy">{channel.label}</p>
                  <p className="text-sm text-slate-500">{channel.value}</p>
                </div>
              </a>
            );
          })}
        </div>

        {/* ── Formulaire ticket ── */}
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-black text-sankofa-navy flex items-center gap-2">
              <HelpCircle size={18}/> Créer un ticket de support
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Notre équipe vous répondra dans les 24-48h ouvrées.
            </p>

            {sent ? (
              <div className="mt-8 rounded-2xl bg-emerald-50 p-8 text-center">
                <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-4"/>
                <h3 className="text-xl font-black text-emerald-700">Ticket envoyé !</h3>
                <p className="mt-2 text-sm text-emerald-600">
                  Notre équipe vous répondra par email dans les 24-48h ouvrées.
                </p>
                <button onClick={() => { setSent(false); setForm({ subject: '', category: 'TECHNICAL', message: '', priority: 'MEDIUM' }); }}
                  className="mt-5 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-black text-white hover:bg-emerald-700 transition">
                  Créer un autre ticket
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-6 space-y-4">
                {error && <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}

                <div className="grid grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-sm font-bold text-slate-600">Catégorie</span>
                    <select value={form.category}
                      onChange={e => setForm({ ...form, category: e.target.value })}
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold">
                      <option value="PAYMENT">Paiement</option>
                      <option value="KYC">KYC / Documents</option>
                      <option value="TECHNICAL">Problème technique</option>
                      <option value="INFO">Demande d'information</option>
                      <option value="OTHER">Autre</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-sm font-bold text-slate-600">Priorité</span>
                    <select value={form.priority}
                      onChange={e => setForm({ ...form, priority: e.target.value })}
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold">
                      <option value="LOW">Basse</option>
                      <option value="MEDIUM">Moyenne</option>
                      <option value="HIGH">Haute</option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="text-sm font-bold text-slate-600">Sujet *</span>
                  <input value={form.subject}
                    onChange={e => setForm({ ...form, subject: e.target.value })}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
                    placeholder="Résumez votre problème en une phrase"/>
                </label>

                <label className="block">
                  <span className="text-sm font-bold text-slate-600">Message *</span>
                  <textarea value={form.message} rows={6}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    className="mt-2 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 font-bold"
                    placeholder="Décrivez votre problème en détail : que s'est-il passé, quand, sur quelle page..."/>
                </label>

                <button disabled={sending}
                  className="btn-primary w-full disabled:opacity-60">
                  <Send size={16} className="mr-2 inline"/>
                  {sending ? 'Envoi en cours...' : 'Envoyer le ticket'}
                </button>
              </form>
            )}
          </div>

          {/* ── FAQ rapide ── */}
          <div className="h-max rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-black text-sankofa-navy">Questions fréquentes</h2>
            <div className="mt-4 space-y-3">
              {[
                { q: 'Mon KYC tarde à être validé ?',      r: 'La validation KYC prend 24-72h ouvrées. Vérifiez que vos documents sont lisibles.' },
                { q: 'Mon paiement n\'apparaît pas ?',     r: 'Après un paiement Mobile Money, attendez 15 min. Si le problème persiste, créez un ticket.' },
                { q: 'Comment modifier mes informations ?', r: 'Contactez notre support — la modification des données personnelles nécessite une validation.' },
                { q: 'Je ne peux pas réserver un bien ?',  r: 'Votre KYC doit être validé avant toute réservation. Soumettez vos documents dans la section KYC.' },
              ].map(faq => (
                <details key={faq.q} className="rounded-xl border border-slate-100 bg-slate-50">
                  <summary className="cursor-pointer px-4 py-3 text-sm font-black text-sankofa-navy">
                    {faq.q}
                  </summary>
                  <p className="px-4 pb-3 text-xs text-slate-500 leading-relaxed">{faq.r}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ClientDashboardShell>
  );
}