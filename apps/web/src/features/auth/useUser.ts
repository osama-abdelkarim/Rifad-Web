'use client';

import { useEffect, useState } from 'react';
import { usePathname } from '@/i18n/navigation';

export type AuthUser = { id: string; email: string; fullName: string };

type UserState = { user: AuthUser | null; ready: boolean };

/** حدث يُطلق بعد تسجيل الخروج ليحدّث كل المكونات. */
export const AUTH_CHANGED_EVENT = 'rifad:auth';

/** حالة تسجيل الدخول للعرض فقط. الحماية الفعلية على السيرفر. */
export function useUser(): UserState {
  const [state, setState] = useState<UserState>({ user: null, ready: false });
  const pathname = usePathname();

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch('/api/session', { cache: 'no-store' });
        const data = (await response.json()) as { user: AuthUser | null };
        if (active) setState({ user: data.user, ready: true });
      } catch {
        if (active) setState({ user: null, ready: true });
      }
    }

    void load();
    window.addEventListener(AUTH_CHANGED_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGED_EVENT, load);
    };
  }, [pathname]);

  return state;
}
