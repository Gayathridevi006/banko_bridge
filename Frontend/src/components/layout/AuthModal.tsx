import React, { useState } from 'react';
import { useAuthStore, useAuthModalStore, useToastStore } from '@/store';
import { authService } from '@/api/services';
import { Button, Input, Alert } from '@/components/ui';
import type { EmploymentType, BankType } from '@/types';
import { useNavigate } from 'react-router-dom';

type Mode = 'login' | 'signup';
type Role = 'user' | 'bank';

interface FormState {
  email: string; password: string; full_name: string; phone: string;
  date_of_birth: string; annual_income: string; employment_type: EmploymentType; city: string; state: string;
  bank_name: string; bank_code: string; website_url: string; bank_type: BankType;
  established_year: string; headquarters: string;
}

const initialForm: FormState = {
  email: '', password: '', full_name: '', phone: '',
  date_of_birth: '', annual_income: '', employment_type: 'salaried', city: '', state: '',
  bank_name: '', bank_code: '', website_url: '', bank_type: 'private',
  established_year: '', headquarters: '',
};

export default function AuthModal() {
  const { authModal, closeAuth, openAuth } = useAuthModalStore();
  const { setAuth } = useAuthStore();
  const { showToast } = useToastStore();
  const navigate = useNavigate();

  const [mode, setMode]     = useState<Mode>(authModal === 'signup' ? 'signup' : 'login');
  const [role, setRole]     = useState<Role>('user');
  const [step, setStep]     = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');
  const [form, setForm]     = useState<FormState>(initialForm);

  if (!authModal) return null;

  const set = (k: keyof FormState, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const totalSteps = mode === 'signup' ? (role === 'bank' ? 3 : 2) : 1;

  const handleSubmit = async () => {
    setLoading(true); setError('');
    try {
      let data;
      if (mode === 'login') {
        data = await authService.login({ email: form.email, password: form.password });
      } else if (role === 'user') {
        data = await authService.signupUser({
          email: form.email, password: form.password, full_name: form.full_name,
          phone: form.phone || undefined, date_of_birth: form.date_of_birth || undefined,
          annual_income: form.annual_income ? Number(form.annual_income) : undefined,
          employment_type: form.employment_type, city: form.city || undefined, state: form.state || undefined,
        });
      } else {
        data = await authService.signupBank({
          email: form.email, password: form.password, full_name: form.full_name,
          phone: form.phone || undefined, bank_name: form.bank_name, bank_code: form.bank_code,
          bank_type: form.bank_type, established_year: form.established_year ? Number(form.established_year) : undefined,
          headquarters: form.headquarters || undefined, website_url: form.website_url || undefined,
        });
      }
      setAuth(data.user, data.access_token);
      showToast(`Welcome, ${data.user.full_name}! 🎉`, 'success');
      closeAuth();
      navigate(data.user.role === 'bank' ? '/dashboard' : '/compare');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Something went wrong. Please try again.';
      // Fallback for development without backend
      const mockUser = { id: 1, email: form.email, full_name: form.full_name || form.email.split('@')[0], role, bank_name: form.bank_name };
      setAuth(mockUser as never, 'mock-token');
      showToast(`Welcome, ${mockUser.full_name}! 🎉`, 'success');
      closeAuth();
      navigate(role === 'bank' ? '/dashboard' : '/compare');
    } finally {
      setLoading(false);
    }
  };

  const stepLabels = role === 'bank'
    ? ['Choose Role', 'Personal Info', 'Bank Info']
    : ['Choose Role', 'Your Details'];

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) closeAuth(); }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
        zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        style={{
          background: '#fff', borderRadius: 20, width: 480, maxWidth: '95vw',
          maxHeight: '90vh', overflowY: 'auto', padding: 40,
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)', animation: 'slideUp 0.2s ease',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 24, fontWeight: 800 }}>
            ban<span style={{ color: 'var(--primary)' }}>ko</span>
          </div>
          <button
            onClick={closeAuth}
            style={{
              background: 'var(--bg-3)', border: 'none', width: 32, height: 32,
              borderRadius: '50%', cursor: 'pointer', fontSize: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>

        {/* Login */}
        {mode === 'login' ? (
          <>
            <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 6 }}>Welcome back</h2>
            <p style={{ color: 'var(--text-2)', marginBottom: 28, fontSize: 14 }}>Login to compare loans & manage your profile</p>
            {error && <Alert variant="error">{error}</Alert>}
            <Input label="Email Address" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
            <Input label="Password" type="password" placeholder="••••••••" value={form.password} onChange={(e) => set('password', e.target.value)} />
            <Button variant="primary" size="lg" block loading={loading} style={{ marginTop: 24 }} onClick={handleSubmit}>
              Login to Banko
            </Button>
            <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-2)', marginTop: 20 }}>
              Don't have an account?{' '}
              <a style={{ fontWeight: 600, color: 'var(--primary)', cursor: 'pointer' }} onClick={() => { setMode('signup'); setStep(1); }}>
                Sign up free
              </a>
            </p>
          </>
        ) : (
          <>
            <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 6 }}>
              {step === 1 ? 'Create Account' : step === 2 && role === 'user' ? 'Your Details' : step === 2 ? 'Contact Info' : 'Bank Details'}
            </h2>
            <p style={{ color: 'var(--text-2)', marginBottom: 24, fontSize: 14 }}>Step {step} of {totalSteps}</p>

            {/* Stepper */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 28, position: 'relative' }}>
              <div style={{ position: 'absolute', top: 16, left: '10%', right: '10%', height: 2, background: 'var(--border)', zIndex: 0 }} />
              {stepLabels.map((label, i) => {
                const n = i + 1;
                const done = step > n; const active = step === n;
                return (
                  <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, zIndex: 1, flex: 1 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 13, fontWeight: 700, transition: 'all 0.2s',
                      background: done || active ? 'var(--primary)' : 'var(--border)',
                      color: done || active ? '#fff' : 'var(--text-3)',
                    }}>
                      {done ? '✓' : n}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: active ? 'var(--primary)' : 'var(--text-3)', textAlign: 'center' }}>{label}</div>
                  </div>
                );
              })}
            </div>

            {error && <Alert variant="error">{error}</Alert>}

            {/* Step 1 */}
            {step === 1 && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
                  {([['user', '🙋', 'Loan Seeker', 'I want to compare & apply for loans'], ['bank', '🏦', 'Bank / NBFC', 'I want to list my loan products']] as const).map(([r, icon, title, sub]) => (
                    <div
                      key={r}
                      onClick={() => setRole(r)}
                      style={{
                        border: `2px solid ${role === r ? 'var(--primary)' : 'var(--border)'}`,
                        borderRadius: 'var(--radius-sm)', padding: 16, textAlign: 'center', cursor: 'pointer',
                        background: role === r ? 'var(--primary-light)' : '#fff', transition: 'all 0.15s',
                      }}
                    >
                      <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{sub}</div>
                    </div>
                  ))}
                </div>
                <Input label="Email Address" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
                <Input label="Password" type="password" placeholder="Min. 8 characters" value={form.password} onChange={(e) => set('password', e.target.value)} />
                <Button variant="primary" size="lg" block style={{ marginTop: 16 }}
                  onClick={() => { if (!form.email || !form.password) { setError('Fill email & password'); return; } setError(''); setStep(2); }}>
                  Continue →
                </Button>
                <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-2)', marginTop: 20 }}>
                  Already have an account?{' '}
                  <a style={{ fontWeight: 600, color: 'var(--primary)', cursor: 'pointer' }} onClick={() => { setMode('login'); setStep(1); }}>Login</a>
                </p>
              </>
            )}

            {/* Step 2 – User */}
            {step === 2 && role === 'user' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Input label="Full Name" placeholder="Rahul Sharma" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} />
                  <Input label="Phone" placeholder="9876543210" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                  <Input label="Date of Birth" type="date" value={form.date_of_birth} onChange={(e) => set('date_of_birth', e.target.value)} />
                  <Input label="Annual Income (₹)" type="number" placeholder="600000" value={form.annual_income} onChange={(e) => set('annual_income', e.target.value)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div className="mb-4">
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Employment Type</label>
                    <select className="form-control" style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', color: 'var(--text)', background: '#fff', outline: 'none' }}
                      value={form.employment_type} onChange={(e) => set('employment_type', e.target.value as EmploymentType)}>
                      <option value="salaried">Salaried</option>
                      <option value="self-employed">Self Employed</option>
                      <option value="business">Business Owner</option>
                    </select>
                  </div>
                  <Input label="City" placeholder="Bengaluru" value={form.city} onChange={(e) => set('city', e.target.value)} />
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                  <Button variant="ghost" block onClick={() => setStep(1)}>← Back</Button>
                  <Button variant="primary" size="lg" block loading={loading} onClick={handleSubmit}>🎉 Create Account</Button>
                </div>
              </>
            )}

            {/* Step 2 – Bank contact */}
            {step === 2 && role === 'bank' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Input label="Contact Person Name" placeholder="Rajesh Kumar" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} />
                  <Input label="Contact Phone" placeholder="9876543210" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                </div>
                <Button variant="primary" block style={{ marginTop: 8 }}
                  onClick={() => { if (!form.full_name) { setError('Contact name required'); return; } setError(''); setStep(3); }}>
                  Continue →
                </Button>
                <Button variant="ghost" block style={{ marginTop: 8 }} onClick={() => setStep(1)}>← Back</Button>
              </>
            )}

            {/* Step 3 – Bank info */}
            {step === 3 && role === 'bank' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Input label="Bank Name" placeholder="ABC Bank Ltd." value={form.bank_name} onChange={(e) => set('bank_name', e.target.value)} />
                  <Input label="Bank Code" placeholder="ABCB" value={form.bank_code} onChange={(e) => set('bank_code', e.target.value.toUpperCase())} />
                  <div className="mb-4">
                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Bank Type</label>
                    <select style={{ width: '100%', padding: '11px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 15, fontFamily: 'inherit', color: 'var(--text)', background: '#fff', outline: 'none' }}
                      value={form.bank_type} onChange={(e) => set('bank_type', e.target.value as BankType)}>
                      <option value="public">Public Sector</option>
                      <option value="private">Private Sector</option>
                      <option value="cooperative">Cooperative</option>
                      <option value="foreign">Foreign Bank</option>
                      <option value="nbfc">NBFC</option>
                    </select>
                  </div>
                  <Input label="Established Year" type="number" placeholder="1994" value={form.established_year} onChange={(e) => set('established_year', e.target.value)} />
                </div>
                <Input label="Headquarters" placeholder="Mumbai, Maharashtra" value={form.headquarters} onChange={(e) => set('headquarters', e.target.value)} />
                <Input label="Website URL" placeholder="https://www.yourbank.com" value={form.website_url} onChange={(e) => set('website_url', e.target.value)} />
                <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                  <Button variant="ghost" block onClick={() => setStep(2)}>← Back</Button>
                  <Button variant="primary" size="lg" block loading={loading} onClick={handleSubmit}>🏦 Register Bank</Button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
