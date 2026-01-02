const isCanceledError = (e: any) => {
  const code = e?.code;
  const name = e?.name;
  const message = String(e?.message ?? '').toLowerCase();
  return (
    code === 'ERR_CANCELED' ||
    name === 'CanceledError' ||
    name === 'AbortError' ||
    message.includes('canceled') ||
    message.includes('cancelled')
  );
};

export { isCanceledError };
