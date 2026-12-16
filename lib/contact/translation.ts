type Locale = 'ko' | 'es' | 'en';

// Content takes precedence over the UI language. Ambiguous short text uses the UI hint.
export function inquiryLanguage(text: string, fallback: Locale = 'en'): Locale {
  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const korean = (text.match(/\p{Script=Hangul}/gu) ?? []).length;
  const letters = (text.match(/\p{L}/gu) ?? []).length;
  if (korean > 0 && korean / Math.max(letters, 1) > 0.15) return 'ko';
  const spanish = new Set('hola quiero quisiera necesito informacion información precio precios cotización cotizacion gracias favor tengo tenemos para nuestro nuestra negocio tienda restaurante pedido ayuda soporte consulta sistema instalar funciona cuánto cuanto cuesta puedo pueden buenos días buenas tardes el la los las una un de del en y mi me por con es que cómo como'.split(' '));
  const english = new Set('hello hi please thanks thank want would like need information price pricing quote help support inquiry system install works how much cost can could our my store restaurant order the a an of for with and is are to from i we you your'.split(' '));
  const score = (dictionary: Set<string>) => words.filter(word => dictionary.has(word)).length;
  const es = score(spanish) + (/[¿¡ñáéíóúü]/i.test(text) ? 1 : 0);
  const en = score(english);
  if (es > en) return 'es';
  if (en > es) return 'en';
  if (korean) return 'ko';
  return fallback;
}

export async function translateInquiry(text: string, source: Locale, target: Locale, transport: typeof fetch = fetch): Promise<string> {
  // Use the existing local NLLB service without persisting private inquiry content.
  const signal = AbortSignal.timeout(45000);
  const chunks = text.match(/[\s\S]{1,500}(?:\s|$)|[\s\S]{1,500}/g) ?? [];
  const translated: string[] = [];
  for (const chunk of chunks) {
    const response = await transport('http://127.0.0.1:8000/translate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: chunk, source_lang: source, target_lang: target }),
      signal, cache: 'no-store', redirect: 'error',
    });
    if (!response.ok) throw new Error('translation_unavailable');
    const result = await response.json();
    if (typeof result.translation !== 'string' || !result.translation.trim() || result.translation.length > 10000) throw new Error('translation_unavailable');
    translated.push(result.translation.trim());
  }
  return translated.join('\n');
}
