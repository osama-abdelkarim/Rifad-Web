import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/server/session';

export const dynamic = 'force-dynamic';

/** يرجّع المستخدم الحالي للواجهة (الهيدر وصفحة الدفع). */
export async function GET() {
  const user = await getCurrentUser().catch(() => null);
  return NextResponse.json({ user }, { headers: { 'Cache-Control': 'no-store' } });
}
