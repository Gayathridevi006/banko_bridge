import client from './client';
import type {
  AuthResponse,
  LoginPayload,
  SignupUserPayload,
  SignupBankPayload,
  User,
  LoanProduct,
  LoanProductCreatePayload,
  LoanApplication,
  ApplyLoanPayload,
  ContactPayload,
  BankDashboardStats,
  UserDashboardStats,
  PaginatedResponse,
  LoanType,
} from '@/types';

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authService = {
  login: (payload: LoginPayload) =>
    client.post<AuthResponse>('/auth/login', payload).then((r) => r.data),

  signupUser: (payload: SignupUserPayload) =>
    client.post<AuthResponse>('/auth/register/user', payload).then((r) => r.data),

  signupBank: (payload: SignupBankPayload) =>
    client.post<AuthResponse>('/auth/register/bank', payload).then((r) => r.data),

  me: () =>
    client.get<User>('/auth/me').then((r) => r.data),

  updateProfile: (payload: Partial<User>) =>
    client.patch<User>('/auth/me', payload).then((r) => r.data),
};

// ── Banks ─────────────────────────────────────────────────────────────────────

export const bankService = {
  list: () =>
    client.get<PaginatedResponse<import('@/types').Bank>>('/banks').then((r) => r.data),

  get: (id: number) =>
    client.get<import('@/types').Bank>(`/banks/${id}`).then((r) => r.data),

  updateProfile: (id: number, payload: Partial<import('@/types').Bank>) =>
    client.patch<import('@/types').Bank>(`/banks/${id}`, payload).then((r) => r.data),

  getDashboardStats: (bankId: number) =>
    client.get<BankDashboardStats>(`/banks/${bankId}/stats`).then((r) => r.data),
};

// ── Loan Products ─────────────────────────────────────────────────────────────

export const loanService = {
  /** Public – list all active loans with optional filters */
  list: (params?: { loan_type?: LoanType | 'all'; sort_by?: string }) =>
    client.get<LoanProduct[]>('/loans', { params }).then((r) => r.data),

  /** Get a single loan product */
  get: (id: number) =>
    client.get<LoanProduct>(`/loans/${id}`).then((r) => r.data),

  /** Bank: list own loan products */
  myProducts: () =>
    client.get<LoanProduct[]>('/loans/mine').then((r) => r.data),

  /** Bank: create a new loan product */
  create: (payload: LoanProductCreatePayload) =>
    client.post<LoanProduct>('/loans', payload).then((r) => r.data),

  /** Bank: update a loan product */
  update: (id: number, payload: Partial<LoanProductCreatePayload>) =>
    client.patch<LoanProduct>(`/loans/${id}`, payload).then((r) => r.data),

  /** Bank: toggle active/inactive */
  toggleActive: (id: number, is_active: boolean) =>
    client.patch<LoanProduct>(`/loans/${id}`, { is_active }).then((r) => r.data),

  /** Bank: delete a loan product */
  delete: (id: number) =>
    client.delete(`/loans/${id}`).then((r) => r.data),
};

// ── Applications ──────────────────────────────────────────────────────────────

export const applicationService = {
  /** User: submit a loan application */
  apply: (payload: ApplyLoanPayload) =>
    client.post<LoanApplication>('/applications', payload).then((r) => r.data),

  /** User: list own applications */
  myApplications: () =>
    client.get<LoanApplication[]>('/applications/mine').then((r) => r.data),

  /** Bank: list applications for their products */
  bankApplications: () =>
    client.get<LoanApplication[]>('/applications/bank').then((r) => r.data),

  /** Bank: update application status */
  updateStatus: (id: number, status: LoanApplication['status']) =>
    client.patch<LoanApplication>(`/applications/${id}`, { status }).then((r) => r.data),
};

// ── Contact / Inquiries ───────────────────────────────────────────────────────

export const contactService = {
  /** Public: submit an inquiry */
  submit: (payload: ContactPayload) =>
    client.post('/contact', payload).then((r) => r.data),

  /** Bank: list inquiries directed at their bank */
  bankInquiries: () =>
    client.get<import('@/types').ContactInquiry[]>('/contact/bank').then((r) => r.data),

  /** Bank: resolve an inquiry */
  resolve: (id: number) =>
    client.patch(`/contact/${id}`, { status: 'resolved' }).then((r) => r.data),
};

// ── User Dashboard ────────────────────────────────────────────────────────────

export const userService = {
  getDashboardStats: () =>
    client.get<UserDashboardStats>('/users/me/stats').then((r) => r.data),

  getSavedLoans: () =>
    client.get<LoanProduct[]>('/users/me/saved').then((r) => r.data),

  saveLoan: (loanId: number) =>
    client.post(`/users/me/saved/${loanId}`).then((r) => r.data),

  unsaveLoan: (loanId: number) =>
    client.delete(`/users/me/saved/${loanId}`).then((r) => r.data),
};
