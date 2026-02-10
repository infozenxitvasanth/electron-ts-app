"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.partyRepo = exports.PartyRepo = void 0;
const connection_1 = require("../db/connection");
class PartyRepo {
    async getAll(filters = {}) {
        const pool = await (0, connection_1.getPool)();
        let query = `SELECT * FROM Party WHERE IsDeleted = 0`;
        const request = pool.request();
        if (filters.partyType) {
            query += ` AND PartyType = @partyType`;
            request.input('partyType', connection_1.sql.NVarChar, filters.partyType);
        }
        if (filters.search) {
            query += ` AND (Name LIKE @search OR ContactPerson LIKE @search OR Email LIKE @search OR Phone LIKE @search)`;
            request.input('search', connection_1.sql.NVarChar, `%${filters.search}%`);
        }
        const sortBy = filters.sortBy || 'Name';
        const sortOrder = filters.sortOrder || 'ASC';
        query += ` ORDER BY ${sortBy} ${sortOrder}`;
        const result = await request.query(query);
        return result.recordset;
    }
    async getById(id) {
        const pool = await (0, connection_1.getPool)();
        const result = await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query('SELECT * FROM Party WHERE PartyID = @id AND IsDeleted = 0');
        return result.recordset[0] || null;
    }
    async create(data) {
        const pool = await (0, connection_1.getPool)();
        const result = await pool.request()
            .input('PartyType', connection_1.sql.NVarChar, data.PartyType)
            .input('Name', connection_1.sql.NVarChar, data.Name)
            .input('ContactPerson', connection_1.sql.NVarChar, data.ContactPerson || null)
            .input('Email', connection_1.sql.NVarChar, data.Email || null)
            .input('Phone', connection_1.sql.NVarChar, data.Phone || null)
            .input('BillingAddress', connection_1.sql.NVarChar, data.BillingAddress || null)
            .input('BillingCity', connection_1.sql.NVarChar, data.BillingCity || null)
            .input('BillingState', connection_1.sql.NVarChar, data.BillingState || null)
            .input('BillingZip', connection_1.sql.NVarChar, data.BillingZip || null)
            .input('BillingCountry', connection_1.sql.NVarChar, data.BillingCountry || null)
            .input('ShippingAddress', connection_1.sql.NVarChar, data.ShippingAddress || null)
            .input('ShippingCity', connection_1.sql.NVarChar, data.ShippingCity || null)
            .input('ShippingState', connection_1.sql.NVarChar, data.ShippingState || null)
            .input('ShippingZip', connection_1.sql.NVarChar, data.ShippingZip || null)
            .input('ShippingCountry', connection_1.sql.NVarChar, data.ShippingCountry || null)
            .input('TaxID', connection_1.sql.NVarChar, data.TaxID || null)
            .input('Notes', connection_1.sql.NVarChar, data.Notes || null)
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
    async update(id, data) {
        const pool = await (0, connection_1.getPool)();
        const setClauses = [];
        const request = pool.request().input('id', connection_1.sql.Int, id);
        const fields = [
            ['PartyType', connection_1.sql.NVarChar], ['Name', connection_1.sql.NVarChar], ['ContactPerson', connection_1.sql.NVarChar],
            ['Email', connection_1.sql.NVarChar], ['Phone', connection_1.sql.NVarChar],
            ['BillingAddress', connection_1.sql.NVarChar], ['BillingCity', connection_1.sql.NVarChar],
            ['BillingState', connection_1.sql.NVarChar], ['BillingZip', connection_1.sql.NVarChar], ['BillingCountry', connection_1.sql.NVarChar],
            ['ShippingAddress', connection_1.sql.NVarChar], ['ShippingCity', connection_1.sql.NVarChar],
            ['ShippingState', connection_1.sql.NVarChar], ['ShippingZip', connection_1.sql.NVarChar], ['ShippingCountry', connection_1.sql.NVarChar],
            ['TaxID', connection_1.sql.NVarChar], ['Notes', connection_1.sql.NVarChar],
        ];
        for (const [field, type] of fields) {
            if (data[field] !== undefined) {
                setClauses.push(`${field} = @${field}`);
                request.input(field, type, data[field] ?? null);
            }
        }
        if (setClauses.length === 0)
            return this.getById(id);
        setClauses.push('UpdatedAt = GETDATE()');
        const result = await request.query(`UPDATE Party SET ${setClauses.join(', ')} OUTPUT INSERTED.* WHERE PartyID = @id AND IsDeleted = 0`);
        return result.recordset[0] || null;
    }
    async softDelete(id) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query(`UPDATE Party SET IsDeleted = 1, DeletedDate = GETDATE() WHERE PartyID = @id`);
    }
    async restore(id) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query(`UPDATE Party SET IsDeleted = 0, DeletedDate = NULL, DeletedBy = NULL WHERE PartyID = @id`);
    }
    async permanentDelete(id) {
        const pool = await (0, connection_1.getPool)();
        await pool.request()
            .input('id', connection_1.sql.Int, id)
            .query('DELETE FROM Party WHERE PartyID = @id');
    }
}
exports.PartyRepo = PartyRepo;
exports.partyRepo = new PartyRepo();
