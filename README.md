# CENTRAL PRIVATE INVESTIGATION (CPI)

Static website deployed from the repository root on Vercel.

## Vercel settings
- Framework preset: Other
- Root directory: `./`
- Build command: leave blank
- Output directory: `.`
- Install command: leave blank

## Enquiry and payment journey
- New enquiries start on the homepage plan cards or the Plans & Payment page.
- Visitors select a listed USD package, choose a service category, enter contact details, review the USDT / BNB Smart Chain payment instructions, then submit a transaction reference and receipt.
- The payment form sends multipart data to the Vercel endpoint `/api/submit-enquiry`.
- The endpoint sends the form details and the uploaded PNG, JPG or PDF receipt as an actual email attachment through Resend to `centralprivateinvestigation0@gmail.com`.
- Each submission is explicitly marked UNVERIFIED. A receipt or transaction reference is not proof of payment; CPI must independently verify the transaction on-chain and separately assess the requested work before confirming payment or accepting an engagement.
- After verification and scope review, the team can email the appropriate detailed case-information form. Do not collect passwords, OTPs, banking PINs, recovery phrases or private keys.

## Resend email configuration
Set these environment variables in Vercel for Production:
- `RESEND_API_KEY`: Resend API key (sensitive).
- `CPI_FROM_EMAIL`: a sender identity on a domain verified in the Resend account, for example `CPI Website <enquiries@your-verified-domain.com>`.

The API currently falls back to Resend's test sender `onboarding@resend.dev` when `CPI_FROM_EMAIL` is not configured. That test sender is not suitable for unrestricted customer mail and can contribute to delivery restrictions or spam placement. Verify a domain you control in Resend, publish the exact DNS records Resend provides, then set `CPI_FROM_EMAIL` to an address on that verified domain. Do not use a sender address on a domain you do not own or have authorization to send from.

## Important launch checks
- Confirm the receiving wallet address and supported USDT token/network before accepting funds.
- Send a small test transfer before publishing payment instructions.
- Complete and publish an accurate privacy notice, including data controller, jurisdiction, retention, processors and privacy rights.
- Confirm all services offered are lawful and appropriately authorized in each jurisdiction.
- Review Resend's current privacy and retention terms before collecting customer data.

## Files
- `index.html` — homepage with required plan selection
- `payment.html` — package selection, payment instructions and proof upload
- `api/submit-enquiry.js` — server-side email delivery, receipt attachment and transaction-hash format validation
- `site.css` and `site.js` — shared responsive styling, accessible navigation and page behavior
- `enquiries.html` — redirects to the required plan/payment flow
- `privacy.html` — interim privacy notice; business identity, jurisdiction and retention details still need to be completed before unrestricted public intake
