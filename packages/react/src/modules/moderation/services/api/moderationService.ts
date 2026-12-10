import { odeServices } from '@edifice.io/client';
import type { CreateCasePayload, CreateCaseResult } from '../../types';

/** Error type returned by the API when the user already reported the content. */
const ALREADY_REPORTED_TYPE = 'case.already.exists';

/** Error raised when the moderation API answers with a non-2xx status. */
export class ModerationApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly type?: string,
  ) {
    super(`Moderation API error ${status}${type ? ` (${type})` : ''}`);
    this.name = 'ModerationApiError';
  }
}

/** Tells whether an error means the user already reported the content. */
export const isAlreadyReportedError = (error: unknown): boolean =>
  error instanceof ModerationApiError &&
  error.status === 409 &&
  error.type === ALREADY_REPORTED_TYPE;

/**
 * Creates a service calling the moderation API.
 *
 * @param baseURL The base URL of the moderation API.
 */
export const createModerationService = (baseURL: string) => ({
  /**
   * Reports a content. Rejects with a `ModerationApiError` on failure.
   */
  async createCase({
    comment,
    ...payload
  }: CreateCasePayload): Promise<CreateCaseResult> {
    const http = odeServices.http();
    const body: CreateCasePayload = comment?.trim()
      ? { ...payload, comment }
      : payload;

    let result: CreateCaseResult | undefined;
    try {
      result = await http.postJson<CreateCaseResult>(
        `${baseURL}/moderation/api/v1/cases`,
        body,
        // The report modal shows its own toasts: skip the global error event.
        { disableNotifications: true },
      );
    } catch (errorBody) {
      // The http service rejects with the response body. It is a shared
      // singleton: read the status right away, before another request ends.
      throw new ModerationApiError(
        http.latestResponse?.status ?? 500,
        (errorBody as { type?: string } | undefined)?.type,
      );
    }

    // A 2xx answer without case id is not a created report (e.g. a login
    // page served once the session expired).
    if (typeof result?.id !== 'string') {
      throw new ModerationApiError(http.latestResponse?.status ?? 500);
    }
    return result;
  },
});
