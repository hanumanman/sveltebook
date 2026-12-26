// Lighthouse CI configuration for the key reader routes.
// Set LHCI_BASE_URL to audit an already running server.
// Leave LHCI_BASE_URL unset to start the local preview server automatically.
const remoteUrl = process.env.LHCI_BASE_URL ? process.env.LHCI_BASE_URL.replace(/\/+$/, '') : null
const baseUrl = remoteUrl || 'http://127.0.0.1:4173'
const routes = (process.env.LHCI_ROUTES || '/,/1,/1/1')
  .split(',')
  .map((route) => route.trim())
  .filter(Boolean)

module.exports = {
  ci: {
    collect: {
      numberOfRuns: 3,
      url: routes.map((route) => `${baseUrl}${route.startsWith('/') ? route : `/${route}`}`),
      ...(remoteUrl
        ? {}
        : {
            startServerCommand: 'bun run preview --port 4173 --host 127.0.0.1',
            startServerReadyPattern: 'Local:',
            startServerReadyTimeout: 60000
          })
    },
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.8 }],
        'categories:accessibility': ['warn', { minScore: 0.9 }],
        'categories:best-practices': ['warn', { minScore: 0.9 }],
        'categories:seo': ['warn', { minScore: 0.9 }],
        'largest-contentful-paint': ['warn', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['warn', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['warn', { maxNumericValue: 200 }]
      }
    },
    upload: {
      target: 'filesystem',
      outputDir: '.lighthouseci/upload'
    }
  }
}
