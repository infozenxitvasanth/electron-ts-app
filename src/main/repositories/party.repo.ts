import { getPool, sql } from '../db/connection';
import { Party, CreatePartyDto, UpdatePartyDto, PartyFilterParams } from '../models';

export class PartyRepo {
  async getAll(filters: PartyFilterParams = {}): Promise<Party[]> {
    const pool = await getPool();
    let query = `SELECT * FROM Party WHERE IsDeleted = 0`;
    const request = pool.request();

    if (filters.partyType) {
      query += ` AND PartyType = @partyType`;
      request.input('partyType', sql.NVarChar, filters.partyType);
    }
    if (filters.search) {
      query += ` AND (Name LIKE @search OR ContactPerson LIKE @search OR Email LIKE @search OR Phone LIKE @search)`;
      request.input('search', sql.NVarChar, `%${filters.search}%`);
    }

    const sortBy = filters.sortBy || 'Name';
    const sortOrder = filters.sortOrder || 'ASC';
    query += ` ORDER BY ${sortBy} ${sortOrder}`;

    const result = await request.query(query);
    return result.recordset;
  }

  async getById(id: number): Promise<Party | null> {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query('SELECT * FROM Party WHERE PartyID = @id AND IsDeleted = 0');
    return result.recordset[0] || null;
  }

  async create(data: CreatePartyDto): Promise<Party> {
    const pool = await getPool();
    const result = await pool.request()
      .input('PartyType', sql.NVarChar, data.PartyType)
      .input('Name', sql.NVarChar, data.Name)
      .input('ContactPerson', sql.NVarChar, data.ContactPerson || null)
      .input('Email', sql.NVarChar, data.Email || null)
      .input('Phone', sql.NVarChar, data.Phone || null)
      .input('BillingAddress', sql.NVarChar, data.BillingAddress || null)
      .input('BillingCity', sql.NVarChar, data.BillingCity || null)
      .input('BillingState', sql.NVarChar, data.BillingState || null)
      .input('BillingZip', sql.NVarChar, data.BillingZip || null)
      .input('BillingCountry', sql.NVarChar, data.BillingCountry || null)
      .input('ShippingAddress', sql.NVarChar, data.ShippingAddress || null)
      .input('ShippingCity', sql.NVarChar, data.ShippingCity || null)
      .input('ShippingState', sql.NVarChar, data.ShippingState || null)
      .input('ShippingZip', sql.NVarChar, data.ShippingZip || null)
      .input('ShippingCountry', sql.NVarChar, data.ShippingCountry || null)
      .input('TaxID', sql.NVarChar, data.TaxID || null)
      .input('Notes', sql.NVarChar, data.Notes || null)
      .query(`INSERT INTO Party (PartyType, Name, ContactPerson, Email, Phone,
        BillingAddress, BillingCity, BillingState, BillingZip, BillingCountry,
        ShippingAddress, ShippingCity, ShippingState, ShippingZip, ShippingCountry,
        TaxID, Notes)
        OUTPUT INSERTED.*
        VALUES (@PartyType, @Name, @ContactPerson, @Email, @Phone,
        @BillingAddress, @BillingCity, @BillingState, @BillingZip, @BillingCountry,
        @ShippingAddress, @ShippingCity, @ShippingState, @ShippingZip, @ShippingCountry,
        @TaxID, @Notes)`);
    return result.recordset[0];
  }

  async update(id: number, data: UpdatePartyDto): Promise<Party | null> {
    const pool = await getPool();
    const setClauses: string[] = [];
    const request = pool.request().input('id', sql.Int, id);

    const fields: Array<[keyof UpdatePartyDto, any]> = [
      ['PartyType', sql.NVarChar], ['Name', sql.NVarChar], ['ContactPerson', sql.NVarChar],
      ['Email', sql.NVarChar], ['Phone', sql.NVarChar],
      ['BillingAddress', sql.NVarChar], ['BillingCity', sql.NVarChar],
      ['BillingState', sql.NVarChar], ['BillingZip', sql.NVarChar], ['BillingCountry', sql.NVarChar],
      ['ShippingAddress', sql.NVarChar], ['ShippingCity', sql.NVarChar],
      ['ShippingState', sql.NVarChar], ['ShippingZip', sql.NVarChar], ['ShippingCountry', sql.NVarChar],
      ['TaxID', sql.NVarChar], ['Notes', sql.NVarChar],
    ];

    for (const [field, type] of fields) {
      if (data[field] !== undefined) {
        setClauses.push(`${field} = @${field}`);
        request.input(field, type, data[field] ?? null);
      }
    }

    if (setClauses.length === 0) return this.getById(id);

    setClauses.push('UpdatedAt = GETDATE()');
    const result = await request.query(
      `UPDATE Party SET ${setClauses.join(', ')} OUTPUT INSERTED.* WHERE PartyID = @id AND IsDeleted = 0`
    );
    return result.recordset[0] || null;
  }

  async softDelete(id: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query(`UPDATE Party SET IsDeleted = 1, DeletedDate = GETDATE() WHERE PartyID = @id`);
  }

  async restore(id: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query(`UPDATE Party SET IsDeleted = 0, DeletedDate = NULL, DeletedBy = NULL WHERE PartyID = @id`);
  }

  async permanentDelete(id: number): Promise<void> {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM Party WHERE PartyID = @id');
  }
}

export const partyRepo = new PartyRepo();
