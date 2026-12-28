
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pageInfo : {
    total: number;
    page: number;
    limit: number;
    totalPages: number; 
  }
  
}

// --- Interfaces de réponse HTTP ---
export interface IPageInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  pageInfo?: IPageInfo;
}

  
export const ECRAN_FACULTATIVE = 'ecranFacultative'
export const ECRAN_TRAITE = 'ecranTraite'
export const ECRAN_PLACEMENT = 'ecranPlacement'
export const ECRAN_BORDEREAU = 'ecranBordereau'
export const ECRAN_ECHEANCE_PMD = 'ecranEcheancePmd'
export const ECRAN_COMPTE = 'ecranCompte'
export const ECRAN_QUITTANCE_TRANCHE = 'ecranTranche'
export const ECRAN_CONSULTATION = 'ecranConsultation'
