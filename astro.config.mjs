// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';

export default defineConfig({
	site: 'https://personalblogproject.dgbjbnz.com.cv',

	integrations: [
		mdx(),
		sitemap({
			filter: (page) => !page.includes('/auth/')
		}),
		react()
	],

	vite: {
		envPrefix: ['PUBLIC_', 'NEXT_PUBLIC_'],
		resolve: {
			alias: {
				'@': fileURLToPath(new URL('./src', import.meta.url))
			}
		}
	},

	server: {
		port: 8110,
		host: false
	}
});
