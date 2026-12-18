import { odeServices } from '@edifice.io/client';
import { AvantagesItem } from '../types';

interface AvantagesItemDTO {
  id: string;
  title: string;
  description?: string;
  url: string;
  image?: string;
}

interface AvantagesConfigDTO {
  seeMoreUrl?: string;
  items?: AvantagesItemDTO[];
  /** Set when the user does not have the widget */
  error?: string;
}

/** Configuration of the "Mes avantages" widget, as displayed. */
export interface AvantagesConfig {
  /** Page opened by the "see more" action, none when empty */
  seeMoreUrl?: string;
  items: AvantagesItem[];
}

const toItem = (item: AvantagesItemDTO): AvantagesItem => ({
  id: item.id,
  title: item.title,
  subtitle: item.description || undefined,
  href: item.url,
  imageUrl: item.image || undefined,
});

/**
 * Creates a service for the homepage "Mes avantages" widget, on top of the
 * app registry.
 *
 * Backend contract: `GET /appregistry/avantages/widget` returns the
 * configuration of the user's tenant, else the one of the platform
 * (`{ seeMoreUrl, items }`), `{}` when none is set, and `{ error }` when the
 * user does not have the widget.
 *
 * @param baseURL The base URL for the app registry API.
 */
export const createAvantagesService = (baseURL: string) => ({
  /** Get the benefits configured for the current user. */
  async getConfig(): Promise<AvantagesConfig> {
    const http = odeServices.http();
    const body = await http.get<AvantagesConfigDTO>(
      `${baseURL}/appregistry/avantages/widget`,
    );
    if (http.isResponseError() || !body || body.error) {
      return { items: [] };
    }
    return {
      seeMoreUrl: body.seeMoreUrl || undefined,
      items: (body.items ?? []).map(toItem),
    };
  },
});

export const avantagesService = createAvantagesService('');
