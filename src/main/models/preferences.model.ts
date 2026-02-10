export interface Preferences {
  PreferenceID: number;
  CompanyName: string;
  CompanyAddress: string | null;
  CompanyPhone: string | null;
  CompanyEmail: string | null;
  LogoPath: string | null;
  SignaturePath: string | null;
  Currency: string;
  CurrencySymbol: string;
  DateFormat: string;
  InvoicePrefix: string;
  EstimatePrefix: string;
  PurchaseOrderPrefix: string;
  PurchaseRecordPrefix: string;
  TaxLabel1: string;
  TaxLabel2: string;
  TaxLabel3: string;
  DefaultTerms: string | null;
  RoundOffEnabled: boolean;
  RoundOffMethod: 'ROUND' | 'FLOOR' | 'CEIL';
  ShowLogo: boolean;
  ShowSignature: boolean;
  ShowSubtotal: boolean;
  ShowBalance: boolean;
}

export interface UpdatePreferencesDto extends Partial<Omit<Preferences, 'PreferenceID'>> {}
