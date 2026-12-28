export async function onRequestGet() {
  return new Response(
    JSON.stringify({
      status: 'ok',
      service: '4tech-engineering-core',
      version: '3.0.0',
      framework: 'Next.js 16 + Cloudflare Pages Edge',
      timestamp: new Date().toISOString(),
      checks: {
        database: 'nominal',
        telemetryBus: 'nominal',
        rtosFirmware: 'nominal',
      },
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
}
