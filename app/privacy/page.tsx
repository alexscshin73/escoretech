import type { Metadata } from "next";
import PrivacyNotice from "../components/PrivacyNotice";

export const metadata: Metadata = {
  title: "Aviso de privacidad | S.CoreTech",
};

export default function Page() {
  return <PrivacyNotice />;
}
