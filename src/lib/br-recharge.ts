export const BRL_PER_USD = 5.692859;

export type BrRechargePackage = {
  id: number;
  diamonds: number;
  priceUsd: number;
  priceBrl: number;
  bonus: number;
  paymentUrl: string;
};

const convertToBrl = (priceUsd: number): number =>
  Math.round(priceUsd * BRL_PER_USD * 100) / 100;

export const brRechargePackages: BrRechargePackage[] = [
  { id: 1, diamonds: 5600, priceUsd: 9.9, priceBrl: convertToBrl(9.9), bonus: 1120, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223175777:1?channel=buy_button" },
  { id: 2, diamonds: 11200, priceUsd: 15.9, priceBrl: convertToBrl(15.9), bonus: 2240, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223208545:1?channel=buy_button" },
  { id: 3, diamonds: 22400, priceUsd: 19.9, priceBrl: convertToBrl(19.9), bonus: 4480, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223241313:1?channel=buy_button" },
  { id: 4, diamonds: 29500, priceUsd: 25, priceBrl: convertToBrl(25), bonus: 5900, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223274081:1?channel=buy_button" },
  { id: 5, diamonds: 39200, priceUsd: 29.9, priceBrl: convertToBrl(29.9), bonus: 7840, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223306849:1?channel=buy_button" },
  { id: 6, diamonds: 56000, priceUsd: 35, priceBrl: convertToBrl(35), bonus: 11200, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223339617:1?channel=buy_button" },
];

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const formatBrl = (value: number): string => brlFormatter.format(value);
