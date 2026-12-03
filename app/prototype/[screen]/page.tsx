import type { Metadata } from 'next';
import { screenMetadata } from '../../../lib/seo';
import { notFound } from 'next/navigation';
import { Prototype } from '../../../components/prototype';
import reference from '../../../lib/reference.json';
export function generateStaticParams() {
  return reference.screens.map((s) => ({ screen: s.id }));
}
export async function generateMetadata(
  { params }: { params: Promise<{ screen: string }> },
): Promise<Metadata> {
  return screenMetadata((await params).screen);
}
export default async function Screen({ params }: { params: Promise<{ screen: string }> }) {
  const { screen } = await params;
  if (!reference.screens.some((s) => s.id === screen)) notFound();
  return <Prototype initial={screen} />;
}
