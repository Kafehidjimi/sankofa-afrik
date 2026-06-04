import { api } from '@/lib/api';

export async function getAssemblies() { const { data } = await api.get('/coproprietes/assemblees'); return data; }
export async function createAssembly(payload: any) { const { data } = await api.post('/coproprietes/assemblees', payload); return data; }
export async function getAssemblyResolutions(id: string) { const { data } = await api.get(`/coproprietes/assemblees/${id}/resolutions`); return data; }
export async function getAssemblyAttendance(id: string) { const { data } = await api.get(`/coproprietes/assemblees/${id}/attendance`); return data; }
export async function createResolution(payload: any) { const { data } = await api.post('/coproprietes/assemblees/resolutions', payload); return data; }
export async function closeAssembly(id: string) { const { data } = await api.post(`/coproprietes/assemblees/${id}/close`, {}); return data; }
