import { Injectable, Logger } from '@nestjs/common';
import twilio from 'twilio';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private twilioClient: twilio.Twilio | null = null;
  private fromNumber: string = '';

  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER || '';

    if (accountSid && authToken && this.fromNumber) {
      this.twilioClient = twilio(accountSid, authToken);
    } else {
      this.logger.warn('Twilio credentials not fully set. SMS sending will log to console.');
    }
  }

  async sendSms(to: string, message: string): Promise<boolean> {
    if (!this.twilioClient) {
      this.logger.log(`[STUB SMS] To: ${to} | Message: ${message}`);
      return true;
    }

    try {
      await this.twilioClient.messages.create({
        body: message,
        from: this.fromNumber,
        to,
      });
      return true;
    } catch (error) {
      this.logger.error(`Failed to send SMS to ${to}:`, error);
      return false;
    }
  }

  async sendOtp(to: string, code: string): Promise<boolean> {
    return this.sendSms(to, `Your AgriFamm verification code is: ${code}. Valid for 10 minutes.`);
  }

  async sendAlertNotification(to: string, alertTitle: string, severity: string): Promise<boolean> {
    return this.sendSms(to, `[AgriFamm ${severity} Alert] ${alertTitle}. Check dashboard for recommended action.`);
  }

  async sendTaskDispatch(to: string, taskTitle: string, dueDate: string): Promise<boolean> {
    return this.sendSms(to, `[AgriFamm Task Assigned] ${taskTitle}. Due: ${dueDate}.`);
  }
}
