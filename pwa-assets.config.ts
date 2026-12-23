import {
  combinePresetAndAppleSplashScreens,
  defineConfig,
  minimal2023Preset
} from '@vite-pwa/assets-generator/config'

export default defineConfig({
  headLinkOptions: {
    preset: '2023'
  },
  preset: combinePresetAndAppleSplashScreens(minimal2023Preset, {
    padding: 0.3,
    resizeOptions: { background: '#f3f2ee' },
    darkResizeOptions: { background: '#101417' },
    linkMediaOptions: {
      log: true,
      addMediaScreen: true,
      basePath: '/'
    }
  }),
  images: ['static/favicon.svg']
})
