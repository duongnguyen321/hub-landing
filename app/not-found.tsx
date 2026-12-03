import Link from 'next/link';
import { missingPageMetadata } from '../lib/seo';
export const metadata = missingPageMetadata;
export default function NotFound() {
  return (
    <main className="reference-empty aurora">
      <div className="glass thick">
        <span className="orb" />
        <h1>Screen not found</h1>
        <p>Explore the complete Hub design reference.</p>
        <Link className="btn glass tint" href="/screens">
          View all screens
        </Link>
      </div>
    </main>
  );
}
