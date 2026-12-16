import { NotificationModel } from '@edifice.io/client';

type NotificationType = 'system' | 'user';

interface WebNotificationParamsBase {
  appCode: string;
  appI18nKey: string;
}

interface WebNotificationBase {
  type: NotificationType;
  id: string;
  uri?: string;
  message: string;
  date: Date;
  params: WebNotificationParamsBase;
}

/** Notification triggered by another user (e.g. shared a resource). */
export type UserWebNotification = WebNotificationBase & {
  type: 'user';
  params: WebNotificationParamsBase & {
    username: string;
    userId: string;
    /** Mood name (e.g. `serene`), only set on mood notifications. */
    mood?: string;
  };
};

/** Notification triggered by an application event (no sender). */
export type SystemWebNotification = WebNotificationBase & {
  type: 'system';
};

/** Discriminated union — narrow on `type` to get the specific variant. */
export type WebNotification = UserWebNotification | SystemWebNotification;

/** Tells whether a raw notification reports a user's mood update. */
export const isMoodNotification = (notification: NotificationModel) =>
  notification.type === 'USERBOOK_MOOD';

const getMood = (notification: NotificationModel): string | undefined => {
  const { moodImg } = notification.params;
  return isMoodNotification(notification) && typeof moodImg === 'string'
    ? moodImg
    : undefined;
};

const resolveNotificationResourceUri = (
  params: NotificationModel['params'],
  type: NotificationType,
  appCode: string,
  eventType?: NotificationModel['event-type'],
): string | undefined => {
  // When the notification is a report, open the admin console.
  if (appCode === 'timeline' && eventType === 'NOTIFY-REPORT') {
    return '/admin';
  }

  if (type === 'user') {
    return params.resourceUri || params.uri;
  }

  for (const [key, value] of Object.entries(params)) {
    if (
      typeof value === 'string' &&
      value.length > 0 &&
      key.endsWith('Uri') &&
      key !== 'profilUri' &&
      key !== 'resourceFolderUri'
    ) {
      return value;
    }
  }
  return undefined;
};

const parseNotificationMessage = (message: string): string => {
  return message
    .replace(/<\/a>/gi, '</strong>')
    .replace(/<a\b[^>]*>/gi, '<strong>');
};

/**
 * External notifications (sent through `/timeline/external/...`, e.g. ELEA) carry a `projectId`.
 * Without a `resourceUri`, their links only live in the message, so they must stay clickable.
 */
const keepsMessageLinks = (params: NotificationModel['params']): boolean =>
  !!params.projectId && !params.resourceUri;

/** Resolves a link target against the current page, or returns `null` unless it is a http(s) URL. */
const resolveHttpHref = (href: string | null): URL | null => {
  if (!href) return null;
  try {
    const url = new URL(href, window.location.href);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
};

/**
 * Keeps the links of an external message, which is written by a third party:
 * each anchor is rebuilt with its resolved http(s) `href` only, every other
 * attribute being dropped. A link leaving the platform opens in a new tab.
 * An anchor without a http(s) target becomes `<strong>` text, like the links
 * of native notifications.
 */
const sanitizeMessageLinks = (message: string): string => {
  // An inert document: parsing it neither loads nor runs anything.
  const doc = new DOMParser().parseFromString(message, 'text/html');
  doc.body.querySelectorAll('a').forEach((anchor) => {
    const url = resolveHttpHref(anchor.getAttribute('href'));
    const safeLink = doc.createElement(url ? 'a' : 'strong');
    if (url) {
      safeLink.setAttribute('href', url.href);
      if (url.origin !== window.location.origin) {
        safeLink.setAttribute('target', '_blank');
        safeLink.setAttribute('rel', 'noopener noreferrer');
      }
    }
    safeLink.append(...Array.from(anchor.childNodes));
    anchor.replaceWith(safeLink);
  });
  return doc.body.innerHTML;
};

export const getAppCodeAndI18nKey = (appCode: string): [string, string] => {
  appCode = appCode.toLowerCase();
  const appI18nKey: string = `homepage.notification.type.${appCode}`;

  // Some notification return the wrong appcode (therefore icon+color) for historical reasons,
  // so we need to match the real application type to apply the correct color in the timeline.
  switch (appCode) {
    case 'collaborativeeditor':
      appCode = 'pad';
      break;
    case 'collaborativewall':
      appCode = 'collaborative-wall';
      break;
    // Collect shares the Rack pictogram and colors, but keeps its own label
    case 'collect':
      appCode = 'rack';
      break;
    case 'formulaire':
      appCode = 'forms';
      break;
    case 'messagerie':
      appCode = 'conversation';
      break;
    case 'news':
      appCode = 'actualites';
      break;
    case 'homeworks':
      appCode = 'cahier-de-texte';
      break;
    case 'userbook_motto':
    case 'userbook_mood':
    case 'userbook_discovervisiblegroups':
      appCode = 'userbook';
      break;
    case 'viescolaire':
      appCode = 'parametrage';
      break;
    default:
      appCode = appCode.replace(/_/g, '-');
  }

  return [appCode, appI18nKey];
};

/**
 * Transforms a raw `NotificationModel` (API shape) into a `WebNotification`
 * ready for rendering.
 *
 * Responsibilities:
 * - Determines the variant: **user** when a `sender` is present, **system** otherwise.
 * - Resolves the target URI from the model's `params` (handles both user and system naming conventions).
 * - Converts the MongoDB `$date` timestamp to a JS `Date`.
 * - Normalises the `type` field into a kebab-case `appCode` (e.g. `"BLOG_POST"` → `"blog-post"`).
 * - Strips anchor tags from the message, keeping only the inner text as `<strong>`,
 *   except for external notifications without `resourceUri` whose http(s) links are kept.
 */
export const notificationAdapter = (
  notification: NotificationModel,
): WebNotification => {
  const type = notification.sender ? 'user' : 'system';
  const [appCode, appI18nKey] = getAppCodeAndI18nKey(notification.type);
  const keepLinks = keepsMessageLinks(notification.params);
  // The item itself is a link: it is dropped when the message keeps its own links, as anchors cannot be nested.
  const uri = keepLinks
    ? undefined
    : resolveNotificationResourceUri(
        notification.params,
        type,
        appCode,
        notification['event-type'] || notification['eventType'],
      );
  const date = new Date(notification.date.$date);
  const message = keepLinks
    ? sanitizeMessageLinks(notification.message)
    : parseNotificationMessage(notification.message);
  const base = {
    id: notification._id,
    uri,
    message,
    date,
  };

  if (type === 'user') {
    return {
      ...base,
      type: 'user',
      params: {
        username: notification.params.username!, // cannot be undefined if sender is present (user type)
        userId: notification.sender!, // cannot be undefined if sender is present (user type)
        mood: getMood(notification),
        appCode,
        appI18nKey,
      },
    };
  }

  return {
    ...base,
    type: 'system',
    params: { appCode, appI18nKey },
  };
};
