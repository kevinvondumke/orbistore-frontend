import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  if (command === 'build' && mode === 'production') {
    let url: URL;
    try { url = new URL(env.VITE_API_URL); }
    catch { throw new Error('Set VITE_API_URL to the HTTPS API URL before building for production.'); }
    if (url.protocol !== 'https:' || url.username || url.password) {
      throw new Error('Production VITE_API_URL must use HTTPS and contain no credentials.');
    }
  }
  return {
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
  ],
  };
})
