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

    const result = await http.postJson<CreateCaseResult>(
      `${baseURL}/moderation/api/v1/cases`,
      body,
    );

    // The http service is a shared singleton that resolves on errors with the
    // error response: read the status right after the call, before another
    // request ends.
    if (http.isResponseError()) {
      const errorResponse = result as unknown as
        | { data?: { type?: string } }
        | undefined;
      throw new ModerationApiError(
        http.latestResponse.status,
        errorResponse?.data?.type,
      );
    }

    return result;
  },
});
