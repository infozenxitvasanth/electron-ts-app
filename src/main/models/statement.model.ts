import {
  SoftDeletable, Timestamped, StatementType, StatementStatus,
  DiscountMode, TaxMode, DiscountType, TaxType, FilterParams
} from './common.model';

export interface Statement extends SoftDeletable, Timestamped {
  StatementID: number;
  StatementType: StatementType;
  DocNumber: string;
  DocDate: Date;
  DueDate: Date | null;
  PartyID: number;
  PartyName?: string; // joined field
  Subtotal: number;
  DiscountMode: DiscountMode;
  DiscountType: DiscountType | null;
  DiscountValue: number;
  DiscountAmount: number;
  TaxMode: TaxMode;
  TaxLabel1: string | null;
  TaxType1: TaxType | null;
  TaxRate1: number;
  TaxAmount1: number;
  TaxLabel2: string | null;
  TaxType2: TaxType | null;
  TaxRate2: number;
  TaxAmount2: number;
  TaxLabel3: string | null;
  TaxType3: TaxType | null;
  TaxRate3: number;
  TaxAmount3: number;
  ShippingAmount: number;
  RoundOff: number;
  GrandTotal: number;
  Status: StatementStatus;
  Notes: string | null;
  Terms: string | null;
  PaidAmount?: number;  // computed
  Balance?: number;     // computed
}

export interface StatementItem {
  ItemID: number;
  StatementID: number;
  ItemMasterID: number | null;
  Description: string;
  Quantity: number;
  UnitPrice: number;
  TaxType: TaxType | null;
  TaxRate: number;
  TaxAmount: number;
  DiscountType: DiscountType | null;
  DiscountValue: number;
  DiscountAmount: number;
  LineTotal: number;
  Position: number;
}

export interface CreateStatementDto {
  StatementType: StatementType;
  DocNumber: string;
  DocDate: Date;
  DueDate?: Date;
  PartyID: number;
  DiscountMode: DiscountMode;
  DiscountType?: DiscountType;
  DiscountValue?: number;
  TaxMode: TaxMode;
  TaxLabel1?: string;
  TaxType1?: TaxType;
  TaxRate1?: number;
  TaxLabel2?: string;
  TaxType2?: TaxType;
  TaxRate2?: number;
  TaxLabel3?: string;
  TaxType3?: TaxType;
  TaxRate3?: number;
  ShippingAmount?: number;
  RoundOff?: number;
  Notes?: string;
  Terms?: string;
  Items: CreateStatementItemDto[];
}

export interface CreateStatementItemDto {
  ItemMasterID?: number;
  Description: string;
  Quantity: number;
  UnitPrice: number;
  TaxType?: TaxType;
  TaxRate?: number;
  DiscountType?: DiscountType;
  DiscountValue?: number;
  Position: number;
}

export interface UpdateStatementDto extends Partial<CreateStatementDto> {}

export interface StatementFilterParams extends FilterParams {
  statementType?: StatementType;
  status?: StatementStatus;
  partyId?: number;
  dateFrom?: Date;
  dateTo?: Date;
}
