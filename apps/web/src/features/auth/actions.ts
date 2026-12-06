'use server';

import { getLocale } from 'next-intl/server';
import { redirect as redirectExternal } from 'next/navigation';
import { loginSchema, registerSchema } from '@rifad/validators';
import { redirect } from '@/i18n/navigation';
import { toLocale } from '@/i18n/routing';
import { createUser, findUserByEmail } from '@/server/database';
import { hashPassword, verifyPassword } from '@/server/password';
import { createSession, destroySession } from '@/server/session';
import { sanitizeNext } from './next';
import { toAuthErrorCode, type AuthState } from './types';

/** عنوان لوحة التحكم. لو غير مضبوط يبقى المستخدم في المتجر كما كان. */
function adminUrl() {
  const value = process.env.NEXT_PUBLIC_ADMIN_URL?.trim();
  return value ? value.replace(/\/$/, '') : null;
}

export async function loginAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { error: 'credentials' };

  let admin = false;

  try {
    const user = await findUserByEmail(parsed.data.email);
    const valid = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;
    if (!user || !valid) return { error: 'credentials' };
    await createSession(user.id);
    admin = user.role === 'admin';
  } catch {
    return { error: 'unavailable' };
  }

  const target = admin ? adminUrl() : null;
  if (target) redirectExternal(target);

  const locale = toLocale(await getLocale());
  // صاحب دور admin يبدأ من لوحة التحكم داخل المتجر، وباقي المستخدمين كما كانوا
  redirect({ href: admin ? '/admin' : sanitizeNext(formData.get('next')), locale });
  // يلزم لأن redirect من next-intl لا يُستنتج كدالة لا ترجع
  return {};
}

export async function registerAction(_previous: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    const fieldErrors: NonNullable<AuthState['fieldErrors']> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        (key === 'fullName' ||
          key === 'email' ||
          key === 'password' ||
          key === 'confirmPassword') &&
        !fieldErrors[key]
      ) {
        fieldErrors[key] = toAuthErrorCode(issue.message);
      }
    }
    return { fieldErrors };
  }

  let admin = false;

  try {
    const user = await createUser({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
    });
    if (!user) return { fieldErrors: { email: 'emailTaken' } };
    await createSession(user.id);
    admin = user.role === 'admin';
  } catch {
    return { error: 'unavailable' };
  }

  const target = admin ? adminUrl() : null;
  if (target) redirectExternal(target);

  const locale = toLocale(await getLocale());
  // صاحب دور admin يبدأ من لوحة التحكم داخل المتجر، وباقي المستخدمين كما كانوا
  redirect({ href: admin ? '/admin' : sanitizeNext(formData.get('next')), locale });
  return {};
}

export async function logoutAction() {
  await destroySession();
}
