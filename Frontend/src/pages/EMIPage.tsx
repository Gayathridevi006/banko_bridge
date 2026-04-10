import React, { useState } from 'react';
import { Card } from '@/components/ui';
import { fmt, calcEMI } from '@/utils';

export default function EMIPage() {
  const [principal, setPrincipal] = useState(1_000_000);
  const [rate,      setRate]      = useState(8.5);
  const [tenure,    setTenure]    = useState(240);

  const emi      = calcEMI(principal, rate, tenure);
  const total    = emi * tenure;
  const interest = total - principal;
  const pct      = Math.round((interest / total) * 100);

  const sliders = [
    { label: 'Loan Amount', min: 50_000, max: 10_000_000, step: 50_000, value: principal, onChange: setPrincipal, display: fmt(principal), left: '₹50K', right: '₹1Cr' },
    { label: 'Interest Rate (% p.a.)', min: 6, max: 24, step: 0.25, value: rate, onChange: setRate, display: `${rate}%`, left: '6%', right: '24%' },
    { label: 'Loan Tenure', min: 6, max: 360, step: 6, value: tenure, onChange: setTenure, display: tenure >= 12 ? `${Math.round(tenure / 12)} yrs` : `${tenure} mo`, left: '6 mo', right: '30 yrs' },
  ];

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>EMI Calculator</h2>
        <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Plan your loan repayments with confidence</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'start' }}>
        {/* Inputs */}
        <Card padding={32}>
          <h3 style={{ marginBottom: 24, fontWeight: 700, fontSize: 17 }}>Loan Details</h3>
          {sliders.map((s, i) => (
            <div key={s.label} style={{ marginBottom: i < sliders.length - 1 ? 24 : 0 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.label}</label>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.value}
                onChange={(e) => s.onChange(+e.target.value)}
                style={{ width: '100%', accentColor: 'var(--primary)' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: 'var(--text-3)' }}>
                <span>{s.left}</span>
                <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 16 }}>{s.display}</span>
                <span>{s.right}</span>
              </div>
            </div>
          ))}
        </Card>

        {/* Results */}
        <div>
          {/* EMI Widget */}
          <div style={{ background: 'linear-gradient(135deg,var(--primary) 0%,var(--primary-dark) 100%)', borderRadius: 'var(--radius)', padding: 28, color: '#fff' }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Monthly EMI</h3>
            <div style={{ fontSize: 36, fontWeight: 800 }}>{fmt(Math.round(emi))}</div>
            <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
              per month for {tenure >= 12 ? `${Math.round(tenure / 12)} years` : `${tenure} months`}
            </div>
            <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 'var(--radius-sm)', padding: 20, marginTop: 20 }}>
              <div style={{ display: 'flex', gap: 20 }}>
                {[
                  { val: fmt(Math.round(principal)), label: 'Principal' },
                  { val: fmt(Math.round(interest)), label: `Total Interest (${pct}%)` },
                  { val: fmt(Math.round(total)), label: 'Total Payment' },
                ].map((item) => (
                  <div key={item.label}>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{item.val}</div>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Breakdown bar */}
          <Card padding={20} style={{ marginTop: 16 }}>
            <div style={{ marginBottom: 12, fontWeight: 700, fontSize: 14 }}>Payment Breakdown</div>
            <div style={{ background: 'var(--bg-3)', borderRadius: 8, overflow: 'hidden', height: 20, display: 'flex' }}>
              <div style={{ background: 'var(--primary)', width: `${100 - pct}%`, height: '100%', borderRadius: '8px 0 0 8px', transition: 'width 0.3s' }} />
              <div style={{ background: 'var(--accent)',  width: `${pct}%`,       height: '100%', borderRadius: '0 8px 8px 0', transition: 'width 0.3s' }} />
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 10, fontSize: 13 }}>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, background: 'var(--primary)', borderRadius: 2, marginRight: 6 }} />Principal {100 - pct}%</span>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, background: 'var(--accent)',  borderRadius: 2, marginRight: 6 }} />Interest {pct}%</span>
            </div>
          </Card>

          {/* Amortisation summary */}
          <Card padding={20} style={{ marginTop: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Year-wise Interest Paid</div>
            {[1, 3, 5, 10].filter((y) => y * 12 <= tenure).map((yr) => {
              const paidEMIs   = yr * 12;
              const totalPaid  = emi * paidEMIs;
              const intPaid    = totalPaid - (principal - calcEMI(principal, rate, tenure) * paidEMIs + principal);
              const pctPaid    = Math.min(Math.round((totalPaid / total) * 100), 100);
              return (
                <div key={yr} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-2)', marginBottom: 4 }}>
                    <span>After {yr} yr{yr > 1 ? 's' : ''}</span>
                    <span style={{ fontWeight: 600, color: 'var(--text)' }}>{pctPaid}% paid</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--bg-3)', borderRadius: 3 }}>
                    <div style={{ height: '100%', width: `${pctPaid}%`, background: 'var(--primary)', borderRadius: 3, transition: 'width 0.3s' }} />
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </div>
  );
}
