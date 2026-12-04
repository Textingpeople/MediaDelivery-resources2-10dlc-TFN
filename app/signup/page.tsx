'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import SiteNav from '@/components/SiteNav';
import SiteFooter from '@/components/SiteFooter';
import DetailsFields from '@/components/signup/DetailsFields';
import ConsentFields from '@/components/signup/ConsentFields';
import ThankYou from '@/components/signup/ThankYou';
import { DEMO_COMPANY_ID } from '@/lib/siteConfig';
import { NAVY, SKY, BG, BORDER, TEXT, MUTED, inputStyle, labelStyle } from '@/lib/theme';

type Step = 'form' | 'done';

const PHONE_ERROR = 'Enter a valid mobile number to receive texts.';
const COMPANY_ID_ERROR = "We couldn't find that Company ID. Check with your HR team.";

// Accepts 10 digits, or 11 digits with a leading US country code "1"
function isValidMobile(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return digits.length === 10 || (digits.length === 11 && digits.startsWith('1'));
}

export default function SignupPage() {
  const [step, setStep] = useState<Step>('form');
  const [companyIdError, setCompanyIdError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const companyIdRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    companyId: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    smsTransactional: false,
    smsPromotional: false,
    termsAccepted: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, type, checked, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (phoneError && (name === 'phone' || name.startsWith('sms'))) {
      setPhoneError('');
    }
    if (companyIdError && name === 'companyId') {
      setCompanyIdError('');
    }
  };

  // Front-end only: nothing is sent anywhere and there is no redirect to /verify.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.companyId.trim() !== DEMO_COMPANY_ID) {
      setCompanyIdError(COMPANY_ID_ERROR);
      companyIdRef.current?.focus();
      companyIdRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setCompanyIdError('');

    const wantsTexts = formData.smsTransactional || formData.smsPromotional;

    // Phone is required only when an SMS box is checked
    if (wantsTexts && !isValidMobile(formData.phone)) {
      setPhoneError(PHONE_ERROR);
      return;
    }

    if (!formData.termsAccepted) return;

    setPhoneError('');
    setStep('done');
  };

  return (
    <div className="min-h-screen" style={{ background: BG, color: TEXT }}>
      <SiteNav />

      <section className="py-12" style={{ background: '#fff', borderBottom: `1px solid ${BORDER}` }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3" style={{ color: NAVY, fontFamily: 'Georgia, serif' }}>
            Create your TaskBridge account
          </h1>
          <p className="text-lg" style={{ color: MUTED }}>Your employer provides your Company ID.</p>
        </div>
      </section>

      <section className="max-w-2xl mx-auto px-4 py-10 pb-20">
        <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: `1px solid ${BORDER}`, boxShadow: '0 4px 24px rgba(15,23,42,0.08)' }}>
          <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${NAVY}, ${SKY})` }} />
          <div className="p-6 sm:p-10">
            {step === 'form' && (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold mb-1" style={{ color: NAVY }}>Your details</h2>
                  <p className="text-sm" style={{ color: MUTED }}>Enter the Company ID from your employer, your details, and choose your text preferences.</p>
                </div>

                <div>
                  <label htmlFor="companyId" className="block mb-1.5" style={labelStyle}>Company ID</label>
                  <input
                    ref={companyIdRef}
                    id="companyId"
                    name="companyId"
                    type="text"
                    required
                    value={formData.companyId}
                    onChange={handleChange}
                    placeholder="Company ID"
                    autoComplete="off"
                    aria-describedby={companyIdError ? 'companyIdError' : undefined}
                    style={inputStyle}
                  />
                  {companyIdError && (
                    <p id="companyIdError" role="alert" className="mt-2 text-sm text-red-700">{companyIdError}</p>
                  )}
                </div>

                <DetailsFields values={formData} phoneError={phoneError} onChange={handleChange} />
                <ConsentFields
                  smsTransactional={formData.smsTransactional}
                  smsPromotional={formData.smsPromotional}
                  termsAccepted={formData.termsAccepted}
                  onChange={handleChange}
                />

                <button type="submit" className="btn-blue w-full py-4 rounded-xl text-base font-semibold">
                  Create Account
                </button>
              </form>
            )}

            {step === 'done' && <ThankYou />}

            {step === 'form' && (
              <div className="mt-8 pt-6 text-center" style={{ borderTop: `1px solid ${BORDER}` }}>
                <p className="text-sm" style={{ color: MUTED }}>
                  Already have an account?{' '}
                  <Link href="/login" className="link-blue font-semibold hover:underline">Sign in →</Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
