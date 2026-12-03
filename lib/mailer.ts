import nodemailer from 'nodemailer';

let transport: ReturnType<typeof nodemailer.createTransport> | undefined;
function getTransport() {
  if (transport) return transport;
  const user = process.env.MAILER_NAME;
  const pass = process.env.MAILER_PASS;
  if (!user || !pass) throw Error('MAILER_NAME and MAILER_PASS are required');
  transport = nodemailer.createTransport({
    host: process.env.MAILER_HOST || 'smtp.gmail.com',
    port: Number(process.env.MAILER_PORT || 465),
    secure: process.env.MAILER_SECURE !== 'false',
    auth: { user, pass },
  });
  return transport;
}
function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  };
  return value.replace(/[&<>'"]/g, (character) => entities[character] || character);
}
export async function sendThankYouEmail(to: string) {
  const from = process.env.MAILER_FROM || process.env.MAILER_NAME;
  if (!from) throw Error('MAILER_FROM or MAILER_NAME is required');
  const safeEmail = escapeHtml(to);
  const text = `Hub — Your AI, on every device.\n\nThanks for joining the Hub waitlist. We saved ${to} and will keep you posted.`;
  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#0b0f19;color:#f7f8fb;font-family:Inter,Arial,sans-serif;padding:32px 16px">
    <div style="max-width:560px;margin:0 auto;border:1px solid rgba(255,255,255,.16);border-radius:28px;padding:32px;background:linear-gradient(145deg,rgba(61,123,255,.22),rgba(255,255,255,.08));box-shadow:0 24px 70px rgba(0,0,0,.35)">
      <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 8px">
        <tr>
          <td style="vertical-align:middle;color:#f7f8fb;font-size:24px;font-weight:700;letter-spacing:-.04em">Hub</td>
        </tr>
      </table>
      <p style="margin:0 0 24px;color:#8fb1ff;font-size:14px;font-weight:600;letter-spacing:.01em">Your AI, on every device.</p>
      <h1 style="margin:0 0 14px;font-size:32px;line-height:1.1;letter-spacing:-.04em">Thanks for joining Hub.</h1>
      <p style="margin:0 0 20px;color:#cbd0dc;font-size:16px;line-height:1.6">We saved <strong style="color:#fff">${safeEmail}</strong> on the waitlist. We’ll keep you posted as Hub gets ready.</p>
      <p style="margin:24px 0 0;color:#8d95a6;font-size:12px;line-height:1.5">You’re receiving this because you submitted your email on the Hub website.</p>
    </div>
  </body>
</html>`;
  await getTransport().sendMail({
    from,
    to,
    subject: 'Thanks for joining Hub',
    text,
    html,
  });
}
