import React, { useState } from 'react';
import { useAuthStore, useToastStore } from '@/store';
import { Badge, Card, Button, Input, Alert } from '@/components/ui';
import { fmt, LOAN_TYPES, LOAN_TYPE_LABELS } from '@/utils';
import type { LoanProduct, LoanType } from '@/types';

type Section = 'overview' | 'loans' | 'applications' | 'inquiries' | 'profile';

const MENU_ITEMS: { key: Section; icon: string; label: string }[] = [
  { key: 'overview',      icon: '📊', label: 'Overview' },
  { key: 'loans',         icon: '💰', label: 'My Loan Products' },
  { key: 'applications',  icon: '📋', label: 'Applications' },
  { key: 'inquiries',     icon: '💬', label: 'Inquiries' },
  { key: 'profile',       icon: '🏦', label: 'Bank Profile' },
];

const MOCK_APPS = [
  { name: 'Priya Nair',   product: 'Home Loan',     amount: 3_500_000, date: '2024-12-01', status: 'pending' as const },
  { name: 'Arjun Reddy',  product: 'Personal Loan', amount: 300_000,   date: '2024-12-02', status: 'approved' as const },
  { name: 'Meena Iyer',   product: 'Home Loan',     amount: 6_000_000, date: '2024-12-04', status: 'processing' as const },
];

const MOCK_INQUIRIES = [
  { name: 'Kiran B.',  email: 'kiran@example.com',  type: 'loan_query', msg: 'Interested in home loan, need more details',        status: 'open' as const },
  { name: 'Sunita K.', email: 'sunita@example.com', type: 'callback',   msg: 'Please call me regarding home loan eligibility',    status: 'resolved' as const },
];

const statusVariant = (s: string) =>
  s === 'approved' ? 'green' : s === 'processing' || s === 'open' ? 'blue' : s === 'resolved' ? 'green' : 'yellow';

export default function BankDashboard() {
  const { user } = useAuthStore();
  const { showToast } = useToastStore();
  const [section, setSection] = useState<Section>('overview');

  const [loans, setLoans] = useState<(LoanProduct & { applications: number })[]>([
    { id: 1, bank_id: 1, bank: { id: 1, bank_name: 'My Bank', bank_code: 'MB', bank_type: 'private', is_active: true }, loan_type: 'home',     product_name: 'My Home Loan',        min_interest_rate: 8.9,  max_interest_rate: 10.5, min_amount: 500_000,  max_amount: 20_000_000, min_tenure_months: 12, max_tenure_months: 300, processing_fee_percent: 0.5, processing_fee_min: 1000, processing_fee_max: 10000, prepayment_penalty: 'Nil', min_credit_score: 700, is_active: true, applications: 12 },
    { id: 2, bank_id: 1, bank: { id: 1, bank_name: 'My Bank', bank_code: 'MB', bank_type: 'private', is_active: true }, loan_type: 'personal', product_name: 'Personal Loan Flexi', min_interest_rate: 11.5, max_interest_rate: 16,   min_amount: 50_000,   max_amount: 2_000_000,  min_tenure_months: 12, max_tenure_months: 60,  processing_fee_percent: 2,   processing_fee_min: 500,  processing_fee_max: 5000,  prepayment_penalty: '2%',  min_credit_score: 700, is_active: true, applications: 8  },
  ]);
  const [showAdd, setShowAdd] = useState(false);
  const [newLoan, setNewLoan] = useState({ product_name: '', loan_type: 'home' as LoanType, min_interest_rate: '', max_interest_rate: '', min_amount: '', max_amount: '', min_tenure_months: '12', max_tenure_months: '', processing_fee_percent: '0' });
  const setNL = (k: keyof typeof newLoan, v: string) => setNewLoan((f) => ({ ...f, [k]: v }));

  const addLoan = () => {
    if (!newLoan.product_name || !newLoan.min_interest_rate) { showToast('Fill required fields', 'error'); return; }
    const stub: LoanProduct & { applications: number } = {
      id: Date.now(), bank_id: 1,
      bank: { id: 1, bank_name: user?.bank_name ?? 'My Bank', bank_code: 'MB', bank_type: 'private', is_active: true },
      loan_type: newLoan.loan_type, product_name: newLoan.product_name,
      min_interest_rate: +newLoan.min_interest_rate, max_interest_rate: +newLoan.max_interest_rate,
      min_amount: +newLoan.min_amount, max_amount: +newLoan.max_amount,
      min_tenure_months: +newLoan.min_tenure_months, max_tenure_months: +newLoan.max_tenure_months,
      processing_fee_percent: +newLoan.processing_fee_percent, processing_fee_min: 0, processing_fee_max: 0,
      prepayment_penalty: 'Nil', min_credit_score: 650, is_active: true, applications: 0,
    };
    setLoans((l) => [...l, stub]);
    setShowAdd(false);
    showToast('Loan product added!', 'success');
  };

  const stats = [
    { icon: '💰', color: '#e6f9f5', val: loans.length,                               label: 'Active Products' },
    { icon: '📋', color: '#eff6ff', val: loans.reduce((a, l) => a + l.applications, 0), label: 'Total Applications' },
    { icon: '👁',  color: '#fff3ee', val: '4,231',                                    label: 'Profile Views' },
    { icon: '✅', color: '#fffbeb', val: '86%',                                       label: 'Approval Rate' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: 'calc(100vh - var(--nav-height))' }}>
      {/* Sidebar */}
      <div style={{ background: 'var(--bg-2)', borderRight: '1px solid var(--border)', padding: '24px 16px' }}>
        <div style={{ padding: '0 8px 20px', fontWeight: 700, fontSize: 13, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Dashboard</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {MENU_ITEMS.map((m) => (
            <div
              key={m.key}
              onClick={() => setSection(m.key)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', borderRadius: 'var(--radius-sm)', fontSize: 14, fontWeight: section === m.key ? 600 : 500, cursor: 'pointer', color: section === m.key ? 'var(--primary)' : 'var(--text-2)', background: section === m.key ? 'var(--primary-light)' : 'transparent', transition: 'all 0.15s' }}
            >
              <span style={{ fontSize: 16 }}>{m.icon}</span>{m.label}
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: 32 }}>
        {section === 'overview' && (
          <>
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>Welcome, {user?.bank_name ?? user?.full_name} 👋</h2>
              <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Here's what's happening with your loan products</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 32 }}>
              {stats.map((s) => (
                <div key={s.label} style={{ background: '#fff', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 20 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, marginBottom: 12, background: s.color }}>{s.icon}</div>
                  <div style={{ fontSize: 26, fontWeight: 800 }}>{s.val}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2 style={{ fontSize: 16, fontWeight: 800 }}>Recent Loan Products</h2>
                <Button size="sm" onClick={() => setSection('loans')}>Manage All</Button>
              </div>
              <DataTable
                headers={['Product', 'Type', 'Rate', 'Amount', 'Applications', 'Status']}
                rows={loans.map((l) => [
                  <strong key="name">{l.product_name}</strong>,
                  <Badge key="type" variant="blue">{l.loan_type}</Badge>,
                  <span key="rate" style={{ color: 'var(--primary)', fontWeight: 700 }}>{l.min_interest_rate}%+</span>,
                  `${fmt(l.min_amount)} – ${fmt(l.max_amount)}`,
                  String(l.applications),
                  <Badge key="status" variant={l.is_active ? 'green' : 'orange'}>{l.is_active ? 'Active' : 'Inactive'}</Badge>,
                ])}
              />
            </Card>
          </>
        )}

        {section === 'loans' && (
          <>
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>Loan Products</h2>
              <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Manage and add your loan offerings</p>
            </div>
            <Button onClick={() => setShowAdd(!showAdd)} style={{ marginBottom: 16 }}>+ Add New Loan Product</Button>

            {showAdd && (
              <Card padding={24} style={{ marginBottom: 16 }}>
                <h3 style={{ marginBottom: 20, fontSize: 16, fontWeight: 700 }}>Add Loan Product</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Input label="Product Name *" placeholder="e.g. Home Loan Prime" value={newLoan.product_name} onChange={(e) => setNL('product_name', e.target.value)} />
                  <div className="mb-4">
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Loan Type</label>
                    <select value={newLoan.loan_type} onChange={(e) => setNL('loan_type', e.target.value)} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', outline: 'none', background: '#fff' }}>
                      {LOAN_TYPES.filter((t) => t !== 'all').map((t) => <option key={t} value={t}>{LOAN_TYPE_LABELS[t]}</option>)}
                    </select>
                  </div>
                  <Input label="Min Interest Rate (%)" type="number" placeholder="8.5" value={newLoan.min_interest_rate} onChange={(e) => setNL('min_interest_rate', e.target.value)} />
                  <Input label="Max Interest Rate (%)" type="number" placeholder="12.0" value={newLoan.max_interest_rate} onChange={(e) => setNL('max_interest_rate', e.target.value)} />
                  <Input label="Min Amount (₹)" type="number" placeholder="100000" value={newLoan.min_amount} onChange={(e) => setNL('min_amount', e.target.value)} />
                  <Input label="Max Amount (₹)" type="number" placeholder="5000000" value={newLoan.max_amount} onChange={(e) => setNL('max_amount', e.target.value)} />
                  <Input label="Max Tenure (months)" type="number" placeholder="240" value={newLoan.max_tenure_months} onChange={(e) => setNL('max_tenure_months', e.target.value)} />
                  <Input label="Processing Fee (%)" type="number" placeholder="0.5" value={newLoan.processing_fee_percent} onChange={(e) => setNL('processing_fee_percent', e.target.value)} />
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <Button variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
                  <Button onClick={addLoan}>Add Product</Button>
                </div>
              </Card>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {loans.map((l) => (
                <Card key={l.id} padding={20}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{l.product_name}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 4 }}>
                        {l.loan_type} · {l.min_interest_rate}–{l.max_interest_rate}% · {fmt(l.min_amount)}–{fmt(l.max_amount)} · {l.applications} Applications
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <Badge variant={l.is_active ? 'green' : 'orange'}>{l.is_active ? 'Active' : 'Inactive'}</Badge>
                      <Button variant="ghost" size="sm" onClick={() => { setLoans((ls) => ls.map((x) => x.id === l.id ? { ...x, is_active: !x.is_active } : x)); showToast('Status updated', 'success'); }}>Toggle</Button>
                      <Button variant="danger" size="sm" onClick={() => { setLoans((ls) => ls.filter((x) => x.id !== l.id)); showToast('Deleted', 'error'); }}>Delete</Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}

        {section === 'applications' && (
          <>
            <div style={{ marginBottom: 28 }}><h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>Loan Applications</h2></div>
            <DataTable
              headers={['Applicant', 'Product', 'Amount', 'Date', 'Status', 'Action']}
              rows={MOCK_APPS.map((a) => [
                <strong key="n">{a.name}</strong>, a.product, fmt(a.amount), a.date,
                <Badge key="s" variant={statusVariant(a.status)}>{a.status}</Badge>,
                <Button key="r" variant="ghost" size="sm">Review</Button>,
              ])}
            />
          </>
        )}

        {section === 'inquiries' && (
          <>
            <div style={{ marginBottom: 28 }}><h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>Customer Inquiries</h2></div>
            <DataTable
              headers={['Name', 'Email', 'Type', 'Message', 'Status']}
              rows={MOCK_INQUIRIES.map((q) => [
                <strong key="n">{q.name}</strong>, q.email,
                <Badge key="t" variant="blue">{q.type}</Badge>,
                <span key="m" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{q.msg}</span>,
                <Badge key="s" variant={statusVariant(q.status)}>{q.status}</Badge>,
              ])}
            />
          </>
        )}

        {section === 'profile' && (
          <>
            <div style={{ marginBottom: 28 }}><h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>Bank Profile</h2></div>
            <Card padding={32} style={{ maxWidth: 600 }}>
              <Input label="Bank Name" defaultValue={user?.bank_name ?? 'My Bank'} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="mb-4">
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Bank Type</label>
                  <select style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', outline: 'none', background: '#fff' }}>
                    <option>Private Sector</option><option>Public Sector</option>
                  </select>
                </div>
                <Input label="Established Year" type="number" defaultValue="2000" />
              </div>
              <Input label="Website URL" defaultValue="https://mybank.com" />
              <Input label="Contact Email" defaultValue={user?.email ?? ''} />
              <Input label="Headquarters" defaultValue="Mumbai, Maharashtra" />
              <div className="mb-4">
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Description</label>
                <textarea rows={4} defaultValue="Providing innovative banking solutions since establishment." style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', outline: 'none', resize: 'vertical' }} />
              </div>
              <Button onClick={() => showToast('Profile updated!', 'success')}>Save Changes</Button>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

// ── Reusable table ────────────────────────────────────────────────────────────
function DataTable({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  return (
    <div style={{ overflowX: 'auto', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {headers.map((h) => <th key={h} style={{ background: 'var(--bg-2)', padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--border)' }}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} onMouseEnter={(e) => { Array.from((e.currentTarget as HTMLTableRowElement).cells).forEach((td) => { (td as HTMLTableCellElement).style.background = 'var(--bg-2)'; }); }}
              onMouseLeave={(e) => { Array.from((e.currentTarget as HTMLTableRowElement).cells).forEach((td) => { (td as HTMLTableCellElement).style.background = ''; }); }}>
              {row.map((cell, j) => <td key={j} style={{ padding: '14px 16px', fontSize: 14, color: 'var(--text-2)', borderBottom: i < rows.length - 1 ? '1px solid var(--border)' : 'none', verticalAlign: 'middle' }}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
