/** يسمح بمسار داخلي فقط (يمنع open redirect). الافتراضي: الصفحة الرئيسية. */
export function sanitizeNext(value: unknown): string {
  if (typeof value !== 'string') return '/';
  return value.startsWith('/') && !value.startsWith('//') && !value.includes('\\') ? value : '/';
}
