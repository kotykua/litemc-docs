// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://litemc-docs.pages.dev/',
	integrations: [
		starlight({
			title: 'LiteMC',
			logo: {
				src: './src/assets/logo.svg',
				alt: 'LiteMC logo',
			},
			description: 'Create your own Minecraft: Java Edition launcher with LiteMC — install vanilla and modded clients, support Forge, NeoForge, Fabric, Quilt and LiteLoader, OptiFine, Modrinth and CurseForge content, modpacks, Temurin JDKs and Microsoft accounts.',
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/kotykua/litemc' }],
			sidebar: [
				{
					label: 'Guides',
					items: [
						{ label: 'Create your own launcher', slug: 'guides/create-a-launcher' },
						{ label: 'Install a version', slug: 'guides/install-a-version' },
						{ label: 'Install loaders', slug: 'guides/install-loaders' },
						{ label: 'Install mods', slug: 'guides/install-mods' },
						{ label: 'Install modpacks', slug: 'guides/modpacks' },
						{ label: 'Accounts (Microsoft)', slug: 'guides/accounts' },
						{ label: 'JDKs', slug: 'guides/jdks' },
						{ label: 'Launch options', slug: 'guides/launch-options' },
					],
				},
				{
					label: 'Reference',
					items: [
						{ label: 'API overview', slug: 'reference/api' },
						{ label: 'Cache layout', slug: 'reference/cache-layout' },
					],
				},
			],
		}),
	],
});
