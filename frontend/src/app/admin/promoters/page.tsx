'use client';

import { useEffect, useState } from 'react';
import {
  activatePromoter,
  archivePromoter,
  createPromoter,
  getPromoters,
  Promoter,
  PromoterPayload,
  updatePromoter,
} from '@/features/promoter/services/promoterService';

const emptyForm: PromoterPayload = {
  name: '',
  phone: '',
  email: '',
  address: '',
};

export default function AdminPromotersPage() {
  const [promoters, setPromoters] = useState<Promoter[]>([]);
  const [form, setForm] = useState<PromoterPayload>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  async function load() {
    const data = await getPromoters();
    setPromoters(data);
  }

  useEffect(() => {
    load();
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');

    if (!form.name.trim()) {
      setMessage('Le nom du promoteur est obligatoire.');
      return;
    }

    if (editingId) {
      await updatePromoter(editingId, form);
      setMessage('Promoteur modifié avec succès.');
    } else {
      await createPromoter(form);
      setMessage('Promoteur créé avec succès.');
    }

    resetForm();
    await load();
  }

  function edit(promoter: Promoter) {
    setEditingId(promoter.id);
    setForm({
      name: promoter.name,
      phone: promoter.phone || '',
      email: promoter.email || '',
      address: promoter.address || '',
    });
  }

  async function toggleStatus(promoter: Promoter) {
    if (promoter.status === 'ACTIVE') {
      await archivePromoter(promoter.id);
    } else {
      await activatePromoter(promoter.id);
    }

    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.35em] text-sankofa-red">
          Administration
        </p>
        <h1 className="text-3xl font-black text-sankofa-navy">Promoteurs</h1>
        <p className="text-sm text-slate-500">
          Gestion des promoteurs, partenaires immobiliers et opérateurs fonciers.
        </p>
      </div>

      {message && (
        <div className="rounded-xl bg-emerald-50 p-4 font-bold text-emerald-700">
          {message}
        </div>
      )}

      <section className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form
          onSubmit={submit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-black">
            {editingId ? 'Modifier un promoteur' : 'Nouveau promoteur'}
          </h2>

          <Input
            label="Nom"
            value={form.name}
            onChange={(value) => setForm({ ...form, name: value })}
          />

          <Input
            label="Téléphone"
            value={form.phone || ''}
            onChange={(value) => setForm({ ...form, phone: value })}
          />

          <Input
            label="Email"
            value={form.email || ''}
            onChange={(value) => setForm({ ...form, email: value })}
          />

          <label className="mb-3 block">
            <span className="text-sm font-bold text-slate-600">Adresse</span>
            <textarea
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              rows={4}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold outline-none focus:border-sankofa-blue"
            />
          </label>

          <div className="mt-4 flex gap-3">
            <button type="submit" className="btn-primary flex-1 justify-center">
              {editingId ? 'Enregistrer' : 'Créer'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 px-4 py-3 font-black"
              >
                Annuler
              </button>
            )}
          </div>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-black">Liste des promoteurs</h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3">Nom</th>
                  <th>Téléphone</th>
                  <th>Email</th>
                  <th>Adresse</th>
                  <th>Statut</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {promoters.map((promoter) => (
                  <tr key={promoter.id} className="border-b border-slate-100">
                    <td className="py-3 font-black">{promoter.name}</td>
                    <td>{promoter.phone || '-'}</td>
                    <td>{promoter.email || '-'}</td>
                    <td>{promoter.address || '-'}</td>
                    <td>
                      <span
                        className={[
                          'rounded-full px-3 py-1 text-xs font-black',
                          promoter.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500',
                        ].join(' ')}
                      >
                        {promoter.status}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => edit(promoter)}
                          className="rounded-xl border border-slate-200 px-3 py-2 font-bold"
                        >
                          Modifier
                        </button>

                        <button
                          onClick={() => toggleStatus(promoter)}
                          className="rounded-xl border border-slate-200 px-3 py-2 font-bold"
                        >
                          {promoter.status === 'ACTIVE' ? 'Archiver' : 'Activer'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {!promoters.length && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center font-bold text-slate-400">
                      Aucun promoteur enregistré.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="mb-3 block">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold outline-none focus:border-sankofa-blue"
      />
    </label>
  );
}
