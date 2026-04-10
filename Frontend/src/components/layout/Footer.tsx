import React from 'react';
import { useNavigate } from 'react-router-dom';

const PRODUCTS = ['Home Loans', 'Personal Loans', 'Car Loans', 'Education Loans', 'Business Loans', 'Gold Loans'];
const COMPANY  = ['About Us', 'Careers', 'Press', 'Blog', 'Partner Banks', 'Advertise with Us'];
const SUPPORT  = ['Contact Us', 'FAQ', 'Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Grievance'];

export default function Footer() {
  const navigate = useNavigate();

  return (
    <footer
      style={{
        background: 'var(--text)',
        color: '#fff',
        padding: '48px 0 24px',
        marginTop: 80,
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr 1fr',
            gap: 48,
            marginBottom: 40,
          }}
        >
          {/* Brand */}
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>
              ban<span style={{ color: 'var(--primary)' }}>ko</span>
            </div>
            <p
              style={{
                fontSize: 14,
                color: 'rgba(255,255,255,0.5)',
                marginTop: 10,
                lineHeight: 1.7,
              }}
            >
              India's trusted loan comparison platform. Compare interest rates from 50+ banks and find the best loan for your needs.
            </p>
            <p style={{ marginTop: 20, fontSize: 12, color: 'rgba(255,255,255,0.25)' }}>
              RBI Registered · SEBI Compliant · ISO 27001 Certified
            </p>
          </div>

          {/* Products */}
          <FooterColumn title="Products">
            {PRODUCTS.map((l) => (
              <FooterLink key={l} onClick={() => navigate('/compare')}>{l}</FooterLink>
            ))}
          </FooterColumn>

          {/* Company */}
          <FooterColumn title="Company">
            {COMPANY.map((l) => <FooterLink key={l}>{l}</FooterLink>)}
          </FooterColumn>

          {/* Support */}
          <FooterColumn title="Support">
            {SUPPORT.map((l) => (
              <FooterLink key={l} onClick={l === 'Contact Us' ? () => navigate('/contact') : undefined}>
                {l}
              </FooterLink>
            ))}
          </FooterColumn>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 13,
            color: 'rgba(255,255,255,0.3)',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <span>© 2024 Banko Technologies Pvt. Ltd. All rights reserved.</span>
          <span>CIN: U74999KA2024PTC000000 | IRDAI Web Aggregator License No. XXXXXXX</span>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: 'rgba(255,255,255,0.4)',
          marginBottom: 14,
        }}
      >
        {title}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</div>
    </div>
  );
}

function FooterLink({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <span
      onClick={onClick}
      style={{
        fontSize: 14,
        color: 'rgba(255,255,255,0.6)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'color 0.15s',
      }}
      onMouseEnter={(e) => { if (onClick) (e.currentTarget as HTMLSpanElement).style.color = 'var(--primary)'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLSpanElement).style.color = 'rgba(255,255,255,0.6)'; }}
    >
      {children}
    </span>
  );
}
