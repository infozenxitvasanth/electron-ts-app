"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.statementRepo = exports.StatementRepo = void 0;
const connection_1 = require("../db/connection");
class StatementRepo {
    async getAll(filters = {}) {
        const pool = await (0, connection_1.getPool)();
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
            request.input('statementType', connection_1.sql.NVarChar, filters.statementType);
        }
        if (filters.status) {
            query += ` AND s.Status = @status`;
            request.input('status', connection_1.sql.NVarChar, filters.status);
        }
        if (filters.partyId) {
            query += ` AND s.PartyID = @partyId`;
            request.input('partyId', connection_1.sql.Int, filters.partyId);
        }
        if (filters.dateFrom) {
            query += ` AND s.DocDate >= @dateFrom`;
            request.input('dateFrom', connection_1.sql.DateTime, filters.dateFrom);
        }
        if (filters.dateTo) {
            query += ` AND s.DocDate <= @dateTo`;
            request.input('dateTo', connection_1.sql.DateTime, filters.dateTo);
        }
        if (filters.search) {
            query += ` AND (s.DocNumber LIKE @search OR p.Name LIKE @search)`;
            request.input('search', connection_1.sql.NVarChar, `%${filters.search}%`);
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
    async getById(id) {
        const pool = await (0, connection_1.getPool)();
        const stmtResult = await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query(`
        SELECT s.*,
          p.Name AS PartyName,
          ISNULL((SELECT SUM(pay.PaidAmount) FROM Payment pay WHERE pay.StatementID = s.StatementID AND pay.IsDeleted = 0), 0) AS PaidAmount
        FROM Statement s
        LEFT JOIN Party p ON s.PartyID = p.PartyID
        WHERE s.StatementID = @id AND s.IsDeleted = 0`);
        if (!stmtResult.recordset[0])
            return null;
        const itemsResult = await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query('SELECT * FROM StatementItem WHERE StatementID = @id ORDER BY Position');
        const stmt = stmtResult.recordset[0];
        return {
            ...stmt,
            Balance: stmt.GrandTotal - stmt.PaidAmount,
            Items: itemsResult.recordset,
        };
    }
    async create(data, transaction) {
        const pool = await (0, connection_1.getPool)();
        const conn = transaction || pool;
        const request = (transaction ? new connection_1.sql.Request(transaction) : pool.request());
        request
            .input('StatementType', connection_1.sql.NVarChar, data.StatementType)
            .input('DocNumber', connection_1.sql.NVarChar, data.DocNumber)
            .input('DocDate', connection_1.sql.DateTime, data.DocDate)
            .input('DueDate', connection_1.sql.DateTime, data.DueDate || null)
            .input('PartyID', connection_1.sql.Int, data.PartyID)
            .input('DiscountMode', connection_1.sql.NVarChar, data.DiscountMode)
            .input('DiscountType', connection_1.sql.NVarChar, data.DiscountType || null)
            .input('DiscountValue', connection_1.sql.Decimal(18, 2), data.DiscountValue || 0)
            .input('TaxMode', connection_1.sql.NVarChar, data.TaxMode)
            .input('TaxLabel1', connection_1.sql.NVarChar, data.TaxLabel1 || null)
            .input('TaxType1', connection_1.sql.NVarChar, data.TaxType1 || null)
            .input('TaxRate1', connection_1.sql.Decimal(18, 2), data.TaxRate1 || 0)
            .input('TaxLabel2', connection_1.sql.NVarChar, data.TaxLabel2 || null)
            .input('TaxType2', connection_1.sql.NVarChar, data.TaxType2 || null)
            .input('TaxRate2', connection_1.sql.Decimal(18, 2), data.TaxRate2 || 0)
            .input('TaxLabel3', connection_1.sql.NVarChar, data.TaxLabel3 || null)
            .input('TaxType3', connection_1.sql.NVarChar, data.TaxType3 || null)
            .input('TaxRate3', connection_1.sql.Decimal(18, 2), data.TaxRate3 || 0)
            .input('ShippingAmount', connection_1.sql.Decimal(18, 2), data.ShippingAmount || 0)
            .input('RoundOff', connection_1.sql.Decimal(18, 2), data.RoundOff || 0)
            .input('Notes', connection_1.sql.NVarChar, data.Notes || null)
            .input('Terms', connection_1.sql.NVarChar, data.Terms || null);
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
    async insertItems(statementId, items, transaction) {
        const pool = await (0, connection_1.getPool)();
        const results = [];
        for (const item of items) {
            const request = transaction ? new connection_1.sql.Request(transaction) : pool.request();
            const result = await request
                .input('StatementID', connection_1.sql.Int, statementId)
                .input('ItemMasterID', connection_1.sql.Int, item.ItemMasterID || null)
                .input('Description', connection_1.sql.NVarChar, item.Description)
                .input('Quantity', connection_1.sql.Decimal(18, 3), item.Quantity)
                .input('UnitPrice', connection_1.sql.Decimal(18, 2), item.UnitPrice)
                .input('TaxType', connection_1.sql.NVarChar, item.TaxType || null)
                .input('TaxRate', connection_1.sql.Decimal(18, 2), item.TaxRate || 0)
                .input('TaxAmount', connection_1.sql.Decimal(18, 2), item.TaxAmount || 0)
                .input('DiscountType', connection_1.sql.NVarChar, item.DiscountType || null)
                .input('DiscountValue', connection_1.sql.Decimal(18, 2), item.DiscountValue || 0)
                .input('DiscountAmount', connection_1.sql.Decimal(18, 2), item.DiscountAmount || 0)
                .input('LineTotal', connection_1.sql.Decimal(18, 2), item.LineTotal || 0)
                .input('Position', connection_1.sql.Int, item.Position)
                .query(`INSERT INTO StatementItem (StatementID, ItemMasterID, Description, Quantity, UnitPrice,
          TaxType, TaxRate, TaxAmount, DiscountType, DiscountValue, DiscountAmount, LineTotal, Position)
          OUTPUT INSERTED.*
          VALUES (@StatementID, @ItemMasterID, @Description, @Quantity, @UnitPrice,
          @TaxType, @TaxRate, @TaxAmount, @DiscountType, @DiscountValue, @DiscountAmount, @LineTotal, @Position)`);
            results.push(result.recordset[0]);
        }
        return results;
    }
    async deleteItems(statementId, transaction) {
        const pool = await (0, connection_1.getPool)();
        const request = transaction ? new connection_1.sql.Request(transaction) : pool.request();
        await request
            .input('StatementID', connection_1.sql.Int, statementId)
            .query('DELETE FROM StatementItem WHERE StatementID = @StatementID');
    }
    async updateTotals(id, totals, transaction) {
        const pool = await (0, connection_1.getPool)();
        const request = transaction ? new connection_1.sql.Request(transaction) : pool.request();
        await request
            .input('id', connection_1.sql.Int, id)
            .input('Subtotal', connection_1.sql.Decimal(18, 2), totals.Subtotal || 0)
            .input('DiscountAmount', connection_1.sql.Decimal(18, 2), totals.DiscountAmount || 0)
            .input('TaxAmount1', connection_1.sql.Decimal(18, 2), totals.TaxAmount1 || 0)
            .input('TaxAmount2', connection_1.sql.Decimal(18, 2), totals.TaxAmount2 || 0)
            .input('TaxAmount3', connection_1.sql.Decimal(18, 2), totals.TaxAmount3 || 0)
            .input('GrandTotal', connection_1.sql.Decimal(18, 2), totals.GrandTotal || 0)
            .query(`UPDATE Statement SET Subtotal = @Subtotal, DiscountAmount = @DiscountAmount,
        TaxAmount1 = @TaxAmount1, TaxAmount2 = @TaxAmount2, TaxAmount3 = @TaxAmount3,
        GrandTotal = @GrandTotal, UpdatedAt = GETDATE()
        WHERE StatementID = @id`);
    }
    async updateStatus(id, status) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .input('status', connection_1.sql.NVarChar, status)
            .query('UPDATE Statement SET Status = @status, UpdatedAt = GETDATE() WHERE StatementID = @id');
    }
    async softDelete(id) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query(`UPDATE Statement SET IsDeleted = 1, DeletedDate = GETDATE() WHERE StatementID = @id`);
    }
    async restore(id) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query(`UPDATE Statement SET IsDeleted = 0, DeletedDate = NULL, DeletedBy = NULL WHERE StatementID = @id`);
    }
    async permanentDelete(id) {
        const pool = await (0, connection_1.getPool)();
        const transaction = new connection_1.sql.Transaction(pool);
        await transaction.begin();
        try {
            await new connection_1.sql.Request(transaction).input('id', connection_1.sql.Int, id)
                .query('DELETE FROM Attachment WHERE StatementID = @id');
            await new connection_1.sql.Request(transaction).input('id', connection_1.sql.Int, id)
                .query('DELETE FROM StockLedger WHERE StatementID = @id');
            await new connection_1.sql.Request(transaction).input('id', connection_1.sql.Int, id)
                .query('DELETE FROM Payment WHERE StatementID = @id');
            await new connection_1.sql.Request(transaction).input('id', connection_1.sql.Int, id)
                .query('DELETE FROM StatementItem WHERE StatementID = @id');
            await new connection_1.sql.Request(transaction).input('id', connection_1.sql.Int, id)
                .query('DELETE FROM Statement WHERE StatementID = @id');
            await transaction.commit();
        }
        catch (err) {
            await transaction.rollback();
            throw err;
        }
    }
    async getNextNumber(type) {
        const pool = await (0, connection_1.getPool)();
        const result = await pool.request()
            .input('type', connection_1.sql.NVarChar, type)
            .query(`SELECT MAX(CAST(REPLACE(DocNumber, (
        SELECT CASE
          WHEN @type = 'Invoice' THEN InvoicePrefix
          WHEN @type = 'Estimate' THEN EstimatePrefix
          WHEN @type = 'PurchaseOrder' THEN PurchaseOrderPrefix
          WHEN @type = 'PurchaseRecord' THEN PurchaseRecordPrefix
        END FROM Preferences), '') AS INT)) AS MaxNum
        FROM Statement WHERE StatementType = @type`);
        const prefResult = await pool.request()
            .input('type', connection_1.sql.NVarChar, type)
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
exports.StatementRepo = StatementRepo;
exports.statementRepo = new StatementRepo();
