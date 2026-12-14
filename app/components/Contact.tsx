"use client";

import styles from "./Contact.module.css";
import { useState } from "react";
import { Mail, Send } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

const inquiryCopy = {
  ko: {
    sending: "전송 중…", sent: "담당자에게 문의를 발송하고, 고객님께 확인 이메일을 보냈습니다.", failed: "메일 발송을 완료하지 못했습니다. 입력 내용은 유지됩니다. 잠시 후 다시 시도하거나 위 이메일 주소로 문의해주세요.", limited: "잠시 후 다시 시도해주세요. 반복 전송이 제한되었습니다.",
    receiptFailed: "담당자에게 문의는 발송되었습니다. 고객 확인 이메일은 보내지 못했습니다. 문의를 다시 제출하실 필요는 없습니다.",
    title: "문의", sales: "도입 문의", support: "A/S 문의",
    salesName: "성함/회사명", supportName: "가입 업체명", email: "보내는 분 이메일",
    salesMessage: "궁금하신 내용을 자유롭게 적어주세요.",
    supportMessage: "장애 또는 문의하실 내용을 적어주세요.",
    tracker: "(이슈 트래커를 먼저 확인해주세요.)",
    reply: "회신을 원할 경우 연락처를 정확하게 입력해주세요.",
    notice: "ESCORETECH는 문의 접수 및 답변을 위해 이름, 이메일과 문의 내용을 처리합니다.",
    privacy: "개인정보처리방침", newTab: "새 탭에서 열림",
  },
  es: {
    sending: "Enviando…", sent: "Enviamos tu consulta al equipo y una confirmación a tu correo.", failed: "No pudimos completar el envío. Tu mensaje se conserva. Inténtalo más tarde o escríbenos al correo indicado arriba.", limited: "Espera un momento antes de volver a enviar.",
    receiptFailed: "Tu consulta fue enviada al equipo, pero no pudimos enviar la confirmación. No necesitas reenviar la consulta.",
    title: "Contacto", sales: "Consulta comercial", support: "Soporte técnico",
    salesName: "Nombre / Empresa", supportName: "Empresa registrada", email: "Tu correo electrónico",
    salesMessage: "Cuéntanos qué te gustaría saber.",
    supportMessage: "Describe el problema o tu consulta.",
    tracker: "(Consulta primero el seguimiento de incidencias.)",
    reply: "Si deseas una respuesta, verifica que tus datos de contacto sean correctos.",
    notice: "ESCORETECH trata su nombre, correo electrónico y mensaje para recibir y responder a su consulta.",
    privacy: "Aviso de Privacidad", newTab: "Se abre en una pestaña nueva",
  },
  en: {
    sending: "Sending…", sent: "Your inquiry was sent to our team, and a confirmation was sent to your email.", failed: "We could not complete delivery. Your message is preserved. Try again later or use the email address above.", limited: "Please wait before sending another inquiry.",
    receiptFailed: "Your inquiry was sent to our team, but the confirmation email could not be sent. You do not need to submit again.",
    title: "Contact", sales: "Sales inquiry", support: "Technical support",
    salesName: "Name / Company", supportName: "Registered company name", email: "Your email address",
    salesMessage: "Let us know what you would like to know.",
    supportMessage: "Describe the issue or your question.",
    tracker: "(Please check the issue tracker first.)",
    reply: "For a reply, please provide accurate contact details.",
    notice: "ESCORETECH processes your name, email address and message to receive and respond to your inquiry.",
    privacy: "Privacy Policy", newTab: "Opens in a new tab",
  },
};

function InquiryForm({ kind }: { kind: "sales" | "support" }) {
  const { t, locale } = useLanguage();
  const copy = inquiryCopy[locale];
  const c = t.contact;
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "limited" | "receiptFailed">("idle");
  const recipient = kind === "sales" ? "sales@escoretech.com.mx" : "cs@escoretech.com.mx";
  const title = copy[kind];
  const namePlaceholder = kind === "sales" ? copy.salesName : copy.supportName;
  const messageHint = kind === "sales" ? copy.salesMessage : `${copy.supportMessage}\n${copy.tracker}`;
  const fieldClass = "w-full px-4 py-3 rounded-xl border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#4A6FA5]/30 focus:border-[#4A6FA5] text-gray-900";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const website = new FormData(e.currentTarget).get("website") || "";
    setStatus("sending");
    try {
      const response = await fetch("/api/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, ...form, website, locale }),
      });
      const result = await response.json();
      if (!response.ok || result.sent !== true) {
        setStatus(response.status === 429 ? "limited" : "error");
        return;
      }
      setStatus(result.confirmationSent === false ? "receiptFailed" : "sent");
      setForm({ name: "", email: "", message: "" });
    } catch { setStatus("error"); }
  }

  return (
    <section id={`contact-${kind}`} aria-labelledby={`${kind}-title`} className={styles.panel}>
    <article className={styles.card}>
      <h2 id={`${kind}-title`} className="text-2xl sm:text-3xl font-bold text-[#233672]">{title}</h2>
      <a href={`mailto:${recipient}`} className="mt-2 mb-5 inline-flex items-center gap-2 text-[#4A6FA5] hover:text-[#C0556A] break-all">
        <Mail size={18} className="shrink-0" />{recipient}
      </a>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div hidden aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <div className={styles.fields}>
        <div>
          <label htmlFor={`${kind}-name`} className="block text-sm font-medium text-gray-700 mb-2">{c.nameLabel}</label>
          <input id={`${kind}-name`} name="name" maxLength={120} autoComplete={kind === "sales" ? "name" : "organization"} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={namePlaceholder} className={fieldClass} />
        </div>
        <div>
          <label htmlFor={`${kind}-email`} className="block text-sm font-medium text-gray-700 mb-2">{c.emailFieldLabel}</label>
          <input id={`${kind}-email`} name="email" maxLength={254} autoComplete="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={copy.email} className={fieldClass} />
        </div>
        </div>
        <div>
          <label htmlFor={`${kind}-message`} className="block text-sm font-medium text-gray-700 mb-2">{c.messageLabel}</label>
          <textarea id={`${kind}-message`} name="message" maxLength={5000} required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder={messageHint} aria-describedby={`${kind}-reply`} className={`${fieldClass} ${styles.message} resize-y`} />
          <p id={`${kind}-reply`} className="mt-2 text-sm text-gray-600">{copy.reply}</p>
        </div>
        <button type="submit" disabled={status === "sending"} className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#C0556A] text-white font-semibold hover:bg-[#A8445A] transition-colors disabled:opacity-60 disabled:cursor-wait">
          <Send size={18} />{status === "sending" ? copy.sending : c.submit}
        </button>
        {status === "receiptFailed" && <p role="status" className="text-sm text-[#233672]">{copy.receiptFailed}</p>}
        {status === "sent" && <p role="status" className="text-sm font-semibold text-[#233672]">{copy.sent}</p>}
        {(status === "error" || status === "limited") && <p role="alert" className="text-sm text-red-700">{status === "limited" ? copy.limited : copy.failed}</p>}
      </form>
      <div className={styles.privacy}>
        <p>{copy.notice}</p>
        <a href="/privacy/" target="_blank" rel="noopener noreferrer" className="font-medium text-[#4A6FA5] underline underline-offset-4 hover:text-[#233672]">
          {copy.privacy}<span className="sr-only"> ({copy.newTab})</span>
        </a>
      </div>
    </article>
    </section>
  );
}

export default function Contact({ standalone = false }: { standalone?: boolean }) {
  const { locale } = useLanguage();
  const copy = inquiryCopy[locale];
  const Heading = standalone ? "h1" : "h2";
  return (
    <div id="contacto" className={styles.pages}>
      <Heading className="sr-only">{copy.title}</Heading>
      <InquiryForm kind="sales" />
      <InquiryForm kind="support" />
    </div>
  );
}
