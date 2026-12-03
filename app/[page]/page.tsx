import type { Metadata } from 'next';
import { StructuredData } from '../../components/structured-data';
import { type PageName, missingPageMetadata, pageMetadata, pageStructuredData } from '../../lib/seo';
import { notFound } from 'next/navigation';
import { Prototype } from '../../components/prototype';
import { ReferencePage } from '../../components/reference';
import reference from '../../lib/reference.json';

export function generateStaticParams() {
  return Object.keys(reference.pages).map((page) => ({ page }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ page: string }> },
): Promise<Metadata> {
  const { page } = await params;
  return page in reference.pages ? pageMetadata(page as PageName) : missingPageMetadata;
}

export default async function Page({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (!(page in reference.pages)) notFound();
  const name = page as PageName;
  return (
    <>
      <StructuredData data={pageStructuredData(name)} />
      {name === 'prototype' ? <Prototype /> : <ReferencePage name={name} />}
    </>
  );
}
