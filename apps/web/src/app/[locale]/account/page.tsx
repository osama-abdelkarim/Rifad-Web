import type { Metadata } from 'next';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { createServiceRoleSupabase } from '@rifad/supabase/service-role';
import { logoutAction } from '@/features/auth/actions';
import { toLocale, type Locale } from '@/i18n/routing';
import { getCurrentUser } from '@/server/session';

export const metadata: Metadata = {
  title: 'حسابي',
  robots: { index: false, follow: false },
};

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

const text = {
  ar: {
    title: 'حسابي',
    lead: 'بياناتك في المتجر. تعديل الاسم والصورة يتم فورًا.',
    name: 'الاسم',
    email: 'البريد الإلكتروني',
    saveName: 'حفظ الاسم',
    photo: 'الصورة الشخصية',
    photoHint: 'صورة بصيغة PNG أو JPG أو WebP، بحد أقصى ٢ ميجابايت.',
    upload: 'تغيير الصورة',
    logout: 'تسجيل الخروج',
    saved: 'تم الحفظ.',
    badSize: 'الصورة أكبر من ٢ ميجابايت.',
    badType: 'الصيغة غير مدعومة. استخدم PNG أو JPG أو WebP.',
    badName: 'الاسم يجب أن يكون بين حرفين و٨٠ حرفًا.',
    failed: 'تعذر الحفظ. حاول مرة أخرى.',
    noPhoto: 'لا توجد صورة بعد',
  },
  en: {
    title: 'My account',
    lead: 'Your store details. Name and photo changes apply right away.',
    name: 'Name',
    email: 'Email',
    saveName: 'Save name',
    photo: 'Profile picture',
    photoHint: 'PNG, JPG or WebP, up to 2 MB.',
    upload: 'Change picture',
    logout: 'Log out',
    saved: 'Saved.',
    badSize: 'That image is larger than 2 MB.',
    badType: 'Unsupported format. Use PNG, JPG or WebP.',
    badName: 'The name must be between 2 and 80 characters.',
    failed: 'Could not save. Try again.',
    noPhoto: 'No picture yet',
  },
} as const;

function path(locale: Locale, params?: string) {
  const base = locale === 'ar' ? '/account' : `/${locale}/account`;
  return params ? `${base}?${params}` : base;
}

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
};

export default async function Page({ params, searchParams }: PageProps) {
  const locale = toLocale((await params).locale);
  setRequestLocale(locale);
  const t = text[locale];
  const query = await searchParams;

  const session = await getCurrentUser().catch(() => null);
  if (!session) redirect(path(locale).replace('/account', '/login'));

  const supabase = createServiceRoleSupabase();
  const { data, error } = await supabase
    .from('store_users')
    .select('id, full_name, email, avatar_url')
    .eq('id', session.id)
    .maybeSingle();

  if (error || !data) redirect(path(locale).replace('/account', '/login'));
  const profile = data as { id: string; full_name: string; email: string; avatar_url: string | null };

  async function saveName(formData: FormData) {
    'use server';
    const name = String(formData.get('fullName') ?? '').trim();
    if (name.length < 2 || name.length > 80) {
      redirect(path(locale, 'error=name'));
    }
    const client = createServiceRoleSupabase();
    const { error: updateError } = await client
      .from('store_users')
      .update({ full_name: name })
      .eq('id', profile.id);
    if (updateError) redirect(path(locale, 'error=failed'));
    revalidatePath('/account');
    redirect(path(locale, 'saved=1'));
  }

  async function saveAvatar(formData: FormData) {
    'use server';
    const file = formData.get('avatar');
    if (!(file instanceof File) || file.size === 0) {
      redirect(path(locale, 'error=type'));
    }
    if (file.size > MAX_AVATAR_BYTES) {
      redirect(path(locale, 'error=size'));
    }
    const extension = ALLOWED_TYPES[file.type];
    if (!extension) {
      redirect(path(locale, 'error=type'));
    }

    const client = createServiceRoleSupabase();
    const objectPath = `${profile.id}/avatar-${Date.now()}.${extension}`;
    const { error: uploadError } = await client.storage
      .from('avatars')
      .upload(objectPath, file, { upsert: true, contentType: file.type, cacheControl: '3600' });
    if (uploadError) redirect(path(locale, 'error=failed'));

    const { data: publicUrl } = client.storage.from('avatars').getPublicUrl(objectPath);
    const { error: updateError } = await client
      .from('store_users')
      .update({ avatar_url: publicUrl.publicUrl })
      .eq('id', profile.id);
    if (updateError) redirect(path(locale, 'error=failed'));

    revalidatePath('/account');
    redirect(path(locale, 'saved=1'));
  }

  const initials = profile.full_name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const notice =
    query.error === 'size'
      ? t.badSize
      : query.error === 'type'
        ? t.badType
        : query.error === 'name'
          ? t.badName
          : query.error === 'failed'
            ? t.failed
            : query.saved
              ? t.saved
              : null;

  return (
    <div className="mx-auto grid max-w-3xl gap-8 px-4 py-12">
      <div>
        <h1 className="text-3xl font-bold text-burgundy-900">{t.title}</h1>
        <p className="mt-1 text-ink-700">{t.lead}</p>
      </div>

      {notice ? (
        <p
          className={`rounded-2xl px-4 py-3 text-sm ${
            query.error ? 'bg-burgundy-100 text-burgundy-900' : 'bg-cream-100 text-ink-700'
          }`}
        >
          {notice}
        </p>
      ) : null}

      <section className="flex flex-col gap-5 rounded-3xl bg-cream-50 p-6 ring-1 ring-cream-300 sm:flex-row sm:items-center">
        <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full bg-burgundy-100 text-2xl font-bold text-burgundy-900">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="size-24 object-cover"
              width={96}
              height={96}
            />
          ) : (
            <span>{initials || '—'}</span>
          )}
        </div>
        <div className="grid gap-3">
          <p className="text-sm font-medium text-ink-900">{t.photo}</p>
          <p className="text-xs text-ink-500">{t.photoHint}</p>
          <form action={saveAvatar} className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              name="avatar"
              accept="image/png,image/jpeg,image/webp"
              required
              className="text-sm text-ink-700"
            />
            <button
              type="submit"
              className="rounded-full bg-burgundy-900 px-5 py-2 text-sm font-semibold text-cream-50 transition-colors hover:bg-burgundy-800"
            >
              {t.upload}
            </button>
          </form>
        </div>
      </section>

      <section className="grid gap-4 rounded-3xl bg-cream-50 p-6 ring-1 ring-cream-300">
        <div className="grid gap-1">
          <p className="text-sm text-ink-500">{t.email}</p>
          <p className="font-medium text-ink-900">{profile.email}</p>
        </div>
        <form action={saveName} className="grid gap-3">
          <label className="grid gap-1 text-sm text-ink-700" htmlFor="fullName">
            {t.name}
          </label>
          <input
            id="fullName"
            name="fullName"
            defaultValue={profile.full_name}
            maxLength={80}
            minLength={2}
            required
            className="rounded-2xl border border-cream-300 bg-white px-4 py-3 text-ink-900"
          />
          <button
            type="submit"
            className="justify-self-start rounded-full bg-burgundy-900 px-5 py-2 text-sm font-semibold text-cream-50 transition-colors hover:bg-burgundy-800"
          >
            {t.saveName}
          </button>
        </form>
      </section>

      <form action={async () => { 'use server'; await logoutAction(); redirect(path(locale).replace('/account', '/login')); }}>
        <button
          type="submit"
          className="rounded-full px-5 py-2 text-sm font-semibold text-burgundy-900 ring-1 ring-cream-300 transition-colors hover:bg-cream-100"
        >
          {t.logout}
        </button>
      </form>
    </div>
  );
}
