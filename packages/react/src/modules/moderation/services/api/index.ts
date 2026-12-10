import { createModerationService } from './moderationService';

export {
  createModerationService,
  isAlreadyReportedError,
  ModerationApiError,
} from './moderationService';

export const moderationService = createModerationService('');
