import { brRechargePackages } from "./br-recharge";

const levels = [
  { name: "Iniciante", subtitle: "Comece com a base certa", benefit: "Fundamentos, controles e configuração inicial" },
  { name: "Evolução", subtitle: "Mais controle em cada partida", benefit: "Rotina de treino de mira e movimentação" },
  { name: "Competitivo", subtitle: "Jogue com mais estratégia", benefit: "Rotação de mapa, posicionamento e leitura de zona" },
  { name: "Elite", subtitle: "Seu próximo passo na ranqueada", benefit: "Planejamento para subir patente e jogar em squad" },
  { name: "Mestre", subtitle: "Faça escolhas mais inteligentes", benefit: "Guia de eventos, skins e uso consciente de diamantes" },
  { name: "Lenda", subtitle: "A jornada mais completa", benefit: "Estratégias avançadas e plano de treino completo" },
];

// Os planos do Método FF são entregues pela Kirvano, que cobra o valor fixo
// cadastrado em cada checkout. O preço exibido é exatamente esse valor, então
// ele não acompanha automaticamente os preços de diamante de br-recharge.
const kirvanPriceBrl = [39.9, 79.9, 109.9, 129.9, 159.9, 189.9];

export const metodoFfPlans = brRechargePackages.map((pkg, index) => ({
  id: pkg.id,
  priceBrl: kirvanPriceBrl[index] ?? pkg.priceBrl,
  paymentUrl: pkg.paymentUrl,
  name: levels[index]?.name ?? "",
  subtitle: levels[index]?.subtitle ?? "",
  benefits: levels.slice(0, index + 1).map((level) => level.benefit),
}));
