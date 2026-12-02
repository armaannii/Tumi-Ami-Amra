type SendEmailOptions = {
  to: string;
  subject: string;
  text: string;
};

/**
 * Minimal email sender for the auth flow.
 *
 * No SMTP/Resend credentials are configured yet, so messages are printed to
 * the dev console instead. Once keys land in `.env`, replace the body of
 * `sendEmail` with a real provider call — every caller (e.g. better-auth's
 * `sendResetPassword`) stays unchanged.
 */
export async function sendEmail({ to, subject, text }: SendEmailOptions) {
  const line = "─".repeat(64);

  console.log(`\n${line}\n${subject}\nTo: ${to}\n${line}\n${text}\n${line}\n`);
}
