import React, { useState } from 'react';
import { useAuthStore, useToastStore } from '@/store';
import { Badge, Card, Button, Input, Alert } from '@/components/ui';
import { fmt } from '@/utils';

type Section = 'overview' | 'applications' | 'saved' | 'profile';

const MENU_ITEMS: { key: Section; icon: string; label: string }[] = [
  { key: 'overview',      icon: '📊', label: 'Overview' },
  { key: 'applications',  icon: '📋', label: 'My Applications' },
  { key: 'saved',         icon: '❤️', label: 'Saved Loans' },
  { key: 'profile',       icon: '👤', label: 'My Profile' },
];

const MOCK_APPS = [
  { bank: 'SBI',  product: 'Home Loan', amount: 3_500_000, date: '2024-12-01', status: 'processing' as const },
  { bank: 'HDFC', product: 'Home Loan', amount: 3_500_000, date: '2024-11-28', status: 'approved'   as const },
];

const statusVariant = (s: string) =>
  s === 'approved' ? 'green' : s === 'processing' ? 'blue' : 'yellow';

export default function UserDashboard() {
  const { user } = useAuthStore();
  const { showToast } = useToastStore();
  const [section, setSection] = useState<Section>('overview');

  const stats = [
    { icon: '📋', color: '#eff6ff', val: 2,       label: 'Active Applications' },
    { icon: '💰', color: '#e6f9f5', val: '₹35L',  label: 'Amount Applied' },
    { icon: '📊', color: '#fff3ee', val: '720',    label: 'Credit Score' },
    { icon: '❤️', color: '#fffbeb', val: 3,        label: 'Saved Loans' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: 'calc(100vh - var(--nav-height))' }}>
      {/* Sidebar */}
      <div style={{ background: 'var(--bg-2)', borderRight: '1px solid var(--border)', padding: '24px 16px' }}>
        <div style={{ padding: '0 8px 20px', fontWeight: 700, fontSize: 13, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>My Account</div>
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
              <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>Hi, {user?.full_name} 👋</h2>
              <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Track your loan applications and compare offers</p>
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
            <Alert variant="info">
              💡 <strong>Tip:</strong> A credit score above 750 can get you interest rates as low as 8.5%.{' '}
              <a href="#" style={{ fontWeight: 600 }}>Check your credit score free →</a>
            </Alert>
          </>
        )}

        {section === 'applications' && (
          <>
            <div style={{ marginBottom: 28 }}><h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>My Applications</h2></div>
            <div style={{ overflowX: 'auto', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>{['Bank', 'Product', 'Amount', 'Applied On', 'Status'].map((h) => <th key={h} style={{ background: 'var(--bg-2)', padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--border)' }}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {MOCK_APPS.map((a, i) => (
                    <tr key={i}>
                      <td style={{ padding: '14px 16px', fontSize: 14, color: 'var(--text-2)', borderBottom: i < MOCK_APPS.length - 1 ? '1px solid var(--border)' : 'none' }}><strong>{a.bank}</strong></td>
                      <td style={{ padding: '14px 16px', fontSize: 14, color: 'var(--text-2)', borderBottom: i < MOCK_APPS.length - 1 ? '1px solid var(--border)' : 'none' }}>{a.product}</td>
                      <td style={{ padding: '14px 16px', fontSize: 14, color: 'var(--text-2)', borderBottom: i < MOCK_APPS.length - 1 ? '1px solid var(--border)' : 'none' }}>{fmt(a.amount)}</td>
                      <td style={{ padding: '14px 16px', fontSize: 14, color: 'var(--text-2)', borderBottom: i < MOCK_APPS.length - 1 ? '1px solid var(--border)' : 'none' }}>{a.date}</td>
                      <td style={{ padding: '14px 16px', borderBottom: i < MOCK_APPS.length - 1 ? '1px solid var(--border)' : 'none' }}><Badge variant={statusVariant(a.status)}>{a.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {section === 'saved' && (
          <>
            <div style={{ marginBottom: 28 }}><h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>Saved Loans</h2></div>
            <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-3)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>❤️</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-2)', marginBottom: 8 }}>No saved loans yet</h3>
              <p>Click "+ Compare" on any loan to save it for later</p>
            </div>
          </>
        )}

        {section === 'profile' && (
          <>
            <div style={{ marginBottom: 28 }}><h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>My Profile</h2></div>
            <Card padding={32} style={{ maxWidth: 600 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <Input label="Full Name" defaultValue={user?.full_name ?? ''} />
                <Input label="Phone" defaultValue="9876543210" />
                <Input label="Annual Income" type="number" defaultValue="800000" />
                <div className="mb-4">
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Employment Type</label>
                  <select style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', outline: 'none', background: '#fff' }}>
                    <option>Salaried</option><option>Self Employed</option>
                  </select>
                </div>
                <Input label="City"  defaultValue="Bengaluru" />
                <Input label="State" defaultValue="Karnataka" />
              </div>
              <Button onClick={() => showToast('Profile updated!', 'success')}>Save Changes</Button>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
