import {
  createModerationService,
  isAlreadyReportedError,
  ModerationApiError,
} from './moderationService';

const { http } = vi.hoisted(() => {
  const http = {
    latestResponse: { status: 0, data: undefined as unknown },
    postJson: vi.fn(),
    isResponseError() {
      const { status } = http.latestResponse;
      return status < 200 || status >= 300;
    },
  };
  return { http };
});

vi.mock('@edifice.io/client', () => ({
  odeServices: { http: () => http },
}));

/** Simulates `odeServices.http()`: it resolves with the body on success and
 * with the error response on failure, and stores the latest response. */
function respondWith(status: number, data: unknown) {
  http.postJson.mockImplementation(async () => {
    http.latestResponse = { status, data };
    return status >= 200 && status < 300 ? data : { status, data };
  });
}

const service = createModerationService('');
const payload = {
  module: 'conversation',
  path: '/conversation/messages/m1',
  reason: 'HATRED' as const,
  comment: 'Not nice',
};

async function captureError(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Expected the promise to reject');
}

describe('moderationService.createCase', () => {
  it('posts the report and resolves the case id', async () => {
    respondWith(201, { id: 'case-1' });

    await expect(service.createCase(payload)).resolves.toEqual({
      id: 'case-1',
    });
    expect(http.postJson).toHaveBeenCalledWith(
      '/moderation/api/v1/cases',
      payload,
    );
  });

  it.each(['', '   '])('omits a blank comment (%j)', async (comment) => {
    respondWith(201, { id: 'case-1' });

    await service.createCase({ ...payload, comment });

    expect(http.postJson).toHaveBeenCalledWith('/moderation/api/v1/cases', {
      module: payload.module,
      path: payload.path,
      reason: payload.reason,
    });
  });

  it('rejects an already reported content with a recognizable error', async () => {
    respondWith(409, {
      status: 409,
      type: 'case.already.exists',
      errors: ['case.already.exists'],
    });

    const error = await captureError(service.createCase(payload));

    expect(error).toBeInstanceOf(ModerationApiError);
    expect(error).toMatchObject({ status: 409, type: 'case.already.exists' });
    expect(isAlreadyReportedError(error)).toBe(true);
  });

  it('does not treat another 409 as already reported', async () => {
    respondWith(409, { status: 409, type: 'something.else' });

    const error = await captureError(service.createCase(payload));

    expect(error).toBeInstanceOf(ModerationApiError);
    expect(isAlreadyReportedError(error)).toBe(false);
  });

  it('rejects when the module cannot be reached', async () => {
    respondWith(502, { status: 502, type: 'resource.check.failed' });

    const error = await captureError(service.createCase(payload));

    expect(error).toMatchObject({ status: 502, type: 'resource.check.failed' });
    expect(isAlreadyReportedError(error)).toBe(false);
  });
});

describe('isAlreadyReportedError', () => {
  it('ignores errors that do not come from the moderation API', () => {
    expect(isAlreadyReportedError(new Error('boom'))).toBe(false);
  });
});
