'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sprout, ArrowLeft, KeyRound, CheckCircle2 } from 'lucide-react';
import { Button, Input, Card } from '@farmerp/ui';
import styles from './forgot-password.module.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');

    if (!email) {
      setEmailError('Please enter your registered email address.');
      return;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    // Simulate sending password reset email
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1200);
  };

  return (
    <main className={styles.main}>
      <Link href="/login" className={styles.backHomeLink}>
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Login</span>
      </Link>

      <div className={styles.container}>
        <Card className={styles.card}>
          <div className={styles.header}>
            <div className={styles.logoHeader}>
              <Sprout className="w-8 h-8 text-emerald-600" />
              <span className={styles.logoText}>AgriSmart</span>
            </div>

            <div className={styles.iconBadge}>
              <KeyRound className="w-7 h-7" />
            </div>

            <h1 className={styles.title}>Forgot Password?</h1>
            <p className={styles.subtitle}>
              No worries! Enter your account email address below and we'll send you a password reset link.
            </p>
          </div>

          {submitted ? (
            <div className={styles.successBox}>
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              <div className={styles.successTitle}>Reset Link Sent!</div>
              <p className={styles.successDesc}>
                We have sent password recovery instructions to <strong>{email}</strong>. Please check your inbox and follow the link to create a new password.
              </p>
              <Button 
                onClick={() => { setSubmitted(false); setEmail(''); }}
                className={styles.submitBtn}
                style={{ marginTop: '12px' }}
              >
                Send Another Email
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form}>
              <Input
                label="Email Address"
                type="email"
                placeholder="name@farmcompany.com"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                disabled={loading}
                error={emailError}
              />

              <Button type="submit" disabled={loading} className={styles.submitBtn}>
                {loading ? 'Sending Recovery Email...' : 'Send Reset Link'}
              </Button>
            </form>
          )}

          <p className={styles.footer}>
            Remember your password?{' '}
            <Link href="/login" className={styles.link}>
              Sign in here
            </Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
