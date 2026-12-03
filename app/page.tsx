import { ReferencePage } from '../components/reference';
import { StructuredData } from '../components/structured-data';
import { pageStructuredData } from '../lib/seo';
export default function Page() {
  return (
    <>
      <StructuredData data={pageStructuredData('landing')} />
      <ReferencePage name="landing" />
    </>
  );
}
