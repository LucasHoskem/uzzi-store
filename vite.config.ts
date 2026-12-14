import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
const getPublicEnv = (env: Record<string, string>, name: string): string =>
  env[name] || process.env[name] || env[`VITE_${name}`] || process.env[`VITE_${name}`] || '';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    define: {
      'import.meta.env.SUPABASE_URL': JSON.stringify(getPublicEnv(env, 'SUPABASE_URL')),
      'import.meta.env.SUPABASE_ANON_KEY': JSON.stringify(getPublicEnv(env, 'SUPABASE_ANON_KEY')),
    },
    plugins: [react()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
