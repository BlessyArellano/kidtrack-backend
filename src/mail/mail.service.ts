import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  async sendAttendanceNotification(
    to: string,
    studentName: string,
    status: string,
    date: string,
  ) {
    const statusLabel = status.charAt(0).toUpperCase() + status.slice(1);

    try {
      await this.transporter.sendMail({
        from: process.env.MAIL_FROM,
        to,
        subject: `KidTrack: ${studentName} marked ${statusLabel}`,
        html: `
          <h3>KidTrack Attendance Update</h3>
          <p>Your child <strong>${studentName}</strong> was marked
          <strong>${statusLabel}</strong> on <strong>${date}</strong>.</p>
          <p>Log in to KidTrack to view the full attendance history.</p>
        `,
      });
      this.logger.log(`Attendance email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}: ${(error as Error).message}`);
    }
  }

  async sendPasswordReset(to: string, username: string, resetLink: string) {
    try {
      await this.transporter.sendMail({
        from: process.env.MAIL_FROM,
        to,
        subject: 'KidTrack: Reset your password',
        html: `
          <h3>KidTrack Password Reset</h3>
          <p>Hello <strong>${username}</strong>, we received a request to reset your password.</p>
          <p><a href="${resetLink}">Click here to set a new password</a></p>
          <p>This link expires in 15 minutes and can be used only once.
          If you did not ask for this, you can ignore this email.</p>
        `,
      });
      this.logger.log(`Password reset email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send reset email to ${to}: ${(error as Error).message}`);
    }
  }
}