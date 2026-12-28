/**
 * A subscription can be confirmed only after a provider has stored it.
 * Keep this endpoint unavailable until a durable provider is configured.
 * The unavailable path deliberately does not read or echo submitted addresses.
 */
export function onRequestPost(_context: { request: Request }) {
  return Response.json(
    {
      status: 'newsletter_not_configured',
      message: 'Newsletter signup is not available yet. Contact 4TECH for updates.',
    },
    {
      status: 503,
      headers: {
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  );
}
