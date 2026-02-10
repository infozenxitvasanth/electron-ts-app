import { getPool, sql } from '../db/connection';
import { TrashEntityType } from '../models';

export interface TrashRecord {
  EntityType: TrashEntityType;
  EntityID: number;
  DisplayName: string;
  DeletedDate: Date;
  DeletedBy: string | null;
}

export class TrashRepo {
  async getAll(filter?: string): Promise<TrashRecord[]> {
    const pool = await getPool();
    const queries: string[] = [];

    if (!filter || filter === 'Statement' || filter === 'Sales' || filter === 'Purchases') {
      let stmtFilter = '';
      if (filter === 'Sales') stmtFilter = `AND StatementType IN ('Invoice', 'Estimate')`;
      if (filter === 'Purchases') stmtFilter = `AND StatementType IN ('PurchaseOrder', 'PurchaseRecord')`;
      queries.push(`SELECT 'Statement' AS EntityType, StatementID AS EntityID,
        DocNumber + ' (' + StatementType + ')' AS DisplayName, DeletedDate, DeletedBy
        FROM Statement WHERE IsDeleted = 1 ${stmtFilter}`);
    }
    if (!filter || filter === 'Party' || filter === 'Clients' || filter === 'Suppliers') {
      let partyFilter = '';
      if (filter === 'Clients') partyFilter = `AND PartyType = 'Client'`;
      if (filter === 'Suppliers') partyFilter = `AND PartyType = 'Supplier'`;
      queries.push(`SELECT 'Party' AS EntityType, PartyID AS EntityID,
        Name + ' (' + PartyType + ')' AS DisplayName, DeletedDate, DeletedBy
        FROM Party WHERE IsDeleted = 1 ${partyFilter}`);
    }
    if (!filter || filter === 'ItemMaster' || filter === 'Items') {
      queries.push(`SELECT 'ItemMaster' AS EntityType, ItemMasterID AS EntityID,
        ItemName AS DisplayName, DeletedDate, DeletedBy
        FROM ItemMaster WHERE IsDeleted = 1`);
    }
    if (!filter || filter === 'Payment' || filter === 'Payments') {
      queries.push(`SELECT 'Payment' AS EntityType, PaymentID AS EntityID,
        'Payment #' + CAST(PaymentID AS NVARCHAR) AS DisplayName, DeletedDate, DeletedBy
        FROM Payment WHERE IsDeleted = 1`);
    }

    if (queries.length === 0) return [];

    const fullQuery = queries.join(' UNION ALL ') + ' ORDER BY DeletedDate DESC';
    const result = await pool.request().query(fullQuery);
    return result.recordset;
  }
}

export const trashRepo = new TrashRepo();
