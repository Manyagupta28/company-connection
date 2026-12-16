import nodemailer from 'nodemailer';

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  const mailer = getTransporter();
  if (!mailer) {
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[Mail Dev Fallback] To: ${to} | Subject: ${subject}\n${text || html}`);
    }
    return { mocked: true };
  }

  return mailer.sendMail({
    from: `"Company Connection" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  });
};

