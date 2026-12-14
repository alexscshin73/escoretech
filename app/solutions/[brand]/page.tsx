import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { translations } from "../../i18n/translations";

const products = translations.es.solutions.products;
export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((name) => ({ brand: name.toLowerCase() }));
}

type Props = { params: Promise<{ brand: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand } = await params;
  const name = products.find((product) => product.toLowerCase() === brand);
  if (!name) notFound();
  return {
    title: `${name} | S.CoreTech`,
    description: brand === "kiwi" ? "KIWI conecta pedidos, pagos y operación de tu negocio con Kiosk, POS y Admin. Explora integraciones, configuración y precios." : `Conoce ${name}, una marca de S.CoreTech. Consulta información y opciones para tu proyecto.`,
    openGraph: { title: `${name} | S.CoreTech`, url: `https://escoretech.com.mx/solutions/${brand}/` },
  };
}

export default async function Page({ params }: Props) {
  const { brand } = await params;
  const name = products.find((product) => product.toLowerCase() === brand);
  if (!name) notFound();
  redirect(`/solutions/#${brand}`);
}
