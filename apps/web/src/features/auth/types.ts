/** أكواد الأخطاء. لازم تطابق مفاتيح auth.errors في messages. */
export type AuthErrorCode =
  | 'invalid'
  | 'email'
  | 'passwordShort'
  | 'passwordLong'
  | 'passwordWeak'
  | 'passwordMismatch'
  | 'nameShort'
  | 'nameLong'
  | 'credentials'
  | 'signUpFailed'
  | 'emailTaken'
  | 'unavailable';

export type AuthState = {
  error?: AuthErrorCode;
  fieldErrors?: Partial<Record<'fullName' | 'email' | 'password' | 'confirmPassword', AuthErrorCode>>;
  /** نجاح التسجيل مع الحاجة لتأكيد البريد. */
  confirmEmail?: boolean;
};

const codes: readonly AuthErrorCode[] = [
  'invalid',
  'email',
  'passwordShort',
  'passwordLong',
  'passwordWeak',
  'passwordMismatch',
  'nameShort',
  'nameLong',
  'credentials',
  'signUpFailed',
  'emailTaken',
  'unavailable',
];

export function toAuthErrorCode(value: unknown): AuthErrorCode {
  return codes.includes(value as AuthErrorCode) ? (value as AuthErrorCode) : 'invalid';
}
