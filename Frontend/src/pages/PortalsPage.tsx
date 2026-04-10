import React from 'react';
import { Alert } from '@/components/ui';
import { BANK_PORTALS } from '@/utils';

export default function PortalsPage() {
  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>Bank Portals</h2>
        <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Direct links to official bank websites, loan pages, and contact pages</p>
      </div>

      <Alert variant="info">
        🔗 All links redirect to official bank websites. Banko is not affiliated with any bank.
      </Alert>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
        {BANK_PORTALS.map((b) => (
          <div
            key={b.code}
            style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 20, transition: 'all 0.2s' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-md)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; (e.currentTarget as HTMLDivElement).style.transform = 'none'; }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800, color: 'var(--primary)' }}>
                {b.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{b.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{b.type}</div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { href: b.portal,  icon: '🌐', label: 'Official Website' },
                { href: b.loans,   icon: '💰', label: 'Loan Products' },
                { href: b.contact, icon: '📞', label: 'Contact Us' },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: 'var(--bg-2)', borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--text-2)', textDecoration: 'none', transition: 'all 0.15s' }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'var(--primary-light)'; (e.currentTarget as HTMLAnchorElement).style.color = 'var(--primary)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.background = 'var(--bg-2)'; (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-2)'; }}
                >
                  <span>{link.icon}</span>
                  <span style={{ flex: 1 }}>{link.label}</span>
                  <span style={{ color: 'var(--text-3)' }}>↗</span>
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
