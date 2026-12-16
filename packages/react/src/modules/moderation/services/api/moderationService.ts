import { odeServices } from '@edifice.io/client';
import type {
  CasesExistPayload,
  CreateCasePayload,
  CreateCaseResult,
  ReportedContent,
} from '../../types';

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
/** One item of the `POST /cases/_exists` answer. */
interface CaseExistsItem extends ReportedContent {
  id: { path: string };
}

/**
 * Creates a service calling the moderation API.
 *
 * @param baseURL The base URL of the moderation API.
 */
export const createModerationService = (baseURL: string) => {
  /** Posts to the moderation API. Rejects with a `ModerationApiError`. */
  const post = async <T>(url: string, body: unknown) => {
    const http = odeServices.http();
    try {
      const result = await http.postJson<T>(`${baseURL}${url}`, body, {
        // The callers handle errors themselves: skip the global error event.
        disableNotifications: true,
      });
      return { result, status: http.latestResponse?.status ?? 500 };
    } catch (errorBody) {
      // The http service rejects with the response body. It is a shared
      // singleton: read the status right away, before another request ends.
      throw new ModerationApiError(
        http.latestResponse?.status ?? 500,
        (errorBody as { type?: string } | undefined)?.type,
      );
    }
  };

  return {
    /**
     * Reports a content. Rejects with a `ModerationApiError` on failure.
     */
    async createCase({
      comment,
      ...payload
    }: CreateCasePayload): Promise<CreateCaseResult> {
      const body: CreateCasePayload = comment?.trim()
        ? { ...payload, comment }
        : payload;
      const { result, status } = await post<CreateCaseResult>(
        '/moderation/api/v1/cases',
        body,
      );

      // A 2xx answer without case id is not a created report (e.g. a login
      // page served once the session expired).
      if (typeof result?.id !== 'string') {
        throw new ModerationApiError(status);
      }
      return result;
    },

    /**
     * Tells, for each path, whether the current user reported it. Rejects
     * with a `ModerationApiError` on failure.
     */
    async casesExist({
      module,
      paths,
    }: CasesExistPayload): Promise<Map<string, ReportedContent>> {
      const { result, status } = await post<CaseExistsItem[]>(
        '/moderation/api/v1/cases/_exists',
        { module, ids: paths.map((path) => ({ path })) },
      );

      // Same guard as `createCase`: a 2xx answer must be the expected list.
      if (!Array.isArray(result)) {
        throw new ModerationApiError(status);
      }
      return new Map(
        result.map(({ id, exists, reason, createdAt }) => [
          id.path,
          { exists, reason, createdAt },
        ]),
      );
    },
  };
};
