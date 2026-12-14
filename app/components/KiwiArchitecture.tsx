"use client";

import Image from "next/image";
import { ArrowRight, ArrowLeftRight } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

const copy = {
  ko: { title: 'KIWI 아키텍처', summaries: ['모든 채널의 주문 통합', '매장에 필요한 주요 기능 KIWI로 통합 제공', '장소/장비 제한없는 클라우드 서비스'], channels: '주문 채널', operations: '매장 운영', cloud: 'KIWI 클라우드', channelItems: ['키오스크', '테이블 오더', 'POS', '핸드 POS', 'QR', '앱'], operationItems: ['주문', '결제', 'KDS', 'Facturación', '홀 운영', '포장', '배달'], cloudItems: ['메뉴', '재고관리', '프로모션', '보고서', '다점포', 'DB'], modules: ['KDS', 'Facturación', '배달 앱', 'CRM', 'API', 'App'], queue: '줄서기', issues: '이슈 트래커', attendance: '전자 근태기록' },
  es: { title: 'Arquitectura KIWI', summaries: ['Pedidos de todos los canales integrados', 'Funciones clave de tu tienda integradas en KIWI', 'Servicio en la nube, sin límites de lugar ni equipo'], channels: 'Canales de pedido', operations: 'Operación de tienda', cloud: 'KIWI Cloud', channelItems: ['Kiosco', 'Pedidos en mesa', 'POS', 'POS móvil', 'QR', 'App'], operationItems: ['Pedidos', 'Pagos', 'KDS', 'Facturación', 'Salón', 'Para llevar', 'Entrega'], cloudItems: ['Menú', 'Inventario', 'Promociones', 'Reportes', 'Multisucursal', 'Base de datos'], modules: ['KDS', 'Facturación', 'Entrega', 'CRM', 'API', 'App'], queue: 'Filas', issues: 'Incidencias', attendance: 'Asistencia' },
  en: { title: 'KIWI architecture', summaries: ['Unified orders from every channel', 'Key store features integrated in KIWI', 'Cloud service without location or hardware limits'], channels: 'Order channels', operations: 'Store operations', cloud: 'KIWI Cloud', channelItems: ['Kiosk', 'Table order', 'POS', 'Handheld POS', 'QR', 'App'], operationItems: ['Orders', 'Payments', 'KDS', 'Invoicing', 'Dine-in', 'Takeaway', 'Delivery'], cloudItems: ['Menu', 'Inventory', 'Promotions', 'Reports', 'Multi-store', 'Database'], modules: ['KDS', 'Invoicing', 'Delivery', 'CRM', 'API', 'App'], queue: 'Queue', issues: 'Issues', attendance: 'Attendance' },
};
const channelIcons = ['kiosk', 'table-order', 'pos', 'hand-pos', 'qr', 'app'];
const operationIcons = ['order', 'payment', 'kds', 'factura', 'dinein', 'takeaway', 'delivery'];
const cloudIcons = ['menu', 'stock', 'promotion', 'analysis', 'stores', 'database'];
const moduleIcons = ['kds', 'factura', 'delivery', 'crm', 'api', 'app'];

function OriginalIcon({ name, size = 36 }: { name: string; size?: number }) {
  const iconWidth = name === "kds" ? 72 : name === "queue" ? 52 : size;
  const iconHeight = name === "kds" || name === "factura" ? 49 : name === "queue" ? 40 : size;
  return <Image src={`/solutions/kiwi/icons/${name}.${["table-order", "hand-pos", "fingerprint", "face-recognition", "kds"].includes(name) ? "svg" : "png"}`} alt="" width={iconWidth} height={iconHeight} className={`shrink-0 object-contain${name === "factura" ? " mix-blend-multiply" : ""}`} style={{ width: iconWidth, height: iconHeight }} />;
}

export default function KiwiArchitecture() {
  const { locale } = useLanguage();
  const c = copy[locale];
  const compactLabel = locale === 'ko'
    ? 'w-full max-w-full px-0.5 leading-6 [overflow-wrap:anywhere]'
    : 'w-full max-w-full text-[clamp(11px,3.8cqw,14px)] leading-6 tracking-[-0.03em] [overflow-wrap:anywhere]';
  const summaryClass = `mt-3 min-h-14 text-center font-semibold leading-7 text-[#233672] ${locale === 'ko' ? 'text-xl' : 'whitespace-nowrap text-[min(20px,3.8cqw)]'}`;
  return <section aria-labelledby="kiwi-architecture-title" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-2">
    <h2 id="kiwi-architecture-title" data-type="section" data-ko={copy.ko.title} className="-translate-y-[20%] text-2xl font-bold text-[#0D2877] sm:text-3xl">{c.title}</h2>
    <div className="mt-4 grid items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)_32px_minmax(0,1fr)] lg:gap-3">
      <div className="flex min-w-0 flex-col [container-type:inline-size]">
        <h3 data-type="item" data-ko={copy.ko.channels} className="mb-3 text-center text-lg font-bold text-[#233672]">{c.channels}</h3>
        <div className="flex flex-1 flex-col justify-between rounded-2xl border border-[#DCE5C8] bg-[#F8FAF3] p-4">
        <ul className="grid flex-1 grid-cols-2 content-around gap-y-4">{c.channelItems.map((label, i) => { const icon = channelIcons[i]; return <li key={label} className="flex flex-col items-center gap-2 text-center"><OriginalIcon name={icon} size={42}/><span data-type="body" data-ko={copy.ko.channelItems[i]} className="w-full font-semibold text-slate-700">{label}</span></li>; })}</ul>
        <ul className="mx-auto mt-4 grid w-3/4 grid-cols-3">{[['uber', 'Uber Eats'], ['didi', 'DiDi'], ['rappi', 'Rappi']].map(([icon, label]) => <li key={icon} className="flex flex-col items-center gap-2 text-xs text-slate-700"><OriginalIcon name={icon} size={42}/><span data-type="caption">{label}</span></li>)}</ul>
        </div>
        <p data-type="body" data-ko={copy.ko.summaries[0]} className={summaryClass}>{c.summaries[0]}</p>
      </div>
      <div className="flex items-center justify-center text-[#70A52B]"><ArrowRight className="rotate-90 lg:rotate-0" size={36} aria-hidden="true" /></div>
      <div className="flex min-w-0 flex-col [container-type:inline-size]">
        <h3 data-type="item" data-ko={copy.ko.operations} className="mb-3 text-center text-lg font-bold text-[#233672]">{c.operations}</h3>
        <div className="flex flex-1 flex-col justify-between gap-4 rounded-2xl border border-[#DCE5C8] bg-[#ADCD63] p-4 [container-type:inline-size]">
        {[[0, 1], [2, 3], [4, 5, 6]].map((row, index) => <ul key={index} className={row.length === 3 ? "mx-auto grid w-3/4 grid-cols-3" : "grid grid-cols-2"}>{row.map(i => <li key={operationIcons[i]} className="flex min-w-0 flex-col items-center gap-2 text-center font-semibold text-[#233672]"><OriginalIcon name={operationIcons[i]} size={36}/><span data-type="detail" data-ko={copy.ko.operationItems[i]} className={row.length === 3 ? compactLabel : "w-full max-w-full leading-6"}>{c.operationItems[i]}</span></li>)}</ul>)}
        <div className="mx-auto grid w-3/4 grid-cols-3 border-t border-gray-200 pt-3">
          <div className="flex min-w-0 flex-col items-center gap-2 text-center text-base font-semibold text-[#233672]"><div className="flex h-10 items-center gap-1"><OriginalIcon name="fingerprint" size={32}/><OriginalIcon name="face-recognition" size={32}/></div><span data-type="detail" data-ko={copy.ko.attendance} data-type-lines="1" data-type-min="10" className={locale === 'ko' ? "w-max self-end whitespace-nowrap text-base leading-6" : compactLabel}>{c.attendance}</span></div>
          {[[c.queue, 'queue'], [c.issues, 'issues']].map(([label, icon]) => <div key={icon} className="flex min-w-0 flex-col items-center gap-2 text-center text-base font-semibold text-[#233672]"><div className="flex h-10 items-center justify-center"><OriginalIcon name={icon} size={32}/></div><span data-type="detail" data-ko={icon === "queue" ? copy.ko.queue : copy.ko.issues} className={compactLabel}>{label}</span></div>)}
        </div>
        </div>
        <p data-type="body" data-ko={copy.ko.summaries[1]} className={summaryClass}>{c.summaries[1]}</p>
      </div>
      <div className="flex items-center justify-center text-[#70A52B]"><ArrowLeftRight className="rotate-90 lg:rotate-0" size={36} aria-hidden="true"/></div>
      <div className="flex min-w-0 flex-col [container-type:inline-size]">
        <h3 data-type="item" data-ko={copy.ko.cloud} className="mb-3 text-center text-lg font-bold text-[#233672]">{c.cloud}</h3>
        <div className="flex-1 rounded-2xl border border-[#DCE5C8] bg-[#F8FAF3] p-4">
        <ul className="grid grid-cols-2 gap-y-2">{c.cloudItems.map((label, i) => { const icon = cloudIcons[i]; return <li key={label} className="flex flex-col items-center gap-1 text-center text-sm font-semibold text-[#233672]"><OriginalIcon name={icon} size={36}/><span className="w-full" data-type="detail" data-ko={copy.ko.cloudItems[i]}>{label}</span></li>; })}</ul>
        <ul className="mt-3 grid grid-cols-2 gap-y-2 border-t border-dashed border-slate-300 pt-3">{c.modules.map((label, i) => { const icon = moduleIcons[i]; return <li key={label} className="flex flex-col items-center gap-1 text-center text-sm font-semibold text-[#233672]"><OriginalIcon name={icon} size={36}/><span className="w-full" data-type="detail" data-ko={copy.ko.modules[i]}>{label}</span></li>; })}</ul>
        </div>
        <p data-type="body" data-ko={copy.ko.summaries[2]} className={summaryClass}>{c.summaries[2]}</p>
      </div>
    </div>
  </section>;
}
