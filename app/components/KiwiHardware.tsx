"use client";

import Image from "next/image";
import { useLanguage } from "../i18n/LanguageContext";
import styles from "./KiwiHardware.module.css";

const copy = {
  ko: { pos: 'POS 기본 세트 장비', tablets: '추가 세트용 장비', total: 'POS 기본세트 장비 총 비용', amazon: 'Amazon에서 보기', pending: '구매 링크 확인 중', roles: ['터치 모니터', 'POS용 미니 PC', '영수증 프린터', '돈통', '키오스크/POS용 태블릿', '주문 태블릿', '테이블 오더 태블릿'], specs: ['1920×1080 IPS · 10점 터치 · HDMI/VGA', 'AMD Ryzen 5 3550H · 16GB RAM · 512GB SSD · Windows 11 Pro', '열전사 80mm · USB+LAN · 돈통 연동 (RJ11)', '지폐 5칸 · 동전 8칸 · RJ11 자동 열림 · 열쇠 잠금'], note: '※ 가격·사양은 Amazon(México) 기준으로 환율·재고 및 판매 옵션에 따라 달라질 수 있습니다.' },
  es: { pos: 'Equipo básico POS', tablets: 'Equipos adicionales', total: 'Costo total del equipo básico POS', amazon: 'Ver en Amazon', pending: 'Enlace por confirmar', roles: ['Monitor táctil', 'Mini PC para POS', 'Impresora de tickets', 'Cajón de dinero', 'Tablet para kiosco/POS', 'Tablet de pedidos', 'Tablet para mesa'], specs: ['1920×1080 IPS · 10 puntos táctiles · HDMI/VGA', 'AMD Ryzen 5 3550H · 16GB RAM · 512GB SSD · Windows 11 Pro', 'Térmica de 80mm · USB+LAN · Conexión de cajón (RJ11)', '5 billetes · 8 monedas · Apertura RJ11 · Cerradura con llave'], note: '※ Los precios y especificaciones de Amazon(México) pueden variar según el tipo de cambio, las existencias y las opciones de venta.' },
  en: { pos: 'Basic POS equipment', tablets: 'Additional equipment', total: 'Total basic POS equipment cost', amazon: 'View on Amazon', pending: 'Purchase link pending', roles: ['Touch monitor', 'POS mini PC', 'Receipt printer', 'Cash drawer', 'Kiosk/POS tablet', 'Ordering tablet', 'Table ordering tablet'], specs: ['1920×1080 IPS · 10-point touch · HDMI/VGA', 'AMD Ryzen 5 3550H · 16GB RAM · 512GB SSD · Windows 11 Pro', '80mm thermal · USB+LAN · Cash drawer connection (RJ11)', '5 bill slots · 8 coin slots · RJ11 opening · Key lock'], note: '※ Prices and specifications are based on Amazon(México) and may vary with exchange rates, stock and purchase options.' },
};

// Use verified product URLs or an explicitly requested Amazon search URL.
const products = [
  { image: 'monitor', model: 'ASUS VT169HE 15.6"', price: '3,407.44', url: 'https://www.amazon.com.mx/dp/B0CV28KKKK' },
  { image: 'mini-pc', model: 'BOSGAME E2', price: '5,336.94', url: 'https://www.amazon.com.mx/s?k=bosgame+e2+ram+16gb' },
  { image: 'printer', model: 'Nextep NE-511 80mm', price: '1,299.00', url: 'https://www.amazon.com.mx/s?k=impresora+t%C3%A9rmica+de+tickets+Nextep+NE-511+de+80+mm.' },
  { image: 'cash-drawer', model: 'Cajón de dinero Nextep', price: '839.00', url: 'https://www.amazon.com.mx/s?k=Caj%C3%B3n+de+dinero+Nextep' },
  { image: 'kiosk-tablet', model: 'Surface Pro 7 12.3"', price: '8,804', specs: 'Intel Core i5 · 8GB RAM · 256GB · Windows 11', url: 'https://www.amazon.com.mx/s?k=Surface+Pro+7+12.3' },
  { image: 'order-tablet', model: 'Galaxy Tab A11+ 11"', price: '3,509.00', specs: '6GB RAM · 128GB · Android · 1920×1200', url: 'https://www.amazon.com.mx/dp/B0FXBT9CYP' },
  { image: 'table-tablet', model: 'Galaxy Tab A11 8.7"', price: '2,253.00', specs: '4GB RAM · 64GB · Android 15 · 1340×800', url: 'https://www.amazon.com.mx/dp/B0H1T5YWJD' },
];

export default function KiwiHardware() {
  const { locale } = useLanguage();
  const t = copy[locale];
  function product(item: typeof products[number], i: number) {
    const content = <>
      <Image src={`/solutions/kiwi/hardware/${item.image}.png`} width={366} height={524} alt={item.model} className={styles.image} />
      <div className={styles.details}>
        <div className={styles.productHeading}>
          <h3>{t.roles[i]}</h3>
          <strong className={styles.price}>{item.price} MXN</strong>
        </div>
        <div className={styles.model}>{item.image === 'cash-drawer' && locale === 'ko' ? 'Nexttep 5지폐/8동전' : item.model}</div>
        <p>{i < 4 ? t.specs[i] : item.specs}</p>
        <span className={styles.link}>{item.url ? `${t.amazon} ↗${item.url.includes('amazon.com/') ? ' (US)' : ''}` : t.pending}</span>
      </div>
    </>;
    return item.url ? <a key={item.image} className={styles.product} href={item.url} target="_blank" rel="noopener noreferrer">{content}</a> : <div key={item.image} className={styles.product}>{content}</div>;
  }
  return <section id="kiwi-hardware" className={styles.section}><div className={styles.inner}>
    <h2>{t.pos}</h2><div className={styles.posPanel}><div className={styles.pos}>{products.slice(0, 4).map(product)}</div>
    <div className={styles.total}><span>{t.total}</span><strong>10,882.38 MXN</strong></div><p className={styles.note}>{t.note}</p></div>
    <h2>{t.tablets}</h2><div className={styles.tablets}>{products.slice(4).map((item, i) => product(item, i + 4))}</div>
  </div></section>;
}
