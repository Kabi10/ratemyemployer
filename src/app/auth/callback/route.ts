import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';
import { safePath } from '@/lib/utils';

/** Links in sign-up and password emails land here. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  if (code) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safePath(url.searchParams.get('next')), url.origin));
  }
  return NextResponse.redirect(new URL('/auth/login?expired=1', url.origin));
}
