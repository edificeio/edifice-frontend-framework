# Moderation report modal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a new `@edifice.io/react/moderation` sub-export that lets any React app open a two-step "report content" modal posting to `POST /moderation/api/v1/cases`.

**Architecture:** A `ModerationProvider` owns a single `ReportModal` instance and exposes `openReport(options)` through `useReportModal()`. The modal uses a TanStack mutation (`useCreateReport`) backed by a small service on `odeServices.http()`. `useCanReport()` reads the workflow right, or a temporary override passed to the provider.

**Tech Stack:** React 18, TypeScript, TanStack Query, react-hook-form, react-i18next (`Trans`), Edifice design system (`Modal`, `Radio`, `FormControl`/`TextArea`, `Alert`, `Button`), Sass in `@edifice.io/bootstrap`, Vitest + Testing Library, Storybook.

**Spec:** `docs/superpowers/specs/2026-12-02-moderation-report-modal-design.md`

## Global Constraints

- Code comments in English. Every `TODO` cites a ticket: `// TODO(IMPULS-6399): ...`.
- Prettier: `singleQuote`, `printWidth: 80`, `trailingComma: all`. No hard-coded user-facing text: everything goes through i18next.
- `data-testid` format `moderation-<element>-<keyword>`.
- Reasons (type `ReportReason`), in display order: `FAKE_NEWS`, `HARASSMENT`, `NUDITY`, `HATRED`, `VIOLENT_SCORNFUL`, `OTHER`. No reason preselected.
- Comment: optional, `COMMENT_MAX_LENGTH = 250`. Omitted from the payload when empty or whitespace-only.
- Endpoint: `POST /moderation/api/v1/cases`, body `{ module, path, reason, comment? }`, 201 → `{ id }`.
- "Already reported" = status `409` **and** body `type === 'case.already.exists'`. Every other non-2xx → generic error.
- Workflow key placeholder: `MODERATION_CREATE_WORKFLOW` with `// TODO(IMPULS-6399): replace with the real workflow key`. Override prop: `canReportOverride?: boolean` with `// TODO(IMPULS-6399): remove once the real workflow key is known`.
- i18n keys and their French values (add them to `apps/docs/i18n.ts`, which tests load):

| Key | Value |
| --- | --- |
| `moderation.report.title.conversation` | Signaler le message |
| `moderation.report.title.default` | Signaler le contenu |
| `moderation.report.catchphrase` | `Signaler c'est pour <strong>protéger les gens</strong> pas pour jouer !` |
| `moderation.report.anonymity.author` | `{{author}} ne saura pas qui l'a signalé, seul l'administrateur sera informé.` |
| `moderation.report.anonymity.default` | L'auteur du contenu ne saura pas qui l'a signalé, seul l'administrateur sera informé. |
| `moderation.report.subtitle` | Merci d'indiquer le motif pour aider l'administrateur à traiter le signalement. |
| `moderation.report.reason.FAKE_NEWS` | Fausses informations |
| `moderation.report.reason.HARASSMENT` | Harcèlement |
| `moderation.report.reason.NUDITY` | Nudité |
| `moderation.report.reason.HATRED` | Message de haine |
| `moderation.report.reason.VIOLENT_SCORNFUL` | Violence verbale et/ou physique |
| `moderation.report.reason.OTHER` | Autre |
| `moderation.report.comment.label` | Précisions sur le signalement |
| `moderation.report.cancel` | Annuler |
| `moderation.report.next` | Suivant |
| `moderation.report.submit` | Signaler |
| `moderation.report.toast.success` | Votre signalement a bien été envoyé. |
| `moderation.report.toast.already` | Vous avez déjà signalé ce contenu. |
| `moderation.report.toast.error` | Une erreur est survenue lors du signalement. Veuillez réessayer. |

- Before any push: `pnpm lint`, `pnpm format`, `pnpm test` from the repo root. Never push without explicit approval.

## Review Focus

1. **Double click on "Signaler"**: must send exactly one POST. The button is disabled while the mutation is pending (Task 4 test).
2. **Reopening after a close or an error**: each `openReport` starts on step 1 with no reason and an empty comment, never with the previous state (Task 5 test).
3. **Escape or backdrop click while sending**: the modal stays open until the request settles (Task 4 test).
4. **Whitespace-only comment**: `comment` absent from the payload (Task 2 test).
5. **409 with another `type`, or a 401/408/500**: generic error toast, modal stays open, `onSuccess` not called (Task 3 test).
6. **Long text in any language** (catchphrase, long author name): never over the envelope. This can't be tested in jsdom, so a story with a long German-like catchphrase and a long author covers it (Task 6).

---

### Task 1: Module skeleton, types and sub-export

**Files:**
- Create: `packages/react/src/modules/moderation/index.ts`
- Create: `packages/react/src/modules/moderation/types.ts`
- Create: `packages/react/src/modules/moderation/constants.ts`
- Create: `packages/react/src/modules/moderation/constants.spec.ts`
- Modify: `packages/react/package.json` (exports, after `./homepage`)
- Modify: `packages/react/vite.config.ts:44-62` (lib entries)

**Interfaces:**
- Produces:
  - `type ReportReason = 'VIOLENT_SCORNFUL' | 'HATRED' | 'HARASSMENT' | 'NUDITY' | 'FAKE_NEWS' | 'OTHER'`
  - `interface CreateCasePayload { module: string; path: string; reason: ReportReason; comment?: string }`
  - `interface CreateCaseResult { id: string }`
  - `interface OpenReportOptions { module: string; path: string; author?: string; onSuccess?: (result: { caseId: string }) => void }`
  - `REPORT_REASONS: readonly ReportReason[]` (display order above), `COMMENT_MAX_LENGTH = 250`, `MODERATION_CREATE_WORKFLOW: string`

- [ ] **Step 1: Write the failing test** in `constants.spec.ts`: `REPORT_REASONS` equals `['FAKE_NEWS','HARASSMENT','NUDITY','HATRED','VIOLENT_SCORNFUL','OTHER']`, and `COMMENT_MAX_LENGTH` is `250`.
- [ ] **Step 2: Run** `pnpm --filter @edifice.io/react exec vitest run src/modules/moderation` and expect FAIL (module not found).
- [ ] **Step 3: Implement** `types.ts` and `constants.ts`. `MODERATION_CREATE_WORKFLOW` is a placeholder string (e.g. `'moderation.user.create.feature'`) with the TODO from Global Constraints. `index.ts` re-exports the types and constants for now.
- [ ] **Step 4: Add the sub-export**: `"./moderation": { "import": "./dist/moderation.js", "types": "./dist/modules/moderation/index.d.ts" }` in `package.json`, and `'moderation': resolve(__dirname, 'src/modules/moderation/index.ts')` in the `vite.config.ts` entries.
- [ ] **Step 5: Run** the test again and expect PASS. Then run `pnpm --filter @edifice.io/react build` and expect `dist/moderation.js` to exist.
- [ ] **Step 6: Commit** `feat(moderation): #IMPULS-6399 scaffold moderation module` (include the spec and this plan under `docs/superpowers/`)

### Task 2: API service

**Files:**
- Create: `packages/react/src/modules/moderation/services/api/moderationService.ts`
- Create: `packages/react/src/modules/moderation/services/api/index.ts`
- Test: `packages/react/src/modules/moderation/services/api/moderationService.spec.ts`

**Interfaces:**
- Consumes: `CreateCasePayload`, `CreateCaseResult` (Task 1)
- Produces:
  - `class ModerationApiError extends Error { status: number; type?: string }`
  - `isAlreadyReportedError(error: unknown): boolean`, true only for a `ModerationApiError` with `status === 409 && type === 'case.already.exists'`
  - `createModerationService(baseURL: string): { createCase(payload: CreateCasePayload): Promise<CreateCaseResult> }`
  - `moderationService = createModerationService('')` (in `index.ts`, as in homepage `notificationService`)

- [ ] **Step 1: Write the failing tests.** Mock `@edifice.io/client` as in `useHasWorkflow.spec.tsx`, with `http()` returning `{ postJson, latestResponse, isResponseError }`. Cases:
  - `createCase` posts to `/moderation/api/v1/cases` with `{ module, path, reason, comment }` and resolves `{ id }` when the status is 201.
  - It omits `comment` when it is `''` or `'   '`, and trims nothing else.
  - On status 409 with body `{ type: 'case.already.exists' }`, it rejects with a `ModerationApiError` with `status 409` and `type 'case.already.exists'`. `isAlreadyReportedError` returns `true`.
  - On 409 with another type, and on 502, it rejects with a `ModerationApiError`, and `isAlreadyReportedError` returns `false`.
- [ ] **Step 2: Run** the spec and expect FAIL.
- [ ] **Step 3: Implement.** `odeServices.http()` resolves on error with the error body. Read `http.latestResponse.status` immediately after the `await` (the singleton is shared), and throw a `ModerationApiError` for any status outside 2xx, with `type` taken from the body when present.
- [ ] **Step 4: Run** the spec and expect PASS.
- [ ] **Step 5: Commit** `feat(moderation): #IMPULS-6399 add create case service`

### Task 3: `useCreateReport` mutation

**Files:**
- Create: `packages/react/src/modules/moderation/services/queries/moderation.ts`
- Create: `packages/react/src/modules/moderation/services/queries/index.ts`
- Test: `packages/react/src/modules/moderation/services/queries/moderation.spec.tsx`

**Interfaces:**
- Consumes: `moderationService`, `isAlreadyReportedError` (Task 2)
- Produces: `useCreateReport(): UseMutationResult<CreateCaseResult, unknown, CreateCasePayload>`. It shows the toasts itself (success → `moderation.report.toast.success`, already reported → `info` with `moderation.report.toast.already`, else → `error` with `moderation.report.toast.error`). Callers pass their own `onSuccess`/`onError` to `mutate` for navigation logic.

- [ ] **Step 1: Write the failing tests**, modelled on `homepage/.../queries/notification.spec.tsx` (mocked `useToast` and service, `QueryClient` with `retry: false`):
  - 201: `toast.success` called once, no `error` or `info`.
  - Already reported: `toast.info` called once, no `success` or `error`.
  - 409 with another type, and 403: `toast.error` called once.
- [ ] **Step 2: Run** the spec and expect FAIL.
- [ ] **Step 3: Implement** with `useMutation({ mutationFn: moderationService.createCase, onSuccess, onError })` and `useTranslation()`.
- [ ] **Step 4: Run** the spec and expect PASS.
- [ ] **Step 5: Commit** `feat(moderation): #IMPULS-6399 add useCreateReport mutation`

### Task 4: `ReportModal` component (both steps) and styles

**Files:**
- Create: `packages/react/src/modules/moderation/components/ReportModal/ReportModal.tsx` (owns the step state and the form)
- Create: `.../ReportModal/ReportWarningStep.tsx` (step 1 body)
- Create: `.../ReportModal/ReportFormStep.tsx` (step 2 body)
- Create: `.../ReportModal/index.ts`
- Test: `.../ReportModal/ReportModal.spec.tsx`
- Create: `packages/bootstrap/assets/images/moderation/report-illustration.svg` (placeholder: background shapes and envelope, **no text**, to be replaced by the design team's export)
- Create: `packages/bootstrap/src/components/moderation/_report-modal.scss` and `_index.scss`
- Modify: `packages/bootstrap/src/components/_index.scss` (add `@forward 'moderation/';` next to `homepage/`)

**Interfaces:**
- Consumes: `useCreateReport` (Task 3), `REPORT_REASONS`, `COMMENT_MAX_LENGTH`, `OpenReportOptions` (Task 1)
- Produces: `ReportModal(props: { isOpen: boolean; options: OpenReportOptions; onClose: () => void }): JSX.Element`. It renders `Modal` with `id="moderation-report-modal"`.

Behaviour:
- **Title**: `t(\`moderation.report.title.${module}\`, { defaultValue: t('moderation.report.title.default') })`, the same on both steps.
- **Step 1**:
  - A banner with a two-column CSS grid: text column `1fr`, envelope column with a fixed width. The illustration is the background, imported from `@edifice.io/bootstrap/dist/images/moderation/report-illustration.svg`.
  - `<Trans i18nKey="moderation.report.catchphrase" />`, where `strong` is `display: inline-block` (or `block`), white on the blue token.
  - An `Alert type="info"` with `anonymity.author` (when `author` is set) or `anonymity.default`.
  - Footer: cancel (`moderation-report-cancel`) and next (`moderation-report-next`, chevron right icon).
- **Step 2**:
  - `Modal.Subtitle` with the subtitle.
  - A `Radio` per reason (`moderation-report-reason-<REASON>`), registered with react-hook-form.
  - `FormControl` + `Label` (file icon) + `TextArea` (`moderation-report-comment`, `maxLength={COMMENT_MAX_LENGTH}`, `showCounter`).
  - Footer: cancel and submit (`moderation-report-submit`, send icon). Submit is disabled until a reason is selected and while the mutation is pending.
- **On submit**: call `mutate(payload, { onSuccess: (r) => { onClose(); options.onSuccess?.({ caseId: r.id }); }, onError: (e) => { if (isAlreadyReportedError(e)) onClose(); } })`. On other errors the modal stays open and the form keeps its values.
- **While pending**, `onModalClose` (Escape, backdrop, header close) is ignored.

- [ ] **Step 1: Write the failing tests** with `render` from `~/setup`, and with `moderationService` mocked:
  - Step 1 shows the `conversation` title "Signaler le message". An unknown module shows "Signaler le contenu".
  - "protéger les gens" is rendered inside a `<strong>`.
  - With `author: 'LINDO Chloé'`, the alert text starts with "LINDO Chloé ne saura pas". Without an author, it shows the default sentence.
  - "Suivant" shows the six reasons in order, with none checked, and "Signaler" disabled. Checking "Harcèlement" enables it.
  - The comment field has `maxLength` 250.
  - Submit sends `{ module, path, reason: 'HARASSMENT', comment }`. On success, `onClose` and `onSuccess({ caseId })` are called.
  - Already reported: `onClose` is called and `onSuccess` is not.
  - 502: the modal stays open, `onSuccess` is not called, and the comment value is kept.
  - Double click on "Signaler" → `createCase` called once.
  - While the request is pending, pressing Escape does not call `onClose`.
- [ ] **Step 2: Run** the spec and expect FAIL.
- [ ] **Step 3: Implement** the components and the SCSS. Add the i18n keys from Global Constraints to `apps/docs/i18n.ts`.
- [ ] **Step 4: Run** `pnpm --filter @edifice.io/bootstrap build`, then the spec, and expect PASS. Then run `pnpm --filter @edifice.io/bootstrap lint` and expect no warning.
- [ ] **Step 5: Commit** `feat(moderation): #IMPULS-6399 add two-step report modal`

### Task 5: `ModerationProvider`, `useReportModal`, `useCanReport`

**Files:**
- Create: `packages/react/src/modules/moderation/provider/ModerationProvider.tsx`
- Create: `packages/react/src/modules/moderation/context/ModerationContext.tsx` (context + `useReportModal`)
- Create: `packages/react/src/modules/moderation/hooks/useCanReport.ts`
- Test: `.../provider/ModerationProvider.spec.tsx`, `.../hooks/useCanReport.spec.tsx`
- Modify: `packages/react/src/modules/moderation/index.ts` (export `ModerationProvider`, `useReportModal`, `useCanReport`, `useCreateReport`, types, `REPORT_REASONS`)

**Interfaces:**
- Consumes: `ReportModal` (Task 4), `MODERATION_CREATE_WORKFLOW` (Task 1), `useHasWorkflow` from `../../hooks`
- Produces:
  - `ModerationProvider(props: { children: ReactNode; canReportOverride?: boolean })`
  - `useReportModal(): { openReport: (options: OpenReportOptions) => void }`, which throws `'useReportModal must be used within ModerationProvider'` outside the provider
  - `useCanReport(): boolean`, which returns `canReportOverride` when the provider defines it, otherwise `useHasWorkflow(MODERATION_CREATE_WORKFLOW) === true`. Outside a provider it falls back to the workflow check.

Implementation note: remount `ReportModal` on each `openReport` (a `key` incremented on every call) so that every opening starts on step 1 with an empty form, including a second call while the modal is open.

- [ ] **Step 1: Write the failing tests**:
  - Provider: a button calling `openReport({ module: 'conversation', path: '/x' })` opens the modal on step 1.
  - Closing and reopening shows step 1 with no reason checked.
  - Calling `openReport` while on step 2 goes back to step 1.
  - `useReportModal` outside the provider throws the exact message.
  - `useCanReport`:
    - is `false` while rights are `undefined`, and `true` when `sessionHasWorkflowRight` resolves `true` (mock as in `useHasWorkflow.spec.tsx`);
    - is `true` with `canReportOverride` set to true even if the right is `false`, and `false` with the override set to false even if the right is `true`.
- [ ] **Step 2: Run** the specs and expect FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the specs and expect PASS.
- [ ] **Step 5: Commit** `feat(moderation): #IMPULS-6399 add ModerationProvider and hooks`

### Task 6: Storybook documentation and full verification

**Files:**
- Create: `packages/react/src/modules/moderation/ModerationProvider.stories.tsx`
- Create: `packages/react/src/modules/moderation/ModerationProvider.mdx` (usage: provider placement under `EdificeClientProvider`, `openReport` options, `useCanReport`, the temporary `canReportOverride`)

**Interfaces:**
- Consumes: the public API from Task 5.

- [ ] **Step 1: Write the stories**, with the POST mocked the same way other module stories mock HTTP (check `homepage` stories):
  - Default (`conversation`, with an author).
  - Without an author.
  - Unknown module (fallback title).
  - Long text: override the catchphrase and author with long strings to check visually that the text never overlaps the envelope.
- [ ] **Step 2: Run** `pnpm docs` and check each story by hand. On the long-text story, the text wraps and never covers the envelope.
- [ ] **Step 3: Run** `pnpm lint`, `pnpm format` and `pnpm test` from the repo root, and expect all green. Then run `pnpm build` and expect `packages/react/dist/moderation.js`.
- [ ] **Step 4: Commit** `docs(moderation): #IMPULS-6399 document report modal in storybook`
