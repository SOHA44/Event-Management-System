import { Injectable } from '@angular/core';
import emailjs from '@emailjs/browser';
import { emailConfig } from '../email.config';

export type EmailParams = {
  to_email: string;
  to_name: string;
  from_name: string;
  subject: string;
  message: string;
  event_name: string;
};

@Injectable({ providedIn: 'root' })
export class EmailService {
  // sends one email, the promise fails if EmailJS rejects it
  sendEmail(params: EmailParams): Promise<void> {
    return emailjs
      .send(emailConfig.serviceId, emailConfig.templateId, params, {
        publicKey: emailConfig.publicKey,
      })
      .then(() => undefined);
  }
}