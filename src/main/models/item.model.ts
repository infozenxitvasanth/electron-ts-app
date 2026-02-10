import { SoftDeletable, Timestamped, TaxType, FilterParams } from './common.model';

export interface ItemMaster extends SoftDeletable, Timestamped {
  ItemMasterID: number;
  ItemName: string;
  Description: string | null;
  UnitPrice: number;
  Unit: string | null;
  TaxApplicable: boolean;
  TaxType: TaxType | null;
  TaxRate: number | null;
  StockApplicable: boolean;
  CurrentStock: number;
  Notes: string | null;
}

export interface CreateItemDto {
  ItemName: string;
  Description?: string;
  UnitPrice: number;
  Unit?: string;
  TaxApplicable?: boolean;
  TaxType?: TaxType;
  TaxRate?: number;
  StockApplicable?: boolean;
  Notes?: string;
}

export interface UpdateItemDto extends Partial<CreateItemDto> {}

export interface ItemFilterParams extends FilterParams {
  stockApplicable?: boolean;
}
