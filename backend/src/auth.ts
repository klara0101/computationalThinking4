import { createServerClient, parseCookieHeader } from '@supabase/ssr'
import type { User } from '@supabase/supabase-js'
import type { Context } from 'hono'
import { Hono } from 'hono'
import { setCookie } from 'hono/cookie'
import type { Profile } from './storage.js'
import { saveProfile } from './storage.js'

export const FRONTEND_URL = 'http://localhost:3000'

// Login with Google via Supabase Auth. The backend does the whole flow and keeps the tokens
// in cookies only it can read (httpOnly), so the frontend never talks to Supabase.
export const auth = new Hono()

// A new client per request, because the session lives in this request's cookies.
function supabaseFor(c: Context) {
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    cookies: {
      getAll: () => parseCookieHeader(c.req.header('Cookie') ?? '').map(({ name, value }) => ({ name, value: value ?? '' })),
      setAll: cookies => cookies.forEach(({ name, value, options }) => setCookie(c, name, value, { ...options, httpOnly: true, sameSite: 'lax' })),
    },
  })
}

// Name and avatar come from the Google account.
function profileOf(user: User): Profile {
  const { full_name, name, avatar_url } = user.user_metadata
  return { id: user.id, email: user.email!, name: full_name ?? name ?? user.email!, avatarUrl: avatar_url }
}

// The logged-in user of this request, or undefined.
export async function currentUser(c: Context) {
  const { data } = await supabaseFor(c).auth.getUser()
  return data.user ? profileOf(data.user) : undefined
}

// The browser navigates here; Google sends it back to /auth/callback afterwards.
auth.get('/login', async (c) => {
  const { data, error } = await supabaseFor(c).auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: new URL('/auth/callback', c.req.url).href },
  })
  if (error) return c.json({ error: error.message }, 500)
  return c.redirect(data.url)
})

// Trades the one-time code for a session (stored in cookies), saves the profile
// so others can add this user to boards by email, and returns to the overview.
auth.get('/callback', async (c) => {
  const code = c.req.query('code')
  if (code) {
    const { data } = await supabaseFor(c).auth.exchangeCodeForSession(code)
    if (data.user) await saveProfile(profileOf(data.user))
  }
  return c.redirect(FRONTEND_URL)
})

auth.get('/me', async (c) => {
  const user = await currentUser(c)
  if (!user) return c.json({ error: 'Not logged in' }, 401)
  return c.json({ name: user.name, avatarUrl: user.avatarUrl })
})

auth.post('/logout', async (c) => {
  await supabaseFor(c).auth.signOut()
  return c.body(null, 204)
})
