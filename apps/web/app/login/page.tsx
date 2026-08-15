'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { Button, Input, Card, useToast } from '@farmerp/ui';
import Link from 'next/link';
import { Sprout, Eye, EyeOff, Shield, Activity, Package, DollarSign, Cpu, ArrowLeft, Star } from 'lucide-react';
import styles from './login.module.css';

export default function LoginPage() {
  const toast = useToast();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '';
  const registered = searchParams.get('registered') === 'true';
  const registeredEmail = searchParams.get('email') || '';

  const { login } = useAuth();
  const [email, setEmail] = useState(registeredEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Simple validation
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const validate = () => {
    let isValid = true;
    setEmailError('');
    setPasswordError('');

    if (!email) {
      setEmailError('Email address is required');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validate()) return;

    setLoading(true);
    try {
      await login(email, password, redirectUrl || undefined);
    } catch (err: any) {
      setError(err.message || 'Failed to sign in. Please check your credentials.');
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

      {/* LEFT PROMOTIONAL PANEL (Desktop only) */}
      <div className={styles.promoSide}>
        <div className={styles.promoOverlay} />
        <div className={styles.promoHeader}>
          <Link href="/" className={styles.logo}>
            <Sprout className="w-6 h-6 text-emerald-400" />
            <span className={styles.logoText}>AgriFamm</span>
          </Link>
        </div>

        <div className={styles.promoContent}>
          <h2 className={styles.promoTitle}>Intelligent Farm Operations, Simplified.</h2>
          <p className={styles.promoDesc}>
            Join thousands of growers digitizing crop cycles, livestock tag files, warehouse capacities, and cash flow budgets.
          </p>

          <div className={styles.benefitsList}>
            <div className={styles.benefitItem}>
              <Activity className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h4>Real-time Field Operations</h4>
                <p>Track tasks, monitor soil moisture, and guide field teams instantly.</p>
              </div>
            </div>
            <div className={styles.benefitItem}>
              <Package className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h4>Silo & Warehouse Audits</h4>
                <p>Track stock levels, monitor cooling limits, and prevent post-harvest loss.</p>
              </div>
            </div>
            <div className={styles.benefitItem}>
              <DollarSign className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h4>Cost Centers & Profit Logs</h4>
                <p>Allocate expenses to specific crop fields and cattle tags dynamically.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Small testimonial card at the bottom */}
        <div className={styles.promoTestimonial}>
          <div className={styles.testimonialStars}>
            {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />)}
          </div>
          <p className={styles.testimonialQuote}>
            "AgriFamm cut down our inventory errors by 80% and helped our crew focus on high-yield fields. Extremely secure and reliable."
          </p>
          <span className={styles.testimonialAuthor}>— Helen Adams, OakRidge Grain Farm</span>
        </div>
      </div>

      {/* RIGHT AUTHENTICATION FORM PANEL */}
      <div className={styles.formSide}>
        <Card className={styles.card}>
          {/* Logo on Mobile/Tablet */}
          <div className={styles.mobileLogoHeader}>
            <Sprout className="w-8 h-8 text-emerald-600" />
            <span className={styles.mobileLogoText}>AgriFamm</span>
          </div>

          <div className={styles.header}>
            <h1 className={styles.title}>Welcome Back</h1>
            <p className={styles.subtitle}>Enter your credentials to continue managing your farm</p>
          </div>

          {registered && (
            <div style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22C55E', padding: '12px 14px', borderRadius: '10px', border: '1px solid rgba(34, 197, 94, 0.3)', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.1rem' }}>✓</span>
              <span>Account created successfully! Please sign in with your email and password to access your enterprise dashboard.</span>
            </div>
          )}

          {error && <div className={styles.errorAlert}>{error}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <Input
              label="Email Address"
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              disabled={loading}
              error={emailError}
            />
            
            <div className={styles.passwordWrapper}>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                disabled={loading}
                error={passwordError}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={styles.passwordToggle}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4 text-emerald-600" /> : <Eye className="w-4 h-4 text-emerald-600" />}
              </button>
            </div>

            <div className={styles.formOptions}>
              <label className={styles.rememberMeLabel}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={loading}
                  className={styles.checkboxInput}
                />
                <span>Remember me</span>
              </label>
              <Link href="/forgot-password" className={styles.forgotLink}>
                Forgot Password?
              </Link>
            </div>

            <Button type="submit" disabled={loading} className={styles.submitBtn}>
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          {/* Social SSO Divider */}
          <div className={styles.divider}>
            <span>or continue with</span>
          </div>

          <div className={styles.ssoGrid}>
            <button 
              type="button" 
              onClick={() => toast.info('Google SSO integration is scheduled for production deployment!')} 
              className={styles.ssoButton}
            >
              <span>Google</span>
            </button>
            <button 
              type="button" 
              onClick={() => toast.info('Microsoft SSO integration is scheduled for production deployment!')} 
              className={styles.ssoButton}
            >
              <span>Microsoft</span>
            </button>
          </div>

          <p className={styles.footer}>
            Don't have an account?{' '}
            <Link href="/register" className={styles.link}>
              Create one
            </Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
