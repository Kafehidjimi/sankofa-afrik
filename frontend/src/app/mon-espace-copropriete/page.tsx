'use client';

import { useEffect, useState } from 'react';
import { Building2, CreditCard, Home, ReceiptText } from 'lucide-react';
import ClientLayout from '@/components/layout/ClientLayout';
import {
  declareCoproPayment,
  getOwnerDashboard,
  money,
} from '@/features/copropriete/services/coproprieteService';
import { getStoredUser } from '@/lib/auth';

export default function MonEspaceCoproprietePage() {
  const [data, setData] = useState<any>({
    lots: [],
    fundCalls: [],
    payments: [],
    totalDue: 0,
    totalPaid: 0,
    totalRemaining: 0,
  });

  const [message, setMessage] = useState('');

  const [pay, setPay] = useState({
    fundCallLineId: '',
    coproprieteId: '',
    lotId: '',
    ownerId: '',
    amount: 0,
    paymentMethod: 'BANK_TRANSFER',
    proofUrl: '',
  });

  async function load() {
    const user = getStoredUser();
    const email = user?.email || 'admin@mail.com';

    const result = await getOwnerDashboard(email);
    setData(result);

    const firstLine = result.fundCalls?.find((l: any) => Number(l.remainingAmount) > 0);
    const firstLot = result.lots?.[0];

    if (firstLine || firstLot) {
      setPay((p) => ({
        ...p,
        fundCallLineId: firstLine?.id || '',
        coproprieteId: firstLot?.coproprieteId || p.coproprieteId,
        lotId: firstLot?.id || p.lotId,
        ownerId: firstLot?.ownerId || p.ownerId,
        amount: Number(firstLine?.remainingAmount || firstLot?.monthlyCharge || 0),
      }));
    }
  }

  useEffect(() => {
    load().catch(() =>
      setMessage('Aucune copropriété rattachée à votre compte pour le moment.')
    );
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');

    try {
      await declareCoproPayment({
        ...pay,
        amount: Number(pay.amount),
        fundCallLineId: pay.fundCallLineId || null,
        ownerId: pay.ownerId || null,
        lotId: pay.lotId || null,
      });

      setMessage('Paiement déclaré. Il sera validé par l’administration.');
      await load();
    } catch (e: any) {
      setMessage(e?.response?.data?.message || e?.response?.data || 'Déclaration impossible.');
    }
  }

  return (
    <ClientLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-3xl font-black">Mes copropriétés</h1>
          <p className="text-sm text-slate-500">
            Lots, charges, appels de fonds et historique de paiements de copropriété.
          </p>
        </div>

        {message && (
          <p className="rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700">
            {message}
          </p>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          <Stat title="Total appelé" value={money(data.totalDue)} icon={ReceiptText} />
          <Stat title="Total payé" value={money(data.totalPaid)} icon={CreditCard} />
          <Stat title="Reste à payer" value={money(data.totalRemaining)} icon={Building2} />
        </div>

        <section className="grid gap-5 xl:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            <Card title="Mes lots">
              <div className="grid gap-3 md:grid-cols-2">
                {data.lots?.length ? (
                  data.lots.map((lot: any) => (
                    <div
                      key={lot.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <Home className="text-sankofa-blue" />
                      <p className="mt-3 font-black">
                        {lot.lotReference} — {lot.coproprieteName}
                      </p>
                      <p className="text-sm text-slate-500">
                        {lot.lotType} · {lot.surface || 0} m² · {lot.status}
                      </p>
                      <p className="mt-2 font-black text-sankofa-green">
                        Charge : {money(lot.monthlyCharge)}/mois
                      </p>
                    </div>
                  ))
                ) : (
                  <Empty />
                )}
              </div>
            </Card>

            <Card title="Mes appels de fonds">
              <div className="space-y-3">
                {data.fundCalls?.length ? (
                  data.fundCalls.map((line: any) => (
                    <Row
                      key={line.id}
                      title={`${line.lotReference} — ${money(line.amount)}`}
                      sub={line.ownerName || ''}
                      right={`${money(line.remainingAmount)} restant · ${line.status}`}
                    />
                  ))
                ) : (
                  <Empty />
                )}
              </div>
            </Card>

            <Card title="Historique de mes paiements">
              <div className="space-y-3">
                {data.payments?.length ? (
                  data.payments.map((p: any) => (
                    <Row
                      key={p.id}
                      title={`${p.reference} — ${money(p.amount)}`}
                      sub={`${p.paymentMethod} · ${p.lotReference || ''}`}
                      right={p.status}
                    />
                  ))
                ) : (
                  <Empty />
                )}
              </div>
            </Card>
          </div>

          <Card title="Déclarer un paiement">
            <form onSubmit={submit} className="space-y-3">
              <label className="block">
                <span className="text-sm font-bold text-slate-600">Appel de fonds</span>
                <select
                  value={pay.fundCallLineId}
                  onChange={(e) => setPay({ ...pay, fundCallLineId: e.target.value })}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
                >
                  <option value="">Paiement libre</option>
                  {data.fundCalls?.map((l: any) => (
                    <option key={l.id} value={l.id}>
                      {l.lotReference} - {money(l.remainingAmount)}
                    </option>
                  ))}
                </select>
              </label>

              <Input
                label="Montant"
                type="number"
                value={pay.amount}
                onChange={(v: any) => setPay({ ...pay, amount: Number(v) })}
              />

              <label className="block">
                <span className="text-sm font-bold text-slate-600">Mode de paiement</span>
                <select
                  value={pay.paymentMethod}
                  onChange={(e) => setPay({ ...pay, paymentMethod: e.target.value })}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
                >
                  <option value="BANK_TRANSFER">Virement bancaire</option>
                  <option value="CASH">Cash</option>
                  <option value="ORANGE_MONEY">Orange Money</option>
                  <option value="MTN_MONEY">MTN Money</option>
                  <option value="WAVE">Wave</option>
                </select>
              </label>

              <Input
                label="Lien preuve de paiement"
                value={pay.proofUrl}
                onChange={(v: any) => setPay({ ...pay, proofUrl: v })}
              />

              <button className="btn-primary w-full justify-center">
                Envoyer à l’administration
              </button>

              <p className="text-xs text-slate-500">
                Le client ne valide jamais le paiement. Le statut changera après validation
                admin ou API Mobile Money.
              </p>
            </form>
          </Card>
        </section>
      </div>
    </ClientLayout>
  );
}

function Stat({ title, value, icon: Icon }: any) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <Icon className="text-sankofa-blue" />
      <p className="mt-3 text-sm text-slate-500">{title}</p>
      <p className="mt-1 text-2xl font-black">{value}</p>
    </div>
  );
}

function Card({ title, children }: any) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-black">{title}</h2>
      {children}
    </div>
  );
}

function Row({ title, sub, right }: any) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
      <div>
        <p className="font-black">{title}</p>
        <p className="text-sm text-slate-500">{sub}</p>
      </div>
      <p className="font-black text-sankofa-green">{right}</p>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text' }: any) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-bold"
      />
    </label>
  );
}

function Empty() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm font-bold text-slate-500">
      Aucune donnée.
    </div>
  );
}
