import { http, HttpResponse } from 'msw';

export const ONBOARDING_MODAL_PREFERENCE_IDENTIFIER = 'onboarding-modal';
export const ONBOARDING_MODAL_CUSTOM_PREFERENCE_IDENTIFIER =
  'onboarding-modal-custom';

let onboardingModalDefaultPreference = true;
let onboardingModalCustomPreference = {
  type: 'Date',
  value: '2025-02-09T09:00:00.000Z',
};
let timelinePreference = {
  page: 0,
  type: ['BLOG', 'WIKI'],
  config: {},
};

// Neutral placeholder served when an avatar is loaded as an image (no thumbnail).
const AVATAR_PLACEHOLDER_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#e3e8f2"/><circle cx="20" cy="15" r="7" fill="#909dbd"/><path d="M6 38c0-8 6-12 14-12s14 4 14 12z" fill="#909dbd"/></svg>';

const avatarPlaceholder = () =>
  new HttpResponse(AVATAR_PLACEHOLDER_SVG, {
    headers: { 'Content-Type': 'image/svg+xml' },
  });

export const handlers = [
  http.get(
    `/userbook/preference/${ONBOARDING_MODAL_PREFERENCE_IDENTIFIER}`,
    () => {
      return HttpResponse.json({
        preference: JSON.stringify({ key: onboardingModalDefaultPreference }),
      });
    },
  ),
  http.put<{ id: string }, Record<string, unknown>>(
    `/userbook/preference/:id`,
    async ({ request, params }) => {
      const payload = await request.json();
      if (!payload) {
        return HttpResponse.text('Bad Request', { status: 400 });
      }
      switch (params.id) {
        case ONBOARDING_MODAL_PREFERENCE_IDENTIFIER:
          onboardingModalDefaultPreference =
            payload.key as typeof onboardingModalDefaultPreference;
          break;
        case ONBOARDING_MODAL_CUSTOM_PREFERENCE_IDENTIFIER:
          onboardingModalCustomPreference =
            payload.key as typeof onboardingModalCustomPreference;
          break;
        case 'timeline':
          timelinePreference = payload as typeof timelinePreference;
          break;
      }
      return HttpResponse.json({});
    },
  ),
  http.get(
    `/userbook/preference/${ONBOARDING_MODAL_CUSTOM_PREFERENCE_IDENTIFIER}`,
    () => {
      return HttpResponse.json({
        preference: JSON.stringify({
          key: onboardingModalCustomPreference,
        }),
      });
    },
  ),
  http.get('/userbook/api/person', () => {
    return HttpResponse.json({
      status: 'ok',
      result: [
        {
          id: '91c22b66-ba1b-4fde-a3fe-95219cc18d4a',
          login: 'John Doe',
          displayName: 'John Doe',
          type: ['Student'],
          visibleInfos: [],
          schools: [
            {
              exports: null,
              classes: [],
              name: 'School',
              id: 'bfaac2c1',
              UAI: null,
            },
          ],
          relatedName: null,
          relatedId: null,
          relatedType: null,
          userId: '91c22b66-ba1b-4fde-a3fe-95219cc18d4a',
          motto: '',
          photo: '/userbook/avatar/91c22b66-ba1b-4fde-a3fe-95219cc18d4a',
          mood: 'default',
          health: '',
          address: '',
          email: '',
          tel: null,
          mobile: '',
          birthdate: '2023-09-25',
          hobbies: [],
        },
      ],
    });
  }),
  http.get(
    '/userbook/avatar/91c22b66-ba1b-4fde-a3fe-95219cc18d4a',
    ({ request }) => {
      const url = new URL(request.url);
      const thumbnail = url.searchParams.get('thumbnail');

      if (thumbnail !== '100x100') {
        return avatarPlaceholder();
      }

      return HttpResponse.text(
        'https://mdbcdn.b-cdn.net/img/new/avatars/2.webp',
      );
    },
  ),
  http.get(
    '/userbook/avatar/91c22b66-ba1b-4fde-a3fe-95219cc18d4b',
    ({ request }) => {
      const url = new URL(request.url);
      const thumbnail = url.searchParams.get('thumbnail');

      if (thumbnail !== '100x100') {
        return avatarPlaceholder();
      }

      return HttpResponse.text(
        'https://mdbcdn.b-cdn.net/img/new/avatars/4.webp',
      );
    },
  ),
  http.get('/userbook/avatar/:id', ({ request }) => {
    const url = new URL(request.url);
    const thumbnail = url.searchParams.get('thumbnail');

    if (thumbnail !== '100x100') {
      return avatarPlaceholder();
    }

    return HttpResponse.text('https://mdbcdn.b-cdn.net/img/new/avatars/1.webp');
  }),
  // Messaging (Zimbra) user preference: no expert mode by default.
  http.get('/userbook/preference/zimbra', () => {
    return HttpResponse.json({ preference: null });
  }),
  http.get('/userbook/preference/rgpdCookies', () => {
    return HttpResponse.json({ preference: '{"showInfoTip":false}' });
  }),
  http.get('/userbook/preference/language', () => {
    return HttpResponse.json({
      preference: { 'default-domaine': 'en' },
    });
  }),
  http.get('/userbook/preference/apps', () => {
    return HttpResponse.json({
      preference: '{"bookmarks":[],"applications":["Blog"]}',
    });
  }),
  http.get('/userbook/preference/timeline', () => {
    return HttpResponse.json({
      preference: JSON.stringify(timelinePreference),
    });
  }),
  // Homepage widgets: no saved layout, so the default one applies.
  http.get('/userbook/preference/widgets', () => {
    return HttpResponse.json({ preference: null });
  }),
  // New-gen API returning all of the user's preferences at once.
  http.get('/userbook/api/preferences', () => {
    return HttpResponse.json({});
  }),
];
