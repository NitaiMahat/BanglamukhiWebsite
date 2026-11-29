# Current launch checklist

The website has been transformed beyond the original local demo. Use [the current root checklist](../PRE_LAUNCH_CHECKLIST.md) and [deployment guide](../DEPLOYMENT.md) for the real backend and staff workflows. The material below documents the earlier demo and must not be used as the current production setup procedure.

---

# Before collecting real stock

The customer journey is: **Choose materials → Add to My list → Ask Rabi for a price.** Asking does not place an order. There is no payment on this website. Bargaining is optional.

The current preview saves requests on the visitor’s device. It does not notify the business. Use it to test understanding, then connect a real request service before opening it to customers.

## 1. Agree on the business message

Proposed slogan: **Good materials. Clear advice.**

Nepali: **गुणस्तरीय सामग्री। स्पष्ट सल्लाह।**

Mission: **To make buying construction materials easier by explaining the choices, discussing fair prices, and helping each customer prepare the right material list.**

Rabi should review the English and Nepali wording. Confirm that the website describes how the shop actually helps people. The slogan, mission, vision and promise are centralized in `src/lib/config.ts`.

## 2. Make it easy to reach a real person

- Verify the business phone and WhatsApp number; confirm who answers them.
- Confirm opening hours and try the configured directions on a phone. The owner-supplied J8HW+89X address and business Place ID are now used by the home and Contact maps.
- Take a clear photograph of the shop front so a visitor can recognize it.
- Decide who checks online price requests and during which business hours. Only publish a response-time promise the team can meet.
- Keep help in the same place across pages. The site now has a consistent mobile “Ask Rabi for help” action. Until a phone is configured it opens the Contact page.

## 3. Agree how quotations work

Write down these decisions with Rabi:

- Which materials are normally stocked, which can be sourced, and which categories are only future possibilities? The 50-category preview does not mean every item is sold by the shop.
- Does a quoted price include VAT? How are delivery charges, unloading and difficult site access handled?
- How long is a price valid, and when is stock reserved?
- Who may accept discounts? Store purchase costs and minimum prices separately from public product information.
- How does the customer confirm a real order after receiving a price? How are pickup, delivery, payment and returns discussed?

The site must explain the agreed rules in plain language. Do not invent rates, guarantees or operating hours to fill gaps.

## 4. Test with five existing customers

Choose people who do not regularly shop online. Give them a phone and the preview. Let them try without pointing to buttons. Use sample contact details.

Ask them to:

1. Explain what Bangalamukhi sells and where the shop is.
2. Find cement, add 20 bags to My list, and ask for a price.
3. Find help when they do not know a pipe size.
4. Explain whether they have paid, placed an order, or only made a request.
5. Explain whether the preview actually sent anything to Rabi.

Watch where they pause, go back or ask for an explanation. Simplify those parts before adding features. Repeat with the preferred Nepali/English setting. Check larger phone text as well as normal text.

## 5. Prepare the real information

- Start with the materials customers ask for most often. Collect correct names, units, variants and approved photos before expanding the visible catalog.
- Use `docs/stock-template.csv` for public catalog information. Unknown prices/stock should stay blank in the collection sheet, not be invented.
- Keep `docs/private-pricing-template.csv` restricted to staff. Never publish purchase costs or minimum prices in a public spreadsheet or product response.
- Review the expanded category list with Rabi and mark categories that the business does not actually supply.

## 6. Connect and verify before public launch

- Add a trusted backend for requests and notifications, real staff authentication and role-based access, and shared product/stock storage. The current demo admin gate is not authentication.
- Try a request from one phone and confirm that Rabi receives it on a different device. Check replies and price acceptance in both English and Nepali.
- Replace sample prices, inventory and illustrations with verified information. Remove the preview message only after requests really reach the shop.
- Verify phone/WhatsApp links, shop directions, final quote terms and what personal details the business keeps.

The aim is a small, understandable service that the shop can operate reliably. Real stock data comes after the message, customer journey and response process are agreed.

Design guidance: [W3C on keeping help in a consistent place](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html). The five-customer exercise above is a practical project test, not an accessibility certification.
