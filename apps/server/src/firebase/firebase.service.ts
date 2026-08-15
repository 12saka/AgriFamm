import { Injectable, Logger } from '@nestjs/common';
import { initializeApp, cert, getApps, App } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

@Injectable()
export class FirebaseService {
  private readonly logger = new Logger(FirebaseService.name);
  private app: App | null = null;

  constructor() {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY
      ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      : undefined;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;

    if (projectId && privateKey && clientEmail) {
      try {
        if (getApps().length === 0) {
          this.app = initializeApp({
            credential: cert({
              projectId,
              privateKey,
              clientEmail,
            }),
          });
        } else {
          this.app = getApps()[0];
        }
      } catch (e) {
        this.logger.warn('Firebase Admin init error or already initialized');
      }
    } else {
      this.logger.warn('Firebase credentials not set. FCM push notifications will log to console.');
    }
  }

  async sendPushNotification(
    fcmToken: string,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<boolean> {
    if (!this.app) {
      this.logger.log(`[STUB PUSH] Token: ${fcmToken} | Title: ${title} | Body: ${body}`);
      return true;
    }

    try {
      await getMessaging(this.app).send({
        token: fcmToken,
        notification: { title, body },
        data,
      });
      return true;
    } catch (error) {
      this.logger.error(`Failed to send push notification to ${fcmToken}:`, error);
      return false;
    }
  }
}
