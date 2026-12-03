'use server';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { z } from 'zod';
import { db } from '../lib/db';
import { sendThankYouEmail } from '../lib/mailer';
import { getSiteData } from '../lib/site-data';

const joinInput = z.object({
  email: z.email().max(254).transform((value) => value.trim().toLowerCase()),
  website: z.string().max(200).optional(),
});
export type JoinState = {
  status: 'idle' | 'sent' | 'invalid' | 'closed' | 'rate_limited' | 'email_failed' | 'unavailable';
};
export async function loadSite() {
  return getSiteData();
}
async function allowMail(email: string) {
  const requestHeaders = await headers();
  const ip = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const window = Math.floor(Date.now() / 600000);
  const salt = process.env.RATE_LIMIT_SECRET || 'hub-liquid-glass-development';
  for (const value of [ip, email]) {
    const key = createHash('sha256').update(`${salt}:${value}:${window}`).digest('hex');
    const row = await db().requestLimit.upsert({
      where: { key },
      create: { key, expiresAt: new Date((window + 1) * 600000) },
      update: { count: { increment: 1 } },
    });
    if (row.count > 5) return false;
  }
  return true;
}
export async function joinWaitlist(_previous: JoinState, form: FormData): Promise<JoinState> {
  const input = joinInput.safeParse({
    email: form.get('email'),
    website: form.get('website') || undefined,
  });
  if (!input.success || input.data.website) return { status: 'invalid' };
  try {
    const site = await getSiteData();
    if (!site.stats) return { status: 'unavailable' };
    if (!site.stats.waitlist.open) return { status: 'closed' };
    if (!(await allowMail(input.data.email))) return { status: 'rate_limited' };
    await db().waitlistEntry.upsert({
      where: { email: input.data.email },
      create: { email: input.data.email, confirmedAt: new Date() },
      update: { confirmedAt: new Date() },
    });
    try {
      await sendThankYouEmail(input.data.email);
    } catch {
      return { status: 'email_failed' };
    }
    return { status: 'sent' };
  } catch {
    return { status: 'unavailable' };
  }
}
