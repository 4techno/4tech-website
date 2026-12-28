export async function onRequestGet() {
  return new Response(
    JSON.stringify({
      statusCode: 200,
      timestamp: new Date().toISOString(),
      system: '4TECH Laboratory Telemetry Bus',
      metrics: {
        rfBandwidth: {
          start: '100 kHz',
          stop: '6.0 GHz',
          nominalCenter: '2.442 GHz',
          returnLossS11: '-28.94 dB',
          vswr: '1.07:1',
          status: 'MATCH_NOMINAL',
        },
        controlledImpedance: {
          microstripWidth: '0.38 mm',
          targetImpedance: '50.0 Ω',
          tolerance: '± 2.5%',
          dielectricConstant: '4.4 (FR408HR)',
          status: 'CALIBRATED',
        },
        stackup: {
          layers: 4,
          copperThickness: '35 μm (1 oz)',
          prepregThickness: '0.21 mm',
          coreThickness: '1.0 mm',
          drcClearance: '0.15 mm',
          drcErrors: 0,
        },
        rtosKernel: {
          framework: 'FreeRTOS 10.5 LTS',
          mcu: 'STM32H7 Dual-Core (Cortex-M7/M4)',
          clockFrequency: '480 MHz',
          tickFrequency: '100 Hz deterministic',
          maxTaskJitter: '< 2.4 μs',
          hardFaultCount: 0,
        },
      },
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=60',
      },
    }
  );
}
