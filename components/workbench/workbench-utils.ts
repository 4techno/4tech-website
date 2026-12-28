export function downloadText(name: string, text: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The operation could not be completed. Please try again.';
}

export async function copyText(text: string): Promise<void> {
  if (!navigator.clipboard) throw new Error('Clipboard access is unavailable. Use Download instead.');
  await navigator.clipboard.writeText(text);
}

export function formatNumber(value: number): string {
  return Number.isFinite(value) ? new Intl.NumberFormat('en', { maximumSignificantDigits: 6 }).format(value) : 'Unavailable';
}
