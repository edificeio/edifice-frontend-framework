# Module `moderation` — modale de signalement de contenu

- Ticket : IMPULS-6399
- Branche : `feat-IMPULS-6399-create-moderation-module`
- Maquettes Figma : fichier « W - Signalement 2026 », nœuds `316:12582` (écran 1, avertissement) et `316:13016` (écran 2, formulaire)

## Intention

On crée la partie publique des signalements. N'importe quelle app React Edifice (conversation, actualités, wiki…) doit pouvoir ouvrir **une modale de signalement identique partout** pour signaler un contenu à la modération. Le signalement est envoyé à la nouvelle API moderation.

Plus tard, le même module devra permettre de savoir si l'utilisateur courant a déjà signalé un contenu. Ce n'est pas dans le périmètre, mais la structure du module doit pouvoir l'accueillir.

## Objectifs

- Créer un nouveau sous-export `@edifice.io/react/moderation`.
- Fournir un `ModerationProvider` et un hook `useReportModal()` qui expose `openReport(options)`.
- Construire une modale en deux écrans (avertissement, puis formulaire) avec les composants du design system.
- Envoyer `POST /moderation/api/v1/cases` et traiter chaque code de retour.
- Fournir un hook `useCanReport()` qui indique si l'utilisateur a le droit de signaler. La clé workflow est provisoire.
- Ajouter des stories Storybook et des tests Vitest.

## Hors périmètre

- La vérification « contenu déjà signalé par l'utilisateur » (étape suivante).
- Les apps AngularJS.
- La migration de l'ancien signalement des notifications de la homepage (`PUT /timeline/:id/report`). Les deux systèmes cohabitent.
- Le motif « Compte piraté » de la maquette : il n'existe pas dans l'API, il est retiré pour l'instant.

## Ce qu'il ne faut pas faire

- Afficher le texte d'accroche dans l'image : il doit être traduisible et corrigeable.
- Laisser le texte d'accroche passer sous l'enveloppe, quelle que soit la langue.
- Permettre l'envoi sans motif choisi.
- Ajouter le provider dans `EdificeClientProvider` : les apps qui ne signalent rien ne doivent pas charger ce code.

## Contrat API

`POST /moderation/api/v1/cases`

```json
{ "module": "conversation", "path": "/conversation/messages/<id>", "reason": "HATRED", "comment": "…" }
```

- `module` et `path` sont obligatoires. `module` est l'app qui répond sur le bus (`moderation.{module}.*`).
- `reason` est obligatoire : `'VIOLENT_SCORNFUL' | 'HATRED' | 'HARASSMENT' | 'NUDITY' | 'FAKE_NEWS' | 'OTHER'`.
- `comment` est facultatif, 250 caractères au maximum. Un commentaire vide ou fait uniquement d'espaces n'est pas envoyé (*choix de Claude*).

| Code | Signification | Comportement dans l'UI |
| --- | --- | --- |
| 201 `{ id }` | Signalement ajouté au dossier `id` | La modale se ferme, un toast de succès s'affiche, puis `onSuccess({ caseId: id })` est appelé |
| 409 `case.already.exists` | Déjà signalé par cet utilisateur | La modale se ferme et un toast d'information s'affiche. `onSuccess` n'est **pas** appelé |
| 400 / 403 / 404 / 502 | Requête invalide, droit manquant, ressource inconnue ou module injoignable | La modale reste ouverte avec le formulaire rempli, un toast d'erreur s'affiche, l'utilisateur peut réessayer |

Le droit requis est `moderation.user.create.feature`, mais **la clé exacte n'est pas encore connue**.

## Approches étudiées

1. **Un composant contrôlé `<ReportModal isOpen …/>`**, affiché par l'app elle-même. C'est le modèle des modales existantes (`OnboardingModal`, `Stop3018Modal`), mais chaque écran doit gérer l'état ouvert/fermé.
2. **Un provider et une fonction d'ouverture** ← **retenue par Sylvain.** L'app appelle `openReport({...})` depuis n'importe quel bouton ou menu, et la modale est affichée en un seul endroit. Il faut ajouter le provider une fois par app.
3. **Seulement des briques headless** (formulaire et hook API) : c'est trop souple, et ça va contre l'objectif d'une modale identique partout.

Pour le placement du provider, on a choisi un **`ModerationProvider` séparé**, exporté par `@edifice.io/react/moderation`, sur le modèle de `CommentProvider`. On a écarté son intégration dans `EdificeClientProvider`.

## Conception

### API publique (`@edifice.io/react/moderation`)

```ts
export type ReportReason =
  | 'VIOLENT_SCORNFUL' | 'HATRED' | 'HARASSMENT' | 'NUDITY' | 'FAKE_NEWS' | 'OTHER';

export interface OpenReportOptions {
  module: string;          // ex. 'conversation'
  path: string;            // ex. '/conversation/messages/<id>'
  author?: string;         // display name of the content author
  onSuccess?: (result: { caseId: string }) => void;
}

<ModerationProvider canReportOverride?>{children}</ModerationProvider>
useReportModal(): { openReport: (options: OpenReportOptions) => void }
useCanReport(): boolean
```

- `useReportModal()` lève une erreur explicite s'il est appelé hors du provider (`useReportModal must be used within ModerationProvider`).
- Si `openReport` est appelé alors que la modale est déjà ouverte, les nouvelles options remplacent les anciennes et la modale revient à l'écran 1 (*choix de Claude*).
- Chaque ouverture repart de zéro : écran 1, aucun motif sélectionné, commentaire vide.
- `useCanReport()` s'appuie sur `useHasWorkflow` avec une constante `MODERATION_CREATE_WORKFLOW` provisoire, marquée `// TODO(IMPULS-6399): replace with the real workflow key`. Il renvoie `false` tant que les droits ne sont pas chargés. **Override temporaire** : `ModerationProvider` accepte une prop `canReportOverride?: boolean`. Quand elle est définie, `useCanReport()` renvoie sa valeur au lieu de consulter le droit, ce qui permet de tester de bout en bout dans une vraie app avant d'avoir la clé. Cette prop est marquée `// TODO(IMPULS-6399): remove once the real workflow key is known` et documentée comme temporaire dans la story. C'est à l'app appelante de masquer son bouton « Signaler » selon ce hook : la modale ne vérifie pas le droit. Si l'app oublie, le backend renvoie un 403, qui est traité comme une erreur.

### Écran 1 — avertissement

- L’en-tête affiche le titre traduit selon `module` (voir i18n) et un bouton fermer.
- Une bannière illustrative avec deux couches :
  - **Fond** : deux couches CSS fournies par la créa, dans `packages/bootstrap/assets/images/moderation/` : `background-moderation.svg` en `cover`, et `edifice-shape-quarter.svg` en bas à droite, à sa taille d'origine, sans répétition.
  - **Texte** : affiché avec `<Trans>` et une clé HTML, `Signaler c'est pour <strong>protéger les gens</strong> pas pour jouer !`. Le `<strong>` est en blanc sur fond bleu, en `display: block` (ou `inline-block`) pour forcer les retours à la ligne.
  - **Mise en page** : une grille à deux colonnes. Le texte est à gauche (`1fr`, avec retour à la ligne). L'enveloppe (`envelope-moderation.webp`, exportée en WebP au double de sa taille d'affichage de 196×212) est une image décorative (`alt=""`) dans la colonne de droite, importée depuis `@edifice.io/bootstrap/dist/images/moderation/`. Le texte ne peut donc jamais la recouvrir. Sur petit écran, la grille passe sur une colonne et l'enveloppe est masquée, pour garder une modale courte.
- Une alerte de type info (`Alert`) affiche :
  - avec `author` : « {{author}} ne saura pas qui l'a signalé, seul l'administrateur sera informé. »
  - sans `author` : « L'auteur du contenu ne saura pas qui l'a signalé, seul l'administrateur sera informé. »
- Le pied de modale propose « Annuler » (ferme la modale) et « Suivant » (passe à l'écran 2).

### Écran 2 — formulaire

- L’en-tête affiche le même titre et le sous-titre « Merci d'indiquer le motif pour aider l'administrateur à traiter le signalement. »
- Le motif se choisit dans une liste de `Radio` qui suit l'ordre de la maquette, sans « Compte piraté » :
  1. Fausses informations : `FAKE_NEWS`
  2. Harcèlement : `HARASSMENT`
  3. Nudité : `NUDITY`
  4. Message de haine : `HATRED`
  5. Violence verbale et/ou physique : `VIOLENT_SCORNFUL`
  6. Autre : `OTHER`

  Aucun motif n'est présélectionné.
- Le champ « Précisions sur le signalement » est un `TextArea` facultatif, limité à 250 caractères par `maxLength`, avec un compteur (`TextCounter`).
- Le pied de modale propose « Annuler » et « Signaler » (avec une icône d'envoi). « Signaler » est **désactivé tant qu'aucun motif n'est choisi**, et pendant l'envoi.
- La maquette n'a pas de bouton « Précédent ». On s'y tient.
- Le formulaire est géré par `react-hook-form`.

### Organisation du code

```
packages/react/src/modules/moderation/
  index.ts
  types.ts                       # ReportReason, OpenReportOptions…
  constants.ts                   # REPORT_REASONS, COMMENT_MAX_LENGTH = 250, workflow key
  provider/ModerationProvider.tsx
  context/…                      # context + useReportModal
  components/ReportModal/        # modal, step 1, step 2, stories, specs
  hooks/useCanReport.ts
  services/api/moderationService.ts   # createCase(payload) via odeServices.http()
  services/queries/…                  # useCreateReport (TanStack Query mutation)
packages/bootstrap/src/components/moderation/_report-modal.scss
packages/bootstrap/assets/images/moderation/{background-moderation.svg, edifice-shape-quarter.svg, envelope-moderation.webp}
```

- Ajouter le sous-export `./moderation` dans `packages/react/package.json` et l'entrée dans `packages/react/vite.config.ts`, comme pour `homepage` ou `modals`.
- **Appel HTTP** : `odeServices.http()` est le `HttpService` de `transport/Service.ts`. `postJson` résout avec le corps de la réponse en cas de succès, et **rejette avec le corps** en cas d'erreur. Le statut est dans `latestResponse.status`. Comme ce singleton est partagé, il faut le lire juste après l'appel. Le service passe `{ disableNotifications: true }` pour ne pas déclencher la notification d'erreur globale, puisque la modale affiche ses propres toasts. Il convertit l'erreur en `ModerationApiError` (statut + `type` du corps).
- **Détection du « déjà signalé »** : statut 409 **et** corps `type === 'case.already.exists'`. Tout autre 409, ainsi que 400, 401, 403, 404, 408, 500 et 502, déclenche le toast d'erreur générique (*choix de Claude*).
- **Toasts** : ils passent par `useToast` (`success`, `info`, `error`). Le `<Toaster>` est déjà rendu par `Layout` et `PageLayout`.
- **Modale** : on utilise `components/Modal` (Header, Subtitle, Body, Footer). Pendant l'envoi, la fermeture par Échap ou par un clic à l'extérieur est bloquée.
- **Commentaire** : le compteur vient de `TextArea` avec `showCounter` et `maxLength={250}`.
- **Droit workflow** : `useHasWorkflow` renvoie `undefined` tant que les droits ne sont pas chargés, donc `useCanReport` renvoie `rights === true`.
- **TanStack Query** : on s'appuie sur le `QueryClientProvider` de l'app consommatrice, comme les mutations de la homepage. Les tests utilisent `MockedProvider`.

### i18n

Le framework ne contient pas de traductions : les clés sont fournies par les apps et entcore. Les clés à créer, préfixées `moderation.report.*`, sont :

- le titre, une clé par module : `moderation.report.title.<module>`. Pour l’instant, seul `moderation.report.title.conversation` existe (« Signaler le message »). Si la clé du module manque, on affiche `moderation.report.title.default` (« Signaler le contenu ») grâce au `defaultValue` d’i18next (*choix de Claude*) ;
- `moderation.report.catchphrase` (HTML) ;
- `moderation.report.anonymity.author`, avec `{{author}}` ;
- `moderation.report.anonymity.default` ;
- `moderation.report.subtitle` et `moderation.report.comment.label` ;
- une clé `moderation.report.reason.<REASON>` par motif ;
- les boutons cancel, next et submit ;
- les toasts success, already-reported et error.

Les libellés français sont ajoutés aux stories Storybook (`apps/docs/i18n.ts`).

### Conventions

- Les commentaires du code sont en anglais.
- Chaque TODO cite un ticket.
- Le code est formaté avec Prettier.
- Les boutons et champs portent des `data-testid` au format `moderation-<élément>-<motclé>`.
- Les tests Vitest couvrent : le passage de l'écran 1 à l'écran 2, le bouton « Signaler » désactivé sans motif, la limite de 250 caractères, le payload envoyé, le comportement pour 201, 409 et les erreurs, le texte de l'alerte avec et sans auteur, et l'erreur hors provider.
- Une story Storybook documente le provider et la modale.
- Avant tout push : `pnpm lint`, `pnpm format` et `pnpm test`.

## Points en attente

- La **clé workflow** exacte, à récupérer auprès du backend. En attendant, on utilise `canReportOverride`.
- ~~L'export de l'illustration sans texte~~ : fourni le 2026-12-03.
- L'emplacement des **traductions** côté entcore.
