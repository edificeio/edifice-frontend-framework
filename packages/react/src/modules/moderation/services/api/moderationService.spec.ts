import {
  createModerationService,
  isAlreadyReportedError,
  ModerationApiError,
} from './moderationService';

const { http } = vi.hoisted(() => {
  const http = {
    latestResponse: { status: 0, data: undefined as unknown },
    postJson: vi.fn(),
  };
  return { http };
});

vi.mock('@edifice.io/client', () => ({
  odeServices: { http: () => http },
}));

/** Simulates `odeServices.http()` (client `transport/Service.ts`): it stores
 * the latest response, resolves with the body on success and rejects with the
 * body on failure. */
function respondWith(status: number, data: unknown) {
  http.postJson.mockImplementation(async () => {
    http.latestResponse = { status, data };
    if (status < 200 || status >= 300) throw data;
    return data;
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
      // The report modal shows its own toasts.
      { disableNotifications: true },
    );
  });

  it.each(['', '   '])('omits a blank comment (%j)', async (comment) => {
    respondWith(201, { id: 'case-1' });

    await service.createCase({ ...payload, comment });

    expect(http.postJson).toHaveBeenCalledWith(
      '/moderation/api/v1/cases',
      {
        module: payload.module,
        path: payload.path,
        reason: payload.reason,
      },
      { disableNotifications: true },
    );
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

    expect(error).toBeInstanceOf(ModerationApiError);
    expect(error).toMatchObject({ status: 502, type: 'resource.check.failed' });
    expect(isAlreadyReportedError(error)).toBe(false);
  });
});

describe('moderationService.createCase without case id', () => {
  it('rejects a successful answer that holds no case id', async () => {
    // e.g. a login page served with a 200 status once the session expired
    respondWith(200, '<html>login</html>');

    const error = await captureError(service.createCase(payload));

    expect(error).toBeInstanceOf(ModerationApiError);
    expect(isAlreadyReportedError(error)).toBe(false);
  });
});

describe('isAlreadyReportedError', () => {
  it('ignores errors that do not come from the moderation API', () => {
    expect(isAlreadyReportedError(new Error('boom'))).toBe(false);
  });
});

describe('moderationService.casesExist', () => {
  const payload = { module: 'conversation', paths: ['/a', '/b'] };

  it('posts the paths as ids and maps the answer by path', async () => {
    respondWith(200, [
      {
        id: { path: '/a' },
        exists: true,
        reason: 'HATRED',
        createdAt: '2026-12-11T10:12:36.043Z',
      },
      { id: { path: '/b' }, exists: false, reason: null, createdAt: null },
    ]);

    const result = await service.casesExist(payload);

    expect(http.postJson).toHaveBeenCalledWith(
      '/moderation/api/v1/cases/_exists',
      { module: 'conversation', ids: [{ path: '/a' }, { path: '/b' }] },
      { disableNotifications: true },
    );
    expect(result.get('/a')).toEqual({
      exists: true,
      reason: 'HATRED',
      createdAt: '2026-12-11T10:12:36.043Z',
    });
    expect(result.get('/b')?.exists).toBe(false);
  });

  it('rejects with the status on failure', async () => {
    respondWith(502, { type: 'resource.check.failed' });

    const error = await captureError(service.casesExist(payload));

    expect(error).toBeInstanceOf(ModerationApiError);
    expect(error).toMatchObject({
      status: 502,
      type: 'resource.check.failed',
    });
  });

  it('rejects a 2xx answer that is not a list', async () => {
    respondWith(200, '<html>login</html>');

    const error = await captureError(service.casesExist(payload));

    expect(error).toBeInstanceOf(ModerationApiError);
  });
});
