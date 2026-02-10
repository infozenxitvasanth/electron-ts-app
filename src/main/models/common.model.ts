// Common types shared across the application

export interface SoftDeletable {
  IsDeleted: boolean;
  DeletedDate: Date | null;
  DeletedBy: string | null;
}

export interface Timestamped {
  CreatedAt: Date;
  UpdatedAt: Date;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface FilterParams {
  search?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  page?: number;
  pageSize?: number;
}

export type StatementType = 'Invoice' | 'Estimate' | 'PurchaseOrder' | 'PurchaseRecord';
export type PartyType = 'Client' | 'Supplier';
export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'Cheque' | 'UPI' | 'Card' | 'Other';
export type StatementStatus = 'Draft' | 'Sent' | 'Partially Paid' | 'Paid' | 'Cancelled' | 'Overdue';
export type DiscountMode = 'PER_ITEM' | 'AFTER_SUBTOTAL';
export type TaxMode = 'PER_ITEM' | 'AFTER_SUBTOTAL';
export type DiscountType = 'PERCENTAGE' | 'FIXED';
export type TaxType = 'PERCENTAGE' | 'FIXED';
export type StockTransactionType = 'IN' | 'OUT';
export type TrashEntityType = 'Statement' | 'Party' | 'ItemMaster' | 'Payment';

export interface IpcResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}
