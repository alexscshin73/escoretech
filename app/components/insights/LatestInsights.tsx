import { listPublished } from '@/lib/insights/store';
import LatestInsightsClient from './LatestInsightsClient';
export default async function LatestInsights() {
  const [ko,es,en] = await Promise.all(['ko','es','en'].map(async locale => (await listPublished(locale as 'ko'|'es'|'en')).slice(0,3)));
  return <LatestInsightsClient posts={{ko,es,en}}/>;
}
