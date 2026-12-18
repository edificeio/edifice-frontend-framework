# Edifice React Components

![npm](https://img.shields.io/npm/v/@edifice.io/react?style=flat-square)
![bundlephobia](https://img.shields.io/bundlephobia/min/@edifice.io/react?style=flat-square)

## Getting Started

We follow [WAI ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/) rules and [Bootstrap 5](https://getbootstrap.com/docs/5.0/components/accordion/) guidelines when making our components

### Build

```bash
pnpm run build
```

### Lint

```bash
pnpm run lint
```

If `pnpm run lint` shows issues, run this command to fix them.

```bash
pnpm run fix
```

### Prettier

```bash
pnpm run format
```

## Structure

### Component Folder

- Folder name always in PascalCase: `Button`
- Component file in PascalCase: `Button.tsx`
- Export types & interfaces inside Component file
- Stories in a `stories/` subfolder, file in PascalCase + `*.stories.tsx` : `stories/Button.stories.tsx`
- Unit tests next to the component : `Button.spec.tsx`

```bash
src
  -- components
    -- ComponentFolder
      -- Component.tsx
      -- Component.spec.tsx
      -- index.ts
      -- stories
        -- Component.stories.tsx
```

- Re-export the Component inside his own `index` file: `index.ts`
- Export everything if Component has types & interfaces

```jsx
export { default as Component } from './Component';
export * from './Component';
```

### Component Guideline

- Always document basic guideline of Component with JSDoc format. Used by Storybook to generate documentation.

```jsx
/**
 * Primary UI component for user interaction
 */
```

### Interface description

- Always document typescript types and interface with JSDoc syntax. Used by Storybook to generate documentation.

```jsx
// Interface description (e.g: TreeViewProps.tsx)
export interface ButtonProps {
  /**
   * Is this the principal call to action on the page?
   */
  primary?: boolean;
  /**
   * What background color to use
   */
  backgroundColor?: string;
  /**
   * How large should the button be?
   */
  size?: "small" | "medium" | "large";
  /**
   * Button contents
   */
  label: string;
  /**
   * Optional click handler
   */
  onClick?: () => void;
}
```

### Index files

- `src/index.ts` is the entry point of this React Library ; it re-exports `./components`, `./hooks`, etc.
- Export your component from `src/components/index.ts` :

```jsx
export * from './Button';
```

## Adding Icons

https://edifice-community.atlassian.net/wiki/spaces/ODE/pages/4371611649/Overview#Ajout-de-l%E2%80%99ic%C3%B4ne

## Dev

You can build your component using `Storybook`. See [README](../../apps/docs/README.md)

