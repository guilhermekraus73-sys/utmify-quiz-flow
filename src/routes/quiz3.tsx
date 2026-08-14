import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

const CHECKOUT_BASE = "https://nutdrs-wa.myshopify.com/cart/59773741760593:1?channel=buy_button";

export const Route = createFileRoute("/quiz3")({
  head: () => ({
    meta: [
      { title: "MegaRetro Hub — Más de 300.000 juegos retro en un solo lugar" },
      {
        name: "description",
        content:
          "Accede a más de 300.000 juegos clásicos en PC, celular y tablet. Pago único, descarga inmediata y sin configuraciones complicadas.",
      },
      { property: "og:title", content: "MegaRetro Hub — Más de 300.000 juegos retro" },
      {
        property: "og:description",
        content:
          "Accede a más de 300.000 juegos clásicos en PC, celular y tablet. Pago único y descarga inmediata.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GamePage,
});

const consoles = [
  { name: "PlayStation", games: "+2.500 juegos", icon: "🎮" },
  { name: "PlayStation 2", games: "+3.800 juegos", icon: "🕹️" },
  { name: "PSP", games: "+1.400 juegos", icon: "📀" },
  { name: "Nintendo Switch", games: "+700 juegos", icon: "🎏" },
  { name: "Nintendo 64", games: "+390 juegos", icon: "🍄" },
  { name: "Super Nintendo", games: "+1.700 juegos", icon: "⭐" },
  { name: "Nintendo NES", games: "+1.200 juegos", icon: "👾" },
  { name: "GameCube", games: "+550 juegos", icon: "🧊" },
  { name: "Nintendo Wii", games: "+600 juegos", icon: "🎳" },
  { name: "Sega Genesis", games: "+900 juegos", icon: "💠" },
  { name: "Dreamcast", games: "+400 juegos", icon: "🌀" },
  { name: "Xbox Clásica", games: "+870 juegos", icon: "🎯" },
  { name: "Arcade / MAME", games: "+5.000 juegos", icon: "🏆" },
];

const stats = [
  { value: "100+", label: "sistemas" },
  { value: "300.000", label: "juegos listos" },
  { value: "5 min", label: "para jugar" },
  { value: "HD / 4K", label: "escala gráfica" },
];

const steps = [
  {
    n: "01",
    title: "Pagas y recibes el correo",
    text: "El acceso llega a tu email apenas se confirma el pago.",
  },
  {
    n: "02",
    title: "Descargas el sistema",
    text: "Instalador base de solo 9 GB. Los juegos los bajas a la carta desde la interfaz.",
  },
  {
    n: "03",
    title: "Abres y juegas",
    text: "Sin instalaciones raras ni configuraciones. En 5 minutos estás jugando.",
  },
];

const devices = [
  { icon: "💻", title: "PC Windows", text: "Windows 10 / 11 (64 bits)" },
  { icon: "📱", title: "Celular Android", text: "Lleva tus clásicos contigo" },
  { icon: "🖥️", title: "Tablet Android", text: "Pantalla grande para disfrutar más" },
  { icon: "🎮", title: "Controles USB / Bluetooth", text: "Conecta tu control favorito" },
];

const reviews = [
  {
    text: "Descargué, abrí, conecté el control y en minutos ya estaba jugando con mi hijo. Justo lo que buscaba.",
    author: "Carlos M. (42) · MX",
  },
  {
    text: "Llevaba años intentando volver a los juegos de mi infancia sin llenar la laptop de programas raros. Esto lo resolvió.",
    author: "Alejandro R. (37) · AR",
  },
  {
    text: "No tengo tiempo para tutoriales largos. Los tres pasos son claros y funcionan tal cual dicen.",
    author: "Mauricio T. (48) · CL",
  },
  {
    text: "Gasté de más en mini consolas que se rompían. Aquí tengo todo junto y sin cargos escondidos.",
    author: "Javier O. (39) · CO",
  },
  {
    text: "No soy nada técnico y aun así lo dejé listo solo. Ya estoy jugando los arcades del barrio.",
    author: "Roberto G. (45) · PE",
  },
  {
    text: "El instalador base es liviano y bajo únicamente lo que quiero jugar. Muy práctico.",
    author: "Diego V. (41) · UY",
  },
];

const faqs = [
  {
    q: "¿Cómo recibo el sistema?",
    a: "Al confirmarse el pago te enviamos automáticamente un correo con el enlace de descarga y las instrucciones de acceso.",
  },
  {
    q: "¿Cuánto espacio necesito en mi PC?",
    a: "El sistema base pesa unos 9 GB. Después decides qué juegos descargar, así que el espacio depende solo de lo que quieras tener.",
  },
  {
    q: "¿Funciona con mi joystick?",
    a: "Sí. Es compatible con la mayoría de controles USB y Bluetooth: Xbox, PlayStation y genéricos.",
  },
  {
    q: "¿Funciona en mi PC?",
    a: "Funciona en Windows 10 y 11 de 64 bits. No necesitas una máquina potente para los sistemas clásicos.",
  },
  {
    q: "¿Funciona en celular o tablet?",
    a: "Sí, con el complemento para Android puedes jugar en celulares y tablets compatibles.",
  },
  {
    q: "¿Es seguro? ¿Tiene virus?",
    a: "La descarga viene de nuestros servidores privados y está libre de software no deseado.",
  },
  {
    q: "¿Necesito internet para jugar?",
    a: "Solo para descargar. Una vez que el juego está en tu equipo puedes jugarlo sin conexión.",
  },
  {
    q: "¿Puedo guardar mis partidas?",
    a: "Sí. Puedes usar los guardados del propio juego y también los save states del emulador.",
  },
  {
    q: "¿El pago es seguro?",
    a: "El cobro se procesa en pasarelas cifradas con SSL. Es un pago único, sin suscripciones.",
  },
  {
    q: "¿Recibo actualizaciones?",
    a: "Sí, las mejoras del sistema y del catálogo están incluidas en tu acceso.",
  },
  {
    q: "¿Se ven bien los gráficos?",
    a: "Puedes escalar la imagen a HD o 4K desde el emulador, con mejor calidad que en las consolas originales.",
  },
];

function useCheckoutUrl() {
  const [url, setUrl] = useState(CHECKOUT_BASE);
  useEffect(() => {
    const search = window.location.search.replace(/^\?/, "");
    setUrl(search ? `${CHECKOUT_BASE}&${search}` : CHECKOUT_BASE);
  }, []);
  return url;
}

function PriceBlock({ label, cta, href }: { label: string; cta: string; href: string }) {
  return (
    <div className="retro-card mx-auto max-w-md p-6 text-center">
      <div className="flex items-end justify-center gap-3">
        <span className="text-5xl font-extrabold retro-neon">$14</span>
        <span className="text-2xl font-semibold line-through retro-muted">$34</span>
        <span className="pb-1 text-sm retro-muted">USD</span>
      </div>
      <p className="mt-2 text-sm retro-muted">{label}</p>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[color:var(--retro-yellow)]">
        ⚠️ Producto 100% digital · enlace de descarga inmediato por correo
      </p>
      <p className="mt-2 text-sm font-semibold text-[color:var(--retro-magenta)]">
        🔥 Solo 48 licencias de alta velocidad restantes para hoy.
      </p>
      <a href={href} className="retro-cta mt-5">
        {cta}
      </a>
      <p className="mt-3 text-xs retro-muted">🔒 Pago protegido y procesado al instante</p>
    </div>
  );
}

function GamePage() {
  const checkout = useCheckoutUrl();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="retro-page">
      <div className="retro-topbar">
        🚀 NUEVA CLOUD EDITION: servidores privados de alta velocidad activos. Descarga el sistema
        ligero de 9 GB en minutos. Licencias VIP restantes hoy: 48.
      </div>

      <main className="mx-auto w-full max-w-5xl px-4 pb-20">
        {/* Hero */}
        <section className="py-12 text-center">
          <p className="retro-logo-top text-sm sm:text-base">MEGARETRO</p>
          <p className="retro-logo-bottom mt-1 text-xl sm:text-2xl">◄ HUB ►</p>

          <h1 className="mx-auto mt-8 max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">
            Toda tu infancia en un solo lugar.
            <span className="mt-3 block retro-neon">Más de 300.000 juegos</span>
          </h1>
          <p className="mt-4 text-sm retro-muted">Compatible con PC, celular y tablet</p>

          <div className="retro-card mx-auto mt-8 max-w-3xl p-6 text-left">
            <p className="text-base retro-muted">
              Te llega el acceso directo para la descarga. Eliges los juegos que quieras desde la
              interfaz y <strong className="text-[color:var(--retro-yellow)]">ya estás jugando</strong>.
              Sin configurar nada, sin virus, sin frustraciones.
            </p>
            <p className="mt-4 text-sm retro-muted">
              ✨ Puedes escalar cualquier juego a HD o 4K desde el emulador — gráficos mucho mejores
              que en las consolas originales.
            </p>
          </div>
        </section>

        {/* Console marquee */}
        <section className="overflow-hidden py-4">
          <div className="retro-marquee">
            {[...consoles, ...consoles].map((c, i) => (
              <div key={i} className="retro-chip flex shrink-0 items-center gap-2 whitespace-nowrap">
                <span>{c.icon}</span>
                {c.name}
              </div>
            ))}
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-2 gap-4 py-10 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="retro-card p-5 text-center">
              <p className="text-2xl font-extrabold retro-neon">{s.value}</p>
              <p className="mt-1 text-xs retro-muted">{s.label}</p>
            </div>
          ))}
        </section>

        {/* Pricing 1 */}
        <section className="py-8">
          <h2 className="mb-6 text-center text-3xl font-extrabold">Empieza a jugar hoy mismo</h2>
          <PriceBlock
            label="Pago único · Sin suscripción · 59% OFF"
            cta="⚡ Comprar acceso por $14 USD"
            href={checkout}
          />
        </section>

        {/* Devices */}
        <section className="py-12">
          <p className="text-center text-xs font-bold tracking-[0.3em] text-[color:var(--retro-magenta)]">
            JUEGA DONDE QUIERAS
          </p>
          <h2 className="mt-3 text-center text-3xl font-extrabold">
            Compatible con PC, celular y tablet
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm retro-muted">
            Funciona principalmente en PC con Windows 10/11, y también en celulares y tablets
            Android con el complemento compatible.
          </p>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {devices.map((d) => (
              <div key={d.title} className="retro-card p-5 text-center">
                <div className="text-3xl">{d.icon}</div>
                <p className="mt-3 font-semibold">{d.title}</p>
                <p className="mt-1 text-xs retro-muted">{d.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Consoles grid */}
        <section className="py-12">
          <h2 className="text-center text-3xl font-extrabold">Todas tus consolas favoritas</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {consoles.map((c) => (
              <div key={c.name} className="retro-card p-5 text-center">
                <div className="text-3xl">{c.icon}</div>
                <p className="mt-3 font-semibold">{c.name}</p>
                <p className="mt-1 text-xs retro-muted">{c.games}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-sm retro-muted">
            + Switch, Wii U, 3DS, NDS, GBA, Saturn, Atari, Neo Geo y muchas más...
          </p>
        </section>

        {/* Steps */}
        <section className="py-12">
          <h2 className="text-center text-3xl font-extrabold">Así de simple</h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="retro-card p-6">
                <p className="text-3xl font-extrabold text-[color:var(--retro-magenta)]">{s.n}</p>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm retro-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Reviews */}
        <section className="py-12">
          <h2 className="text-center text-3xl font-extrabold">Reseñas de clientes</h2>
          <p className="mt-2 text-center text-sm retro-muted">+10.000 descargas verificadas</p>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => (
              <div key={r.author} className="retro-card p-5">
                <p className="text-xs font-semibold text-[color:var(--retro-cyan)]">
                  ✅ Compra verificada
                </p>
                <p className="mt-3 text-sm retro-muted">"{r.text}"</p>
                <p className="mt-3 text-xs font-semibold">— {r.author}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="py-12">
          <h2 className="text-center text-3xl font-extrabold">Preguntas frecuentes</h2>
          <div className="mx-auto mt-8 max-w-2xl space-y-3">
            {faqs.map((f, i) => (
              <div key={f.q} className="retro-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpen(open === i ? null : i)}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left font-semibold"
                >
                  {f.q}
                  <span className="text-[color:var(--retro-cyan)]">{open === i ? "−" : "+"}</span>
                </button>
                {open === i ? <p className="px-4 pb-4 text-sm retro-muted">{f.a}</p> : null}
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-12">
          <h2 className="mb-6 text-center text-3xl font-extrabold">Tu infancia, a un click.</h2>
          <PriceBlock
            label="Pago único · Sin suscripción · 59% OFF"
            cta="⚡ Pagar seguro (Stripe / PayPal / Card)"
            href={checkout}
          />
          <div className="retro-card mx-auto mt-6 max-w-2xl p-6 text-sm retro-muted">
            <p className="font-semibold text-[color:var(--retro-text)]">
              🔒 Tu pago está protegido y procesado al instante
            </p>
            <p className="mt-2">
              Acceso inmediato a través de pasarelas cifradas con seguridad SSL. Sin suscripciones
              ni cargos sorpresa: un solo pago y acceso de por vida.
            </p>
            <ul className="mt-3 space-y-1">
              <li>🌎 Aceptamos Stripe, PayPal, Apple Pay, Google Pay, Visa, Mastercard y AMEX.</li>
              <li>📩 Entrega inmediata: recibes el enlace de acceso en tu correo.</li>
            </ul>
            <p className="mt-4 text-xs">
              ⚠️ Aviso de descarga: el software base es ultraligero (9 GB) y te da acceso a la nube
              privada para descargar los juegos que quieras con un clic.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[color:var(--retro-border)] py-8 text-center text-xs retro-muted">
        © {new Date().getFullYear()} MegaRetro Hub. Todos los derechos reservados.
      </footer>
    </div>
  );
}
