import { api } from '@/lib/api';

export type Assembly = {
	id: string;
	reference: string;
	title: string;
	assemblyType: string;
	meetingDate: string;
	meetingTime?: string | null;
	location?: string | null;
	agenda?: string | null;
	status: string;
	quorumRequired: number;
	quorumReached: boolean;
	coproprieteName: string;
};

export type AssemblyCreatePayload = {
	coproprieteId: string;
	title: string;
	assemblyType: string;
	meetingDate: string;
	meetingTime?: string;
	location?: string;
	agenda?: string;
	quorumRequired: number;
};

export async function getAssemblies(): Promise<Assembly[]> { const { data } = await api.get('/coproprietes/assemblees'); return data; }
export async function createAssembly(payload: AssemblyCreatePayload) { const { data } = await api.post('/coproprietes/assemblees', payload); return data; }
export async function getAssemblyResolutions(id: string) { const { data } = await api.get(`/coproprietes/assemblees/${id}/resolutions`); return data; }
export async function getAssemblyAttendance(id: string) { const { data } = await api.get(`/coproprietes/assemblees/${id}/attendance`); return data; }
export async function createResolution(payload: any) { const { data } = await api.post('/coproprietes/assemblees/resolutions', payload); return data; }
export async function closeAssembly(id: string) { const { data } = await api.post(`/coproprietes/assemblees/${id}/close`, {}); return data; }
