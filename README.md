# yori-project.github.io

The official landing page for **[Yori](https://yori-project.github.io)** — built with Astro and TypeScript and deployed automatically to GitHub Pages.

## Local Development

```sh
pnpm install
pnpm run dev          # local dev server
pnpm run build        # astro check (strict TypeScript) + static build into dist/
pnpm run format:check # Prettier formatting check
```

## Custom Domain & Screenshots

- **Custom domain:** Add a `public/CNAME` file containing your domain, update `site` in `astro.config.ts`, and point your DNS record at GitHub Pages.
- **Real macOS screenshots:** Drop screenshots into `public/screenshots/` and swap or pair them alongside `src/components/WorkspaceDemo.astro`.

## Licence

`MIT OR Apache-2.0`. Third-party agent mark attributions live in [`yori-project/yori/crates/app/assets/icons/SOURCES.md`](https://github.com/yori-project/yori/blob/main/crates/app/assets/icons/SOURCES.md).
