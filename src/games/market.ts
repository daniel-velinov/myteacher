export const marketRoundLength = 6;

export const marketCoins = [1, 2, 5, 10, 20, 50, 100, 200] as const;
export type MarketCoin = (typeof marketCoins)[number];
export type MarketPayment = Partial<Record<MarketCoin, number>>;

const products = [
  "Ябълка", "Круша", "Лимон",
  "Хляб", "Сок", "Тетрадка",
  "Молив", "Балон", "Книга",
];

const euroPrices = [1, 2, 3, 4, 5, 6, 7];
const centPrices = [15, 20, 25, 35, 40, 55, 60, 75, 85];

export function marketQuestion(round: number, index: number) {
  const tile = (round * 5 + index) % products.length;
  const euros = euroPrices[(round + index) % euroPrices.length];
  const cents = centPrices[(round * 2 + index) % centPrices.length];
  const price = index < 2 ? euros * 100 : index < 4 ? cents : euros * 100 + cents;
  return { name: products[tile], tile, price };
}

export function moneyLabel(cents: number) {
  const euros = Math.floor(cents / 100);
  const remainder = cents % 100;
  const small = `${remainder} ${remainder === 1 ? "евроцент" : "евроцента"}`;
  if (!euros) return small;
  return remainder ? `${euros} евро и ${small}` : `${euros} евро`;
}

export function paymentTotal(payment: MarketPayment) {
  return marketCoins.reduce((total, coin) => total + coin * (payment[coin] ?? 0), 0);
}
