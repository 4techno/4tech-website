export async function onRequestPost({ request }: { request: Request }) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const discipline = typeof body?.discipline === 'string' ? body.discipline.trim() : 'General Hardware';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return new Response(
        JSON.stringify({
          statusCode: 400,
          error: 'Bad Request',
          message: 'A valid email address is required for technical correspondence.',
        }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      );
    }

    const refNumber = `4TECH-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 899 + 100)}`;
    const timestamp = new Date().toISOString();

    return new Response(
      JSON.stringify({
        statusCode: 201,
        message: 'Engineering inquiry draft initialized. Our hardware team will review your scope.',
        data: {
          inquiryId: refNumber,
          email,
          discipline,
          messagePreview: message.slice(0, 100),
          receivedAt: timestamp,
          status: 'PENDING_LAB_REVIEW',
        },
      }),
      {
        status: 201,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  } catch {
    return new Response(
      JSON.stringify({
        statusCode: 500,
        error: 'Internal Server Error',
        message: 'Failed to initialize engineering inquiry.',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  }
}
