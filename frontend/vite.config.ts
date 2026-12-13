import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['react', 'react-dom', 'lucide-react'],
  },
  test: {
    environment: 'jsdom',
    pool: 'forks',
    minWorkers: 1,
    maxWorkers: 1,
    environmentOptions: {
      jsdom: { url: 'http://localhost' },
    },
  },
});
