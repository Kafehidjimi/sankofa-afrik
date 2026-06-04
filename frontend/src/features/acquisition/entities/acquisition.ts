export type Reservation = {
  id: string;
  propertyId: string;
  propertyTitle: string;
  reservationAmount: number;
  status: string;
  paymentReference?: string;
};

export type EscrowAccount = {
  id: string;
  escrowReference: string;
  purchaseId: string;
  dossierReference: string;
  propertyTitle: string;
  totalExpectedAmount: number;
  totalPaidAmount: number;
  acquisitionPaidAmount: number;
  feesPaidAmount: number;
  remainingAmount: number;
  status: string;
};

export type Purchase = {
  id: string;
  dossierReference: string;
  propertyId: string;
  propertyTitle: string;
  totalAmount: number;
  dossierFees: number;
  notaryFees: number;
  advanceAmount: number;
  initialRequiredAmount: number;
  initialPaidAmount: number;
  paidAmount: number;
  remainingAmount: number;
  acquisitionMode: string;
  status: string;
  escrow?: EscrowAccount | null;
  paymentReference?: string;
};
