"use client";

import Image from "next/image";
import { Smile, CircleDollarSign, Headset, Blocks } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import styles from "./KiwiBenefits.module.css";

const content = {
  ko: {
    title: "KIWI 도입 효과",
    items: [
      { title: "고객의 이용 경험이 향상됩니다.", points: ["메뉴 사진과 상세 정보를 통한 쉽고 빠른 주문", "테이블 오더를 통한 좌석에서의 직접 주문 및 직원 호출"] },
      { title: "매장 운영이 더욱 효율화됩니다.", points: ["주문·주방·서빙을 하나의 시스템으로 통합하여 주문 누락 및 전달 오류 최소화", "반복적인 수작업과 불필요한 업무를 줄여 인력 운영 효율화"] },
      { title: "안정적인 매장 운영을 최우선으로 합니다.", points: ["웹 기반 이슈 트래커를 통한 신속한 장애 접수 및 기술지원", "한국 개발팀과의 협업 및 15시간의 시차를 활용한 야간 기술지원"] },
      { title: "추가 구독료 없이 기능을 확장합니다.", points: ["동일 매장 내 POS, 키오스크, 테이블 오더 등 추가 장비 도입 시 소프트웨어 구독료 추가 부담 없음", "고객에게 공통으로 필요한 신규 기능의 무상 개발 및 지속적인 업데이트"] },
    ],
    photos: ["키오스크에서 메뉴를 고르는 고객", "주방 주문 화면을 사용하는 직원", "KIWI 결제 단말기를 지원하는 직원", "KIWI와 연동되는 매장 운영 서비스", "주문 상품을 픽업하는 배달원"],
  },
  es: {
    title: "Beneficios de KIWI",
    items: [
      { title: "Mejora la experiencia de tus clientes.", points: ["Pedidos fáciles y rápidos con fotos y detalles del menú", "Pedidos directos y solicitud de atención al personal desde la mesa"] },
      { title: "Tu tienda opera con mayor eficiencia.", points: ["Pedidos, cocina y servicio integrados para minimizar pedidos omitidos y errores de comunicación", "Menos tareas manuales repetitivas y trabajo innecesario para aprovechar mejor al personal"] },
      { title: "La estabilidad de tu operación es nuestra prioridad.", points: ["Reporte de fallas y soporte técnico ágil mediante un gestor de incidencias web", "Soporte técnico nocturno en colaboración con el equipo de desarrollo en Corea, aprovechando las 15 horas de diferencia"] },
      { title: "Amplía funciones sin suscripciones adicionales.", points: ["Agrega POS, kioscos o equipos de pedidos en mesa en el mismo local sin pagar más por la suscripción de software", "Desarrollo gratuito de nuevas funciones de uso común y actualizaciones continuas"] },
    ],
    photos: ["Clientes eligiendo su pedido en un kiosco", "Empleado consultando pedidos en cocina", "Soporte de una terminal de pago KIWI", "Servicios de operación integrados con KIWI", "Repartidor recogiendo un pedido"],
  },
  en: {
    title: "Benefits of KIWI",
    items: [
      { title: "A better experience for your customers.", points: ["Easy, fast ordering with menu photos and detailed information", "Customers can order directly and call staff from their table"] },
      { title: "More efficient store operations.", points: ["Orders, kitchen and service in one system to minimize missed orders and communication errors", "Fewer repetitive manual tasks and unnecessary steps for more efficient staffing"] },
      { title: "Stable store operations are our priority.", points: ["Fast issue reporting and technical support through a web-based issue tracker", "Nighttime technical support with our development team in Korea, making use of the 15-hour time difference"] },
      { title: "Expand features without extra subscription fees.", points: ["Add POS terminals, kiosks or table-ordering devices at the same store without increasing the software subscription fee", "Free development of new features that meet shared customer needs, with ongoing updates"] },
    ],
    photos: ["Customers choosing an order at a kiosk", "Staff checking kitchen orders", "Support for a KIWI payment terminal", "Store services integrated with KIWI", "Delivery courier picking up an order"],
  },
};
const icons = [Smile, CircleDollarSign, Headset, Blocks];
const photos = ["ordering", "kitchen", "support", "platform", "delivery"];

export default function KiwiBenefits() {
  const { locale } = useLanguage();
  const c = content[locale];
  return (
    <section id="kiwi-benefits" lang={locale} aria-labelledby="kiwi-benefits-title" className={`${styles.section} max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`}>
      <h2 id="kiwi-benefits-title" className={styles.title} data-type="section" data-ko={content.ko.title}>{c.title}</h2>
      <div className={styles.layout}>
        <div className={styles.benefits}>
          {c.items.map((item, index) => {
            const Icon = icons[index];
            return <div key={item.title} className={styles.benefit}>
              <span className={styles.icon}><Icon size={32} strokeWidth={1.7} aria-hidden="true" /></span>
              <div>
                <h3 data-type="item" data-ko={content.ko.items[index].title}>{item.title}</h3>
                <ul>{item.points.map((point, pointIndex) => <li key={point} data-type="body" data-ko={content.ko.items[index].points[pointIndex]}>{point}</li>)}</ul>
              </div>
            </div>;
          })}
        </div>
        <div className={styles.photos}>
          {photos.map((photo, index) => <Image key={photo} src={`/solutions/kiwi/benefit-${photo}.png`} alt={c.photos[index]} width={326} height={283} sizes="(min-width: 1024px) 235px, 55vw" className={styles.photo} />)}
        </div>
      </div>
    </section>
  );
}
