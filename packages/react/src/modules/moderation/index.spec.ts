import * as moderation from '.';

describe('moderation public API', () => {
  it('does not expose the placeholder workflow key', () => {
    expect(moderation).not.toHaveProperty('MODERATION_CREATE_WORKFLOW');
  });

  it('exposes the report reasons and the comment limit', () => {
    expect(moderation).toHaveProperty('REPORT_REASONS');
    expect(moderation).toHaveProperty('COMMENT_MAX_LENGTH', 250);
  });
});
