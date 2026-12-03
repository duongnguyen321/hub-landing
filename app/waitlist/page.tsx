import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Join the waitlist',
  description: 'Join the Hub waitlist for product updates and early access.',
  robots: { index: false, follow: true },
};

export default function Waitlist() {
  redirect('/#wl');
}
