import { inquiryLanguage, translateInquiry } from './translation';

export type Inquiry = { kind: 'sales' | 'support'; name: string; email: string; message: string; locale?: 'ko' | 'es' | 'en' };

export function parseInquiry(raw: unknown): Inquiry | null {
  if (!raw || typeof raw !== 'object') return null;
  const v = raw as Record<string, unknown>;
  if (v.kind !== 'sales' && v.kind !== 'support') return null;
  if (typeof v.name !== 'string' || typeof v.email !== 'string' || typeof v.message !== 'string') return null;
  const name = v.name.trim(), email = v.email.trim(), message = v.message.trim();
  if (!name || name.length > 120 || /[\r\n\x00]/.test(name)) return null;
  if (email.length > 254 || !/^[^\s@<>;,]+@[^\s@<>;,]+\.[^\s@<>;,]+$/.test(email)) return null;
  if (!message || message.length > 5000 || message.includes('\0')) return null;
  if (typeof v.website !== 'undefined' && v.website !== '') return null;
  if (v.locale !== undefined && !['ko', 'es', 'en'].includes(v.locale as string)) return null;
  return { kind: v.kind, name, email, message, ...(v.locale ? { locale: v.locale as Inquiry['locale'] } : {}) };
}

const mailCopy = {
  ko: { sales: '도입 문의', support: 'AS 문의', title: '제목', name: '이름', email: '이메일', message: '내용', confirmation: '문의 발송 확인', notice: '아래 문의를 담당자에게 이메일로 보냈습니다.', recipient: '담당자 이메일', footer: '이 메일은 자동 발송되는 확인 메일입니다. 추가 문의는 위 담당자 이메일로 보내주세요.' },
  es: { sales: 'Consulta comercial', support: 'Soporte técnico', title: 'Asunto', name: 'Nombre', email: 'Correo electrónico', message: 'Mensaje', confirmation: 'Confirmación de envío', notice: 'Hemos enviado tu consulta por correo al equipo responsable.', recipient: 'Correo del equipo', footer: 'Este correo es una confirmación automática. Para más consultas, escribe al correo del equipo indicado arriba.' },
  en: { sales: 'Sales inquiry', support: 'Technical support', title: 'Subject', name: 'Name', email: 'Email', message: 'Message', confirmation: 'Inquiry sent', notice: 'We have emailed your inquiry to the responsible team.', recipient: 'Team email', footer: 'This is an automatic confirmation. For further inquiries, contact the team email above.' },
};

export async function sendInquiry(inquiry: Inquiry, transport: typeof fetch = fetch, translate: typeof translateInquiry = translateInquiry): Promise<{ sent: true; confirmationSent: boolean }> {
  const base = process.env.CONTACT_MAIL_API_URL;
  const key = process.env.CONTACT_MAIL_API_KEY;
  if (!base || !key) throw new Error('mail_unavailable');
  const recipient = inquiry.kind === 'sales' ? 'sales@escoretech.com.mx' : 'cs@escoretech.com.mx';
  const source = inquiryLanguage(inquiry.message, inquiry.locale);
  const target = source === 'ko' ? 'es' : source === 'es' ? 'ko' : undefined;
  const copy = mailCopy[source];
  const other = target ? mailCopy[target] : undefined;
  // Finish translation before sending either email; a retry cannot duplicate a delivered inquiry.
  const translated = target ? await translate(inquiry.message, source, target) : undefined;
  if (target && (typeof translated !== 'string' || !translated.trim())) throw new Error('translation_unavailable');
  const subject = [copy[inquiry.kind], other?.[inquiry.kind]].filter(Boolean).join(' / ');
  const section = (language: keyof typeof mailCopy, message: string) => {
    const c = mailCopy[language];
    return `${c.title}: ${c[inquiry.kind]}\n${c.name}: ${inquiry.name}\n${c.email}: ${inquiry.email}\n\n${c.message}\n${message}`;
  };
  const labels = {ko: '한국어', es: 'Español', en: 'English'};
  const body = target
    ? `[Original / 원문: ${labels[source]}]\n${section(source, inquiry.message)}\n\n---\n[Traducción automática / 자동 번역: ${labels[target]}]\n${section(target, translated!)}\n\n자동 번역으로 오류가 있을 수 있습니다. / La traducción automática puede contener errores.`
    : section(source, inquiry.message);

  async function send(to: string, subject: string, body: string) {
    const response = await transport(new URL('/api/v1/notifications', base!), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': key! },
      body: JSON.stringify({ to, subject, body }),
      signal: AbortSignal.timeout(20000), redirect: 'error', cache: 'no-store',
    });
    if (!response.ok) throw new Error('mail_failed');
    const result = await response.json();
    if (result.sent !== true || result.to !== to) throw new Error('mail_failed');
  }

  await send(recipient, subject, body);
  // A failed receipt must not encourage resubmitting an already delivered inquiry.
  try {
    await send(inquiry.email, `[S.CoreTech] ${[copy.confirmation, other?.confirmation].filter(Boolean).join(" / ")}`, `${copy.notice}${other ? `\n${other.notice}` : ""}\n${copy.recipient}: ${recipient}\n\n${body}\n\n${copy.footer}${other ? `\n${other.footer}` : ""}`);
    return { sent: true, confirmationSent: true };
  } catch {
    return { sent: true, confirmationSent: false };
  }
}
