import { OfficeToolType } from './Tools';

const LOOL_CREATE_DOCUMENT_PATH = '/lool/document';

/** Name of the application connecting the platform to Nextcloud. */
export const NEXTCLOUD_CONNECTOR_APP = 'nextcloud-files-connector';

const NEXTCLOUD_CREATE_DOCUMENT_PATH =
  '/index.php/apps/edifice_documents/create';

const NEXTCLOUD_REDIRECT_PARAM = 'redirectUrl=';

const OFFICE_TOOL_EXTENSIONS: Record<OfficeToolType, string> = {
  word: 'docx',
  powerpoint: 'pptx',
  excel: 'xlsx',
};

const FORBIDDEN_NAME_CHARS = /[/\\<>|]/g;

/**
 * Build the URL creating an office document with the LOOL connector.
 *
 * The connector creates the document in the user's workspace, then redirects
 * to its edition page: open it in a new tab.
 */
export const buildLoolCreateUrl = (
  type: OfficeToolType,
  name: string,
): string => {
  const params = new URLSearchParams({
    type: OFFICE_TOOL_EXTENSIONS[type],
    name: name.trim().replace(FORBIDDEN_NAME_CHARS, ''),
    protected: 'false',
  });
  return `${LOOL_CREATE_DOCUMENT_PATH}?${params.toString()}`;
};

/**
 * Build the URL creating an office document in Nextcloud.
 *
 * The address of the Nextcloud connector is its OIDC login URL, ending with a
 * `redirectUrl` parameter: keep the login part and redirect to the document
 * creation page instead, so that the user is signed in first. Open it in a
 * new tab.
 *
 * @returns `undefined` when the address has no `redirectUrl` parameter.
 */
export const buildNextcloudCreateUrl = (
  connectorAddress: string,
  type: OfficeToolType,
  name: string,
): string | undefined => {
  const redirectIndex = connectorAddress.indexOf(NEXTCLOUD_REDIRECT_PARAM);
  if (redirectIndex === -1) return undefined;
  // encodeURIComponent (spaces as %20), as the Nextcloud app expects
  const cleanName = encodeURIComponent(
    name.trim().replace(FORBIDDEN_NAME_CHARS, ''),
  );
  const redirectUrl = `${NEXTCLOUD_CREATE_DOCUMENT_PATH}?type=${type}&name=${cleanName}`;
  return `${connectorAddress.slice(0, redirectIndex)}${NEXTCLOUD_REDIRECT_PARAM}${encodeURIComponent(redirectUrl)}`;
};

/** File extension of the record types, by content type. */
const RECORD_EXTENSIONS: Record<string, string> = {
  'audio/mp3': 'mp3',
  'audio/mpeg': 'mp3',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/webm': 'webm',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};

/** Extension of a content type, `undefined` when unknown. */
export const getRecordExtension = (contentType?: string): string | undefined =>
  contentType ? RECORD_EXTENSIONS[contentType.toLowerCase()] : undefined;

/**
 * A name Nextcloud can store: `/` and `\\` are replaced with `-`, as Nextcloud
 * reads them as folder separators (e.g. the default name of a record
 * contains its date, `dd/MM/yyyy`), and the extension is added when missing
 * (records can be saved without one), so Nextcloud can open the file.
 */
export const toNextcloudFileName = (
  name: string,
  extension?: string,
): string => {
  const safeName = name.replace(/[/\\]/g, '-').trim();
  return extension && !safeName.toLowerCase().endsWith(`.${extension}`)
    ? `${safeName}.${extension}`
    : safeName;
};

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Whether a Nextcloud file name is the given name, possibly with the
 * ` (n)` suffix Nextcloud adds before the extension when the name is taken.
 */
export const isNextcloudCopyOf = (fileName: string, name: string): boolean => {
  const dotIndex = name.lastIndexOf('.');
  const stem = dotIndex >= 0 ? name.slice(0, dotIndex) : name;
  const extension = dotIndex >= 0 ? name.slice(dotIndex) : '';
  return new RegExp(
    `^${escapeRegExp(stem)}( \\(\\d+\\))?${escapeRegExp(extension)}$`,
  ).test(fileName);
};
