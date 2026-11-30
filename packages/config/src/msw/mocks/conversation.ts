import { http, HttpResponse } from 'msw';

export const handlers = [
  // Unread messages count displayed as a badge in the portal headers.
  http.get('/conversation/api/count/inbox', () => {
    return HttpResponse.json({ count: 0 });
  }),
];
