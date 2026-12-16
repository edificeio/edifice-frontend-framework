import * as moderation from '.';

describe('moderation public API', () => {
  it('only exposes the provider and the hooks', () => {
    expect(Object.keys(moderation).sort()).toEqual([
      'ModerationProvider',
      'useReportModal',
      'useReportedContents',
    ]);
  });
});
