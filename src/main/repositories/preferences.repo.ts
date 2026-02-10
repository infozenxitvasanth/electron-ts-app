import { getPool, sql } from '../db/connection';
import { Preferences, UpdatePreferencesDto } from '../models';

export class PreferencesRepo {
  async get(): Promise<Preferences> {
    const pool = await getPool();
    const result = await pool.request().query('SELECT TOP 1 * FROM Preferences');
    return result.recordset[0];
  }

  async update(data: UpdatePreferencesDto): Promise<Preferences> {
    const pool = await getPool();
    const setClauses: string[] = [];
    const request = pool.request();

    const fields: Array<[string, any, any]> = [
      ['CompanyName', sql.NVarChar, data.CompanyName],
      ['CompanyAddress', sql.NVarChar, data.CompanyAddress],
      ['CompanyPhone', sql.NVarChar, data.CompanyPhone],
      ['CompanyEmail', sql.NVarChar, data.CompanyEmail],
      ['LogoPath', sql.NVarChar, data.LogoPath],
      ['SignaturePath', sql.NVarChar, data.SignaturePath],
      ['Currency', sql.NVarChar, data.Currency],
      ['CurrencySymbol', sql.NVarChar, data.CurrencySymbol],
      ['DateFormat', sql.NVarChar, data.DateFormat],
      ['InvoicePrefix', sql.NVarChar, data.InvoicePrefix],
      ['EstimatePrefix', sql.NVarChar, data.EstimatePrefix],
      ['PurchaseOrderPrefix', sql.NVarChar, data.PurchaseOrderPrefix],
      ['PurchaseRecordPrefix', sql.NVarChar, data.PurchaseRecordPrefix],
      ['TaxLabel1', sql.NVarChar, data.TaxLabel1],
      ['TaxLabel2', sql.NVarChar, data.TaxLabel2],
      ['TaxLabel3', sql.NVarChar, data.TaxLabel3],
      ['DefaultTerms', sql.NVarChar, data.DefaultTerms],
      ['RoundOffEnabled', sql.Bit, data.RoundOffEnabled],
      ['RoundOffMethod', sql.NVarChar, data.RoundOffMethod],
      ['ShowLogo', sql.Bit, data.ShowLogo],
      ['ShowSignature', sql.Bit, data.ShowSignature],
      ['ShowSubtotal', sql.Bit, data.ShowSubtotal],
      ['ShowBalance', sql.Bit, data.ShowBalance],
    ];

    for (const [name, type, value] of fields) {
      if (value !== undefined) {
        setClauses.push(`${name} = @${name}`);
        request.input(name, type, value ?? null);
      }
    }

    if (setClauses.length === 0) return this.get();

    await request.query(`UPDATE Preferences SET ${setClauses.join(', ')} WHERE PreferenceID = (SELECT TOP 1 PreferenceID FROM Preferences)`);
    return this.get();
  }
}

export const preferencesRepo = new PreferencesRepo();
