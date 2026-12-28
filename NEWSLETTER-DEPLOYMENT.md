# Newsletter activation

Newsletter signup is intentionally unavailable until an email-list provider is connected. The current `functions/api/newsletter.ts` returns HTTP 503 with `status: newsletter_not_configured`. It does not read, store, echo, or confirm an address.

The footer is enabled only by `NEXT_PUBLIC_NEWSLETTER_ENDPOINT`. Leave this variable unset while the provider is unavailable. Public environment variables are embedded during the Next.js build, so changing the endpoint requires a rebuild.

Before enabling the form:

1. Configure a durable email-list provider. Keep provider credentials in the backend environment, never a `NEXT_PUBLIC_` variable or browser code.
2. Implement and deploy an endpoint that validates and bounds input, records signup consent, limits abusive requests, and supports unsubscribe. Use the provider's confirmation flow where applicable.
3. Return an HTTP success response only after the provider acknowledges the request. The JSON `status` must be `subscribed` for an active subscription or `confirmation_required` when the customer must confirm their email. Failures must return a non-success status and a useful public message without exposing provider secrets.
4. Set `NEXT_PUBLIC_NEWSLETTER_ENDPOINT` to that deployed endpoint, rebuild, and verify success, pending confirmation, duplicate signup, validation failure, provider outage, and unsubscribe using an address you control.

`npm run build:pages` produces static files in `.next-pages/`. Uploading those files through the Cloudflare dashboard does not deploy the repository's `functions/` directory. The function must be deployed through a supported Pages Functions deployment workflow, or the form must point to a separately deployed backend. A standard Next.js local server likewise does not automatically serve this Cloudflare function. Do not set the endpoint to `/api/newsletter` unless that route is actually deployed on the same origin.

No newsletter provider, email dispatch, or subscription storage is activated by this frontend release.
