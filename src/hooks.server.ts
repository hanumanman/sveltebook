import { dev } from '$app/environment'
import * as auth from '$lib/server/auth/auth.js'
import type { Handle } from '@sveltejs/kit'

// Trusted Types enforcement is a follow-up after browser verification.
// Enable report-only collection with TRUSTED_TYPES_REPORT_ONLY=true.
const trustedTypesReportOnly = process.env.TRUSTED_TYPES_REPORT_ONLY === 'true'

const securityHeaders: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Resource-Policy': 'same-origin'
}

if (!dev) {
  securityHeaders['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
}

function addSecurityHeaders(response: Response): Response {
  for (const [name, value] of Object.entries(securityHeaders)) {
    response.headers.set(name, value)
  }

  if (trustedTypesReportOnly && !response.headers.has('Content-Security-Policy-Report-Only')) {
    response.headers.set(
      'Content-Security-Policy-Report-Only',
      "require-trusted-types-for 'script'; report-sample"
    )
  }

  return response
}

const handleAuth: Handle = async ({ event, resolve }) => {
  const sessionToken = event.cookies.get(auth.sessionCookieName)

  if (!sessionToken) {
    event.locals.user = null
    event.locals.session = null
    return addSecurityHeaders(await resolve(event))
  }

  const { session, user } = await auth.validateSessionToken(sessionToken)

  if (session) {
    auth.setSessionTokenCookie(event, sessionToken, session.expires)
  } else {
    auth.deleteSessionTokenCookie(event)
  }

  event.locals.user = user
  event.locals.session = session
  return addSecurityHeaders(await resolve(event))
}

export const handle: Handle = handleAuth
