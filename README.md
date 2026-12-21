# AI Image Editor

A standalone image editing SaaS scaffold based on the supplied PDF: React/Vite client, Express API, MongoDB account/credit schema, Google credential verification endpoint, Sharp image transforms, and remove.bg integration point.

## Run

- Node 20+
- `npm install`
- Copy `server/.env.example` to `server/.env`
- `npm run server` in one terminal
- `npm run dev` in another

The client runs at http://localhost:5173 and API at http://localhost:4000.

## Included

Responsive landing page; image upload with 15 MB/image validation; local preview and downloads; resizer, compressor, filter and format conversion; server image transform endpoints; Google ID-token verification endpoint; 10-credit account default and ledger model; API readiness endpoint; background-removal provider integration via `REMOVEBG_API_KEY`.

## Configuration gaps

Google OAuth browser flow, signed session issuance, Cloudinary persistence, credit deduction/refund transactions and Razorpay order/signature/webhook routes need completion before production. Credentials are never shipped to the browser. Razorpay UI stays inactive until real server verification is implemented. The UI does not claim these unconfigured features are live.
