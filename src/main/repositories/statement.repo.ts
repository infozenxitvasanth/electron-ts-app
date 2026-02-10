import { getPool, sql } from '../db/connection';
import { Statement, StatementItem, CreateStatementDto, UpdateStatementDto, StatementFilterParams } from '../models';

export class StatementRepo {
  async getAll(filters: StatementFilterParams = {}): Promise<Statement[]> {
    const pool = await getPool();
    let query = `
      SELECT s.*,
        p.Name AS PartyName,
        ISNULL((SELECT SUM(pay.PaidAmount) FROM Payment pay WHERE pay.StatementID = s.StatementID AND pay.IsDeleted = 0), 0) AS PaidAmount
      FROM Statement s
      LEFT JOIN Party p ON s.PartyID = p.PartyID
      WHERE s.IsDeleted = 0`;
    const request = pool.request();

    if (filters.statementType) {
      query += ` AND s.StatementType = @statementType`;
      request.input('statementType', sql.NVarChar, filters.statementType);
    }
    if (filters.status) {
      query += ` AND s.Status = @status`;
      request.input('status', sql.NVarChar, filters.status);
    }
    if (filters.partyId) {
      query += ` AND s.PartyID = @partyId`;
      request.input('partyId', sql.Int, filters.partyId);
    }
    if (filters.dateFrom) {
      query += ` AND s.DocDate >= @dateFrom`;
      request.input('dateFrom', sql.DateTime, filters.dateFrom);
    }
    if (filters.dateTo) {
      query += ` AND s.DocDate <= @dateTo`;
      request.input('dateTo', sql.DateTime, filters.dateTo);
    }
    if (filters.search) {
      query += ` AND (s.DocNumber LIKE @search OR p.Name LIKE @search)`;
      request.input('search', sql.NVarChar, `%${filters.search}%`);
    }

    const sortBy = filters.sortBy || 'DocDate';
    const sortOrder = filters.sortOrder || 'DESC';
    query += ` ORDER BY s.${sortBy} ${sortOrder}`;

    const result = await request.query(query);
    return result.recordset.map(r => ({
      ...r,
      Balance: r.GrandTotal - r.PaidAmount,
    }));
  }

  async getById(id: number): Promise<(Statement & { Items: StatementItem[] }) | null> {
    const pool = await getPool();
    const stmtResult = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT s.*,
          p.Name AS PartyName,
          ISNULL((SELECT SUM(pay.PaidAmount) FROM Payment pay WHERE pay.StatementID = s.StatementID AND pay.IsDeleted = 0), 0) AS PaidAmount
        FROM Statement s
        LEFT JOIN Party p ON s.PartyID = p.PartyID
        WHERE s.StatementID = @id AND s.IsDeleted = 0`);

    if (!stmtResult.recordset[0]) return null;

    const itemsResult = await pool.request()
      .input('id', sql.Int, id)
      .query('SELECT * FROM StatementItem WHERE StatementID = @id ORDER BY Position');

    const stmt = stmtResult.recordset[0];
    return {
      ...stmt,
      Balance: stmt.GrandTotal - stmt.PaidAmount,
      Items: itemsResult.recordset,
    };
  }

  async create(data: CreateStatementDto, transaction?: any): Promise<Statement> {
    const pool = await getPool();
    const conn = transaction || pool;
    const request = (transaction ? new sql.Request(transaction) : pool.request());

    request
      .input('StatementType', sql.NVarChar, data.StatementType)
      .input('DocNumber', sql.NVarChar, data.DocNumber)
      .input('DocDate', sql.DateTime, data.DocDate)
      .input('DueDate', sql.DateTime, data.DueDate || null)
      .input('PartyID', sql.Int, data.PartyID)
      .input('DiscountMode', sql.NVarChar, data.DiscountMode)
      .input('DiscountType', sql.NVarChar, data.DiscountType || null)
      .input('DiscountValue', sql.Decimal(18, 2), data.DiscountValue || 0)
      .input('TaxMode', sql.NVarChar, data.TaxMode)
      .input('TaxLabel1', sql.NVarChar, data.TaxLabel1 || null)
      .input('TaxType1', sql.NVarChar, data.TaxType1 || null)
      .input('TaxRate1', sql.Decimal(18, 2), data.TaxRate1 || 0)
      .input('TaxLabel2', sql.NVarChar, data.TaxLabel2 || null)
      .input('TaxType2', sql.NVarChar, data.TaxType2 || null)
      .input('TaxRate2', sql.Decimal(18, 2), data.TaxRate2 || 0)
      .input('TaxLabel3', sql.NVarChar, data.TaxLabel3 || null)
      .input('TaxType3', sql.NVarChar, data.TaxType3 || null)
      .input('TaxRate3', sql.Decimal(18, 2), data.TaxRate3 || 0)
      .input('ShippingAmount', sql.Decimal(18, 2), data.ShippingAmount || 0)
      .input('RoundOff', sql.Decimal(18, 2), data.RoundOff || 0)
      .input('Notes', sql.NVarChar, data.Notes || null)
      .input('Terms', sql.NVarChar, data.Terms || null);

    const result = await request.query(`
      INSERT INTO Statement (StatementType, DocNumber, DocDate, DueDate, PartyID,
        DiscountMode, DiscountType, DiscountValue,
        TaxMode, TaxLabel1, TaxType1, TaxRate1, TaxLabel2, TaxType2, TaxRate2, TaxLabel3, TaxType3, TaxRate3,
        ShippingAmount, RoundOff, Notes, Terms)
      OUTPUT INSERTED.*
      VALUES (@StatementType, @DocNumber, @DocDate, @DueDate, @PartyID,
        @DiscountMode, @DiscountType, @DiscountValue,
        @TaxMode, @TaxLabel1, @TaxType1, @TaxRate1, @TaxLabel2, @TaxType2, @TaxRate2, @TaxLabel3, @TaxType3, @TaxRate3,
        @ShippingAmount, @RoundOff, @Notes, @Terms)`);

    return result.recordset[0];
  }

  async insertItems(statementId: number, items: any[], transaction?: any): Promise<StatementItem[]> {
    const pool = await getPool();
    const results: StatementItem[] = [];

    for (const item of items) {
      const request = transaction ? new sql.Request(transaction) : pool.request();
      const result = await request
        .input('StatementID', sql.Int, statementId)
        .input('ItemMasterID', sql.Int, item.ItemMasterID || null)
        .input('Description', sql.NVarChar, item.Description)
        .input('Quantity', sql.Decimal(18, 3), item.Quantity)
        .input('UnitPrice', sql.Decimal(18, 2), item.UnitPrice)
        .input('TaxType', sql.NVarChar, item.TaxType || null)
        .input('TaxRate', sql.Decimal(18, 2), item.TaxRate || 0)
        .input('TaxAmount', sql.Decimal(18, 2), item.TaxAmount || 0)
        .input('DiscountType', sql.NVarChar, item.DiscountType || null)
        .input('DiscountValue', sql.Decimal(18, 2), item.DiscountValue || 0)
        .input('DiscountAmount', sql.Decimal(18, 2), item.DiscountAmount || 0)
        .input('LineTotal', sql.Decimal(18, 2), item.LineTotal || 0)
        .input('Position', sql.Int, item.Position)
        .query(`INSERT INTO StatementItem (StatementID, ItemMasterID, Description, Quantity, UnitPrice,
          TaxType, TaxRate, TaxAmount, DiscountType, DiscountValue, DiscountAmount, LineTotal, Position)
          OUTPUT INSERTED.*
          VALUES (@StatementID, @ItemMasterID, @Description, @Quantity, @UnitPrice,
          @TaxType, @TaxRate, @TaxAmount, @DiscountType, @DiscountValue, @DiscountAmount, @LineTotal, @Position)`);
      results.push(result.recordset[0]);
    }
    return results;
  }

  async deleteItems(statementId: number, transaction?: any): Promise<void> {
    const pool = await getPool();
    const request = transaction ? new sql.Request(transaction) : pool.request();
    await request
      .input('StatementID', sql.Int, statementId)
      .query('DELETE FROM StatementItem WHERE StatementID = @StatementID');
  }

  async updateTotals(id: number, totals: Partial<Statement>, transaction?: any): Promise<void> {
    const pool = await getPool();
    const request = transaction ? new sql.Request(transaction) : pool.request();
    await request
      .input('id', sql.Int, id)
      .input('Subtotal', sql.Decimal(18, 2), totals.Subtotal || 0)
      .input('DiscountAmount', sql.Decimal(18, 2), totals.DiscountAmount || 0)
      .input('TaxAmount1', sql.Decimal(18, 2), totals.TaxAmount1 || 0)
      .input('TaxAmount2', sql.Decimal(18, 2), totals.TaxAmount2 || 0)
      .input('TaxAmount3', sql.Decimal(18, 2), totals.TaxAmount3 || 0)
      .input('GrandTotal', sql.Decimal(18, 2), totals.GrandTotal || 0)
      .query(`UPDATE Statement SET Subtotal = @Subtotal, DiscountAmount = @DiscountAmount,
        TaxAmount1 = @TaxAmount1, TaxAmount2 = @TaxAmount2, TaxAmount3 = @TaxAmount3,
        GrandTotal = @GrandTotal, UpdatedAt = GETDATE()
        WHERE StatementID = @id`);
  }

  async updateStatus(id: number, status: string): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .input('status', sql.NVarChar, status)
      .query('UPDATE Statement SET Status = @status, UpdatedAt = GETDATE() WHERE StatementID = @id');
  }

  async softDelete(id: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query(`UPDATE Statement SET IsDeleted = 1, DeletedDate = GETDATE() WHERE StatementID = @id`);
  }

  async restore(id: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query(`UPDATE Statement SET IsDeleted = 0, DeletedDate = NULL, DeletedBy = NULL WHERE StatementID = @id`);
  }

  async permanentDelete(id: number): Promise<void> {
    const pool = await getPool();
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    try {
      await new sql.Request(transaction).input('id', sql.Int, id)
        .query('DELETE FROM Attachment WHERE StatementID = @id');
      await new sql.Request(transaction).input('id', sql.Int, id)
        .query('DELETE FROM StockLedger WHERE StatementID = @id');
      await new sql.Request(transaction).input('id', sql.Int, id)
        .query('DELETE FROM Payment WHERE StatementID = @id');
      await new sql.Request(transaction).input('id', sql.Int, id)
        .query('DELETE FROM StatementItem WHERE StatementID = @id');
      await new sql.Request(transaction).input('id', sql.Int, id)
        .query('DELETE FROM Statement WHERE StatementID = @id');
      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }

  async getNextNumber(type: string): Promise<string> {
    const pool = await getPool();
    const result = await pool.request()
      .input('type', sql.NVarChar, type)
      .query(`SELECT MAX(CAST(REPLACE(DocNumber, (
        SELECT CASE
          WHEN @type = 'Invoice' THEN InvoicePrefix
          WHEN @type = 'Estimate' THEN EstimatePrefix
          WHEN @type = 'PurchaseOrder' THEN PurchaseOrderPrefix
          WHEN @type = 'PurchaseRecord' THEN PurchaseRecordPrefix
        END FROM Preferences), '') AS INT)) AS MaxNum
        FROM Statement WHERE StatementType = @type`);

    const prefResult = await pool.request()
      .input('type', sql.NVarChar, type)
      .query(`SELECT CASE
        WHEN @type = 'Invoice' THEN InvoicePrefix
        WHEN @type = 'Estimate' THEN EstimatePrefix
        WHEN @type = 'PurchaseOrder' THEN PurchaseOrderPrefix
        WHEN @type = 'PurchaseRecord' THEN PurchaseRecordPrefix
      END AS Prefix FROM Preferences`);

    const prefix = prefResult.recordset[0]?.Prefix || '';
    const maxNum = result.recordset[0]?.MaxNum || 0;
    return `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
  }
}

export const statementRepo = new StatementRepo();
