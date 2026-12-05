/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_CLIENT_VERSION?: string
  readonly VITE_DATAGSM_AUTH_URL?: string
  readonly VITE_DATAGSM_CLIENT_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
