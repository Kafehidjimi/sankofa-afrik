'use client';

import { useEffect, useState } from 'react';
import { Plus, RefreshCw, ShieldCheck } from 'lucide-react';
import { createNotary, listNotaries, type Notary } from '@/features/notary/services/notaryService';

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  officeName: '',
  licenseNumber: '',
  address: '',
  city: '',
  password: 'notary123',
};

export default function AdminNotariesPage() {
  const [notaries, setNotaries] = useState<Notary[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function loadNotaries() {
    const data = await listNotaries();
    setNotaries(data || []);
  }

  useEffect(() => { loadNotaries().catch(() => setMessage('Impossible de charger les notaires.')); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await createNotary({ ...form, createAccount: true });
      setForm(emptyForm);
      setMessage('Notaire créé avec succès. Compte de connexion généré.');
      await loadNotaries();
    } catch (error: any) {
      setMessage(error?.response?.data?.message || error?.response?.data || 'Impossible de créer le notaire.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-sankofa-navy">Notaires</h1>
          <p className="text-sm text-slate-500">Gestion des notaires partenaires et comptes de connexion.</p>
        </div>
        <button onClick={loadNotaries} className="flex items-center gap-2 rounded-xl bg-sankofa-blue px-4 py-3 text-sm font-black text-white">
          <RefreshCw size={16} /> Actualiser
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.6fr]">
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-50 text-sankofa-blue"><ShieldCheck size={22} /></div>
            <div>
              <h2 className="text-xl font-black text-sankofa-navy">Créer un notaire</h2>
              <p className="text-sm text-slate-500">Un compte NOTARY est créé automatiquement.</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <input className="input" placeholder="Prénom" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            <input className="input" placeholder="Nom" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
            <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <input className="input" placeholder="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            <input className="input" placeholder="Étude notariale" value={form.officeName} onChange={(e) => setForm({ ...form, officeName: e.target.value })} required />
            <input className="input" placeholder="N° agrément" value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} required />
            <input className="input" placeholder="Ville" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input className="input" placeholder="Mot de passe initial" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <input className="input mt-4" placeholder="Adresse" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />

          <button disabled={loading} className="btn-primary mt-5">
            <Plus className="mr-2" size={18} /> {loading ? 'Création...' : 'Créer le notaire'}
          </button>

          {message && <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm font-bold text-sankofa-navy">{message}</p>}
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-sankofa-navy">Liste des notaires</h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-3">Notaire</th><th className="py-3">Étude</th><th className="py-3">Email</th><th className="py-3">Ville</th><th className="py-3">Statut</th>
                </tr>
              </thead>
              <tbody>
                {notaries.map((n) => (
                  <tr key={n.id} className="border-b border-slate-100">
                    <td className="py-4 font-black text-sankofa-navy">{n.fullName}<p className="text-xs font-normal text-slate-500">{n.phone}</p></td>
                    <td className="py-4">{n.officeName}</td>
                    <td className="py-4 text-slate-600">{n.email}</td>
                    <td className="py-4">{n.city || '-'}</td>
                    <td className="py-4"><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">{n.status}</span></td>
                  </tr>
                ))}
                {notaries.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-slate-500">Aucun notaire enregistré.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
