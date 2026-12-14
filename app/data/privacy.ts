import type { Locale } from "../i18n/translations";

export type PrivacyBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] };

export type PrivacyContent = {
  title: string;
  subtitle: string;
  intro: string;
  contentsLabel: string;
  sections: { title: string; blocks: PrivacyBlock[] }[];
};

export const privacyContent: Record<Locale, PrivacyContent> = {
  ko: {
    title: "개인정보처리방침",
    subtitle: "Aviso de Privacidad",
    intro: "ESCORETECH는 고객과 서비스 이용자의 개인정보를 존중하며, 멕시코 개인정보보호법(LFPDPPP) 및 관련 법령에 따라 개인정보를 처리하고 보호합니다.",
    contentsLabel: "목차",
    sections: [
      { title: "개인정보 처리 책임자", blocks: [
        { type: "list", items: ["회사명: ESCORETECH", "주소: Rio Missouri 555, Del Valle, 66220 San Pedro Garza García, Nuevo León, México", "이메일: cs@escoretech.com.mx", "홈페이지: https://escoretech.com.mx"] },
      ] },
      { title: "개인정보 수집 및 처리 항목", blocks: [
        { type: "paragraph", text: "ESCORETECH는 서비스 제공에 필요한 범위에서 다음의 개인정보를 수집하거나 처리할 수 있습니다." },
        { type: "list", items: ["기본정보: 이름, 전화번호, 이메일", "사업정보: 회사명, 사업장 및 세무정보", "거래정보: 주문, 예약, 결제 및 거래 기록", "직원정보: 직원 식별정보, 출퇴근 및 근무 기록", "기술정보: IP 주소, 접속 및 서비스 이용 기록", "생체정보: 안면·지문인식을 통한 본인 확인에 필요한 생체 특징정보(임베딩 벡터 또는 생체인식 템플릿)"] },
        { type: "paragraph", text: "수집 및 처리 항목은 이용하는 서비스와 기능에 따라 달라질 수 있습니다." },
      ] },
      { title: "개인정보 이용 목적", blocks: [
        { type: "paragraph", text: "개인정보는 다음의 목적으로 이용됩니다." },
        { type: "list", items: ["서비스 제공 및 계약 이행", "주문·예약·결제 및 매장 운영 관리", "사용자 인증, 출입관리 및 전자근태관리", "고객지원 및 시스템 유지보수", "서비스 품질 개선 및 보안 관리", "관련 법령에 따른 의무 이행"] },
        { type: "paragraph", text: "금융·재산정보 등 법령상 명시적 동의가 필요한 정보는 해당 절차에 따라 처리합니다. 광고 및 마케팅 등 서비스 제공 이외의 목적으로 개인정보를 이용하는 경우 별도의 동의를 받습니다." },
      ] },
      { title: "생체정보 및 AI 기술 활용", blocks: [
        { type: "paragraph", text: "ESCORETECH는 사용자 인증, 출입관리 및 전자근태관리 등을 위해 AI 기반 안면인식 및 지문인식 기술을 제공할 수 있습니다." },
        { type: "paragraph", text: "ESCORETECH는 본인 확인에 필요한 특징정보를 추출하여 보관하며, 추출에 사용된 얼굴·지문 원본 이미지는 특징정보 추출 후 삭제합니다. 추출된 특징정보 역시 개인 식별에 사용되는 생체정보로서 보호합니다." },
        { type: "paragraph", text: "생체정보는 민감 개인정보로 분류하여 다음의 원칙에 따라 처리합니다." },
        { type: "list", items: ["사전에 안내된 목적과 필요한 범위 내에서 처리", "법령상 예외를 제외하고 정보주체의 명시적 서면 또는 적법한 전자적 동의 확보", "목적 달성에 필요한 최소한의 기간 동안 보관", "광고, 데이터 판매 및 범용 AI 모델 학습 목적으로 사용하지 않음"] },
      ] },
      { title: "고객사 개인정보 처리", blocks: [
        { type: "paragraph", text: "KIWI 등 ESCORETECH의 솔루션을 이용하는 고객사가 수집하는 직원 및 매장 이용자의 개인정보에 대해서는 해당 고객사가 원칙적으로 개인정보 처리 책임자가 됩니다." },
        { type: "paragraph", text: "ESCORETECH는 개인정보 처리 수탁자로서 고객사의 적법한 지시와 계약 범위 내에서 개인정보를 처리하고 보호합니다." },
        { type: "paragraph", text: "고객사는 개인정보 수집에 필요한 안내 및 동의 절차를 이행해야 하며, ESCORETECH는 관련 법령과 계약에 따른 수탁자의 의무를 이행합니다." },
      ] },
      { title: "개인정보 보호 및 보관", blocks: [
        { type: "paragraph", text: "ESCORETECH는 개인정보의 분실, 유출, 변조 및 무단 접근을 방지하기 위해 적절한 기술적·관리적·물리적 보호조치를 적용합니다." },
        { type: "paragraph", text: "개인정보는 서비스 제공 및 법적 의무 이행에 필요한 기간 동안 보관하며, 보관 목적이 종료된 정보는 관련 법령에 따라 삭제하거나 비식별화합니다." },
        { type: "paragraph", text: "정보주체의 권리에 중대한 영향을 미치는 보안사고가 발생한 경우 관련 법령에 따라 신속하게 안내합니다." },
      ] },
      { title: "개인정보 처리 위탁 및 국외 처리", blocks: [
        {"type": "paragraph", "text": "ESCORETECH는 안정적인 서비스 제공을 위해 국내외 전문기업에 시스템 개발, 운영 및 개인정보 처리 업무를 위탁할 수 있습니다."},
        {"type": "table", "headers": ["위탁사업자", "위탁 업무"], "rows": [["Amazon Web Services (AWS)", "Cloud 인프라 제공 및 데이터 저장·관리"], ["FEDA Co., Ltd. (대한민국)", "솔루션 개발, 시스템 운영, 유지보수 및 기술지원"]]},
        {"type": "paragraph", "text": "개인정보는 AWS Cloud 인프라를 통해 저장·관리되며, 위탁 업무에 필요한 범위에서 국외에서 접근 및 처리될 수 있습니다."},
        {"type": "paragraph", "text": "ESCORETECH는 위탁사업자가 관련 법령 및 계약에 따라 개인정보를 보호하고 위탁 목적 이외의 용도로 이용하지 않도록 관리합니다."},
        {"type": "paragraph", "text": "결제, Facturación, 배달 및 메시징 등 외부 서비스 연동에 필요한 개인정보 처리 및 제공은 관련 법령에 따라 이루어집니다."},
      ] },
      { title: "쿠키 및 접속정보", blocks: [
        { type: "paragraph", text: "홈페이지와 서비스는 사용자 환경 유지, 보안 및 서비스 개선을 위해 쿠키와 접속정보를 사용할 수 있습니다." },
        { type: "paragraph", text: "이용자는 브라우저 설정을 통해 쿠키의 저장을 제한하거나 삭제할 수 있습니다. 다만 일부 서비스의 이용이 제한될 수 있습니다." },
      ] },
      { title: "개인정보에 대한 권리(ARCO)", blocks: [
        { type: "paragraph", text: "정보주체는 멕시코 개인정보보호법에 따라 다음의 권리를 행사할 수 있습니다." },
        { type: "list", items: ["Acceso: 개인정보 열람", "Rectificación: 개인정보 정정", "Cancelación: 개인정보 삭제", "Oposición: 개인정보 처리 반대"] },
        { type: "paragraph", text: "또한 개인정보 처리 동의 철회 및 이용·공개 제한을 요청할 수 있습니다." },
        { type: "paragraph", text: "신청은 cs@escoretech.com.mx를 통해 접수하며, 신청인의 이름, 연락처, 본인 확인 자료 및 요청 내용을 제출해야 합니다." },
        { type: "paragraph", text: "ARCO 신청에 대해서는 원칙적으로 접수 후 20영업일 이내에 처리 여부를 안내하고, 승인된 요청은 안내일로부터 15영업일 이내에 이행합니다. 법령에서 허용하는 경우 해당 기간이 연장될 수 있습니다." },
        { type: "paragraph", text: "고객사가 개인정보 처리 책임자인 경우 해당 고객사를 통해 권리를 행사할 수 있습니다." },
      ] },
      { title: "개인정보처리방침 변경", blocks: [
        { type: "paragraph", text: "본 방침은 관련 법령, 서비스 및 운영환경의 변경에 따라 수정될 수 있으며, 변경사항은 ESCORETECH 공식 홈페이지를 통해 안내합니다." },
        { type: "paragraph", text: "추가 동의가 필요한 변경사항은 관련 법령에 따른 절차를 이행합니다." },
      ] },
    ],
  },
  en: {
    title: "Privacy Policy",
    subtitle: "Aviso de Privacidad",
    intro: "ESCORETECH respects the personal data of its customers and service users and processes and protects it in accordance with Mexico’s Federal Law on the Protection of Personal Data Held by Private Parties (LFPDPPP) and other applicable laws.",
    contentsLabel: "Contents",
    sections: [
      { title: "Data controller", blocks: [
        { type: "list", items: ["Company: ESCORETECH", "Address: Rio Missouri 555, Del Valle, 66220 San Pedro Garza García, Nuevo León, México", "Email: cs@escoretech.com.mx", "Website: https://escoretech.com.mx"] },
      ] },
      { title: "Personal data collected and processed", blocks: [
        { type: "paragraph", text: "ESCORETECH may collect or process the following personal data to the extent necessary to provide its services." },
        { type: "list", items: ["Basic information: name, telephone number and email address", "Business information: company name, business premises and tax information", "Transaction information: orders, reservations, payments and transaction records", "Employee information: employee identification data, attendance and work records", "Technical information: IP address, access logs and service usage records", "Biometric data: biometric features required for identity verification through facial or fingerprint recognition (embedding vectors or biometric templates)"] },
        { type: "paragraph", text: "The data collected and processed may vary depending on the services and features used." },
      ] },
      { title: "Purposes of processing", blocks: [
        { type: "paragraph", text: "Personal data is used for the following purposes." },
        { type: "list", items: ["Providing services and fulfilling contracts", "Managing orders, reservations, payments and store operations", "User authentication, access control and electronic attendance management", "Customer support and system maintenance", "Improving service quality and managing security", "Complying with obligations under applicable laws"] },
        { type: "paragraph", text: "Information requiring express consent by law, including financial and asset-related data, is processed in accordance with the applicable procedures. Separate consent is obtained when personal data is used for purposes other than providing services, such as advertising and marketing." },
      ] },
      { title: "Biometric data and AI technology", blocks: [
        { type: "paragraph", text: "ESCORETECH may provide AI-based facial and fingerprint recognition technology for user authentication, access control and electronic attendance management." },
        { type: "paragraph", text: "ESCORETECH extracts and stores the features needed for identity verification and deletes the original facial and fingerprint images used for extraction after the features have been extracted. The extracted features are also protected as biometric data used to identify individuals." },
        { type: "paragraph", text: "Biometric data is classified as sensitive personal data and processed according to the following principles." },
        { type: "list", items: ["Processing only for the purposes previously disclosed and to the extent necessary", "Obtaining the data subject’s express written consent or legally valid electronic consent, except where a statutory exception applies", "Retention for the minimum period necessary to fulfil the purpose", "No use for advertising, data sales or training general-purpose AI models"] },
      ] },
      { title: "Processing personal data on behalf of clients", blocks: [
        { type: "paragraph", text: "For personal data of employees and store users collected by clients using ESCORETECH solutions such as KIWI, the client is, as a general rule, the data controller." },
        { type: "paragraph", text: "As a data processor, ESCORETECH processes and protects personal data within the scope of its contracts and the client’s lawful instructions." },
        { type: "paragraph", text: "Clients must fulfil the notice and consent requirements necessary for collecting personal data, while ESCORETECH fulfils its obligations as a processor under applicable laws and contracts." },
      ] },
      { title: "Data protection and retention", blocks: [
        { type: "paragraph", text: "ESCORETECH implements appropriate technical, administrative and physical safeguards to prevent loss, disclosure, alteration and unauthorised access to personal data." },
        { type: "paragraph", text: "Personal data is retained for the period necessary to provide services and fulfil legal obligations. Once the retention purpose has ended, the data is deleted or de-identified in accordance with applicable laws." },
        { type: "paragraph", text: "If a security incident significantly affects data subjects’ rights, notice will be provided promptly in accordance with applicable laws." },
      ] },
      { title: "Outsourced processing and processing abroad", blocks: [
        {"type": "paragraph", "text": "To ensure reliable service delivery, ESCORETECH may outsource system development, operations and personal data processing to specialist companies in Mexico and abroad."},
        {"type": "table", "headers": ["Service provider", "Outsourced services"], "rows": [["Amazon Web Services (AWS)", "Cloud infrastructure and data storage and management"], ["FEDA Co., Ltd. (Republic of Korea)", "Solution development, system operations, maintenance and technical support"]]},
        {"type": "paragraph", "text": "Personal data is stored and managed using AWS cloud infrastructure and may be accessed and processed abroad to the extent necessary for the outsourced services."},
        {"type": "paragraph", "text": "ESCORETECH oversees its service providers to ensure that they protect personal data in accordance with applicable laws and contracts and do not use it for purposes other than those of the outsourced services."},
        {"type": "paragraph", "text": "Personal data processing and disclosure required for integrations with external services, including payments, electronic invoicing (Facturación), delivery and messaging, are carried out in accordance with applicable laws."},
      ] },
      { title: "Cookies and access information", blocks: [
        { type: "paragraph", text: "The website and services may use cookies and access information to maintain user preferences, ensure security and improve services." },
        { type: "paragraph", text: "Users may restrict cookie storage or delete cookies through their browser settings. However, this may limit the use of certain services." },
      ] },
      { title: "Personal data rights (ARCO)", blocks: [
        { type: "paragraph", text: "Data subjects may exercise the following rights under Mexican personal data protection law." },
        { type: "list", items: ["Acceso: access to personal data", "Rectificación: rectification of personal data", "Cancelación: cancellation of personal data", "Oposición: objection to the processing of personal data"] },
        { type: "paragraph", text: "They may also request withdrawal of consent to processing and restrictions on the use or disclosure of their personal data." },
        { type: "paragraph", text: "Requests are received at cs@escoretech.com.mx and must include the applicant’s name, contact details, proof of identity and details of the request." },
        { type: "paragraph", text: "As a general rule, the decision on an ARCO request is communicated within 20 business days of receipt. Approved requests are implemented within 15 business days of that communication. These periods may be extended where permitted by law." },
        { type: "paragraph", text: "Where a client is the data controller, data subjects may exercise their rights through that client." },
      ] },
      { title: "Changes to this Privacy Policy", blocks: [
        { type: "paragraph", text: "This policy may be amended to reflect changes in applicable laws, services or operating conditions. Changes will be announced on ESCORETECH’s official website." },
        { type: "paragraph", text: "Changes requiring additional consent will be subject to the procedures established by applicable laws." },
      ] },
    ],
  },
  es: {
    title: "Aviso de Privacidad",
    subtitle: "ESCORETECH",
    intro: "ESCORETECH respeta los datos personales de sus clientes y usuarios de sus servicios, y los trata y protege de conformidad con la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP) y demás disposiciones aplicables en México.",
    contentsLabel: "Contenido",
    sections: [
      { title: "Responsable del tratamiento de datos personales", blocks: [
        { type: "list", items: ["Empresa: ESCORETECH", "Domicilio: Rio Missouri 555, Del Valle, 66220 San Pedro Garza García, Nuevo León, México", "Correo electrónico: cs@escoretech.com.mx", "Sitio web: https://escoretech.com.mx"] },
      ] },
      { title: "Datos personales que se recaban y tratan", blocks: [
        { type: "paragraph", text: "ESCORETECH podrá recabar o tratar los siguientes datos personales en la medida necesaria para prestar sus servicios." },
        { type: "list", items: ["Datos básicos: nombre, teléfono y correo electrónico", "Datos empresariales: nombre de la empresa, establecimiento e información fiscal", "Datos de transacciones: pedidos, reservaciones, pagos e historial de operaciones", "Datos de empleados: identificación del empleado, registros de asistencia y de trabajo", "Datos técnicos: dirección IP, registros de acceso y de uso de los servicios", "Datos biométricos: características biométricas necesarias para verificar la identidad mediante reconocimiento facial o de huellas dactilares (vectores de embedding o plantillas biométricas)"] },
        { type: "paragraph", text: "Los datos recabados y tratados podrán variar según los servicios y las funciones utilizados." },
      ] },
      { title: "Finalidades del tratamiento", blocks: [
        { type: "paragraph", text: "Los datos personales se utilizan para las siguientes finalidades." },
        { type: "list", items: ["Prestación de servicios y cumplimiento de contratos", "Gestión de pedidos, reservaciones, pagos y operaciones del establecimiento", "Autenticación de usuarios, control de acceso y gestión electrónica de asistencia", "Atención al cliente y mantenimiento de sistemas", "Mejora de la calidad del servicio y gestión de la seguridad", "Cumplimiento de obligaciones legales aplicables"] },
        { type: "paragraph", text: "Los datos que requieren consentimiento expreso por ley, incluidos los financieros y patrimoniales, se tratan conforme a los procedimientos correspondientes. Cuando se utilicen datos personales para fines distintos a la prestación de servicios, como publicidad y mercadotecnia, se solicitará un consentimiento por separado." },
      ] },
      { title: "Datos biométricos y uso de tecnología de IA", blocks: [
        { type: "paragraph", text: "ESCORETECH podrá proporcionar tecnología de reconocimiento facial y de huellas dactilares basada en inteligencia artificial para la autenticación de usuarios, el control de acceso y la gestión electrónica de asistencia." },
        { type: "paragraph", text: "ESCORETECH extrae y conserva las características necesarias para verificar la identidad y elimina las imágenes originales del rostro y de las huellas dactilares utilizadas para la extracción una vez extraídas dichas características. Las características extraídas también se protegen como datos biométricos utilizados para identificar a las personas." },
        { type: "paragraph", text: "Los datos biométricos se clasifican como datos personales sensibles y se tratan conforme a los siguientes principios." },
        { type: "list", items: ["Tratamiento únicamente para las finalidades previamente informadas y en la medida necesaria", "Obtención del consentimiento expreso y por escrito del titular, o de su consentimiento electrónico legalmente válido, salvo las excepciones previstas por la ley", "Conservación durante el periodo mínimo necesario para cumplir la finalidad", "No se utilizan para publicidad, venta de datos ni entrenamiento de modelos de IA de propósito general"] },
      ] },
      { title: "Tratamiento de datos personales de los clientes", blocks: [
        { type: "paragraph", text: "Respecto de los datos personales de empleados y usuarios de establecimientos recabados por los clientes que utilizan soluciones de ESCORETECH, como KIWI, el cliente será, por regla general, el responsable del tratamiento." },
        { type: "paragraph", text: "ESCORETECH, en su carácter de encargado, trata y protege los datos personales conforme a las instrucciones lícitas del cliente y dentro del alcance del contrato." },
        { type: "paragraph", text: "Los clientes deberán cumplir los procedimientos de información y consentimiento necesarios para recabar datos personales. ESCORETECH cumplirá las obligaciones del encargado previstas en la legislación aplicable y en los contratos." },
      ] },
      { title: "Protección y conservación de datos personales", blocks: [
        { type: "paragraph", text: "ESCORETECH aplica medidas de seguridad técnicas, administrativas y físicas adecuadas para prevenir la pérdida, divulgación, alteración y acceso no autorizado a los datos personales." },
        { type: "paragraph", text: "Los datos personales se conservan durante el periodo necesario para prestar los servicios y cumplir las obligaciones legales. Cuando concluya la finalidad de conservación, se eliminarán o disociarán de conformidad con la legislación aplicable." },
        { type: "paragraph", text: "Si ocurre un incidente de seguridad que afecte significativamente los derechos de los titulares, se les informará oportunamente de conformidad con la legislación aplicable." },
      ] },
      { title: "Encargados del tratamiento y tratamiento en el extranjero", blocks: [
        {"type": "paragraph", "text": "Para garantizar una prestación estable de sus servicios, ESCORETECH podrá encomendar el desarrollo y la operación de sistemas, así como el tratamiento de datos personales, a empresas especializadas en México y en el extranjero."},
        {"type": "table", "headers": ["Proveedor encargado", "Servicios encomendados"], "rows": [["Amazon Web Services (AWS)", "Infraestructura de nube y almacenamiento y gestión de datos"], ["FEDA Co., Ltd. (República de Corea)", "Desarrollo de soluciones, operación de sistemas, mantenimiento y soporte técnico"]]},
        {"type": "paragraph", "text": "Los datos personales se almacenan y gestionan mediante la infraestructura de nube de AWS y podrán ser accedidos y tratados desde el extranjero en la medida necesaria para realizar los servicios encomendados."},
        {"type": "paragraph", "text": "ESCORETECH supervisa que los proveedores encargados protejan los datos personales de conformidad con la legislación aplicable y los contratos, y que no los utilicen para fines distintos de los servicios encomendados."},
        {"type": "paragraph", "text": "El tratamiento y la comunicación de datos personales necesarios para la integración con servicios externos, incluidos pagos, facturación electrónica, entregas y mensajería, se realizarán de conformidad con la legislación aplicable."},
      ] },
      { title: "Cookies e información de acceso", blocks: [
        { type: "paragraph", text: "El sitio web y los servicios podrán utilizar cookies e información de acceso para mantener las preferencias del usuario, proteger la seguridad y mejorar los servicios." },
        { type: "paragraph", text: "Los usuarios podrán restringir el almacenamiento de cookies o eliminarlas mediante la configuración de su navegador. Sin embargo, esto podrá limitar el uso de algunos servicios." },
      ] },
      { title: "Derechos sobre los datos personales (ARCO)", blocks: [
        { type: "paragraph", text: "Los titulares podrán ejercer los siguientes derechos de conformidad con la legislación mexicana de protección de datos personales." },
        { type: "list", items: ["Acceso: acceder a sus datos personales", "Rectificación: corregir sus datos personales", "Cancelación: solicitar la cancelación de sus datos personales", "Oposición: oponerse al tratamiento de sus datos personales"] },
        { type: "paragraph", text: "También podrán solicitar la revocación del consentimiento para el tratamiento y la limitación del uso o divulgación de sus datos personales." },
        { type: "paragraph", text: "Las solicitudes se reciben en cs@escoretech.com.mx y deberán incluir el nombre del solicitante, sus datos de contacto, los documentos que acrediten su identidad y la descripción de su solicitud." },
        { type: "paragraph", text: "Por regla general, la determinación sobre una solicitud ARCO se comunicará dentro de los 20 días hábiles siguientes a su recepción. Las solicitudes procedentes se harán efectivas dentro de los 15 días hábiles siguientes a dicha comunicación. Estos plazos podrán ampliarse cuando la ley lo permita." },
        { type: "paragraph", text: "Cuando el cliente sea el responsable del tratamiento, los titulares podrán ejercer sus derechos a través de dicho cliente." },
      ] },
      { title: "Cambios al Aviso de Privacidad", blocks: [
        { type: "paragraph", text: "El presente aviso podrá modificarse por cambios en la legislación aplicable, los servicios o las condiciones de operación. Las modificaciones se comunicarán a través del sitio web oficial de ESCORETECH." },
        { type: "paragraph", text: "Las modificaciones que requieran un consentimiento adicional estarán sujetas a los procedimientos establecidos por la legislación aplicable." },
      ] },
    ],
  },
};
