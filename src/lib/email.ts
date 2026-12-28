import nodemailer from 'nodemailer';
import { siteConfig } from '@/data/siteConfig';

interface EnquiryEmailInput {
  name: string;
  phone: string;
  projectName: string | null;
  createdAt: string;
}

export async function sendEnquiryNotification(
  enquiry: EnquiryEmailInput
): Promise<{ sent: boolean; error?: string }> {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || '465');
  const secure = process.env.SMTP_SECURE !== 'false';
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const ownerEmail = process.env.OWNER_EMAIL?.trim() || siteConfig.contact.email;
  const from = process.env.SMTP_FROM?.trim() || user;

  if (!host || !user || !pass || !from || !ownerEmail) {
    return {
      sent: false,
      error: 'SMTP credentials are not configured.',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
    });

    const subject = enquiry.projectName
      ? `New Project Enquiry: ${enquiry.projectName} — ${enquiry.name}`
      : `New Website Enquiry — ${enquiry.name}`;

    const lines = [
      'New enquiry received on the Leela Realty website:',
      '',
      `Name: ${enquiry.name}`,
      `Phone: ${enquiry.phone}`,
      enquiry.projectName ? `Project: ${enquiry.projectName}` : 'Source: Contact Page / General Enquiry',
      `Received: ${enquiry.createdAt}`,
    ];

    await transporter.sendMail({
      from,
      to: ownerEmail,
      subject,
      text: lines.join('\n'),
    });

    return { sent: true };
  } catch (err) {
    console.error('SMTP notification failed (enquiry remains saved in MySQL):', err);
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'SMTP error',
    };
  }
}
