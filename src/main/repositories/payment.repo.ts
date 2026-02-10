import { getPool, sql } from '../db/connection';
import { Payment, CreatePaymentDto, UpdatePaymentDto, PaymentBalance } from '../models';

export class PaymentRepo {
  async getByStatement(statementId: number): Promise<Payment[]> {
    const pool = await getPool();
    const result = await pool.request()
      .input('statementId', sql.Int, statementId)
      .query('SELECT * FROM Payment WHERE StatementID = @statementId AND IsDeleted = 0 ORDER BY PaymentDate DESC');
    return result.recordset;
  }

  async create(data: CreatePaymentDto): Promise<Payment> {
    const pool = await getPool();
    const result = await pool.request()
      .input('StatementID', sql.Int, data.StatementID)
      .input('PaymentDate', sql.DateTime, data.PaymentDate)
      .input('PaidAmount', sql.Decimal(18, 2), data.PaidAmount)
      .input('PaymentMethod', sql.NVarChar, data.PaymentMethod)
      .input('Reference', sql.NVarChar, data.Reference || null)
      .input('Description', sql.NVarChar, data.Description || null)
      .query(`INSERT INTO Payment (StatementID, PaymentDate, PaidAmount, PaymentMethod, Reference, Description)
        OUTPUT INSERTED.*
        VALUES (@StatementID, @PaymentDate, @PaidAmount, @PaymentMethod, @Reference, @Description)`);
    return result.recordset[0];
  }

  async update(id: number, data: UpdatePaymentDto): Promise<Payment | null> {
    const pool = await getPool();
    const setClauses: string[] = [];
    const request = pool.request().input('id', sql.Int, id);

    if (data.PaymentDate !== undefined) { setClauses.push('PaymentDate = @PaymentDate'); request.input('PaymentDate', sql.DateTime, data.PaymentDate); }
    if (data.PaidAmount !== undefined) { setClauses.push('PaidAmount = @PaidAmount'); request.input('PaidAmount', sql.Decimal(18, 2), data.PaidAmount); }
    if (data.PaymentMethod !== undefined) { setClauses.push('PaymentMethod = @PaymentMethod'); request.input('PaymentMethod', sql.NVarChar, data.PaymentMethod); }
    if (data.Reference !== undefined) { setClauses.push('Reference = @Reference'); request.input('Reference', sql.NVarChar, data.Reference); }
    if (data.Description !== undefined) { setClauses.push('Description = @Description'); request.input('Description', sql.NVarChar, data.Description); }

    if (setClauses.length === 0) return null;

    setClauses.push('UpdatedAt = GETDATE()');
    const result = await request.query(
      `UPDATE Payment SET ${setClauses.join(', ')} OUTPUT INSERTED.* WHERE PaymentID = @id AND IsDeleted = 0`
    );
    return result.recordset[0] || null;
  }

  async softDelete(id: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query('UPDATE Payment SET IsDeleted = 1, DeletedDate = GETDATE() WHERE PaymentID = @id');
  }

  async restore(id: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query('UPDATE Payment SET IsDeleted = 0, DeletedDate = NULL, DeletedBy = NULL WHERE PaymentID = @id');
  }

  async permanentDelete(id: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM Payment WHERE PaymentID = @id');
  }

  async getBalance(statementId: number): Promise<PaymentBalance> {
    const pool = await getPool();
    const result = await pool.request()
      .input('statementId', sql.Int, statementId)
      .query(`
        SELECT
          s.GrandTotal AS total,
          ISNULL(SUM(p.PaidAmount), 0) AS paid
        FROM Statement s
        LEFT JOIN Payment p ON p.StatementID = s.StatementID AND p.IsDeleted = 0
        WHERE s.StatementID = @statementId
        GROUP BY s.GrandTotal`);

    const row = result.recordset[0];
    if (!row) return { paid: 0, balance: 0, total: 0 };
    return { paid: row.paid, balance: row.total - row.paid, total: row.total };
  }
}

export const paymentRepo = new PaymentRepo();
