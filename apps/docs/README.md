# Edifice Storybook

## Getting Started

[Start With Storybook](https://storybook.js.org/tutorials/intro-to-storybook/react/fr/get-started/)

### Components Stories

[How To Write Stories](https://storybook.js.org/docs/react/writing-stories/introduction)

Storybook searches for `*.stories.(js|jsx|ts|tsx)` and `*.mdx` files in `packages/react/src/` and `apps/docs/src/stories/` (`.storybook/main.ts`).

### MDX Pages

[How To Write MDX](https://storybook.js.org/docs/react/writing-docs/mdx)

For specific MDX documentation, write `*.mdx` files (Storybook 7+ format) inside `apps/docs/src/stories/`

`E.g: apps/docs/src/stories/edifice-design-system/01-introduction.mdx`

### Dev

> Start Storybook on port 6006

```bash
pnpm run docs
```

### Build

> Build storybook document to `dist/` folder

```bash
pnpm run docs:build
```

### Preview

```bash
pnpm run docs:preview
```

⚠️ Don't change output folder : `apps/docs/dist/` is deployed to GitHub Pages (`.github/workflows/deploy-storybook.yml`) ; Chromatic also runs on the stories (`.github/workflows/chromatic.yml`).
