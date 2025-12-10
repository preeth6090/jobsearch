/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string;
    readonly VITE_ENABLE_JOB_SEARCH: string;
    readonly VITE_ENABLE_ADMIN: string;
    readonly VITE_ENV: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
