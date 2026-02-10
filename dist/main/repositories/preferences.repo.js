"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.preferencesRepo = exports.PreferencesRepo = void 0;
const connection_1 = require("../db/connection");
class PreferencesRepo {
    async get() {
        const pool = await (0, connection_1.getPool)();
        const result = await pool.request().query('SELECT TOP 1 * FROM Preferences');
        return result.recordset[0];
    }
    async update(data) {
        const pool = await (0, connection_1.getPool)();
        const setClauses = [];
        const request = pool.request();
        const fields = [
            ['CompanyName', connection_1.sql.NVarChar, data.CompanyName],
            ['CompanyAddress', connection_1.sql.NVarChar, data.CompanyAddress],
            ['CompanyPhone', connection_1.sql.NVarChar, data.CompanyPhone],
            ['CompanyEmail', connection_1.sql.NVarChar, data.CompanyEmail],
            ['LogoPath', connection_1.sql.NVarChar, data.LogoPath],
            ['SignaturePath', connection_1.sql.NVarChar, data.SignaturePath],
            ['Currency', connection_1.sql.NVarChar, data.Currency],
            ['CurrencySymbol', connection_1.sql.NVarChar, data.CurrencySymbol],
            ['DateFormat', connection_1.sql.NVarChar, data.DateFormat],
            ['InvoicePrefix', connection_1.sql.NVarChar, data.InvoicePrefix],
            ['EstimatePrefix', connection_1.sql.NVarChar, data.EstimatePrefix],
            ['PurchaseOrderPrefix', connection_1.sql.NVarChar, data.PurchaseOrderPrefix],
            ['PurchaseRecordPrefix', connection_1.sql.NVarChar, data.PurchaseRecordPrefix],
            ['TaxLabel1', connection_1.sql.NVarChar, data.TaxLabel1],
            ['TaxLabel2', connection_1.sql.NVarChar, data.TaxLabel2],
            ['TaxLabel3', connection_1.sql.NVarChar, data.TaxLabel3],
            ['DefaultTerms', connection_1.sql.NVarChar, data.DefaultTerms],
            ['RoundOffEnabled', connection_1.sql.Bit, data.RoundOffEnabled],
            ['RoundOffMethod', connection_1.sql.NVarChar, data.RoundOffMethod],
            ['ShowLogo', connection_1.sql.Bit, data.ShowLogo],
            ['ShowSignature', connection_1.sql.Bit, data.ShowSignature],
            ['ShowSubtotal', connection_1.sql.Bit, data.ShowSubtotal],
            ['ShowBalance', connection_1.sql.Bit, data.ShowBalance],
        ];
        for (const [name, type, value] of fields) {
            if (value !== undefined) {
                setClauses.push(`${name} = @${name}`);
                request.input(name, type, value ?? null);
            }
        }
        if (setClauses.length === 0)
            return this.get();
        await request.query(`UPDATE Preferences SET ${setClauses.join(', ')} WHERE PreferenceID = (SELECT TOP 1 PreferenceID FROM Preferences)`);
        return this.get();
    }
}
exports.PreferencesRepo = PreferencesRepo;
exports.preferencesRepo = new PreferencesRepo();
