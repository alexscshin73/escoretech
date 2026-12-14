import TypographyScope from "../components/TypographyScope";
import type { Metadata } from "next";
import KiwiDetail from "../components/KiwiDetail";

export const metadata: Metadata = { title: "Soluciones | S.CoreTech" };

export default function Page() {
  return <TypographyScope><section id="kiwi"><KiwiDetail /></section></TypographyScope>;
}
