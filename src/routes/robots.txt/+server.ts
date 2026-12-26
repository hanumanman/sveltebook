import type { RequestHandler } from './$types'

const CACHE_CONTROL = 'public, max-age=3600'

export const GET: RequestHandler = ({ url }) => {
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /upload',
    'Disallow: /login',
    'Disallow: /logout',
    'Disallow: /api/',
    '',
    `Sitemap: ${url.origin}/sitemap.xml`,
    ''
  ].join('\n')

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': CACHE_CONTROL
    }
  })
}
