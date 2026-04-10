import React, { useState } from 'react';
import { useAuthStore, useAuthModalStore, useCompareStore, useToastStore } from '@/store';
import { Badge } from '@/components/ui';
import { MOCK_LOANS, LOAN_TYPES, LOAN_TYPE_ICONS, LOAN_TYPE_LABELS, fmt, fmtNum, fmtCompact, calcEMI } from '@/utils';
import type { LoanProduct, LoanType } from '@/types';

// ── Loan Card ─────────────────────────────────────────────────────────────────
function LoanCard({ loan, onApply }: { loan: LoanProduct; onApply: (l: LoanProduct) => void }) {
  const { addToCompare, removeFromCompare, isInCompare } = useCompareStore();
  const { showToast } = useToastStore();
  const inCompare = isInCompare(loan.id);
  const emi = calcEMI(1_000_000, loan.min_interest_rate, 240);

  const handleCompare = () => {
    if (inCompare) { removeFromCompare(loan.id); return; }
    const ok = addToCompare(loan.id);
    if (!ok) showToast('Max 3 loans can be compared at once', 'error');
  };

  return (
    <div
      style={{
        background: '#fff', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
        padding: 24, display: 'flex', gap: 20, alignItems: 'flex-start',
        boxShadow: 'var(--shadow)', transition: 'all 0.2s', position: 'relative', overflow: 'hidden',
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-md)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow)'; (e.currentTarget as HTMLDivElement).style.transform = 'none'; }}
    >
      {/* Badge */}
      {loan.min_interest_rate < 9 && (
        <div style={{ position: 'absolute', top: 0, right: 0, background: 'var(--primary)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: '0 var(--radius) 0 var(--radius-sm)', letterSpacing: '0.06em' }}>
          Lowest Rate
        </div>
      )}
      {loan.processing_fee_percent === 0 && (
        <div style={{ position: 'absolute', top: 0, right: 0, background: 'var(--accent)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: '0 var(--radius) 0 var(--radius-sm)', letterSpacing: '0.06em' }}>
          Zero Fee
        </div>
      )}

      {/* Bank logo */}
      <div style={{ width: 56, height: 56, borderRadius: 12, background: 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, color: 'var(--primary)', flexShrink: 0, border: '1px solid var(--border)' }}>
        {loan.bank.bank_code[0]}
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{loan.bank.bank_name}</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)', margin: '2px 0 12px' }}>{loan.product_name}</div>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {[
            { val: `${loan.min_interest_rate}%`, label: 'Interest p.a.', green: true },
            { val: `${fmtCompact(loan.min_amount)} – ${fmtCompact(loan.max_amount)}`, label: 'Loan Amount' },
            { val: `${Math.round(loan.max_tenure_months / 12)} yrs`, label: 'Max Tenure' },
            { val: `₹${fmtNum(Math.round(emi))}`, label: 'EMI/₹10L' },
          ].map((s) => (
            <div key={s.label}>
              <div style={{ fontSize: 20, fontWeight: 800, color: s.green ? 'var(--primary)' : 'var(--text)' }}>{s.val}</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 1 }}>{s.label}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Badge variant={loan.processing_fee_percent === 0 ? 'green' : 'gray'}>
            🏷 {loan.processing_fee_percent === 0 ? 'Zero Processing Fee' : `${loan.processing_fee_percent}% Fee`}
          </Badge>
          <Badge variant={loan.bank.bank_type === 'public' ? 'blue' : 'orange'}>
            {loan.bank.bank_type === 'public' ? '🏛 Public' : '🏢 Private'}
          </Badge>
          {loan.prepayment_penalty === 'Nil' && <Badge variant="yellow">✅ No Prepayment</Badge>}
        </div>
        {loan.features && (
          <div style={{ marginTop: 8, fontSize: 13, color: 'var(--text-3)' }}>
            ✦ {loan.features.split(',').slice(0, 3).join(' · ')}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end', justifyContent: 'center' }}>
        <button
          onClick={() => onApply(loan)}
          style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--primary)', color: '#fff', fontWeight: 600, fontSize: 13, border: 'none', cursor: 'pointer', transition: 'all 0.15s' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary-dark)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary)'; }}
        >
          Apply Now
        </button>
        <button
          onClick={handleCompare}
          style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', background: inCompare ? 'var(--accent)' : 'var(--bg-3)', color: inCompare ? '#fff' : 'var(--text-2)', fontWeight: 600, fontSize: 13, border: 'none', cursor: 'pointer', transition: 'all 0.15s' }}
        >
          {inCompare ? '✓ Added' : '+ Compare'}
        </button>
      </div>
    </div>
  );
}

// ── Compare Table ─────────────────────────────────────────────────────────────
function CompareView({ onClose }: { onClose: () => void }) {
  const { compareList, clearCompare } = useCompareStore();
  const loans = MOCK_LOANS.filter((l) => compareList.includes(l.id)).slice(0, 3);

  if (!loans.length) return null;

  type Row = { key: string; fn: (l: LoanProduct) => React.ReactNode; cmp?: (l: LoanProduct) => number; best?: 'min' | 'max' };
  const rows: Row[] = [
    { key: 'Interest Rate', fn: (l) => <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{l.min_interest_rate}% – {l.max_interest_rate}%</span>, cmp: (l) => l.min_interest_rate, best: 'min' },
    { key: 'Loan Amount',   fn: (l) => `${fmt(l.min_amount)} – ${fmt(l.max_amount)}` },
    { key: 'Tenure',        fn: (l) => `${l.min_tenure_months / 12}–${l.max_tenure_months / 12} years` },
    { key: 'Processing Fee',fn: (l) => l.processing_fee_percent === 0 ? <Badge variant="green">Zero Fee</Badge> : `${l.processing_fee_percent}%`, cmp: (l) => l.processing_fee_percent, best: 'min' },
    { key: 'Min Credit Score', fn: (l) => l.min_credit_score === 0 ? 'Not Required' : String(l.min_credit_score), cmp: (l) => l.min_credit_score, best: 'min' },
    { key: 'Prepayment',    fn: (l) => l.prepayment_penalty },
    { key: 'Bank Type',     fn: (l) => <Badge variant={l.bank.bank_type === 'public' ? 'blue' : 'orange'}>{l.bank.bank_type}</Badge> },
  ];

  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Compare Loans ({loans.length})</h2>
        <button onClick={() => { clearCompare(); onClose(); }} style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-3)', color: 'var(--text-2)', fontWeight: 600, fontSize: 13, border: 'none', cursor: 'pointer' }}>
          ✕ Clear Compare
        </button>
      </div>
      <div style={{ overflowX: 'auto', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ background: 'var(--bg-2)', padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--border)', width: 180 }}>Feature</th>
              {loans.map((l) => (
                <th key={l.id} style={{ background: 'var(--bg-2)', padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--primary)', fontSize: 13 }}>{l.bank.bank_code[0]}</div>
                    <div><div style={{ fontWeight: 700, fontSize: 13 }}>{l.bank.bank_name}</div><div style={{ fontWeight: 400, fontSize: 12, color: 'var(--text-3)' }}>{l.product_name}</div></div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const vals  = row.cmp ? loans.map((l) => row.cmp!(l)) : [];
              const bestV = row.cmp ? (row.best === 'min' ? Math.min(...vals) : Math.max(...vals)) : null;
              return (
                <tr key={row.key}>
                  <td style={{ padding: '14px 16px', fontSize: 14, fontWeight: 600, color: 'var(--text)', borderBottom: '1px solid var(--border)', background: 'var(--bg-2)' }}>{row.key}</td>
                  {loans.map((l) => {
                    const isBest = bestV !== null && row.cmp && row.cmp(l) === bestV;
                    return (
                      <td key={l.id} style={{ padding: '14px 16px', fontSize: 14, borderBottom: '1px solid var(--border)', textAlign: 'center', background: isBest ? 'var(--primary-light)' : undefined, color: isBest ? 'var(--primary-dark)' : undefined, fontWeight: isBest ? 700 : undefined }}>
                        {row.fn(l)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            <tr>
              <td style={{ padding: '14px 16px', fontSize: 14, fontWeight: 600, color: 'var(--text)', background: 'var(--bg-2)' }}>Action</td>
              {loans.map((l) => (
                <td key={l.id} style={{ padding: '14px 16px', textAlign: 'center' }}>
                  <button style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--primary)', color: '#fff', fontWeight: 600, fontSize: 13, border: 'none', cursor: 'pointer' }}>Apply Now</button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Apply Modal ───────────────────────────────────────────────────────────────
function ApplyModal({ loan, onClose, onSuccess }: { loan: LoanProduct; onClose: () => void; onSuccess: () => void }) {
  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}
    >
      <div style={{ background: '#fff', borderRadius: 20, width: 480, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', padding: 40, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', animation: 'slideUp 0.2s ease' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800 }}>Apply for Loan</h2>
          <button onClick={onClose} style={{ background: 'var(--bg-3)', border: 'none', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
        </div>
        <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-sm)', fontSize: 14, fontWeight: 500, marginBottom: 16, background: 'var(--blue-light)', color: 'var(--blue)', border: '1px solid rgba(59,130,246,0.25)' }}>
          Applying for <strong>{loan.product_name}</strong> from <strong>{loan.bank.bank_name}</strong>
        </div>
        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
          {[{ val: `${loan.min_interest_rate}%`, label: 'Min Rate p.a.', green: true }, { val: fmtCompact(loan.max_amount), label: 'Max Amount' }, { val: `${Math.round(loan.max_tenure_months / 12)} yrs`, label: 'Max Tenure' }].map((s) => (
            <div key={s.label}>
              <div style={{ fontSize: 20, fontWeight: 800, color: s.green ? 'var(--primary)' : 'var(--text)' }}>{s.val}</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 1 }}>{s.label}</div>
            </div>
          ))}
        </div>
        {[{ label: 'Loan Amount (₹)', type: 'number', ph: 'Enter amount' }, { label: 'Tenure (months)', type: 'number', ph: 'e.g. 240' }, { label: 'Purpose', type: 'text', ph: 'e.g. Purchase flat in Bengaluru' }].map((f) => (
          <div key={f.label} style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{f.label}</label>
            <input type={f.type} placeholder={f.ph} style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', outline: 'none' }} />
          </div>
        ))}
        <button onClick={onSuccess} style={{ width: '100%', padding: 13, borderRadius: 10, background: 'var(--primary)', color: '#fff', fontWeight: 700, fontSize: 16, border: 'none', cursor: 'pointer', marginTop: 8 }}>
          Submit Application →
        </button>
      </div>
    </div>
  );
}

// ── Compare Page ──────────────────────────────────────────────────────────────
export default function ComparePage() {
  const { isAuthenticated } = useAuthStore();
  const { openAuth } = useAuthModalStore();
  const { compareList } = useCompareStore();
  const { showToast } = useToastStore();

  const [loanType, setLoanType]     = useState<LoanType | 'all'>('all');
  const [showCompare, setShowCompare] = useState(false);
  const [maxRate, setMaxRate]       = useState(20);
  const [sortBy, setSortBy]         = useState<'min_interest_rate' | 'max_amount'>('min_interest_rate');
  const [applyModal, setApplyModal] = useState<LoanProduct | null>(null);

  const filtered = MOCK_LOANS
    .filter((l) => (loanType === 'all' || l.loan_type === loanType) && l.min_interest_rate <= maxRate)
    .sort((a, b) => sortBy === 'min_interest_rate' ? a.min_interest_rate - b.min_interest_rate : b.max_amount - a.max_amount);

  const handleApply = (loan: LoanProduct) => {
    if (!isAuthenticated) { showToast('Please login to apply', 'error'); openAuth('login'); return; }
    setApplyModal(loan);
  };

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 60 }}>
      {/* Sticky compare bar */}
      {compareList.length > 0 && (
        <div style={{ position: 'sticky', top: 'var(--nav-height)', zIndex: 50, background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{compareList.length} loan(s) selected for comparison</div>
          <button onClick={() => setShowCompare(true)} style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--primary)', color: '#fff', fontWeight: 600, fontSize: 13, border: 'none', cursor: 'pointer' }}>
            📊 Compare Now
          </button>
        </div>
      )}

      {showCompare && <CompareView onClose={() => setShowCompare(false)} />}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Compare Loan Rates</h2>
          <p style={{ color: 'var(--text-2)', marginTop: 4, fontSize: 14 }}>Best offers from top banks in India</p>
        </div>
      </div>

      {/* Loan type tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        {LOAN_TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setLoanType(t)}
            style={{ padding: '7px 14px', borderRadius: 100, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: `1.5px solid ${loanType === t ? 'var(--primary)' : 'var(--border)'}`, color: loanType === t ? '#fff' : 'var(--text-2)', background: loanType === t ? 'var(--primary)' : '#fff', transition: 'all 0.15s' }}
          >
            {LOAN_TYPE_ICONS[t]} {LOAN_TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
        {/* Sidebar */}
        <div style={{ width: 260, flexShrink: 0 }}>
          <div style={{ background: '#fff', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 20 }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>🔧 Filters</div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', marginBottom: 10 }}>Max Interest Rate</div>
              <input type="range" min="8" max="24" step="0.5" value={maxRate} onChange={(e) => setMaxRate(+e.target.value)} style={{ width: '100%', accentColor: 'var(--primary)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: 'var(--text-3)' }}>
                <span>8%</span><span style={{ color: 'var(--primary)', fontWeight: 700 }}>{maxRate}%</span><span>24%</span>
              </div>
            </div>
            {[{ title: 'Bank Type', options: ['Public Sector', 'Private Sector', 'NBFC'] }, { title: 'Employment Type', options: ['Salaried', 'Self Employed', 'Business'] }].map((section) => (
              <div key={section.title} style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', marginBottom: 10 }}>{section.title}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {section.options.map((o) => (
                    <label key={o} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                      <input type="checkbox" defaultChecked style={{ accentColor: 'var(--primary)', width: 15, height: 15 }} />
                      <span style={{ fontSize: 14, color: 'var(--text-2)' }}>{o}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Results */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, fontSize: 14, color: 'var(--text-2)' }}>
            <span>Sort by:</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} style={{ padding: '7px 12px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14, fontFamily: 'inherit', outline: 'none' }}>
              <option value="min_interest_rate">Lowest Interest Rate</option>
              <option value="max_amount">Highest Loan Amount</option>
            </select>
            <span style={{ marginLeft: 'auto', fontSize: 14, color: 'var(--text-2)' }}>
              <strong style={{ color: 'var(--text)' }}>{filtered.length}</strong> offers found
            </span>
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-3)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-2)', marginBottom: 8 }}>No loans found</h3>
              <p>Try adjusting your filters</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {filtered.map((loan) => <LoanCard key={loan.id} loan={loan} onApply={handleApply} />)}
            </div>
          )}
        </div>
      </div>

      {applyModal && (
        <ApplyModal
          loan={applyModal}
          onClose={() => setApplyModal(null)}
          onSuccess={() => {
            setApplyModal(null);
            showToast('Application submitted! Bank will contact you soon.', 'success');
          }}
        />
      )}
    </div>
  );
}
