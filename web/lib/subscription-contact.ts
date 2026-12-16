export const PRO_TELEGRAM_USERNAME = 'Mira1_08';
export const PRO_TELEGRAM_BASE_URL = `https://t.me/${PRO_TELEGRAM_USERNAME}`;

export function buildProTelegramUrl(options?: {
  planName?: string;
  priceText?: string;
  promoCode?: string;
  userEmail?: string;
}) {
  const parts: string[] = ['Assalomu alaykum! Minna.uz Pro obunasini sotib olmoqchiman.'];

  if (options?.planName) {
    parts.push(`Tarif: ${options.planName}`);
  }
  if (options?.priceText) {
    parts.push(`Narxi: ${options.priceText}`);
  }
  if (options?.promoCode) {
    parts.push(`Promokod: ${options.promoCode}`);
  }
  if (options?.userEmail) {
    parts.push(`Akkaunt (email): ${options.userEmail}`);
  }

  return `${PRO_TELEGRAM_BASE_URL}?text=${encodeURIComponent(parts.join('\n'))}`;
}
