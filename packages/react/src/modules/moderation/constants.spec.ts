import {
  COMMENT_MAX_LENGTH,
  MODERATION_CREATE_WORKFLOW,
  REPORT_REASONS,
} from './constants';

describe('moderation constants', () => {
  it('lists the report reasons in display order', () => {
    expect(REPORT_REASONS).toEqual([
      'FAKE_NEWS',
      'HARASSMENT',
      'NUDITY',
      'HATRED',
      'VIOLENT_SCORNFUL',
      'OTHER',
    ]);
  });

  it('limits the comment to 250 characters', () => {
    expect(COMMENT_MAX_LENGTH).toBe(250);
  });

  it('uses the report right declared by the backend', () => {
    expect(MODERATION_CREATE_WORKFLOW).toBe('admin.moderation.report');
  });
});
