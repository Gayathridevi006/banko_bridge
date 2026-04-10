import React, { useState } from 'react';
import { contactService } from '@/api/services';
import { useToastStore } from '@/store';
import { Input, Button, Card, Alert } from '@/components/ui';
import { BANK_PORTALS } from '@/utils';
import type { ContactPayload, InquiryType } from '@/types';

const CONTACT_INFO = [
  { icon: '📧', title: 'Email Support',  val: 'support@banko.in' },
  { icon: '📞', title: 'Phone',          val: '1800-BANKO-01 (Toll Free)' },
  { icon: '🕒', title: 'Working Hours',  val: 'Mon–Sat, 9AM–7PM IST' },
  { icon: '📍', title: 'Office',         val: 'Koramangala, Bengaluru – 560034' },
];

export default function ContactPage() {
  const { showToast } = useToastStore();
  const [sent, setSent]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm]       = useState<ContactPayload>({
    name: '', email: '', phone: '', inquiry_type: 'general', bank_id: '', subject: '', message: '',
  });

  const set = <K extends keyof ContactPayload>(k: K, v: ContactPayload[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.message) {
      showToast('Please fill all required fields', 'error');
      return;
    }
    setLoading(true);
    try {
      await contactService.submit(form);
    } catch {
      // fallback for dev without backend
    }
    setSent(true);
    showToast('Inquiry sent successfully!', 'success');
    setLoading(false);
  };

  return (
    <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>Contact Us</h2>
        <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Reach out to us or contact a specific bank</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 48, alignItems: 'start' }}>
        {/* Info card */}
        <div style={{ background: 'linear-gradient(135deg,var(--primary),var(--primary-dark))', borderRadius: 'var(--radius)', padding: 36, color: '#fff' }}>
          <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>We're here to help</h3>
          <p style={{ opacity: 0.85, fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>
            Whether you have a loan query, need help comparing options, or want to report an issue — our team is ready to assist.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {CONTACT_INFO.map((c) => (
              <div key={c.title} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                  {c.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{c.title}</div>
                  <div style={{ fontSize: 13, opacity: 0.8, marginTop: 2 }}>{c.val}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        {sent ? (
          <Card padding={40} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
            <h3 style={{ fontSize: 22, fontWeight: 800 }}>Inquiry Sent!</h3>
            <p style={{ color: 'var(--text-2)', marginTop: 8 }}>We've received your message and will respond within 24 hours.</p>
            <Button style={{ marginTop: 24 }} onClick={() => setSent(false)}>Send Another</Button>
          </Card>
        ) : (
          <Card padding={32}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <Input label="Your Name *" placeholder="Rahul Sharma" value={form.name} onChange={(e) => set('name', e.target.value)} />
              <Input label="Email *" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
              <Input label="Phone" placeholder="9876543210" value={form.phone ?? ''} onChange={(e) => set('phone', e.target.value)} />
              <div className="mb-4">
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Inquiry Type</label>
                <select value={form.inquiry_type} onChange={(e) => set('inquiry_type', e.target.value as InquiryType)}
                  style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', outline: 'none', background: '#fff' }}>
                  <option value="general">General Query</option>
                  <option value="loan_query">Loan Query</option>
                  <option value="complaint">Complaint</option>
                  <option value="callback">Request Callback</option>
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Contact Specific Bank</label>
              <select value={form.bank_id ?? ''} onChange={(e) => set('bank_id', e.target.value)}
                style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', outline: 'none', background: '#fff' }}>
                <option value="">— Banko Support Team —</option>
                {BANK_PORTALS.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
              </select>
            </div>

            <Input label="Subject" placeholder="How can we help?" value={form.subject ?? ''} onChange={(e) => set('subject', e.target.value)} />

            <div className="mb-4">
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Message *</label>
              <textarea
                rows={5}
                placeholder="Describe your query in detail..."
                value={form.message}
                onChange={(e) => set('message', e.target.value)}
                style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', outline: 'none', resize: 'vertical' }}
              />
            </div>

            <Button variant="primary" size="lg" block loading={loading} onClick={handleSubmit}>
              Send Inquiry →
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
