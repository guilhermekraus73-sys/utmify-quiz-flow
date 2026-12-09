<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
 
- Keep international billing-country data, field validation and Stripe address mapping in the shared checkout-billing module so all checkout amounts use consistent billing rules.
- Local checkout prices use USD package values, fresh exchange rates and account-supported currencies; payment handlers verify expiring HMAC quotes and never trust browser amounts.
- BR funnel: /br/recharge -> /br/checkout/$pacote (own buyer form + summary) -> Shopify cart with UTMs and prefilled email; player ID passed via sessionStorage key br_player_id.
- BR checkout pays through Cakto (src/lib/cakto.server.ts, br-payment.functions.ts, /api/public/cakto-webhook); orders live in br_orders, paid only via guarded update after amount check, so webhook and polling can both confirm safely.
- Pix in the BR checkout goes through Mercado Pago (connector gateway, src/lib/mercadopago.server.ts, /api/public/mercadopago-webhook); cards stay on Cakto. Why: user chose this split.
- BR orders are reported to Utmify from src/lib/utmify-br.server.ts on Pix creation and on every guarded status change (MP and Cakto). Why: Utmify tracks the BR funnel; failures are logged and never block payment.
- Keep the legacy root quiz in quiz.index.tsx under an Outlet-only quiz.tsx layout so /quiz and /quiz/br both render independently.
- The Método FF homepage uses BR recharge prices from br-recharge through metodo-ff; isolate its theme under .metodo-page to preserve checkout styling.
- Do not route educational guide purchases into the diamond recharge checkout; guide sales stay unavailable until delivery and payment setup are provided.
