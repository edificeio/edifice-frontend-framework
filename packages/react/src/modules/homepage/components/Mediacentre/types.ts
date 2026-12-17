/** A Médiacentre resource displayed in the homepage widget. */
export interface MediacentreResource {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
  imageUrl?: string;
}

/**
 * The lists the widget can display:
 * - `favorites`: the user's favorite resources;
 * - `pins`: the resources pinned by the selected school;
 * - `orientation`: the published signets flagged "Orientation".
 */
export type MediacentreView = 'favorites' | 'pins' | 'orientation';
