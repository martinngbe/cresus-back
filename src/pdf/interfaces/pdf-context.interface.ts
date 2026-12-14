export interface PdfContext {
  [key: string]: any;
}

export interface QuittancePdfContext extends PdfContext {
  quittance: any;
  isProportionnelle?: boolean;
  isQuotePart?: boolean;
  isEdp?: boolean;
  isFacultative?: boolean;
  isFacObligatoire?: boolean;
  isXs?: boolean;
  totalEstimationPrime?: string;
  totalPrimeTranche?: string;
  totalPrimeCedee?: string;
  totalPrimeNette?: string;
  totalPrimeEcheancePmd?: string;
  dateGeneration: string;
}

export interface BordereauPdfContext extends PdfContext {
  bordereau: any;
  dateGeneration: string;
}