import { NextResponse } from 'next/server';
import {
  isSupabaseConfigured,
  getSupabaseDiagnostics,
  supabaseAdmin,
  supabase
} from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const diag = getSupabaseDiagnostics();
  const configured = isSupabaseConfigured();
  let connected = false;
  let errorMsg = diag.urlIssue || '';

  if (configured && (supabaseAdmin || supabase)) {
    try {
      const client = supabaseAdmin || supabase!;
      const { error } = await client.from('website_settings').select('id').limit(1);
      if (!error) {
        connected = true;
      } else {
        errorMsg = error.message;
      }
    } catch (e: any) {
      errorMsg = e.message || 'Connection check failed';
    }
  }

  return NextResponse.json(
    {
      supabaseConfigured: configured,
      supabaseConnected: connected,
      mode: connected ? 'cloud' : 'local',
      urlHost: diag.urlHost || undefined,
      urlAutoFixed: diag.urlAutoFixed || undefined,
      hasServiceRoleKey: diag.hasServiceRoleKey,
      error: errorMsg || undefined
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate'
      }
    }
  );
}
