import * as moderation from '.';

describe('moderation public API', () => {
  it('does not expose the workflow key', () => {
    expect(moderation).not.toHaveProperty('MODERATION_CREATE_WORKFLOW');
  });

  it('gives the report right through useReportModal only', () => {
    expect(moderation).toHaveProperty('useReportModal');
    expect(moderation).not.toHaveProperty('useCanReport');
  });

  it('exposes the report reasons and the comment limit', () => {
    expect(moderation).toHaveProperty('REPORT_REASONS');
    expect(moderation).toHaveProperty('COMMENT_MAX_LENGTH', 250);
  });
});
