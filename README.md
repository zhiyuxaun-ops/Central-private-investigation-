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
- Visitors select one of the listed USD packages, choose a lawful service category, enter basic contact details, review the USDT / BNB Smart Chain payment instructions, then submit a transaction hash and payment receipt.
- The payment form posts multipart data to FormSubmit and is addressed to `centralprivateinvestigation0@gmail.com`.
- The mailbox owner must complete FormSubmit's first-use activation email before submissions can be delivered. Test the form after activation.
- Payment proof is a claim only. CPI must independently verify the on-chain transaction and separately assess the requested work before confirming payment or accepting an engagement.
- After verification and scope review, the team can email the appropriate detailed case-information form. Do not collect passwords, OTPs, banking PINs, recovery phrases or private keys.

## Important launch checks
- Confirm the receiving wallet address and supported USDT token/network before accepting funds.
- Send a small test transfer before publishing payment instructions.
- Complete and publish an accurate privacy notice, including data controller, jurisdiction, retention, processors and privacy rights.
- Confirm all services offered are lawful and appropriately authorized in each jurisdiction.
- Resend is the email delivery processor. Review its current privacy and retention terms before collecting customer data.

## Files
- `index.html` — homepage with required plan selection
- `payment.html` — package selection, payment instructions and proof upload
- `enquiries.html` — redirects to the required plan/payment flow
- `privacy.html` — privacy notice requiring business/legal details before launch
