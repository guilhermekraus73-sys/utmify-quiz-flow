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
- BR funnel: /br/recharge package selection opens the own checkout /br/checkout/$pacote (Pix FreePay, card Cakto); player ID is passed via sessionStorage key br_player_id. Kirvano URLs stay in br-recharge only for the Método FF plans.
- BR card payments charge the Cakto offer price, so every price change in br-recharge must be applied to the matching Cakto offer in the same change.
- BR checkout pays through Cakto (src/lib/cakto.server.ts, br-payment.functions.ts, /api/public/cakto-webhook); orders live in br_orders, paid only via guarded update after amount check, so webhook and polling can both confirm safely.
- Pix in the BR checkout goes through FreePay (src/lib/freepay.server.ts, /api/public/freepay-webhook re-fetches the transaction since webhooks are unsigned); cards stay on Cakto; Mercado Pago code remains only to settle older Pix orders. Why: user chose this split.
- BR orders are reported to Utmify from src/lib/utmify-br.server.ts on Pix creation and on every guarded status change (MP, FreePay and Cakto). Why: Utmify tracks the BR funnel; failures are logged and never block payment.
- Keep the legacy root quiz in quiz.index.tsx under an Outlet-only quiz.tsx layout so /quiz and /quiz/br both render independently.
- The Método FF homepage shows the values its Kirvano checkouts charge, kept in metodo-ff, not the br-recharge diamond prices; isolate its theme under .metodo-page to preserve checkout styling.
- Método FF plan buttons open the matching Kirvano checkout directly; never route educational guide purchases into the diamond recharge checkout.
- /local non-card methods pay through XPag (src/lib/xpag.server.ts, local-payment.functions.ts, /api/public/xpag-webhook); orders live in local_orders, priced on the server from USD package values, and are marked paid only after re-reading the charge at XPag. Why: webhook is HMAC-signed but the consult is the source of truth.
