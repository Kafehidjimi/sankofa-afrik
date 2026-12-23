import { api } from '@/lib/api';

export const money = (value?: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 }).format(Number(value || 0));

export type CoproprieteLot = {
	id: string;
	coproprieteId: string;
	coproprieteName: string;
	ownerId?: string | null;
	ownerName?: string | null;
	ownerEmail?: string | null;
	lotReference: string;
	lotType: string;
	quotePart: number;
	monthlyCharge: number;
	status: string;
};

export type CoproFundCallLine = {
	id: string;
	lotReference: string;
	ownerName?: string | null;
	ownerEmail?: string | null;
	amount: number;
	paidAmount: number;
	remainingAmount: number;
	status: string;
};

export type CoproPayment = {
	id: string;
	reference: string;
	coproprieteName: string;
	lotReference?: string | null;
	ownerName?: string | null;
	ownerEmail?: string | null;
	amount: number;
	paymentMethod: string;
	proofUrl?: string | null;
	status: string;
	canValidate: boolean;
	validatedAt?: string | null;
	validatedBy?: string | null;
};

export type CoproOwnerDashboard = {
	lots: CoproprieteLot[];
	fundCalls: CoproFundCallLine[];
	payments: CoproPayment[];
	totalDue: number;
	totalPaid: number;
	totalRemaining: number;
};

export type CoproPaymentDeclarePayload = {
	fundCallLineId?: string;
	coproprieteId: string;
	lotId?: string;
	ownerId?: string;
	amount: number;
	paymentMethod: string;
	proofUrl?: string;
};

export async function getCoproprietes() { const { data } = await api.get('/coproprietes'); return data; }
export async function createCopropriete(payload: any) { const { data } = await api.post('/coproprietes', payload); return data; }
export async function getOwners() { const { data } = await api.get('/coproprietes/owners'); return data; }
export async function createOwner(payload: any) { const { data } = await api.post('/coproprietes/owners', payload); return data; }
export async function getLots(coproprieteId?: string) { const { data } = await api.get('/coproprietes/lots', { params: { coproprieteId } }); return data; }
export async function createLot(payload: any) { const { data } = await api.post('/coproprietes/lots', payload); return data; }
export async function getCharges(coproprieteId?: string) { const { data } = await api.get('/coproprietes/charges', { params: { coproprieteId } }); return data; }
export async function createCharge(payload: any) { const { data } = await api.post('/coproprietes/charges', payload); return data; }
export async function getFundCalls(coproprieteId?: string) { const { data } = await api.get('/coproprietes/fund-calls', { params: { coproprieteId } }); return data; }
export async function generateFundCall(payload: any) { const { data } = await api.post('/coproprietes/fund-calls/generate', payload); return data; }
export async function getCoproPayments() { const { data } = await api.get('/coproprietes/payments'); return data; }
export async function declareCoproPayment(payload: CoproPaymentDeclarePayload): Promise<CoproPayment> { const { data } = await api.post('/coproprietes/payments', payload); return data; }
export async function validateCoproPayment(reference: string) { const { data } = await api.post('/coproprietes/payments/validate', { reference, validatedBy: 'ADMIN' }); return data; }
export async function getOwnerDashboard(email: string): Promise<CoproOwnerDashboard> { const { data } = await api.get<CoproOwnerDashboard>('/coproprietes/dashboard', { params: { email } }); return data; }

// ── Adaptateurs pour la page admin « Copropriétés » ──────────────────────────
export type Copropriete = {
  id: string;
  reference?: string;
  name: string;
  propertyId?: string;
  address?: string;
  city?: string;
  description?: string;
  status: string;
  totalUnits?: number;
  managementFeeRate?: number;
  membersCount?: number;
  annualBudget?: number;
};

export type CoproMember = {
  id: string;
  memberName: string;
  memberEmail?: string;
  unitNumbers: string[];
  sharePercentage: number;
  outstandingCharges: number;
  status: string;
};

type RawCopro = {
  id: string; reference?: string; name: string; description?: string; address?: string; city?: string;
  status: string; lotCount?: number; managementFee?: number; totalMonthlyCharges?: number; sourcePropertyId?: string;
};
type RawLot = {
  id: string; coproprieteId?: string; ownerId?: string; ownerName?: string; ownerEmail?: string; lotReference: string;
  quotePart?: number; status: string;
};

export async function getAllCoproprietes(): Promise<Copropriete[]> {
  const { data } = await api.get<RawCopro[]>('/coproprietes');
  const lots = await api.get<RawLot[]>('/coproprietes/lots').then(r => r.data).catch(() => [] as RawLot[]);
  return (data || []).map((c) => {
    const owners = new Set(lots.filter(l => l.coproprieteId === c.id && l.ownerId).map(l => l.ownerId));
    return {
      id: c.id,
      reference: c.reference,
      name: c.name,
      propertyId: c.sourcePropertyId,
      address: c.address,
      city: c.city,
      description: c.description,
      status: c.status,
      totalUnits: Number(c.lotCount || 0),
      managementFeeRate: Number(c.managementFee || 0),
      membersCount: owners.size,
      annualBudget: Number(c.totalMonthlyCharges || 0) * 12,
    };
  });
}

function toCoproPayload(payload: Partial<Copropriete>) {
  return {
    name: payload.name,
    description: payload.description || null,
    address: payload.address || null,
    city: payload.city || null,
    sourcePropertyId: payload.propertyId || null,
    managementFee: Number(payload.managementFeeRate || 0),
  };
}

export async function updateCopropriete(id: string, payload: Partial<Copropriete>) {
  const { data } = await api.put(`/coproprietes/${id}`, toCoproPayload(payload));
  return data;
}

export async function archiveCopropriete(id: string) {
  const { data } = await api.patch(`/coproprietes/${id}/archive`, {});
  return data;
}

export async function getCoproprieteMembers(coproprieteId: string): Promise<CoproMember[]> {
  const lots: RawLot[] = await getLots(coproprieteId);
  const byOwner = new Map<string, CoproMember>();
  for (const lot of lots || []) {
    const key = lot.ownerId || `lot-${lot.id}`;
    const member = byOwner.get(key) || {
      id: key,
      memberName: lot.ownerName || 'Lot sans propriétaire',
      memberEmail: lot.ownerEmail,
      unitNumbers: [],
      sharePercentage: 0,
      outstandingCharges: 0,
      status: lot.ownerId ? 'ACTIVE' : 'PENDING',
    };
    member.unitNumbers.push(lot.lotReference);
    member.sharePercentage += Number(lot.quotePart || 0);
    byOwner.set(key, member);
  }
  return Array.from(byOwner.values());
}

export async function createAppelDeFonds(form: { coproprieteId: string; description?: string; type?: string; dueDate?: string }) {
  const dueDate = form.dueDate || new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);
  return generateFundCall({
    coproprieteId: form.coproprieteId,
    periodLabel: form.description?.trim() || `${form.type || 'Charges'} ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`,
    dueDate,
  });
}
