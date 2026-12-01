/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Where useJobApplications loads data from. Unset means the public demo
   * data. Set it in .env.development.local (gitignored) to point `npm run dev`
   * at your private data. See README.md.
   */
  readonly VITE_APPLICATIONS_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
