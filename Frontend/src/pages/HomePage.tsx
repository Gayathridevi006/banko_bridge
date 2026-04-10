import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthModalStore } from '@/store';
import { Card } from '@/components/ui';
import { LOAN_TYPES, LOAN_TYPE_ICONS, LOAN_TYPE_LABELS } from '@/utils';

const FEATURES = [
  { icon: '🔍', title: 'Smart Comparison',   desc: 'Compare interest rates, fees & features across 50+ banks side by side' },
  { icon: '📊', title: 'EMI Calculator',      desc: 'Plan your budget with our real-time EMI calculator' },
  { icon: '🏦', title: 'Bank Portals',        desc: 'Direct links to official bank websites & contact pages' },
  { icon: '⚡', title: 'Instant Results',     desc: 'Filter by amount, tenure, credit score & more in real-time' },
  { icon: '🔒', title: '100% Free & Secure', desc: 'No hidden charges. Compare freely without sharing unnecessary data' },
  { icon: '📞', title: 'Expert Guidance',     desc: 'Contact banks directly or reach our support team for help' },
];

const HERO_STATS = [
  { num: '50+',   label: 'Banks Listed' },
  { num: '₹10Cr+',label: 'Loans Compared' },
  { num: '2L+',   label: 'Happy Users' },
  { num: '6',     label: 'Loan Types' },
];

export default function HomePage() {
  const navigate  = useNavigate();
  const { openAuth } = useAuthModalStore();

  return (
    <>
      {/* ── Hero ── */}
      <div style={{ background: 'linear-gradient(135deg,#f0faf7 0%,#e8f5f1 40%,#fff9f5 100%)', padding: '72px 0 60px', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'flex', gap: 64, alignItems: 'center' }}>
            {/* Text */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--primary-light)', color: 'var(--primary-dark)', fontSize: 12, fontWeight: 600, padding: '5px 12px', borderRadius: 100, marginBottom: 20 }}>
                ✦ India's Loan Comparison Platform
              </div>
              <h1 style={{ fontSize: 'clamp(32px,4vw,48px)', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-1.5px', color: 'var(--text)', marginBottom: 16 }}>
                Find the <em style={{ color: 'var(--primary)', fontStyle: 'normal' }}>Lowest Rate</em> Loans Across All Banks
              </h1>
              <p style={{ fontSize: 17, color: 'var(--text-2)', marginBottom: 32, maxWidth: 480 }}>
                Compare home loans, personal loans, car loans & more from 50+ banks. Make smart decisions with transparent data.
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button
                  onClick={() => navigate('/compare')}
                  style={{ padding: '13px 28px', borderRadius: 10, background: 'var(--primary)', color: '#fff', fontWeight: 700, fontSize: 16, border: 'none', cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary-dark)'; (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary)'; (e.currentTarget as HTMLButtonElement).style.transform = 'none'; }}
                >
                  Compare Loans Now →
                </button>
                <button
                  onClick={() => navigate('/emi')}
                  style={{ padding: '13px 28px', borderRadius: 10, background: 'transparent', color: 'var(--primary)', border: '1.5px solid var(--primary)', fontWeight: 700, fontSize: 16, cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary-light)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                >
                  Calculate EMI
                </button>
              </div>
              <div style={{ display: 'flex', gap: 32, marginTop: 32 }}>
                {HERO_STATS.map((s) => (
                  <div key={s.label}>
                    <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text)' }}>{s.num}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 2 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Search Card */}
            <div style={{ flex: '0 0 360px' }}>
              <Card padding={32} style={{ borderRadius: 20, boxShadow: 'var(--shadow-md)' }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Quick Search</h3>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 24 }}>
                  {LOAN_TYPES.filter((t) => t !== 'all').map((t) => (
                    <div
                      key={t}
                      onClick={() => navigate('/compare')}
                      style={{ padding: '7px 14px', borderRadius: 100, fontSize: 13, fontWeight: 600, cursor: 'pointer', border: '1.5px solid var(--border)', color: 'var(--text-2)', background: '#fff', transition: 'all 0.15s' }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--primary)'; (e.currentTarget as HTMLDivElement).style.color = 'var(--primary)'; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLDivElement).style.color = 'var(--text-2)'; }}
                    >
                      {LOAN_TYPE_ICONS[t]} {LOAN_TYPE_LABELS[t]}
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Loan Amount (₹)</label>
                  <input type="number" placeholder="e.g. 5000000" style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', outline: 'none' }} />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Tenure</label>
                  <select style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', outline: 'none', background: '#fff' }}>
                    {[12, 24, 36, 60, 84, 120, 180, 240, 300, 360].map((m) => (
                      <option key={m} value={m}>{m >= 12 ? `${m / 12} years` : `${m} months`}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => navigate('/compare')}
                  style={{ width: '100%', padding: '13px', borderRadius: 10, background: 'var(--primary)', color: '#fff', fontWeight: 700, fontSize: 16, border: 'none', cursor: 'pointer' }}
                >
                  🔍 Compare Rates
                </button>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* ── Why Banko ── */}
      <div className="container" style={{ padding: '60px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, letterSpacing: -0.5 }}>Why Choose Banko?</h2>
          <p style={{ color: 'var(--text-2)', marginTop: 8 }}>Everything you need to make the right loan decision</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
          {FEATURES.map((f) => (
            <Card key={f.title} padding={28} hover>
              <div style={{ fontSize: 32, marginBottom: 14 }}>{f.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>{f.title}</div>
              <div style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6 }}>{f.desc}</div>
            </Card>
          ))}
        </div>
      </div>

      {/* ── Loan Categories ── */}
      <div style={{ background: 'var(--bg-2)', padding: '60px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5 }}>Popular Loan Categories</h2>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            {LOAN_TYPES.filter((t) => t !== 'all').map((t) => (
              <button
                key={t}
                onClick={() => navigate('/compare')}
                style={{ padding: '12px 24px', fontSize: 15, background: 'transparent', color: 'var(--primary)', border: '1.5px solid var(--primary)', borderRadius: 'var(--radius-sm)', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'var(--primary-light)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
              >
                {LOAN_TYPE_ICONS[t]} {LOAN_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── CTA Banner ── */}
      <div className="container" style={{ padding: '60px 24px' }}>
        <div style={{ background: 'linear-gradient(135deg,var(--primary),var(--primary-dark))', borderRadius: 24, padding: 56, textAlign: 'center', color: '#fff' }}>
          <h2 style={{ fontSize: 32, fontWeight: 800 }}>Ready to Find Your Best Loan?</h2>
          <p style={{ opacity: 0.85, marginTop: 8, fontSize: 17, marginBottom: 32 }}>Join 2 lakh+ users who compare loans on Banko</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button
              onClick={() => openAuth('signup')}
              style={{ padding: '13px 28px', borderRadius: 10, background: '#fff', color: 'var(--primary)', fontWeight: 700, fontSize: 16, border: 'none', cursor: 'pointer' }}
            >
              Sign Up Free
            </button>
            <button
              onClick={() => navigate('/compare')}
              style={{ padding: '13px 28px', borderRadius: 10, background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.4)', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}
            >
              Compare Now →
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
