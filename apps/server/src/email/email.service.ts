import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private resend: Resend | null = null;

  constructor() {
    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      this.resend = new Resend(apiKey);
    } else {
      this.logger.warn('RESEND_API_KEY is not configured; email sending will log to console.');
    }
  }

  async sendEmail(to: string, subject: string, html: string): Promise<boolean> {
    if (!this.resend) {
      this.logger.log(`[STUB EMAIL] To: ${to} | Subject: ${subject}`);
      return true;
    }

    try {
      await this.resend.emails.send({
        from: 'AgriFamm <noreply@agrifamm.com>',
        to,
        subject,
        html,
      });
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}:`, error);
      return false;
    }
  }

  async sendWelcomeEmail(to: string, name: string): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Welcome to AgriFamm, ${name}! 🌱</h2>
        <p>Your enterprise smart farming suite is now ready.</p>
        <p>Log in to your dashboard to manage crop cycles, herd operations, storage telemetry, and financial analytics.</p>
        <br/>
        <p>Best regards,<br/>The AgriFamm Team</p>
      </div>
    `;
    return this.sendEmail(to, 'Welcome to AgriFamm!', html);
  }

  async sendPasswordResetEmail(to: string, resetToken: string): Promise<boolean> {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Password Reset Request 🔐</h2>
        <p>Click the link below to reset your AgriFamm account password:</p>
        <p><a href="${resetUrl}" style="background: #16a34a; color: white; padding: 10px 20px; border-radius: 6px; text-decoration: none;">Reset Password</a></p>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `;
    return this.sendEmail(to, 'AgriFamm Password Reset', html);
  }
}
