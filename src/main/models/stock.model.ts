import { SoftDeletable, StockTransactionType } from './common.model';

export interface StockLedger extends SoftDeletable {
  LedgerID: number;
  ItemMasterID: number;
  StatementID: number;
  TransactionType: StockTransactionType;
  Quantity: number;
  TransactionDate: Date;
}
