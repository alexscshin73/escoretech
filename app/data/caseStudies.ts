import type { Locale } from "../i18n/translations";

export type CasePhoto = {
  src: string;
  border?: boolean;
  caption: Record<Locale, string>;
};

type CaseStudy = {
  id: string;
  client: string;
  category: string;
  location: string;
  date: string;
  website: string;
  address?: string;
  phone?: string;
  phoneHref?: string;
  logo: string;
  photos: CasePhoto[];
  content: Record<Locale, { title: string; headline: string; description: string; scope: string[] }>;
};

// Only publish customer details supplied or approved for public use.
export const caseStudies: CaseStudy[] = [
  {
    id: "citygolf-monterrey",
    client: "Citygolf",
    category: "entertainment",
    location: "Monterrey",
    date: "2025-09",
    website: "https://www.citygolf.com.mx/",
    address: "Punto Valle - 4to Piso Rio Missouri 555, Del Valle, 66220 San Pedro Garza García, N.L.",
    phone: "+52 81 2616 8999",
    phoneHref: "tel:+528126168999",
    logo: "/references/citygolf/logo.png",
    photos: [
      { src: "/references/citygolf/entrance.jpg", caption: { es: "Entrada de Citygolf", en: "Citygolf entrance", ko: "Citygolf 매장 입구" } },
      { src: "/references/citygolf/kiosk.jpg", caption: { es: "Kiosk y recepción", en: "Kiosk and reception", ko: "키오스크와 리셉션" } },
      { src: "/references/citygolf/private-room.jpg", caption: { es: "Sala privada de golf", en: "Private golf room", ko: "프라이빗 골프룸" } },
      { src: "/references/citygolf/practice-area.jpg", caption: { es: "Área de práctica", en: "Practice area", ko: "골프 연습 타석" } },
    ],
    content: {
      es: { title: "Implementación integral del sistema de operación de Citygolf", headline: "De las reservas a la operación, todo en un solo sistema", description: "Solución integral para la operación del mejor centro de golf con simuladores de estilo coreano en México.\n\nUnificamos las reservas, los pedidos y los pagos de golf y de alimentos y bebidas en un solo sistema para mejorar la eficiencia operativa.", scope: ["Sitio web", "POS", "Kiosk", "Sistema de reservas"] },
      en: { title: "Citygolf integrated store operations system implementation", headline: "From customer bookings to daily operations, one system", description: "An integrated solution for operating Mexico’s premier Korean-style screen golf venue.\n\nUnified reservations, orders, and payments for golf and food and beverage services in one system to improve operational efficiency.", scope: ["Homepage", "POS", "Kiosk", "Booking system"] },
      ko: { title: "Citygolf 매장 운영 시스템 통합 구축", headline: "고객 예약부터 매장 운영까지, 하나의 시스템으로", description: "멕시코 최고의 한국식 스크린 골프장 운영을 위한 통합 솔루션 구축.\n\n골프 및 식음료 서비스의 예약·주문·결제를 하나의 시스템으로 통합하여 운영 효율성을 높임.", scope: ["Homepage", "POS", "Kiosk", "예약 시스템"] },
    },
  },
{
  "id": "playtica-multisite",
  "client": "Playtica",
  "category": "entertainment",
  "location": "Monterrey, Mazatlán, Ciudad de México",
  "date": "2026-06",
  "website": "https://www.playtica.com.mx/",
  "logo": "/references/playtica/logo.png",
  "photos": [{
    "src": "/references/playtica/entrance.jpg",
    "caption": { "ko": "Playtica Interlomas 매장 입구", "es": "Entrada de Playtica Interlomas", "en": "Playtica Interlomas entrance" }
  }, {
    "src": "/references/playtica/access-control.png",
    "border": true,
    "caption": { "ko": "Playtica POS 출입관리", "es": "Control de acceso de Playtica POS", "en": "Playtica POS access control" }
  }, {
    "src": "/references/playtica/playtica_cafeteria.png",
    "border": true,
    "caption": { "ko": "Playtica POS 카페테리아", "es": "Cafetería de Playtica POS", "en": "Playtica POS cafeteria" }
  }, {
    "src": "/references/playtica/playtica_fiesta.png",
    "border": true,
    "caption": { "ko": "Playtica Fiesta 예약 시스템", "es": "Sistema de reservas Fiesta de Playtica", "en": "Playtica Fiesta booking system" }
  }, {
    "src": "/references/playtica/playtica_erp.png",
    "border": true,
    "caption": { "ko": "Playtica ERP 다지점 관리", "es": "Gestión multisucursal ERP de Playtica", "en": "Playtica ERP multi-location management" }
  }],
  "content": {
    "ko": {
      "title": "Playtica 본사 및 다지점 운영 시스템 통합 구축",
      "headline": "전국 8개 지점을 하나의 점포처럼 쉽게 관리",
      "description": "기존에 개별 운영하던 출입관리, Cafeteria, Fiesta 예약 시스템을 하나로 통합.\n\n고객 입장·파티 예약·식음료 주문·결제 시스템을 통합하여 매장 운영을 효율화하였으며, 본사에서 전국 8개 지점의 상품·재고·매출·프로모션을 통합 관리할 수 있도록 구축.",
      "scope": [
        "POS",
        "출입관리",
        "Fiesta 예약",
        "ERP"
      ]
    },
    "es": {
      "title": "Sistema integrado de operación para Playtica y sus sucursales",
      "headline": "Administra 8 sucursales en todo el país como una sola tienda",
      "description": "Integramos en un solo sistema el control de acceso, la cafetería y las reservas de fiestas, que antes operaban por separado.\n\nUnificamos el ingreso de clientes, las reservas de fiestas, los pedidos de alimentos y bebidas y los pagos para agilizar la operación. La oficina central ahora puede gestionar productos, inventario, ventas y promociones de las 8 sucursales de forma centralizada.",
      "scope": [
        "POS",
        "Control de acceso",
        "Reservas Fiesta",
        "ERP"
      ]
    },
    "en": {
      "title": "Integrated headquarters and multi-location operations for Playtica",
      "headline": "Manage 8 locations nationwide as easily as one store",
      "description": "Unified previously separate access control, cafeteria, and party booking systems.\n\nIntegrated customer admission, party reservations, food and beverage orders, and payments to streamline store operations. Headquarters can now centrally manage products, inventory, sales, and promotions across all 8 locations.",
      "scope": [
        "POS",
        "Access control",
        "Fiesta booking",
        "ERP"
      ]
    }
  }
},
];
