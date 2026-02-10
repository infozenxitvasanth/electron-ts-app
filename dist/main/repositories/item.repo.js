"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.itemRepo = exports.ItemRepo = void 0;
const connection_1 = require("../db/connection");
class ItemRepo {
    async getAll(filters = {}) {
        const pool = await (0, connection_1.getPool)();
        let query = `
      SELECT im.*,
        ISNULL((SELECT SUM(CASE WHEN sl.TransactionType = 'IN' THEN sl.Quantity ELSE -sl.Quantity END)
                FROM StockLedger sl WHERE sl.ItemMasterID = im.ItemMasterID AND sl.IsDeleted = 0), 0) AS CurrentStock
      FROM ItemMaster im
      WHERE im.IsDeleted = 0`;
        const request = pool.request();
        if (filters.search) {
            query += ` AND (im.ItemName LIKE @search OR im.Description LIKE @search)`;
            request.input('search', connection_1.sql.NVarChar, `%${filters.search}%`);
        }
        if (filters.stockApplicable !== undefined) {
            query += ` AND im.StockApplicable = @stockApplicable`;
            request.input('stockApplicable', connection_1.sql.Bit, filters.stockApplicable);
        }
        const sortBy = filters.sortBy || 'ItemName';
        const sortOrder = filters.sortOrder || 'ASC';
        query += ` ORDER BY im.${sortBy} ${sortOrder}`;
        const result = await request.query(query);
        return result.recordset;
    }
    async getById(id) {
        const pool = await (0, connection_1.getPool)();
        const result = await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query(`
        SELECT im.*,
          ISNULL((SELECT SUM(CASE WHEN sl.TransactionType = 'IN' THEN sl.Quantity ELSE -sl.Quantity END)
                  FROM StockLedger sl WHERE sl.ItemMasterID = im.ItemMasterID AND sl.IsDeleted = 0), 0) AS CurrentStock
        FROM ItemMaster im
        WHERE im.ItemMasterID = @id AND im.IsDeleted = 0`);
        return result.recordset[0] || null;
    }
    async create(data) {
        const pool = await (0, connection_1.getPool)();
        const result = await pool.request()
            .input('ItemName', connection_1.sql.NVarChar, data.ItemName)
            .input('Description', connection_1.sql.NVarChar, data.Description || null)
            .input('UnitPrice', connection_1.sql.Decimal(18, 2), data.UnitPrice)
            .input('Unit', connection_1.sql.NVarChar, data.Unit || null)
            .input('TaxApplicable', connection_1.sql.Bit, data.TaxApplicable || false)
            .input('TaxType', connection_1.sql.NVarChar, data.TaxType || null)
            .input('TaxRate', connection_1.sql.Decimal(18, 2), data.TaxRate || 0)
            .input('StockApplicable', connection_1.sql.Bit, data.StockApplicable || false)
            .input('Notes', connection_1.sql.NVarChar, data.Notes || null)
            .query(`INSERT INTO ItemMaster (ItemName, Description, UnitPrice, Unit, TaxApplicable, TaxType, TaxRate, StockApplicable, Notes)
        OUTPUT INSERTED.*
        VALUES (@ItemName, @Description, @UnitPrice, @Unit, @TaxApplicable, @TaxType, @TaxRate, @StockApplicable, @Notes)`);
        return result.recordset[0];
    }
    async update(id, data) {
        const pool = await (0, connection_1.getPool)();
        const setClauses = [];
        const request = pool.request().input('id', connection_1.sql.Int, id);
        if (data.ItemName !== undefined) {
            setClauses.push('ItemName = @ItemName');
            request.input('ItemName', connection_1.sql.NVarChar, data.ItemName);
        }
        if (data.Description !== undefined) {
            setClauses.push('Description = @Description');
            request.input('Description', connection_1.sql.NVarChar, data.Description);
        }
        if (data.UnitPrice !== undefined) {
            setClauses.push('UnitPrice = @UnitPrice');
            request.input('UnitPrice', connection_1.sql.Decimal(18, 2), data.UnitPrice);
        }
        if (data.Unit !== undefined) {
            setClauses.push('Unit = @Unit');
            request.input('Unit', connection_1.sql.NVarChar, data.Unit);
        }
        if (data.TaxApplicable !== undefined) {
            setClauses.push('TaxApplicable = @TaxApplicable');
            request.input('TaxApplicable', connection_1.sql.Bit, data.TaxApplicable);
        }
        if (data.TaxType !== undefined) {
            setClauses.push('TaxType = @TaxType');
            request.input('TaxType', connection_1.sql.NVarChar, data.TaxType);
        }
        if (data.TaxRate !== undefined) {
            setClauses.push('TaxRate = @TaxRate');
            request.input('TaxRate', connection_1.sql.Decimal(18, 2), data.TaxRate);
        }
        if (data.StockApplicable !== undefined) {
            setClauses.push('StockApplicable = @StockApplicable');
            request.input('StockApplicable', connection_1.sql.Bit, data.StockApplicable);
        }
        if (data.Notes !== undefined) {
            setClauses.push('Notes = @Notes');
            request.input('Notes', connection_1.sql.NVarChar, data.Notes);
        }
        if (setClauses.length === 0)
            return this.getById(id);
        setClauses.push('UpdatedAt = GETDATE()');
        const result = await request.query(`UPDATE ItemMaster SET ${setClauses.join(', ')} OUTPUT INSERTED.* WHERE ItemMasterID = @id AND IsDeleted = 0`);
        return result.recordset[0] || null;
    }
    async softDelete(id) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query(`UPDATE ItemMaster SET IsDeleted = 1, DeletedDate = GETDATE() WHERE ItemMasterID = @id`);
    }
    async restore(id) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query(`UPDATE ItemMaster SET IsDeleted = 0, DeletedDate = NULL, DeletedBy = NULL WHERE ItemMasterID = @id`);
    }
    async permanentDelete(id) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query('DELETE FROM ItemMaster WHERE ItemMasterID = @id');
    }
    async getStock(id) {
        const pool = await (0, connection_1.getPool)();
        const result = await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query(`SELECT ISNULL(SUM(CASE WHEN TransactionType = 'IN' THEN Quantity ELSE -Quantity END), 0) AS Stock
        FROM StockLedger WHERE ItemMasterID = @id AND IsDeleted = 0`);
        return result.recordset[0]?.Stock || 0;
    }
}
exports.ItemRepo = ItemRepo;
exports.itemRepo = new ItemRepo();
