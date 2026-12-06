import { createClient } from '@supabase/supabase-js';

function cleanEnv(val?: string): string {
  if (!val) return '';
  return val.trim().replace(/^["']|["']$/g, '').trim();
}

export function normalizeSupabaseUrl(rawUrl: string): {
  url: string;
  wasFixed: boolean;
  issue?: string;
} {
  const cleaned = cleanEnv(rawUrl);
  if (!cleaned || cleaned === 'https://your-project.supabase.co') {
    return { url: '', wasFixed: false };
  }

  try {
    const withProtocol = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
    const parsed = new URL(withProtocol);

    // Handle accidental Supabase Dashboard URL:
    // e.g. https://supabase.com/dashboard/project/abcdefghijklmnop
    if (
      (parsed.hostname === 'supabase.com' || parsed.hostname === 'app.supabase.com') &&
      parsed.pathname.includes('/project/')
    ) {
      const match = parsed.pathname.match(/\/project\/([a-z0-9]{15,30})/i);
      if (match && match[1]) {
        return {
          url: `https://${match[1]}.supabase.co`,
          wasFixed: true,
          issue: 'Converted Supabase dashboard link to project API URL'
        };
      }
      return {
        url: '',
        wasFixed: false,
        issue: 'Dashboard URL could not be mapped to a project API URL'
      };
    }

    // Standard Supabase URL: strip any accidental path like /rest/v1 or trailing slash
    const origin = parsed.origin;
    const wasFixed = origin !== cleaned;
    return { url: origin, wasFixed };
  } catch {
    return { url: '', wasFixed: false, issue: 'Malformed NEXT_PUBLIC_SUPABASE_URL' };
  }
}

const rawSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const urlInfo = normalizeSupabaseUrl(rawSupabaseUrl);
const supabaseUrl = urlInfo.url;
const supabaseAnonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const supabaseServiceKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);

export const getSupabaseDiagnostics = () => {
  let host = '';
  try {
    if (supabaseUrl) host = new URL(supabaseUrl).hostname;
  } catch {}
  return {
    configured: isSupabaseConfigured(),
    hasUrl: Boolean(supabaseUrl),
    urlHost: host,
    urlAutoFixed: urlInfo.wasFixed,
    urlIssue: urlInfo.issue,
    hasAnonKey: Boolean(supabaseAnonKey && supabaseAnonKey !== 'your-anon-key'),
    hasServiceRoleKey: Boolean(
      supabaseServiceKey &&
        supabaseServiceKey !== 'your-service-role-key' &&
        !supabaseServiceKey.includes('sb_publishable_')
    )
  };
};

export const isSupabaseConfigured = () => {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      supabaseAnonKey !== 'your-anon-key'
  );
};

// Client for browser / public calls
export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Server-side admin client (bypasses RLS securely on the server)
export const supabaseAdmin =
  isSupabaseConfigured() &&
  supabaseServiceKey &&
  supabaseServiceKey !== 'your-service-role-key'
    ? createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      })
    : null;
