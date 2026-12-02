export type Payment = {
  id: string;
  reference: string;
  amount: number;
  paymentType: string;
  paymentMethod: string;
  status: string;
  canConfirm: boolean;
  blockedReason?: string | null;
  proofUrl?: string | null;
  externalTransactionId?: string | null;
  dossierReference?: string | null;
  escrowReference?: string | null;
  propertyTitle?: string | null;
  clientEmail?: string | null;
  clientName?: string | null;
};
