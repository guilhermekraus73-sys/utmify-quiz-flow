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
