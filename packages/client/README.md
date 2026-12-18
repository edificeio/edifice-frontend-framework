# Edifice TS Client

Edifice TS Client exposes frameworks for interacting with [entcore-based servers APIs](https://github.com/edificeio/entcore).
It is written in typescript, with minimal dependencies (`axios`, `core-js`, `ua-parser-js` and `@edifice.io/utilities`).

## Prerequisites

- `pnpm: 9` (`packageManager: pnpm@9.12.2` at the monorepo root)
- `node: >=20.19.0 <21 || >=22.12.0 <23`

## Getting Started

```bash
pnpm install
```

### Build

```bash
pnpm run build
```

## Documentation

As rule of thumb, **@edifice.io/client never uses any browser-related technology** (no HTMLElement, Document, navigator...).
It focus exclusively on data exchange with the servers.

- [IConfigurationFramework](src/ts/configure/interfaces.ts) is composed of 3 layers

  - Platform (apps, theme, analytics, i18n...)
  - School
  - User (preferences)

- [ISession](src/ts/session/interfaces.ts) of the connected user

  - user
  - description
  - currentLanguage
  - notLoggedIn
  - avatarUrl
  - currentApp (the one which initialized the framework)
  - hasWorkflow
  - hasRight

- [INotifyFramework](src/ts/notify/interfaces.ts) for async messages

  - onLangReady
  - onSessionReady
  - onSkinReady
  - onOverridesReady
  - promisify (generic for creating/resolving/rejecting a Promise)
  - events (a publish/subscribe event broker)

- [ITransportFramework](src/ts/transport/interfaces.ts) wraps the HTTP protocol

- [IWidgetFramework](src/ts/widget/interfaces.ts) dedicated to widgets conf/prefs

- and specific app frameworks for modeling their data
  - [ITimelineApp](src/ts/apps/timeline/interfaces.ts)
  - ...

The API documentation is not versioned : generate it in `docs/` with `pnpm run docs` (Typedoc).

## Additional developers notes

The following dev tools are installed by the `pnpm install` command :

- [ViteJS](https://vitejs.dev/) as a Bundler
- [Typedoc](https://typedoc.org/guides/doccomments/) to generate the markdown documentation, in **/docs**, from the Typescript comments in source code.
- [husky](https://github.com/typicode/husky) runs the monorepo `.husky/pre-commit` hook : an icons check when SVG icons change, then `pnpm pre-commit` (lint and format). It does not run the unit tests nor regenerate `/docs`.

The `pnpm run build` command will populate the **/dist** directory

- **/dist/index.js** (ES module) and **/dist/index.cjs** (CommonJS)
- **/dist/index.d.ts** : type definitions

So, **you'll just have to write nice documented code, and unit tests** where needed !

## Push Force

`git push --force` is not recommended!

```
After a git history rewrite due to a git push --force, the git tags and notes referencing the commits that were rewritten are lost.
```

If it happens, read this troubleshooting section: [Troubleshooting](https://semantic-release.gitbook.io/semantic-release/support/troubleshooting#release-not-found-release-branch-after-git-push-force)
