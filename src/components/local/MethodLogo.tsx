import { Landmark } from "lucide-react";
import type { LocalMethodId } from "@/lib/local-methods";

export function MethodLogo({ id, size = "md" }: { id: LocalMethodId | "card"; size?: "sm" | "md" }) {
  const h = size === "sm" ? "h-6 text-xs" : "h-10 text-lg";
  const c = size === "sm" ? "h-6 w-6" : "h-10 w-10";
  if (id === "oxxo") return <span className={`${h} inline-flex items-center rounded-md bg-[#e4002b] px-3 font-black tracking-wider text-white border-b-4 border-[#ffcb05]`}>OXXO</span>;
  if (id === "spei") return <span className={`${h} inline-flex items-center rounded-md bg-white px-3 font-black text-[#1b2a6b]`}>SPE<span className="text-[#f28c28]">I</span></span>;
  if (id === "cl") return <span className={`${c} inline-flex items-center justify-center rounded-lg bg-[#1e3a9e] text-white`}><Landmark className="h-1/2 w-1/2" /></span>;
  if (id === "sepa") return <span className={`${c} inline-flex items-center justify-center rounded-full bg-[#003399] text-[#ffcc00]`}>★</span>;
  if (id === "usd") return <span className={`${c} inline-flex items-center justify-center rounded-full bg-white ${size === "sm" ? "text-sm" : "text-2xl"}`}>🇺🇸</span>;
  return <span className="inline-flex gap-1 text-[9px] font-bold">{["VISA", "MC", "AMEX", "Pay", "G Pay"].map((b) => <span key={b} className="rounded bg-muted px-1">{b}</span>)}</span>;
}
