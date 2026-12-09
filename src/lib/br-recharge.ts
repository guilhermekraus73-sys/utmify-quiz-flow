export type BrRechargePackage = {
  id: number;
  diamonds: number;
  priceBrl: number;
  bonus: number;
  paymentUrl: string;
};

export const brRechargePackages: BrRechargePackage[] = [
  { id: 1, diamonds: 5600, priceBrl: 39.9, bonus: 1120, paymentUrl: "https://pay.kirvano.com/94ada522-3bf3-4aea-814c-3044222d226e" },
  { id: 2, diamonds: 11200, priceBrl: 79.9, bonus: 2240, paymentUrl: "https://pay.kirvano.com/af45f35b-5874-49f8-b1dc-5e91b3ae9608" },
  { id: 3, diamonds: 22400, priceBrl: 109.9, bonus: 4480, paymentUrl: "https://pay.kirvano.com/ade7afb3-8d4c-4e19-b3b5-575ac360d800" },
  { id: 4, diamonds: 29500, priceBrl: 129.9, bonus: 5900, paymentUrl: "https://pay.kirvano.com/74ae0d1b-15ab-4cdc-ae23-fcd2ddfdb26f" },
  { id: 5, diamonds: 39200, priceBrl: 159.9, bonus: 7840, paymentUrl: "https://pay.kirvano.com/66ba3594-597e-483b-ad0c-040ebfe22e3a" },
  { id: 6, diamonds: 56600, priceBrl: 189.9, bonus: 11200, paymentUrl: "https://pay.kirvano.com/6dd43d3b-f131-40ff-8e03-5105105df2f4" },
];

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const formatBrl = (value: number): string => brlFormatter.format(value);
