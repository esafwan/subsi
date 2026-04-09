export function getFrappeErrorMessage(error: any): string {
  const raw = error?._server_messages
    || error?.response?._server_messages
    || error?.data?._server_messages;

  if (raw) {
    try {
      const msgs = JSON.parse(raw);
      const first = Array.isArray(msgs) ? JSON.parse(msgs[0]) : msgs;
      return (first.message || first.title || '').replace(/\<[^\>]*\>/g, '');
    } catch { /* fall through */ }
  }

  if (error?.exception) {
    return String(error.exception)
      .replace(/^frappe\.exceptions\.\w+Error:\s*/, '')
      .replace(/^\(.+?,\s*/, '')
      .replace(/\)$/, '');
  }

  return error?.message || 'An unexpected error occurred.';
}

export function handleFrappeError(error: any, context?: string): never {
  if (context) console.error(`${context}:`, error);
  throw new Error(getFrappeErrorMessage(error));
}
