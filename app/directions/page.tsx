import type { Metadata } from "next";
import Directions from "../components/Directions";

export const metadata: Metadata = {
  title: "Cómo llegar | S.CoreTech",
  openGraph: { title: "Cómo llegar | S.CoreTech", url: "https://escoretech.com.mx/directions/" },
};

export default function Page() {
  return <Directions />;
}
