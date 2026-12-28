export async function onRequestGet() {
  return new Response(
    JSON.stringify({
      statusCode: 200,
      timestamp: new Date().toISOString(),
      snippets: [
        {
          tab: 'Bootstrap',
          lang: 'TypeScript / RTOS',
          file: 'bootstrap.ts',
          summary: 'Hardware Dependency Injection & RTOS initialization',
        },
        {
          tab: 'Controller',
          lang: 'TypeScript / VNA',
          file: 'rf-patch.controller.ts',
          summary: 'VNA bridge telemetry controller with S11 evaluation',
        },
        {
          tab: 'Module',
          lang: 'TypeScript / DI',
          file: 'rf-subsystem.module.ts',
          summary: 'Hardware module binding providers and hardware transceivers',
        },
      ],
      stackupDefinition: {
        format: 'KiCad PCB v20240108',
        layers: 4,
        controlledImpedance: 50.0,
      },
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=300',
      },
    }
  );
}
