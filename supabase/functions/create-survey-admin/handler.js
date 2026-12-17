const allowedOrigins = new Set(['https://sabzineh.vercel.app', 'http://localhost:5173', 'http://127.0.0.1:5173']);
export function createHandler({createClient, env}) {
return async (request) => {
  const origin = request.headers.get('origin') || '';
  const cors = { 'Access-Control-Allow-Origin': allowedOrigins.has(origin) ? origin : 'https://sabzineh.vercel.app', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Vary': 'Origin' };
  const result = (body, status) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return result({ error: 'Method not allowed' }, 405);
  const bearer = request.headers.get('Authorization');
  if (!bearer?.startsWith('Bearer ')) return result({ error: 'Unauthorized' }, 401);
  const url = env('SUPABASE_URL');
  const anon = env('SUPABASE_ANON_KEY');
  const serviceKey = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anon || !serviceKey) return result({ error: 'Service is not configured' }, 500);
  const client = createClient(url, anon, { global: { headers: { Authorization: bearer } }, auth: { persistSession: false } });
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return result({ error: 'Unauthorized' }, 401);
  const { data: allowed, error: checkError } = await client.from('survey_admins').select('user_id').eq('user_id', user.id).maybeSingle();
  if (checkError || !allowed) return result({ error: 'Forbidden' }, 403);
  let input;
  try { input = await request.json(); } catch { return result({ error: 'Invalid request' }, 400); }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return result({ error: 'Invalid request' }, 400);
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 128) return result({ error: 'Invalid input' }, 400);
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { data: created, error: createError } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (createError || !created.user) return result({ error: 'Account creation failed. The email may already be in use.' }, 400);
  const { error: grantError } = await admin.from('survey_admins').insert({ user_id: created.user.id });
  if (grantError) return result({ code: 'grant_failed', error: 'Account created but access could not be granted. Contact the project owner.' }, 500);
  return result({ success: true }, 201);
};
}
