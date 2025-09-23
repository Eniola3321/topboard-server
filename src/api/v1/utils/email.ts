import * as nodemailer from 'nodemailer';
import config from '../../../config/config';
// import SMTPTransport from 'nodemailer/lib/smtp-transport';
interface EmailOptions {
  email: string;
  subject: string;
  message: string;
}
const sendEmail = async (options: EmailOptions) => {
  try {
    const transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      auth: {
        user: config.email.username,
        pass: config.email.password,
      },
    });

    // Verify transporter configuration
    await transporter.verify();

    const mailOptions = {
      from: config.email.from,
      to: options.email,
      subject: options.subject,
      text: options.message,
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Email sending error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown email error';
    throw new Error(`Failed to send email: ${errorMessage}`);
  }
};

export default sendEmail;
