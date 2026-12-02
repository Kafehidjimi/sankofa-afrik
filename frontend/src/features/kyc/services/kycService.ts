import { api } from '@/lib/api'

export type KycUploadPayload = {
  userId: string
  documentType: string
  fileName: string
  fileUrl: string
  mimeType?: string
  fileSize?: number
}

export async function getKycStatus(userId: string) {
  const response = await api.get(`/kyc/${userId}/status`)
  return response.data
}

export async function uploadKycDocument(payload: KycUploadPayload) {
  const response = await api.post('/kyc/upload', payload)
  return response.data
}

export async function getMyKycDocuments(email: string) {
  const { data } = await api.get(
    `/kyc/my-documents?email=${encodeURIComponent(email)}`
  );
  return data;
}


export async function uploadKycFile(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("fileName", file.name);

  const { data } = await api.post("/files/kyc/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data as {
    fileName: string;
    fileUrl: string;
    fileSize: number;
  };
}




export type KycDocument = {
  id: string;
  userEmail: string;
  userName: string;
  documentType: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string | null;
  fileSize?: number | null;
  status: string;
  rejectionReason?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt?: string | null;
};

export async function getPendingKycDocuments() {
  const { data } = await api.get('/kyc/admin/pending');
  return data;
}



export async function validateKycDocument(id: string, reviewerEmail: string) {
  const { data } = await api.post(`/kyc/admin/${id}/validate`, {
    reviewerEmail,
  });

  return data;
}

export async function rejectKycDocument(
  id: string,
  reviewerEmail: string,
  reason: string
) {
  const { data } = await api.post(`/kyc/admin/${id}/reject`, {
    reviewerEmail,
    reason,
  });

  return data;
}

export async function requestKycComplement(
  id: string,
  reviewerEmail: string,
  reason: string
) {
  const { data } = await api.post(`/kyc/admin/${id}/request-complement`, {
    reviewerEmail,
    reason,
  });

  return data;
}
