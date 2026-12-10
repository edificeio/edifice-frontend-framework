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

/**
 * Workflow right required to create a report. Single source of truth: the
 * hook, the tests and the Storybook mocks all read this constant.
 */
export const MODERATION_CREATE_WORKFLOW = 'org.entcore.admin.controllers.AdminController|fakeModerationFeature';
