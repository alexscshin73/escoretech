import { notFound, redirect } from 'next/navigation';
import { referenceCategories } from '../../data/referenceCategories';

export function generateStaticParams() {
  return referenceCategories.map(({ slug }) => ({ category: slug }));
}
export const dynamicParams = false;
export default async function Page({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!referenceCategories.some(item => item.slug === category)) notFound();
  redirect("/references/");
}
