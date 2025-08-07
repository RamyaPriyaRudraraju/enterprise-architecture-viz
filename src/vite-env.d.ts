/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ERROR_TRACKING: string
  readonly VITE_SENTRY_DSN: string
  readonly VITE_NODE_ENV: string
  readonly VITE_APP_VERSION: string
  readonly VITE_PERFORMANCE_MONITORING: string
  readonly DEV: boolean
  // more env variables...
}

interface ImportMeta {
  readonly env: ImportMetaEnv
} 