export type BrRechargePackage = {
  id: number;
  diamonds: number;
  priceBrl: number;
  bonus: number;
  paymentUrl: string;
};

export const brRechargePackages: BrRechargePackage[] = [
  { id: 1, diamonds: 5600, priceBrl: 39.9, bonus: 1120, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223175777:1?channel=buy_button" },
  { id: 2, diamonds: 11200, priceBrl: 79.9, bonus: 2240, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223208545:1?channel=buy_button" },
  { id: 3, diamonds: 22400, priceBrl: 109.9, bonus: 4480, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223241313:1?channel=buy_button" },
  { id: 4, diamonds: 29500, priceBrl: 129.9, bonus: 5900, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223274081:1?channel=buy_button" },
  { id: 5, diamonds: 39200, priceBrl: 159.9, bonus: 7840, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223306849:1?channel=buy_button" },
  { id: 6, diamonds: 56600, priceBrl: 189.9, bonus: 11200, paymentUrl: "https://qqs5hg-h4.myshopify.com/cart/49462223339617:1?channel=buy_button" },
];

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const formatBrl = (value: number): string => brlFormatter.format(value);
