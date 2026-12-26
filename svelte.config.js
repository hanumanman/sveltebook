import adapter from '@sveltejs/adapter-auto'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

// Hash inline scripts in app.html so SvelteKit's CSP can allow them without
// loosening script-src. Update app.html and the hash updates at config load.
const appHtml = readFileSync(new URL('./src/app.html', import.meta.url), 'utf8')
const inlineScriptHashes = [
  ...appHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)
].map((match) => `sha256-${createHash('sha256').update(match[1]).digest('base64')}`)

// Allow Vite's HMR WebSocket only during local development.
const isDev = process.env.NODE_ENV !== 'production'

/** @type {import('@sveltejs/kit').Config} */
const config = {
  // Consult https://svelte.dev/docs/kit/integrations
  // for more information about preprocessors
  preprocess: vitePreprocess(),

  kit: {
    // adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
    // If your environment is not supported, or you settled on a specific environment, switch out the adapter.
    // See https://svelte.dev/docs/kit/adapters for more information about adapters.
    adapter: adapter(),

    csp: {
      mode: 'auto',
      directives: {
        'default-src': ['self'],
        'script-src': ['self', ...inlineScriptHashes],
        // Reader settings use inline style attributes.
        'style-src': ['self', 'unsafe-inline'],
        'img-src': ['self', 'data:', 'https:'],
        'font-src': ['self'],
        'connect-src': isDev ? ['self', 'ws://localhost:*', 'ws://127.0.0.1:*'] : ['self'],
        'object-src': ['none'],
        'base-uri': ['none'],
        'frame-ancestors': ['none'],
        'form-action': ['self'],
        'worker-src': ['self'],
        'manifest-src': ['self']
      }
    }
  }
}

export default config
