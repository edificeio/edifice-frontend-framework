import { userInfo } from '@edifice.io/config';
import { http, HttpResponse } from 'msw';
import { MODERATION_CREATE_WORKFLOW } from '../constants';

/** URL of the moderation cases API, mocked in the stories. */
export const CASES_URL = '/moderation/api/v1/cases';

/** Storybook mock: user owning the report workflow right. */
export const userWithReportRight = http.get('/auth/oauth2/userinfo', () =>
  HttpResponse.json({
    ...userInfo,
    authorizedActions: [
      ...userInfo.authorizedActions,
      {
        name: MODERATION_CREATE_WORKFLOW,
        displayName: MODERATION_CREATE_WORKFLOW,
        type: 'SECURED_ACTION_WORKFLOW',
      },
    ],
  }),
);
