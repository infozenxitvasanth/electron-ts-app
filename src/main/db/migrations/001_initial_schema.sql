-- Migration 001: Initial Schema
-- Run against InvoiceDB

-- Preferences (singleton)
CREATE TABLE Preferences (
  PreferenceID INT IDENTITY(1,1) PRIMARY KEY,
  CompanyName NVARCHAR(200) NOT NULL DEFAULT '',
  CompanyAddress NVARCHAR(500) NULL,
  CompanyPhone NVARCHAR(50) NULL,
  CompanyEmail NVARCHAR(200) NULL,
  LogoPath NVARCHAR(500) NULL,
  SignaturePath NVARCHAR(500) NULL,
  Currency NVARCHAR(10) NOT NULL DEFAULT 'INR',
  CurrencySymbol NVARCHAR(5) NOT NULL DEFAULT '₹',
  DateFormat NVARCHAR(20) NOT NULL DEFAULT 'DD/MM/YYYY',
  InvoicePrefix NVARCHAR(20) NOT NULL DEFAULT 'INV-',
  EstimatePrefix NVARCHAR(20) NOT NULL DEFAULT 'EST-',
  PurchaseOrderPrefix NVARCHAR(20) NOT NULL DEFAULT 'PO-',
  PurchaseRecordPrefix NVARCHAR(20) NOT NULL DEFAULT 'PR-',
  TaxLabel1 NVARCHAR(50) NOT NULL DEFAULT 'CGST',
  TaxLabel2 NVARCHAR(50) NOT NULL DEFAULT 'SGST',
  TaxLabel3 NVARCHAR(50) NOT NULL DEFAULT 'IGST',
  DefaultTerms NVARCHAR(MAX) NULL,
  RoundOffEnabled BIT NOT NULL DEFAULT 1,
  RoundOffMethod NVARCHAR(10) NOT NULL DEFAULT 'ROUND',
  ShowLogo BIT NOT NULL DEFAULT 1,
  ShowSignature BIT NOT NULL DEFAULT 1,
  ShowSubtotal BIT NOT NULL DEFAULT 1,
  ShowBalance BIT NOT NULL DEFAULT 1
);

-- Seed default preferences
INSERT INTO Preferences (CompanyName) VALUES ('My Company');

-- Party
CREATE TABLE Party (
  PartyID INT IDENTITY(1,1) PRIMARY KEY,
  PartyType NVARCHAR(20) NOT NULL CHECK (PartyType IN ('Client', 'Supplier')),
  Name NVARCHAR(200) NOT NULL,
  ContactPerson NVARCHAR(200) NULL,
  Email NVARCHAR(200) NULL,
  Phone NVARCHAR(50) NULL,
  BillingAddress NVARCHAR(500) NULL,
  BillingCity NVARCHAR(100) NULL,
  BillingState NVARCHAR(100) NULL,
  BillingZip NVARCHAR(20) NULL,
  BillingCountry NVARCHAR(100) NULL,
  ShippingAddress NVARCHAR(500) NULL,
  ShippingCity NVARCHAR(100) NULL,
  ShippingState NVARCHAR(100) NULL,
  ShippingZip NVARCHAR(20) NULL,
  ShippingCountry NVARCHAR(100) NULL,
  TaxID NVARCHAR(50) NULL,
  Notes NVARCHAR(MAX) NULL,
  IsDeleted BIT NOT NULL DEFAULT 0,
  DeletedDate DATETIME NULL,
  DeletedBy NVARCHAR(100) NULL,
  CreatedAt DATETIME NOT NULL DEFAULT GETDATE(),
  UpdatedAt DATETIME NOT NULL DEFAULT GETDATE()
);

-- ItemMaster
CREATE TABLE ItemMaster (
  ItemMasterID INT IDENTITY(1,1) PRIMARY KEY,
  ItemName NVARCHAR(200) NOT NULL,
  Description NVARCHAR(500) NULL,
  UnitPrice DECIMAL(18,2) NOT NULL DEFAULT 0,
  Unit NVARCHAR(50) NULL,
  TaxApplicable BIT NOT NULL DEFAULT 0,
  TaxType NVARCHAR(10) NULL CHECK (TaxType IN ('PERCENTAGE', 'FIXED')),
  TaxRate DECIMAL(18,2) NULL DEFAULT 0,
  StockApplicable BIT NOT NULL DEFAULT 0,
  Notes NVARCHAR(MAX) NULL,
  IsDeleted BIT NOT NULL DEFAULT 0,
  DeletedDate DATETIME NULL,
  DeletedBy NVARCHAR(100) NULL,
  CreatedAt DATETIME NOT NULL DEFAULT GETDATE(),
  UpdatedAt DATETIME NOT NULL DEFAULT GETDATE()
);

-- Statement
CREATE TABLE Statement (
  StatementID INT IDENTITY(1,1) PRIMARY KEY,
  StatementType NVARCHAR(20) NOT NULL CHECK (StatementType IN ('Invoice', 'Estimate', 'PurchaseOrder', 'PurchaseRecord')),
  DocNumber NVARCHAR(50) NOT NULL,
  DocDate DATETIME NOT NULL,
  DueDate DATETIME NULL,
  PartyID INT NOT NULL REFERENCES Party(PartyID),
  Subtotal DECIMAL(18,2) NOT NULL DEFAULT 0,
  DiscountMode NVARCHAR(20) NOT NULL DEFAULT 'AFTER_SUBTOTAL' CHECK (DiscountMode IN ('PER_ITEM', 'AFTER_SUBTOTAL')),
  DiscountType NVARCHAR(10) NULL CHECK (DiscountType IN ('PERCENTAGE', 'FIXED')),
  DiscountValue DECIMAL(18,2) NOT NULL DEFAULT 0,
  DiscountAmount DECIMAL(18,2) NOT NULL DEFAULT 0,
  TaxMode NVARCHAR(20) NOT NULL DEFAULT 'AFTER_SUBTOTAL' CHECK (TaxMode IN ('PER_ITEM', 'AFTER_SUBTOTAL')),
  TaxLabel1 NVARCHAR(50) NULL,
  TaxType1 NVARCHAR(10) NULL CHECK (TaxType1 IN ('PERCENTAGE', 'FIXED')),
  TaxRate1 DECIMAL(18,2) NOT NULL DEFAULT 0,
  TaxAmount1 DECIMAL(18,2) NOT NULL DEFAULT 0,
  TaxLabel2 NVARCHAR(50) NULL,
  TaxType2 NVARCHAR(10) NULL CHECK (TaxType2 IN ('PERCENTAGE', 'FIXED')),
  TaxRate2 DECIMAL(18,2) NOT NULL DEFAULT 0,
  TaxAmount2 DECIMAL(18,2) NOT NULL DEFAULT 0,
  TaxLabel3 NVARCHAR(50) NULL,
  TaxType3 NVARCHAR(10) NULL CHECK (TaxType3 IN ('PERCENTAGE', 'FIXED')),
  TaxRate3 DECIMAL(18,2) NOT NULL DEFAULT 0,
  TaxAmount3 DECIMAL(18,2) NOT NULL DEFAULT 0,
  ShippingAmount DECIMAL(18,2) NOT NULL DEFAULT 0,
  RoundOff DECIMAL(18,2) NOT NULL DEFAULT 0,
  GrandTotal DECIMAL(18,2) NOT NULL DEFAULT 0,
  Status NVARCHAR(20) NOT NULL DEFAULT 'Draft' CHECK (Status IN ('Draft', 'Sent', 'Partially Paid', 'Paid', 'Cancelled', 'Overdue')),
  Notes NVARCHAR(MAX) NULL,
  Terms NVARCHAR(MAX) NULL,
  IsDeleted BIT NOT NULL DEFAULT 0,
  DeletedDate DATETIME NULL,
  DeletedBy NVARCHAR(100) NULL,
  CreatedAt DATETIME NOT NULL DEFAULT GETDATE(),
  UpdatedAt DATETIME NOT NULL DEFAULT GETDATE()
);

-- StatementItem
CREATE TABLE StatementItem (
  ItemID INT IDENTITY(1,1) PRIMARY KEY,
  StatementID INT NOT NULL REFERENCES Statement(StatementID),
  ItemMasterID INT NULL REFERENCES ItemMaster(ItemMasterID),
  Description NVARCHAR(500) NOT NULL,
  Quantity DECIMAL(18,3) NOT NULL DEFAULT 1,
  UnitPrice DECIMAL(18,2) NOT NULL DEFAULT 0,
  TaxType NVARCHAR(10) NULL CHECK (TaxType IN ('PERCENTAGE', 'FIXED')),
  TaxRate DECIMAL(18,2) NOT NULL DEFAULT 0,
  TaxAmount DECIMAL(18,2) NOT NULL DEFAULT 0,
  DiscountType NVARCHAR(10) NULL CHECK (DiscountType IN ('PERCENTAGE', 'FIXED')),
  DiscountValue DECIMAL(18,2) NOT NULL DEFAULT 0,
  DiscountAmount DECIMAL(18,2) NOT NULL DEFAULT 0,
  LineTotal DECIMAL(18,2) NOT NULL DEFAULT 0,
  Position INT NOT NULL DEFAULT 0
);

-- Payment
CREATE TABLE Payment (
  PaymentID INT IDENTITY(1,1) PRIMARY KEY,
  StatementID INT NOT NULL REFERENCES Statement(StatementID),
  PaymentDate DATETIME NOT NULL,
  PaidAmount DECIMAL(18,2) NOT NULL DEFAULT 0,
  PaymentMethod NVARCHAR(20) NOT NULL CHECK (PaymentMethod IN ('Cash', 'Bank Transfer', 'Cheque', 'UPI', 'Card', 'Other')),
  Reference NVARCHAR(200) NULL,
  Description NVARCHAR(500) NULL,
  IsDeleted BIT NOT NULL DEFAULT 0,
  DeletedDate DATETIME NULL,
  DeletedBy NVARCHAR(100) NULL,
  CreatedAt DATETIME NOT NULL DEFAULT GETDATE(),
  UpdatedAt DATETIME NOT NULL DEFAULT GETDATE()
);

-- StockLedger
CREATE TABLE StockLedger (
  LedgerID INT IDENTITY(1,1) PRIMARY KEY,
  ItemMasterID INT NOT NULL REFERENCES ItemMaster(ItemMasterID),
  StatementID INT NOT NULL REFERENCES Statement(StatementID),
  TransactionType NVARCHAR(5) NOT NULL CHECK (TransactionType IN ('IN', 'OUT')),
  Quantity DECIMAL(18,3) NOT NULL,
  TransactionDate DATETIME NOT NULL DEFAULT GETDATE(),
  IsDeleted BIT NOT NULL DEFAULT 0,
  DeletedDate DATETIME NULL,
  DeletedBy NVARCHAR(100) NULL
);

-- Attachment
CREATE TABLE Attachment (
  AttachmentID INT IDENTITY(1,1) PRIMARY KEY,
  StatementID INT NOT NULL REFERENCES Statement(StatementID),
  FileName NVARCHAR(200) NOT NULL,
  FilePath NVARCHAR(500) NOT NULL,
  IsDeleted BIT NOT NULL DEFAULT 0,
  DeletedDate DATETIME NULL,
  DeletedBy NVARCHAR(100) NULL,
  CreatedAt DATETIME NOT NULL DEFAULT GETDATE()
);

-- Indexes
CREATE INDEX IX_Party_Type ON Party(PartyType) WHERE IsDeleted = 0;
CREATE INDEX IX_Statement_Type ON Statement(StatementType) WHERE IsDeleted = 0;
CREATE INDEX IX_Statement_Party ON Statement(PartyID) WHERE IsDeleted = 0;
CREATE INDEX IX_Statement_Status ON Statement(Status) WHERE IsDeleted = 0;
CREATE INDEX IX_StatementItem_Statement ON StatementItem(StatementID);
CREATE INDEX IX_Payment_Statement ON Payment(StatementID) WHERE IsDeleted = 0;
CREATE INDEX IX_StockLedger_Item ON StockLedger(ItemMasterID) WHERE IsDeleted = 0;
CREATE INDEX IX_StockLedger_Statement ON StockLedger(StatementID) WHERE IsDeleted = 0;
