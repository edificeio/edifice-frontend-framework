import * as moderation from '.';

describe('moderation public API', () => {
  it('only exposes the provider and its hook', () => {
    expect(Object.keys(moderation).sort()).toEqual([
      'ModerationProvider',
      'useReportModal',
    ]);
  });
});
