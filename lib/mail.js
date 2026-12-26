import nodemailer from 'nodemailer';

export function mailTransport() {
  return nodemailer.createTransport({
    host: 'smtp.hostinger.com',
    port: 465,
    secure: true,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD },
  });
}

// Only a connection failure before the SMTP conversation is safe to retry.
// Once the server may have received DATA, repeating it could send two emails.
export async function deliver(transport, mail) {
  try {
    return await transport().sendMail(mail);
  } catch (error) {
    if (
      error.command !== 'CONN' ||
      !['ECONNECTION', 'ETIMEDOUT', 'EDNS'].includes(error.code)
    )
      throw error;
    return transport().sendMail(mail);
  }
}
