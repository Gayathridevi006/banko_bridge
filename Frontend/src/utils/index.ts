import type { LoanProduct, BankPortal, LoanType } from '@/types';

// ── Currency Formatters ───────────────────────────────────────────────────────

export const fmt = (n: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);

export const fmtNum = (n: number): string =>
  new Intl.NumberFormat('en-IN').format(n);

export const fmtCompact = (n: number): string => {
  if (n >= 10_000_000) return `₹${(n / 10_000_000).toFixed(1)}Cr`;
  if (n >= 100_000)    return `₹${Math.round(n / 100_000)}L`;
  if (n >= 1_000)      return `₹${Math.round(n / 1_000)}K`;
  return fmt(n);
};

// ── EMI Calculator ────────────────────────────────────────────────────────────

/**
 * Standard reducing-balance EMI formula.
 * @param P  Principal (₹)
 * @param rAnnual  Annual interest rate (%)
 * @param n  Tenure in months
 */
export const calcEMI = (P: number, rAnnual: number, n: number): number => {
  const r = rAnnual / (12 * 100);
  if (r === 0) return P / n;
  return (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
};

// ── Loan Type Constants ───────────────────────────────────────────────────────

export const LOAN_TYPES: (LoanType | 'all')[] = [
  'all', 'home', 'personal', 'car', 'education', 'business', 'gold',
];

export const LOAN_TYPE_ICONS: Record<string, string> = {
  home: '🏠',
  personal: '💳',
  car: '🚗',
  education: '🎓',
  business: '💼',
  gold: '🥇',
  all: '🏦',
};

export const LOAN_TYPE_LABELS: Record<string, string> = {
  home: 'Home Loan',
  personal: 'Personal Loan',
  car: 'Car Loan',
  education: 'Education Loan',
  business: 'Business Loan',
  gold: 'Gold Loan',
  all: 'All Loans',
};

// ── Bank Portal Data ──────────────────────────────────────────────────────────

export const BANK_PORTALS: BankPortal[] = [
  { code: 'sbi',   name: 'State Bank of India',   type: 'Public Sector',  portal: 'https://sbi.co.in',                   loans: 'https://sbi.co.in/web/personal-banking/loans',                              contact: 'https://sbi.co.in/web/home/contact-us',                                                  icon: 'S' },
  { code: 'hdfc',  name: 'HDFC Bank',              type: 'Private Sector', portal: 'https://www.hdfcbank.com',             loans: 'https://www.hdfcbank.com/personal/borrow/popular-loans',                    contact: 'https://www.hdfcbank.com/personal/tools-and-calculators/contact-us',                      icon: 'H' },
  { code: 'icici', name: 'ICICI Bank',             type: 'Private Sector', portal: 'https://www.icicibank.com',            loans: 'https://www.icicibank.com/personal-banking/loans',                          contact: 'https://www.icicibank.com/contact-us',                                                    icon: 'I' },
  { code: 'axis',  name: 'Axis Bank',              type: 'Private Sector', portal: 'https://www.axisbank.com',             loans: 'https://www.axisbank.com/retail/loans',                                      contact: 'https://www.axisbank.com/about-us/contact-us',                                            icon: 'A' },
  { code: 'kotak', name: 'Kotak Mahindra Bank',    type: 'Private Sector', portal: 'https://www.kotak.com',                loans: 'https://www.kotak.com/en/personal-banking/loans.html',                      contact: 'https://www.kotak.com/en/contact-us.html',                                                icon: 'K' },
  { code: 'pnb',   name: 'Punjab National Bank',   type: 'Public Sector',  portal: 'https://www.pnbindia.in',              loans: 'https://www.pnbindia.in/retail-loans.html',                                  contact: 'https://www.pnbindia.in/contactus.html',                                                  icon: 'P' },
  { code: 'bob',   name: 'Bank of Baroda',         type: 'Public Sector',  portal: 'https://www.bankofbaroda.in',          loans: 'https://www.bankofbaroda.in/personal-banking/loans',                        contact: 'https://www.bankofbaroda.in/contact-us',                                                  icon: 'B' },
];

// ── Mock Loan Data (used until backend is connected) ─────────────────────────

export const MOCK_LOANS: LoanProduct[] = [
  { id: 1,  bank_id: 1, bank: { id: 1, bank_name: 'State Bank of India',  bank_code: 'SBI',   bank_type: 'public',  is_active: true }, loan_type: 'home',     product_name: 'SBI Regular Home Loan',      min_amount: 300_000,   max_amount: 50_000_000,  min_tenure_months: 12,  max_tenure_months: 360, min_interest_rate: 8.50, max_interest_rate: 9.85,  processing_fee_percent: 0.35, processing_fee_min: 2_000,  processing_fee_max: 10_000, prepayment_penalty: 'Nil',                  min_credit_score: 650, features: 'Tax Benefits,Balance Transfer,Doorstep Service' },
  { id: 2,  bank_id: 2, bank: { id: 2, bank_name: 'HDFC Bank',            bank_code: 'HDFC',  bank_type: 'private', is_active: true }, loan_type: 'home',     product_name: 'HDFC Home Loan',             min_amount: 500_000,   max_amount: 100_000_000, min_tenure_months: 12,  max_tenure_months: 360, min_interest_rate: 8.75, max_interest_rate: 9.65,  processing_fee_percent: 0.50, processing_fee_min: 3_000,  processing_fee_max: 20_000, prepayment_penalty: 'Nil for floating',     min_credit_score: 700, features: 'PMAY Benefits,Flexible EMI,Online Approval' },
  { id: 3,  bank_id: 3, bank: { id: 3, bank_name: 'ICICI Bank',           bank_code: 'ICICI', bank_type: 'private', is_active: true }, loan_type: 'personal', product_name: 'ICICI Personal Loan',        min_amount: 50_000,    max_amount: 5_000_000,   min_tenure_months: 12,  max_tenure_months: 72,  min_interest_rate: 10.65,max_interest_rate: 16.00, processing_fee_percent: 2.25, processing_fee_min: 1_500,  processing_fee_max: 25_000, prepayment_penalty: '5% of outstanding',    min_credit_score: 720, features: 'Instant Approval,Zero Collateral,Flexible Repayment' },
  { id: 4,  bank_id: 4, bank: { id: 4, bank_name: 'Axis Bank',            bank_code: 'AXIS',  bank_type: 'private', is_active: true }, loan_type: 'personal', product_name: 'Axis Personal Loan',         min_amount: 50_000,    max_amount: 4_000_000,   min_tenure_months: 12,  max_tenure_months: 60,  min_interest_rate: 10.49,max_interest_rate: 22.00, processing_fee_percent: 1.50, processing_fee_min: 1_000,  processing_fee_max: 15_000, prepayment_penalty: '2% after 12 EMIs',    min_credit_score: 700, features: 'Quick Disbursal,Minimal Docs,Overdraft Facility' },
  { id: 5,  bank_id: 5, bank: { id: 5, bank_name: 'Kotak Mahindra Bank',  bank_code: 'KOTAK', bank_type: 'private', is_active: true }, loan_type: 'car',      product_name: 'Kotak Car Loan',             min_amount: 100_000,   max_amount: 10_000_000,  min_tenure_months: 12,  max_tenure_months: 84,  min_interest_rate: 7.99, max_interest_rate: 12.00, processing_fee_percent: 0.50, processing_fee_min: 2_000,  processing_fee_max: 10_000, prepayment_penalty: 'Nil after 6 months',   min_credit_score: 680, features: '100% Finance,New & Used Cars,Attractive Rates' },
  { id: 6,  bank_id: 6, bank: { id: 6, bank_name: 'Punjab National Bank', bank_code: 'PNB',   bank_type: 'public',  is_active: true }, loan_type: 'education',product_name: 'PNB Saraswati Education Loan',min_amount: 400_000,  max_amount: 4_000_000,   min_tenure_months: 12,  max_tenure_months: 180, min_interest_rate: 8.10, max_interest_rate: 10.50, processing_fee_percent: 0,    processing_fee_min: 0,       processing_fee_max: 0,      prepayment_penalty: 'Nil',                  min_credit_score: 600, features: 'Study Abroad,Tax Benefits,Moratorium Period,All Courses' },
  { id: 7,  bank_id: 1, bank: { id: 1, bank_name: 'State Bank of India',  bank_code: 'SBI',   bank_type: 'public',  is_active: true }, loan_type: 'car',      product_name: 'SBI Car Loan',               min_amount: 100_000,   max_amount: 15_000_000,  min_tenure_months: 12,  max_tenure_months: 84,  min_interest_rate: 8.65, max_interest_rate: 10.15, processing_fee_percent: 0.51, processing_fee_min: 1_000,  processing_fee_max: 15_000, prepayment_penalty: 'Nil',                  min_credit_score: 650, features: 'Lowest Rate,Quick Disbursal,New/Used Vehicles' },
  { id: 8,  bank_id: 3, bank: { id: 3, bank_name: 'ICICI Bank',           bank_code: 'ICICI', bank_type: 'private', is_active: true }, loan_type: 'business', product_name: 'ICICI Business Loan',        min_amount: 100_000,   max_amount: 20_000_000,  min_tenure_months: 12,  max_tenure_months: 84,  min_interest_rate: 10.85,max_interest_rate: 19.00, processing_fee_percent: 2.00, processing_fee_min: 5_000,  processing_fee_max: 50_000, prepayment_penalty: '2%',                   min_credit_score: 720, features: 'Collateral Free,Overdraft Option,Fast Processing' },
  { id: 9,  bank_id: 7, bank: { id: 7, bank_name: 'Bank of Baroda',       bank_code: 'BOB',   bank_type: 'public',  is_active: true }, loan_type: 'gold',     product_name: 'BOB Gold Loan',              min_amount: 25_000,    max_amount: 10_000_000,  min_tenure_months: 3,   max_tenure_months: 36,  min_interest_rate: 8.85, max_interest_rate: 11.00, processing_fee_percent: 0.50, processing_fee_min: 500,     processing_fee_max: 5_000,  prepayment_penalty: 'Nil',                  min_credit_score: 0,   features: 'No Credit Score Needed,Instant Approval,Low Rate' },
];
