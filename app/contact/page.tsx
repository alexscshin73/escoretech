import type { Metadata } from "next";
import Contact from "../components/Contact";
import FAQ from "../components/FAQ";

export const metadata: Metadata = { title: "Contacto | S.CoreTech", openGraph: { title: "Contacto | S.CoreTech", url: "https://escoretech.com.mx/contact/" } };

export default function Page() {
  return <><Contact standalone /><FAQ /></>;
}
