import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, BookOpen, Check, Crosshair, Diamond, Gamepad2, Layers3, ShieldCheck, Swords, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { metodoFfPlans } from "@/lib/metodo-ff";
import { formatBrl } from "@/lib/br-recharge";
import { captureUtms } from "@/lib/utm";
import battleImage from "@/assets/quiz/q1-battle-royale.jpg";
import skinsImage from "@/assets/quiz/q9-skins.jpg";
import ranksImage from "@/assets/quiz/q7-ranks.jpg";

const title = "Método FF | Do primeiro drop à próxima patente";
const description = "Guias de Free Fire para iniciantes e jogadores avançados. Explore seis planos com fundamentos, treino, estratégias de ranqueada, skins e diamantes.";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600;700&display=swap" }] }),
  component: MetodoFf,
});

function MetodoFf() {
  const [selectedPlan, setSelectedPlan] = useState<(typeof metodoFfPlans)[number] | null>(null);
  useEffect(() => { document.documentElement.lang = "pt-BR"; captureUtms(); }, []);
  const showPlans = () => document.getElementById("planos")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });

  return (
    <div className="metodo-page min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 md:px-10">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Método FF, início"><span className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground"><Crosshair className="size-6" /></span><span className="metodo-display text-3xl font-bold">MÉTODO <span className="text-primary">FF</span></span></Link>
          <nav className="flex items-center gap-4 md:gap-8" aria-label="Navegação principal">
            <Button variant="ghost" onClick={showPlans} className="hidden sm:inline-flex">Os planos</Button>
            <Button asChild variant="ghost" className="hidden md:inline-flex"><Link to="/quiz">Quiz Free Fire <ArrowUpRight /></Link></Button>
            <Button onClick={showPlans} className="h-10">Explorar planos <ArrowUpRight /></Button>
          </nav>
        </div>
      </header>
      <main>
        <section className="metodo-hero relative isolate overflow-hidden">
          <img src={battleImage} alt="Squad de Free Fire em uma batalha" className="absolute inset-0 -z-20 h-full w-full object-cover object-center md:object-[center_35%]" fetchPriority="high" />
          <div className="metodo-hero-shade absolute inset-0 -z-10" />
          <div className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-8">
            <div className="max-w-xl">
              <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase"><span className="h-2 w-2 bg-primary" /> Conhecimento é seu melhor equipamento</p>
              <h1 className="metodo-display text-7xl font-extrabold leading-[0.88] sm:text-8xl">MÉTODO <span className="text-primary">FF.</span></h1>
              <h2 className="metodo-display mt-5 max-w-md text-4xl font-semibold uppercase leading-none md:text-5xl">Do primeiro drop<br />à próxima patente.</h2>
              <p className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground">Menos improviso. Mais estratégia. Guias para entender o jogo, aprimorar sua mira e construir sua evolução no Free Fire.</p>
              <Button size="lg" onClick={showPlans} className="mt-7 h-12 px-7 font-bold">Encontrar meu plano <ArrowUpRight /></Button>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted-foreground"><span className="flex items-center gap-2"><BookOpen className="size-4 text-primary" /> Do básico ao avançado</span><span className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" /> Sem hacks. Sem atalhos.</span></div>
            </div>
          </div>
          <div className="absolute bottom-5 right-6 hidden items-center gap-2 text-xs text-muted-foreground md:flex">SUA EVOLUÇÃO COMEÇA AQUI <ArrowDown className="size-4" /></div>
        </section>
        <div className="border-y border-border bg-secondary">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-5 py-6 text-sm md:grid-cols-4 md:px-10">
            {[{ icon: Crosshair, text: "Mira & movimentação" }, { icon: Trophy, text: "Estratégia de ranqueada" }, { icon: Diamond, text: "Skins & diamantes" }, { icon: Swords, text: "Solo & squad" }].map(({ icon: Icon, text }) => <div key={text} className="flex items-center justify-center gap-2.5"><Icon className="size-5 shrink-0 text-primary" /><span>{text}</span></div>)}
          </div>
        </div>
        <section id="planos" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-16 md:px-10 md:py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5"><div><p className="mb-3 text-xs font-bold uppercase text-primary">01 / Escolha seu próximo nível</p><h2 className="metodo-display text-4xl font-bold uppercase md:text-5xl">Um plano para cada jogador.</h2></div><p className="max-w-xs text-sm leading-relaxed text-muted-foreground">Cada nível reúne tudo do anterior e acrescenta uma nova etapa à sua jornada.</p></div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {metodoFfPlans.map((plan, index) => <article key={plan.id} className={`relative flex flex-col rounded-lg border bg-card p-6 ${plan.id === 4 ? "border-primary" : "border-border"}`}>
              <div className="mb-6 flex items-center justify-between"><span className="metodo-display text-3xl font-semibold text-muted-foreground/50">0{plan.id}</span>{plan.id === 4 ? <span className="flex items-center gap-1.5 text-xs font-bold text-primary"><Zap className="size-3.5" /> FOCO NA RANQUEADA</span> : <Layers3 className="size-5 text-muted-foreground" />}</div>
              <h3 className="metodo-display text-3xl font-bold uppercase">{plan.name}</h3><p className="mt-1 text-sm text-muted-foreground">{plan.subtitle}</p>
              <div className="my-6 flex items-baseline gap-2"><span className="text-3xl font-bold">{formatBrl(plan.priceBrl)}</span><span className="text-xs text-muted-foreground">/ plano</span></div>
              <div className="mb-5 h-px bg-border" />
              <p className="mb-4 text-xs font-semibold uppercase text-muted-foreground">{index === 0 ? "Sua base de jogo" : `Tudo do ${metodoFfPlans[index - 1]?.name} + mais`}</p>
              <ul className="mb-7 flex-1 space-y-3">{plan.benefits.map((benefit, i) => <li key={benefit} className={`flex items-start gap-2.5 text-sm leading-relaxed ${i === plan.benefits.length - 1 ? "text-foreground" : "text-muted-foreground"}`}><Check className="mt-1 size-3.5 shrink-0 text-primary" />{benefit}</li>)}</ul>
              <Button variant={plan.id === 4 ? "default" : "outline"} onClick={() => setSelectedPlan(plan)} className="h-11 w-full justify-between">Ver plano {plan.name} <ArrowUpRight /></Button>
            </article>)}
          </div>
          <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">Conteúdo educacional independente. Os planos não prometem patentes, skins ou diamantes gratuitos.</p>
        </section>
        <section className="border-y border-border bg-secondary">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-2 md:px-10 md:py-20">
            <div><p className="mb-3 text-xs font-bold uppercase text-primary">02 / Mais conhecimento. Melhor jogo.</p><h2 className="metodo-display max-w-sm text-5xl font-bold uppercase leading-none">Sua melhor arma<br />é a estratégia.</h2><p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">Entender o mapa, escolher as batalhas certas e usar seus recursos com inteligência faz parte de uma evolução consistente. Do primeiro dia às partidas mais disputadas.</p><Button variant="link" onClick={showPlans} className="mt-5 px-0 font-bold">Conhecer os planos <ArrowUpRight /></Button></div>
            <div className="grid grid-cols-2 gap-4"><div><img src={ranksImage} alt="Patentes e progressão no Free Fire" className="aspect-[4/3] w-full rounded-md object-cover" loading="lazy" /><h3 className="mt-4 flex items-center gap-2 font-semibold"><Trophy className="size-4 text-primary" /> Jogue para evoluir</h3><p className="mt-2 text-xs leading-relaxed text-muted-foreground">Posicionamento, consistência e decisões melhores na ranqueada.</p></div><div className="pt-8"><img src={skinsImage} alt="Skins e personalizações do Free Fire" className="aspect-[4/3] w-full rounded-md object-cover" loading="lazy" /><h3 className="mt-4 flex items-center gap-2 font-semibold"><Diamond className="size-4 text-primary" /> Valorize seus recursos</h3><p className="mt-2 text-xs leading-relaxed text-muted-foreground">Entenda eventos e planeje o uso de diamantes para novas skins.</p></div></div>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-8 px-5 py-16 md:grid-cols-[1fr_1.5fr] md:px-10"><div><p className="mb-3 text-xs font-bold uppercase text-primary">03 / Sem dúvidas no caminho</p><h2 className="metodo-display text-4xl font-bold uppercase">Antes do próximo drop.</h2></div><Accordion type="single" collapsible>
          <AccordionItem value="beginner"><AccordionTrigger>O Método FF é para iniciantes?</AccordionTrigger><AccordionContent>Sim. O plano Iniciante começa pelos fundamentos e controles. Os níveis seguintes ampliam o conteúdo até estratégias avançadas.</AccordionContent></AccordionItem>
          <AccordionItem value="plans"><AccordionTrigger>Qual é a diferença entre os planos?</AccordionTrigger><AccordionContent>Cada plano inclui os temas do anterior e um novo benefício. Iniciante traz fundamentos; Evolução acrescenta treino; Competitivo, estratégia de mapa; Elite, ranqueada e squad; Mestre, skins e recursos; Lenda, um plano completo de evolução.</AccordionContent></AccordionItem>
          <AccordionItem value="items"><AccordionTrigger>Os guias incluem skins ou diamantes?</AccordionTrigger><AccordionContent>Não. O conteúdo aborda como entender eventos, skins e o uso consciente de diamantes. Não inclui itens, moedas do jogo ou garantia de subir patente.</AccordionContent></AccordionItem>
          <AccordionItem value="official"><AccordionTrigger>O Método FF é oficial da Garena?</AccordionTrigger><AccordionContent>Não. Método FF é um projeto educacional independente, sem vínculo oficial com a Garena ou o Free Fire.</AccordionContent></AccordionItem>
        </Accordion></section>
      </main>
      <footer className="border-t border-border"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-8 md:px-10"><span className="metodo-display text-2xl font-bold">MÉTODO <span className="text-primary">FF.</span></span><p className="max-w-sm text-xs text-muted-foreground">© Método FF. Projeto independente. Free Fire e suas marcas pertencem aos respectivos titulares.</p><Button asChild variant="ghost" size="sm"><Link to="/quiz">Fazer o quiz <Gamepad2 /></Link></Button></div></footer>
      <Dialog open={selectedPlan !== null} onOpenChange={(open) => { if (!open) setSelectedPlan(null); }}><DialogContent className="metodo-page bg-card text-foreground"><DialogHeader><DialogTitle className="metodo-display text-3xl uppercase">Método FF · {selectedPlan?.name}</DialogTitle><DialogDescription>{selectedPlan?.subtitle}</DialogDescription></DialogHeader><p className="text-3xl font-bold text-primary">{formatBrl(selectedPlan?.priceBrl ?? 0)}</p><ul className="space-y-3">{selectedPlan?.benefits.map((benefit) => <li key={benefit} className="flex items-start gap-2 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{benefit}</li>)}</ul><p className="border-t border-border pt-4 text-sm text-muted-foreground">Guias em preparação. A compra deste conteúdo ainda não está disponível.</p><Button onClick={() => setSelectedPlan(null)} variant="outline">Voltar aos planos</Button></DialogContent></Dialog>
    </div>
  );
}
