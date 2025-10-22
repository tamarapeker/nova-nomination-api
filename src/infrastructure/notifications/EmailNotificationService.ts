import * as nodemailer from "nodemailer";
import { NotificationService } from "../../domain/services/NotificationService";

export class EmailNotificationService implements NotificationService {
  private transporter: nodemailer.Transporter;

  private constructor(transporter: nodemailer.Transporter) {
    this.transporter = transporter;
  }

  public static async create(): Promise<EmailNotificationService> {
    try {
      // 1. Generate trial credentials from Ethereal
      const testAccount = await nodemailer.createTestAccount();

      console.log("--- Ethereal credentials ---");
      console.log(`User: ${testAccount.user}`);
      console.log(`Pass: ${testAccount.pass}`);
      console.log("-------------------------------------------");

      // 2. Nodemailer transporter
      const transporter = nodemailer.createTransport({
        host: testAccount.smtp.host, // smtp.ethereal.email
        port: testAccount.smtp.port, // 587
        secure: testAccount.smtp.secure, // false
        auth: {
          user: testAccount.user, // generated user
          pass: testAccount.pass, // generated password
        },
      });

      console.log("Email service (Nodemailer/Ethereal) connected.");
      return new EmailNotificationService(transporter);
    } catch (error) {
      console.error("Error connecting to Ethereal:", error);
      throw error;
    }
  }

  public async sendRejectionEmail(
    referrerEmail: string,
    referredEmail: string
  ): Promise<void> {
    const mailOptions = {
      from:
        process.env.MAIL_FROM || '"Nova Test Network" <noreply@novatest.com>',
      to: `${referrerEmail}, ${referredEmail}`,
      subject: "Update in your nomination for Nova Test Network",
      text: this.getPlainTextBody(referrerEmail, referredEmail),
      html: this.getHtmlBody(referrerEmail, referredEmail),
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);

      console.log(`Email sent: ${info.messageId}`);

      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.log(`Preview email in: ${previewUrl}`);
    } catch (error) {
      console.error("Error sending email with Nodemailer:", error);
    }
  }

  private getPlainTextBody(
    referrerEmail: string,
    referredEmail: string
  ): string {
    return `
      Hello,

      Thanks for your interest in Nova Test Network.

      The nomination for ${referredEmail} (referral by ${referrerEmail}) has been automatically rejected because the overall talent score was less than 8.
      
      Regards,
      The Nova Test Team.
    `;
  }

  private getHtmlBody(referrerEmail: string, referredEmail: string): string {
    return `
      <p>Hello,</p>
      <p>Thanks for your interest in Nova Test Network.</p>
      <p>
        The nomination for ${referredEmail} (referral by ${referrerEmail}) has been automatically rejected 
        because the overall talent score was less than 8.
      </p>
      <p>Regards,<br>The Nova Test Team.</p>
    `;
  }
}
