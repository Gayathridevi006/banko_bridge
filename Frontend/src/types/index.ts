// ── Auth ──────────────────────────────────────────────────────────────────────

export type UserRole = 'user' | 'bank';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  date_of_birth?: string;
  annual_income?: number;
  employment_type?: EmploymentType;
  city?: string;
  state?: string;
  credit_score?: number;
  // bank-specific
  bank_id?: number;
  bank_name?: string;
}

export type EmploymentType = 'salaried' | 'self-employed' | 'business';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupUserPayload {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  date_of_birth?: string;
  annual_income?: number;
  employment_type?: EmploymentType;
  city?: string;
  state?: string;
}

export interface SignupBankPayload {
  email: string;
  password: string;
  full_name: string;   // contact person
  phone?: string;
  bank_name: string;
  bank_code: string;
  bank_type: BankType;
  established_year?: number;
  headquarters?: string;
  website_url?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// ── Bank ──────────────────────────────────────────────────────────────────────

export type BankType = 'public' | 'private' | 'cooperative' | 'foreign' | 'nbfc';

export interface Bank {
  id: number;
  bank_name: string;
  bank_code: string;
  bank_type: BankType;
  established_year?: number;
  headquarters?: string;
  website_url?: string;
  logo_url?: string;
  is_active: boolean;
}

export interface BankPortal {
  code: string;
  name: string;
  type: string;
  portal: string;
  loans: string;
  contact: string;
  icon: string;
}

// ── Loans ─────────────────────────────────────────────────────────────────────

export type LoanType = 'home' | 'personal' | 'car' | 'education' | 'business' | 'gold';

export interface LoanProduct {
  id: number;
  bank_id: number;
  bank: Bank;
  loan_type: LoanType;
  product_name: string;
  min_amount: number;
  max_amount: number;
  min_tenure_months: number;
  max_tenure_months: number;
  min_interest_rate: number;
  max_interest_rate: number;
  processing_fee_percent: number;
  processing_fee_min: number;
  processing_fee_max: number;
  prepayment_penalty: string;
  min_credit_score: number;
  features?: string;
  is_active?: boolean;
  applications?: number;
}

export interface LoanProductCreatePayload {
  product_name: string;
  loan_type: LoanType;
  min_interest_rate: number;
  max_interest_rate: number;
  min_amount: number;
  max_amount: number;
  min_tenure_months: number;
  max_tenure_months: number;
  processing_fee_percent: number;
  features?: string;
}

// ── Applications ──────────────────────────────────────────────────────────────

export type ApplicationStatus = 'pending' | 'processing' | 'approved' | 'rejected';

export interface LoanApplication {
  id: number;
  user_id: number;
  loan_product_id: number;
  bank_id: number;
  amount: number;
  tenure_months: number;
  purpose?: string;
  status: ApplicationStatus;
  applied_at: string;
  product?: LoanProduct;
  bank?: Bank;
}

export interface ApplyLoanPayload {
  loan_product_id: number;
  amount: number;
  tenure_months: number;
  purpose?: string;
}

// ── Contact ───────────────────────────────────────────────────────────────────

export type InquiryType = 'general' | 'loan_query' | 'complaint' | 'callback';

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  inquiry_type: InquiryType;
  bank_id?: string;
  subject?: string;
  message: string;
}

export interface ContactInquiry extends ContactPayload {
  id: number;
  status: 'open' | 'resolved';
  created_at: string;
}

// ── UI State ──────────────────────────────────────────────────────────────────

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

export type SortKey = 'min_interest_rate' | 'max_amount' | 'processing_fee_percent';

export interface LoanFilters {
  loanType: LoanType | 'all';
  maxRate: number;
  bankTypes: BankType[];
  employmentTypes: EmploymentType[];
  sortBy: SortKey;
}

// ── API Generics ──────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}

export interface ApiError {
  detail: string;
  status_code?: number;
}

// ── Dashboard Stats ───────────────────────────────────────────────────────────

export interface BankDashboardStats {
  active_products: number;
  total_applications: number;
  profile_views: number;
  approval_rate: number;
}

export interface UserDashboardStats {
  active_applications: number;
  amount_applied: number;
  credit_score: number;
  saved_loans: number;
}
