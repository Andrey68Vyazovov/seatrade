import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';
import tsconfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	cacheDir: '.vite-temp',
	publicDir: 'public',
	plugins: [react({ tsDecorators: true }), tsconfigPaths(), tailwindcss()],
	server: {
		port: 3000,
		open: true,
	},
	build: {
		assetsDir: 'static',
		outDir: 'build',
		rollupOptions: {
			output: {
				manualChunks: {
					query: ['@tanstack/react-query', '@tanstack/react-query-devtools'],
				},
			},
		},
	},
	test: {
		fileParallelism: false,
	},
});
