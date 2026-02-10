"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentRepo = exports.PaymentRepo = void 0;
const connection_1 = require("../db/connection");
class PaymentRepo {
    async getByStatement(statementId) {
        const pool = await (0, connection_1.getPool)();
        const result = await pool.request()
            .input('statementId', connection_1.sql.Int, statementId)
            .query('SELECT * FROM Payment WHERE StatementID = @statementId AND IsDeleted = 0 ORDER BY PaymentDate DESC');
        return result.recordset;
    }
    async create(data) {
        const pool = await (0, connection_1.getPool)();
        const result = await pool.request()
            .input('StatementID', connection_1.sql.Int, data.StatementID)
            .input('PaymentDate', connection_1.sql.DateTime, data.PaymentDate)
            .input('PaidAmount', connection_1.sql.Decimal(18, 2), data.PaidAmount)
            .input('PaymentMethod', connection_1.sql.NVarChar, data.PaymentMethod)
            .input('Reference', connection_1.sql.NVarChar, data.Reference || null)
            .input('Description', connection_1.sql.NVarChar, data.Description || null)
            .query(`INSERT INTO Payment (StatementID, PaymentDate, PaidAmount, PaymentMethod, Reference, Description)
        OUTPUT INSERTED.*
        VALUES (@StatementID, @PaymentDate, @PaidAmount, @PaymentMethod, @Reference, @Description)`);
        return result.recordset[0];
    }
    async update(id, data) {
        const pool = await (0, connection_1.getPool)();
        const setClauses = [];
        const request = pool.request().input('id', connection_1.sql.Int, id);
        if (data.PaymentDate !== undefined) {
            setClauses.push('PaymentDate = @PaymentDate');
            request.input('PaymentDate', connection_1.sql.DateTime, data.PaymentDate);
        }
        if (data.PaidAmount !== undefined) {
            setClauses.push('PaidAmount = @PaidAmount');
            request.input('PaidAmount', connection_1.sql.Decimal(18, 2), data.PaidAmount);
        }
        if (data.PaymentMethod !== undefined) {
            setClauses.push('PaymentMethod = @PaymentMethod');
            request.input('PaymentMethod', connection_1.sql.NVarChar, data.PaymentMethod);
        }
        if (data.Reference !== undefined) {
            setClauses.push('Reference = @Reference');
            request.input('Reference', connection_1.sql.NVarChar, data.Reference);
        }
        if (data.Description !== undefined) {
            setClauses.push('Description = @Description');
            request.input('Description', connection_1.sql.NVarChar, data.Description);
        }
        if (setClauses.length === 0)
            return null;
        setClauses.push('UpdatedAt = GETDATE()');
        const result = await request.query(`UPDATE Payment SET ${setClauses.join(', ')} OUTPUT INSERTED.* WHERE PaymentID = @id AND IsDeleted = 0`);
        return result.recordset[0] || null;
    }
    async softDelete(id) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query('UPDATE Payment SET IsDeleted = 1, DeletedDate = GETDATE() WHERE PaymentID = @id');
    }
    async restore(id) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query('UPDATE Payment SET IsDeleted = 0, DeletedDate = NULL, DeletedBy = NULL WHERE PaymentID = @id');
    }
    async permanentDelete(id) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query('DELETE FROM Payment WHERE PaymentID = @id');
    }
    async getBalance(statementId) {
        const pool = await (0, connection_1.getPool)();
        const result = await pool.request()
            .input('statementId', connection_1.sql.Int, statementId)
            .query(`
        SELECT
          s.GrandTotal AS total,
          ISNULL(SUM(p.PaidAmount), 0) AS paid
        FROM Statement s
        LEFT JOIN Payment p ON p.StatementID = s.StatementID AND p.IsDeleted = 0
        WHERE s.StatementID = @statementId
        GROUP BY s.GrandTotal`);
        const row = result.recordset[0];
        if (!row)
            return { paid: 0, balance: 0, total: 0 };
        return { paid: row.paid, balance: row.total - row.paid, total: row.total };
    }
}
exports.PaymentRepo = PaymentRepo;
exports.paymentRepo = new PaymentRepo();
