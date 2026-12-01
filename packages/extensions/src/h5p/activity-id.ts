/**
 * Accepted activity id: a UUID and nothing else. The node carries no other data, so it
 * is its own allow-list: pasted HTML cannot smuggle a URL or an arbitrary attribute in.
 */
const ACTIVITY_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Shared by the node and its paste rule; public as `isH5PActivityId` (see h5p.ts).
 */
export const isActivityId = (value: unknown): value is string =>
  typeof value === 'string' && ACTIVITY_ID_PATTERN.test(value);
