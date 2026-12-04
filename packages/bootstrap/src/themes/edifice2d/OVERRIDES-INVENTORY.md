# Inventaire des overrides edifice2d

| Composant                   | Fichier / dossier               | Description                                                                                                                               |
| --------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Container                   | overrides/\_container.scss      | Layout / container (optionnel)                                                                                                            |
| Variants                    | overrides/\_variants.scss       | Sous-thèmes data-theme                                                                                                                    |
| Typographie (Heading, body) | overrides/\_typography.scss     | Polices titre/corps et couleur de texte des variables legacy (`--edifice-family-primary`…)                                                |
| PageLayout                  | overrides/\_page-layout.scss    | Hauteur du header                                                                                                                         |
| Button, IconButton          | overrides/\_buttons.scss        | Variantes du `.btn` legacy (filled, outline, ghost, danger, tailles) aux valeurs de ButtonBeta ; `.btn-search` et autres `.btn` inchangés |
| Alert                       | overrides/\_alert.scss          | Barre de l'alerte warning en warning-700                                                                                                  |
| Badge                       | overrides/\_badge.scss          | Texte des badges de statut (gras 14/22), chips grey-200 sans bordure                                                                      |
| Card                        | overrides/\_card.scss           | Bordure, rayon, survol et sélection                                                                                                       |
| Dropdown, Select            | overrides/\_dropdown.scss       | Ombre du menu, item radio coché, déclencheur au style de l'Input (rayon 12px sauf `sm` en 8px)                                            |
| Editor (barre d'outils)     | overrides/\_editor-toolbar.scss | Teintes des boutons média                                                                                                                 |
| EmptyScreen                 | overrides/\_emptyscreen.scss    | Couleur et taille du titre, couleur du texte                                                                                              |
| Modal                       | overrides/\_modal.scss          | Rayons, padding de la petite modale, taille du titre                                                                                      |
| Table                       | overrides/\_table.scss          | Bordures, en-tête, lignes blanches, cellules                                                                                              |
| AudioRecorder               | overrides/\_audio-recorder.scss | Boutons ghost de la barre d'outils                                                                                                        |
| VideoRecorder               | overrides/\_video-recorder.scss | Boutons ghost de la barre d'outils                                                                                                        |

Les composants suivants n'ont pas besoin d'override : leurs styles lisent déjà les tokens du thème (`--color-*`, `--font-*`, `--radius-*`) ou les primitives (`--primitive-*`) : Input, Label, FormText, Checkbox, SearchBar, ButtonBeta.

L’ordre de chargement est défini dans `overrides/_index.scss`.
