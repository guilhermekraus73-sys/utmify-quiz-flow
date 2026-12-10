import type { LocalMethodId } from "@/lib/local-methods";

// Brand-style payment marks drawn as inline SVG so every card has the same visual weight.
function Stars({ r = 13, n = 12 }: { r?: number; n?: number }) {
  return <>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return <text key={i} x={24 + r * Math.cos(a)} y={24 + r * Math.sin(a) + 2.2} fontSize="6.5" textAnchor="middle" fill="#ffcc00">★</text>; })}</>;
}
function UsFlag() {
  return (
    <svg viewBox="0 0 48 48" className="h-full w-full"><defs><clipPath id="usc"><circle cx="24" cy="24" r="24" /></clipPath></defs>
      <g clipPath="url(#usc)">{Array.from({ length: 13 }, (_, i) => <rect key={i} y={i * (48 / 13)} width="48" height={48 / 13} fill={i % 2 ? "#fff" : "#b22234"} />)}
        <rect width="24" height={48 * 7 / 13} fill="#3c3b6e" />
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={4 + (i % 4) * 5.5} cy={4 + Math.floor(i / 4) * 7} r="1.2" fill="#fff" />)}
      </g></svg>
  );
}
function Cards({ sm }: { sm: boolean }) {
  const h = sm ? "h-4" : "h-[18px] rounded-[3px] ring-1 ring-black/10";
  return (
    <span className="flex max-w-full flex-wrap items-center justify-center gap-1">
      <svg viewBox="0 0 40 24" className={h}><rect width="40" height="24" rx="3" fill="#fff" /><text x="20" y="16.5" fontSize="11" fontWeight="900" fontStyle="italic" textAnchor="middle" fill="#1a1f71" fontFamily="Arial">VISA</text></svg>
      <svg viewBox="0 0 40 24" className={h}><rect width="40" height="24" rx="3" fill="#fff" /><circle cx="16" cy="12" r="7" fill="#eb001b" /><circle cx="24" cy="12" r="7" fill="#f79e1b" fillOpacity=".9" /></svg>
      <svg viewBox="0 0 40 24" className={h}><rect width="40" height="24" rx="3" fill="#2e77bc" /><text x="20" y="15.5" fontSize="8.5" fontWeight="900" textAnchor="middle" fill="#fff" fontFamily="Arial">AMEX</text></svg>
      <svg viewBox="0 0 40 24" className={h}><rect width="40" height="24" rx="3" fill="#000" stroke="#555" /><text x="20" y="15.5" fontSize="8.5" fontWeight="700" textAnchor="middle" fill="#fff" fontFamily="Arial"> Pay</text></svg>
      <svg viewBox="0 0 40 24" className={h}><rect width="40" height="24" rx="3" fill="#fff" /><text x="20" y="15.5" fontSize="8.5" fontWeight="700" textAnchor="middle" fill="#3c4043" fontFamily="Arial"><tspan fill="#4285f4">G</tspan> Pay</text></svg>
    </span>
  );
}

export function MethodLogo({ id, size = "md" }: { id: LocalMethodId | "card"; size?: "sm" | "md" }) {
  const sm = size === "sm";
  const round = sm ? "h-6 w-6" : "h-12 w-12";
  if (id === "card") return <Cards sm={sm} />;
  if (id === "oxxo") return (
    <svg viewBox="0 0 104 48" className={sm ? "h-6" : "h-10"} aria-label="OXXO"><rect width="104" height="48" rx="5" fill="#e4002b" /><rect y="38" width="104" height="10" rx="0" fill="#ffcb05" /><rect x="10" y="7" width="84" height="26" rx="4" fill="none" stroke="#fff" strokeWidth="2.5" /><text x="52" y="28.5" fontSize="21" fontWeight="900" textAnchor="middle" fill="#fff" fontFamily="Arial" letterSpacing="1">oxxo</text></svg>
  );
  if (id === "spei") return (
    <svg viewBox="0 0 104 48" className={sm ? "h-6" : "h-10"} aria-label="SPEI"><rect x="1" y="1" width="102" height="46" rx="6" fill="#fff" stroke="#e5e7eb" strokeWidth="2" /><text x="14" y="33" fontSize="26" fontWeight="900" fill="#1b2a6b" fontFamily="Arial">SPE</text><rect x="74" y="13" width="6" height="21" fill="#f28c28" /><path d="M70 14 l10 -8 l3 12 z" fill="#f28c28" /></svg>
  );
  if (id === "cl") return (
    <svg viewBox="0 0 48 48" className={round} aria-label="Banco"><rect width="48" height="48" rx="9" fill="#2341a8" /><path d="M24 10 L37 17 H11 Z M13 19 h22 v2 H13z M14 23 h3 v10 h-3z M20.5 23 h3 v10 h-3z M27 23 h3 v10 h-3z M33 23 h1.5 v10 H33z M31 23 h3 v10 h-3z M12 35 h24 v3 H12z" fill="#fff" /></svg>
  );
  if (id === "cl_card") return (
    <svg viewBox="0 0 48 48" className={round} aria-label="Tarjeta"><rect width="48" height="48" rx="9" fill="#c8102e" /><path d="M9 16 h30 a3 3 0 0 1 3 3 v12 a3 3 0 0 1 -3 3 H9 a3 3 0 0 1 -3 -3 V19 a3 3 0 0 1 3 -3 z" fill="#fff" /><rect x="6" y="19" width="36" height="5" fill="#c8102e" /><rect x="11" y="29" width="10" height="3" rx="1.5" fill="#c8102e" /><rect x="24" y="29" width="6" height="3" rx="1.5" fill="#c8102e" /></svg>
  );
  if (id === "cl_wallet") return (
    <svg viewBox="0 0 48 48" className={round} aria-label="Billetera"><rect width="48" height="48" rx="9" fill="#2341a8" /><path d="M10 15 h22 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 H10 a3 3 0 0 1 -3 -3 V18 a3 3 0 0 1 3 -3 z" fill="#fff" /><path d="M30 21 h11 v8 h-11 a4 4 0 0 1 0 -8 z" fill="#2341a8" /><circle cx="34" cy="25" r="1.7" fill="#fff" /></svg>
  );
  if (id === "sepa") return (
    <svg viewBox="0 0 48 48" className={round} aria-label="Euro"><circle cx="24" cy="24" r="24" fill="#003399" /><Stars /></svg>
  );
  return <span className={`${round} inline-block`} aria-label="USD"><UsFlag /></span>;
}
