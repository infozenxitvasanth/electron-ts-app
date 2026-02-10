import { SoftDeletable, Timestamped, PaymentMethod } from './common.model';

export interface Payment extends SoftDeletable, Timestamped {
  PaymentID: number;
  StatementID: number;
  PaymentDate: Date;
  PaidAmount: number;
  PaymentMethod: PaymentMethod;
  Reference: string | null;
  Description: string | null;
}

export interface CreatePaymentDto {
  StatementID: number;
  PaymentDate: Date;
  PaidAmount: number;
  PaymentMethod: PaymentMethod;
  Reference?: string;
  Description?: string;
}

export interface UpdatePaymentDto extends Partial<CreatePaymentDto> {}

export interface PaymentBalance {
  paid: number;
  balance: number;
  total: number;
}
