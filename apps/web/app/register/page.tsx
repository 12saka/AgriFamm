'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Button, Input, Card } from '@farmerp/ui';
import Link from 'next/link';
import { Sprout, Eye, EyeOff, Shield, Activity, Package, DollarSign, ArrowLeft, Star, Check } from 'lucide-react';
import styles from './register.module.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Live password strength indicator
  const [passwordStrength, setPasswordStrength] = useState({ label: '', color: '', width: '0%' });

  useEffect(() => {
    if (!password) {
      setPasswordStrength({ label: '', color: '', width: '0%' });
      return;
    }
    let score = 0;
    if (password.length >= 6) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) {
      setPasswordStrength({ label: 'Weak', color: styles.strengthWeak, width: '33%' });
    } else if (score === 2 || score === 3) {
      setPasswordStrength({ label: 'Medium', color: styles.strengthMedium, width: '66%' });
    } else if (score >= 4) {
      setPasswordStrength({ label: 'Strong', color: styles.strengthStrong, width: '100%' });
    }
  }, [password]);

  // Form Validation check for button state
  const isEmailValid = /\S+@\S+\.\S+/.test(email);
  const isPasswordValid = password.length >= 6;
  const isConfirmMatch = password === confirmPassword;
  const isPhoneValid = phone.trim().length >= 8;
  const isFormValid = 
    firstName.trim() && 
    lastName.trim() && 
    isEmailValid && 
    isPhoneValid && 
    isPasswordValid && 
    isConfirmMatch && 
    agreeToTerms;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isFormValid) {
      setError('Please ensure all fields are filled correctly.');
      return;
    }

    setLoading(true);
    const fullName = `${firstName.trim()} ${lastName.trim()}`;
    try {
      await register(email, password, fullName);
    } catch (err: any) {
      setError(err.message || 'Failed to create account. Please try again.');
      setLoading(false);
    }
  };

  return (
    <main className={styles.main}>
      {/* Back to Home Link */}
      <Link href="/" className={styles.backHomeLink}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        <span>Back to Home</span>
      </Link>

      {/* LEFT PROMOTIONAL PANEL */}
      <div className={styles.promoSide}>
        <div className={styles.promoOverlay} />
        <div className={styles.promoHeader}>
          <Link href="/" className={styles.logo}>
            <Sprout className="w-6 h-6 text-emerald-400" />
            <span className={styles.logoText}>AgriFamm</span>
          </Link>
        </div>

        <div className={styles.promoContent}>
          <h2 className={styles.promoTitle}>Start Your Digital Farm Journey Today</h2>
          <p className={styles.promoDesc}>
            Access a comprehensive cloud-based farm management ecosystem. Setup your fields, track production batches, and run complete cash flow budgets in just a few minutes.
          </p>

          <div className={styles.benefitsList}>
            <div className={styles.benefitItem}>
              <Activity className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h4>Real-time Field Operations</h4>
                <p>Monitor soil health, record daily harvests, and forecast yields.</p>
              </div>
            </div>
            <div className={styles.benefitItem}>
              <Package className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h4>Traceable Silo Inventory</h4>
                <p>Batch-track feed mixes, grain dispatches, and receive low-stock reorder triggers.</p>
              </div>
            </div>
            <div className={styles.benefitItem}>
              <DollarSign className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h4>Financial Health Analytics</h4>
                <p>Identify cost leaks, run digital P&L sheets, and simplify worker payroll calculations.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Testimonial Panel */}
        <div className={styles.promoTestimonial}>
          <div className={styles.testimonialStars}>
            {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />)}
          </div>
          <p className={styles.testimonialQuote}>
            "We mapped our 200 member farms on AgriFamm in two days. Our silo coordination is fully transparent, and audits take minutes instead of weeks."
          </p>
          <span className={styles.testimonialAuthor}>— Marcus Kamau, Rift Valley Cooperatives</span>
        </div>
      </div>

      {/* RIGHT REGISTER FORM PANEL */}
      <div className={styles.formSide}>
        <Card className={styles.card}>
          {/* Mobile Logo */}
          <div className={styles.mobileLogoHeader}>
            <Sprout className="w-8 h-8 text-emerald-600" />
            <span className={styles.mobileLogoText}>AgriFamm</span>
          </div>

          <div className={styles.header}>
            <h1 className={styles.title}>Create Your Account</h1>
            <p className={styles.subtitle}>You are just a few steps away from digitizing your farm</p>
          </div>

          {error && <div className={styles.errorAlert}>{error}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.nameRow}>
              <Input
                label="First Name"
                type="text"
                placeholder="John"
                value={firstName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)}
                disabled={loading}
              />
              <Input
                label="Last Name"
                type="text"
                placeholder="Doe"
                value={lastName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)}
                disabled={loading}
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              placeholder="john.doe@example.com"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              disabled={loading}
              error={email && !isEmailValid ? 'Please enter a valid email address' : ''}
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="+254 700 000 000"
              value={phone}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)}
              disabled={loading}
              error={phone && !isPhoneValid ? 'Phone number must be at least 8 digits' : ''}
            />

            <div className={styles.passwordWrapper}>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="•••••••• (Min 6 chars)"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={styles.passwordToggle}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4 text-emerald-600" /> : <Eye className="w-4 h-4 text-emerald-600" />}
              </button>
            </div>

            {/* Live Password Strength Meter */}
            {password && (
              <div className={styles.strengthContainer}>
                <div className={styles.strengthHeader}>
                  <span>Password strength:</span>
                  <span className={styles.strengthLabel}>{passwordStrength.label}</span>
                </div>
                <div className={styles.strengthBarBg}>
                  <div 
                    className={`${styles.strengthBarFill} ${passwordStrength.color}`} 
                    style={{ width: passwordStrength.width }}
                  />
                </div>
              </div>
            )}

            <Input
              label="Confirm Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
              disabled={loading}
              error={confirmPassword && !isConfirmMatch ? 'Passwords do not match' : ''}
            />

            {/* Terms Checkbox */}
            <label className={styles.termsLabel}>
              <input
                type="checkbox"
                checked={agreeToTerms}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAgreeToTerms(e.target.checked)}
                disabled={loading}
                className={styles.checkboxInput}
              />
              <span className={styles.termsText}>
                I agree to the <Link href="/" className={styles.inlineLink}>Terms of Service</Link> and <Link href="/" className={styles.inlineLink}>Privacy Policy</Link>
              </span>
            </label>

            <Button 
              type="submit" 
              disabled={!isFormValid || loading} 
              className={styles.submitBtn}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <p className={styles.footer}>
            Already have an account?{' '}
            <Link href="/login" className={styles.link}>
              Sign In
            </Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
