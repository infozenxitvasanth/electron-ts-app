import { SoftDeletable, Timestamped, PartyType, FilterParams } from './common.model';

export interface Party extends SoftDeletable, Timestamped {
  PartyID: number;
  PartyType: PartyType;
  Name: string;
  ContactPerson: string | null;
  Email: string | null;
  Phone: string | null;
  BillingAddress: string | null;
  BillingCity: string | null;
  BillingState: string | null;
  BillingZip: string | null;
  BillingCountry: string | null;
  ShippingAddress: string | null;
  ShippingCity: string | null;
  ShippingState: string | null;
  ShippingZip: string | null;
  ShippingCountry: string | null;
  TaxID: string | null;
  Notes: string | null;
}

export interface CreatePartyDto {
  PartyType: PartyType;
  Name: string;
  ContactPerson?: string;
  Email?: string;
  Phone?: string;
  BillingAddress?: string;
  BillingCity?: string;
  BillingState?: string;
  BillingZip?: string;
  BillingCountry?: string;
  ShippingAddress?: string;
  ShippingCity?: string;
  ShippingState?: string;
  ShippingZip?: string;
  ShippingCountry?: string;
  TaxID?: string;
  Notes?: string;
}

export interface UpdatePartyDto extends Partial<CreatePartyDto> {}

export interface PartyFilterParams extends FilterParams {
  partyType?: PartyType;
}
