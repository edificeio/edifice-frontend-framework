import type { ReportReason } from './types';

/** Report reasons, in display order. */
export const REPORT_REASONS: readonly ReportReason[] = [
  'FAKE_NEWS',
  'HARASSMENT',
  'NUDITY',
  'HATRED',
  'VIOLENT_SCORNFUL',
  'OTHER',
];

/** Maximum length of the report comment. */
export const COMMENT_MAX_LENGTH = 250;

// TODO(IMPULS-6399): replace with the real workflow key
/** Workflow right required to create a report. */
export const MODERATION_CREATE_WORKFLOW = 'moderation.user.create.feature';
