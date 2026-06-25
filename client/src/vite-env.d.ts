/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base origin of the deployed API, e.g. https://taskflow-api.onrender.com */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
