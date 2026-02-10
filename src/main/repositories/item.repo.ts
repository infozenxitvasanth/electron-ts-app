import { getPool, sql } from '../db/connection';
import { ItemMaster, CreateItemDto, UpdateItemDto, ItemFilterParams } from '../models';

export class ItemRepo {
  async getAll(filters: ItemFilterParams = {}): Promise<(ItemMaster & { CurrentStock: number })[]> {
    const pool = await getPool();
    let query = `
      SELECT im.*,
        ISNULL((SELECT SUM(CASE WHEN sl.TransactionType = 'IN' THEN sl.Quantity ELSE -sl.Quantity END)
                FROM StockLedger sl WHERE sl.ItemMasterID = im.ItemMasterID AND sl.IsDeleted = 0), 0) AS CurrentStock
      FROM ItemMaster im
      WHERE im.IsDeleted = 0`;
    const request = pool.request();

    if (filters.search) {
      query += ` AND (im.ItemName LIKE @search OR im.Description LIKE @search)`;
      request.input('search', sql.NVarChar, `%${filters.search}%`);
    }
    if (filters.stockApplicable !== undefined) {
      query += ` AND im.StockApplicable = @stockApplicable`;
      request.input('stockApplicable', sql.Bit, filters.stockApplicable);
    }

    const sortBy = filters.sortBy || 'ItemName';
    const sortOrder = filters.sortOrder || 'ASC';
    query += ` ORDER BY im.${sortBy} ${sortOrder}`;

    const result = await request.query(query);
    return result.recordset;
  }

  async getById(id: number): Promise<(ItemMaster & { CurrentStock: number }) | null> {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT im.*,
          ISNULL((SELECT SUM(CASE WHEN sl.TransactionType = 'IN' THEN sl.Quantity ELSE -sl.Quantity END)
                  FROM StockLedger sl WHERE sl.ItemMasterID = im.ItemMasterID AND sl.IsDeleted = 0), 0) AS CurrentStock
        FROM ItemMaster im
        WHERE im.ItemMasterID = @id AND im.IsDeleted = 0`);
    return result.recordset[0] || null;
  }

  async create(data: CreateItemDto): Promise<ItemMaster> {
    const pool = await getPool();
    const result = await pool.request()
      .input('ItemName', sql.NVarChar, data.ItemName)
      .input('Description', sql.NVarChar, data.Description || null)
      .input('UnitPrice', sql.Decimal(18, 2), data.UnitPrice)
      .input('Unit', sql.NVarChar, data.Unit || null)
      .input('TaxApplicable', sql.Bit, data.TaxApplicable || false)
      .input('TaxType', sql.NVarChar, data.TaxType || null)
      .input('TaxRate', sql.Decimal(18, 2), data.TaxRate || 0)
      .input('StockApplicable', sql.Bit, data.StockApplicable || false)
      .input('Notes', sql.NVarChar, data.Notes || null)
      .query(`INSERT INTO ItemMaster (ItemName, Description, UnitPrice, Unit, TaxApplicable, TaxType, TaxRate, StockApplicable, Notes)
        OUTPUT INSERTED.*
        VALUES (@ItemName, @Description, @UnitPrice, @Unit, @TaxApplicable, @TaxType, @TaxRate, @StockApplicable, @Notes)`);
    return result.recordset[0];
  }

  async update(id: number, data: UpdateItemDto): Promise<ItemMaster | null> {
    const pool = await getPool();
    const setClauses: string[] = [];
    const request = pool.request().input('id', sql.Int, id);

    if (data.ItemName !== undefined) { setClauses.push('ItemName = @ItemName'); request.input('ItemName', sql.NVarChar, data.ItemName); }
    if (data.Description !== undefined) { setClauses.push('Description = @Description'); request.input('Description', sql.NVarChar, data.Description); }
    if (data.UnitPrice !== undefined) { setClauses.push('UnitPrice = @UnitPrice'); request.input('UnitPrice', sql.Decimal(18, 2), data.UnitPrice); }
    if (data.Unit !== undefined) { setClauses.push('Unit = @Unit'); request.input('Unit', sql.NVarChar, data.Unit); }
    if (data.TaxApplicable !== undefined) { setClauses.push('TaxApplicable = @TaxApplicable'); request.input('TaxApplicable', sql.Bit, data.TaxApplicable); }
    if (data.TaxType !== undefined) { setClauses.push('TaxType = @TaxType'); request.input('TaxType', sql.NVarChar, data.TaxType); }
    if (data.TaxRate !== undefined) { setClauses.push('TaxRate = @TaxRate'); request.input('TaxRate', sql.Decimal(18, 2), data.TaxRate); }
    if (data.StockApplicable !== undefined) { setClauses.push('StockApplicable = @StockApplicable'); request.input('StockApplicable', sql.Bit, data.StockApplicable); }
    if (data.Notes !== undefined) { setClauses.push('Notes = @Notes'); request.input('Notes', sql.NVarChar, data.Notes); }

    if (setClauses.length === 0) return this.getById(id);

    setClauses.push('UpdatedAt = GETDATE()');
    const result = await request.query(
      `UPDATE ItemMaster SET ${setClauses.join(', ')} OUTPUT INSERTED.* WHERE ItemMasterID = @id AND IsDeleted = 0`
    );
    return result.recordset[0] || null;
  }

  async softDelete(id: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query(`UPDATE ItemMaster SET IsDeleted = 1, DeletedDate = GETDATE() WHERE ItemMasterID = @id`);
  }

  async restore(id: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query(`UPDATE ItemMaster SET IsDeleted = 0, DeletedDate = NULL, DeletedBy = NULL WHERE ItemMasterID = @id`);
  }

  async permanentDelete(id: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM ItemMaster WHERE ItemMasterID = @id');
  }

  async getStock(id: number): Promise<number> {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`SELECT ISNULL(SUM(CASE WHEN TransactionType = 'IN' THEN Quantity ELSE -Quantity END), 0) AS Stock
        FROM StockLedger WHERE ItemMasterID = @id AND IsDeleted = 0`);
    return result.recordset[0]?.Stock || 0;
  }
}

export const itemRepo = new ItemRepo();
