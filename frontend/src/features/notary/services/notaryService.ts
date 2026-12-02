import { api, API_ORIGIN } from '@/lib/api';

export type Notary = {
  id: string;
  userId?: string | null;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  officeName: string;
  licenseNumber: string;
  address?: string | null;
  city?: string | null;
  signatureUrl?: string | null;
  status: string;
  createdAt: string;
};

export type NotaryCreatePayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  officeName: string;
  licenseNumber: string;
  address?: string;
  city?: string;
  signatureUrl?: string;
  createAccount?: boolean;
  password?: string;
};

export type AdminNotaryDossier = {
  purchaseId: string;
  propertyId: string;
  propertyTitle: string;
  clientName: string;
  clientEmail: string;
  totalAmount: number;
  paidAmount: number;
  purchaseStatus: string;
  assigned: boolean;
  assignmentId?: string | null;
  notaryName?: string | null;
  assignmentStatus?: string | null;
};

export type NotaryAssignment = {
  id: string;
  purchaseId: string;
  propertyId: string;
  propertyTitle: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  totalAmount: number;
  paidAmount: number;
  purchaseStatus: string;
  notaryId: string;
  notaryName: string;
  notaryEmail: string;
  assignmentStatus: string;
  assignedAt: string;
  notes?: string | null;
  contractReference?: string | null;
  contractUrl?: string | null;
  signedAt?: string | null;
  finalPaymentUnlocked?: boolean;
  finalSaleAmount?: number | null;
  notaryFees?: number | null;
  registrationFees?: number | null;
  finalAmountDue?: number | null;
  remainingAmount?: number | null;
  signatureObservations?: string | null;
};

export type NotaryAppointment = {
  id: string;
  assignmentId: string;
  appointmentAt: string;
  location: string;
  notes?: string | null;
  status: string;
  clientName: string;
  propertyTitle: string;
};

export async function listNotaries(): Promise<Notary[]> {
  const { data } = await api.get('/notaries');
  return data;
}

export async function listActiveNotaries(): Promise<Notary[]> {
  const { data } = await api.get('/notaries/active');
  return data;
}

export async function createNotary(payload: NotaryCreatePayload): Promise<Notary> {
  const { data } = await api.post('/notaries', payload);
  return data;
}

export async function updateNotary(id: string, payload: Partial<NotaryCreatePayload> & { status?: string }): Promise<Notary> {
  const { data } = await api.put(`/notaries/${id}`, payload);
  return data;
}

export async function listAdminNotaryDossiers(): Promise<AdminNotaryDossier[]> {
  const { data } = await api.get('/notaries/admin/dossiers');
  return data;
}

export async function assignNotary(purchaseId: string, notaryId: string, notes?: string): Promise<NotaryAssignment> {
  const { data } = await api.post('/notaries/admin/assign', { purchaseId, notaryId, notes });
  return data;
}

export async function updateAssignmentStatus(id: string, status: string, notes?: string): Promise<NotaryAssignment> {
  const { data } = await api.patch(`/notaries/admin/assignments/${id}/status`, { status, notes });
  return data;
}

export async function listMyNotaryDossiers(email: string): Promise<NotaryAssignment[]> {
  const { data } = await api.get(`/notary/dossiers?email=${encodeURIComponent(email)}`);
  return data;
}



export async function createNotaryAppointment(
  assignmentId: string,
  appointmentAt: string,
  location: string
) {
  const { data } = await api.post('/notary/appointments', {
    assignmentId,
    appointmentAt,
    location,
  });

  return data;
}

export async function listNotaryAppointmentsByAssignment(
  assignmentId: string
): Promise<NotaryAppointment[]> {
  const { data } = await api.get(
    `/notary/appointments?assignmentId=${assignmentId}`
  );

  return data;
}


export type SignNotaryAssignmentPayload = {
  finalSaleAmount: number;
  notaryFees: number;
  registrationFees: number;
  observations?: string;
};

export async function signNotaryAssignment(
  id: string,
  payload: SignNotaryAssignmentPayload
): Promise<NotaryAssignment> {
  const { data } = await api.patch(`/notary/assignments/${id}/sign`, payload);
  return data;
}

export function notaryContractPdfUrl(assignmentId: string) {
  return `${API_ORIGIN}/api/notary/contracts/${assignmentId}/pdf`;
}
