import type { Metadata } from "next";
import References from "../components/References";

export const metadata: Metadata = { title: "Referencias | S.CoreTech", openGraph: { title: "Referencias | S.CoreTech", url: "https://escoretech.com.mx/references/" } };

export default function Page() {
  return <References standalone category="entertainment" />;
}
