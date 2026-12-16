import { NotificationModel } from '@edifice.io/client';
import {
  bookingNotificationArgus,
  infosNotification,
  messageNotification,
  supportNotification,
  userMoodNotificationLoison,
  userNotificationCollaborativeWall,
  userNotificationForm,
} from '@edifice.io/config';
import { notificationAdapter } from './notificationAdapter';

const makeNotification = (
  overrides: Partial<NotificationModel>,
): NotificationModel => ({
  '_id': 'test-id',
  'type': 'TEST',
  'event-type': 'TEST',
  'params': {},
  'date': { $date: '2026-01-01T00:00:00.000Z' },
  'message': 'test',
  ...overrides,
});

describe('notificationAdapter', () => {
  describe('type discrimination', () => {
    it('returns type "user" when a sender is present', () => {
      expect(notificationAdapter(messageNotification).type).toBe('user');
    });

    it('returns type "system" when no sender is present', () => {
      expect(notificationAdapter(supportNotification).type).toBe('system');
    });
  });

  describe('date conversion', () => {
    it('converts MongoDB $date to a JS Date', () => {
      const result = notificationAdapter(supportNotification);
      expect(result.date).toEqual(new Date('2026-03-26T08:07:02.483Z'));
    });
  });

  describe('message parsing', () => {
    it('replaces <a> tags with <strong>', () => {
      const notification = makeNotification({
        message: '<a href="/foo">texte</a>',
      });
      expect(notificationAdapter(notification).message).toBe(
        '<strong>texte</strong>',
      );
    });
  });

  describe('appCode normalization', () => {
    it.each([
      [
        'COLLABORATIVEWALL',
        userNotificationCollaborativeWall,
        'collaborative-wall',
      ],
      ['FORMULAIRE', userNotificationForm, 'forms'],
      ['MESSAGERIE', messageNotification, 'conversation'],
      ['NEWS', infosNotification, 'actualites'],
      ['USERBOOK_MOOD', userMoodNotificationLoison, 'userbook'],
    ] as [string, NotificationModel, string][])(
      'normalizes %s → %s',
      (_type, notification, expectedAppCode) => {
        expect(notificationAdapter(notification).params.appCode).toBe(
          expectedAppCode,
        );
      },
    );

    it('maps COLLECT to the rack app code but keeps the collect i18n key', () => {
      const notification = makeNotification({
        type: 'COLLECT',
        sender: 'user-1',
        params: { username: 'test' },
      });
      const { params } = notificationAdapter(notification);
      expect(params.appCode).toBe('rack');
      expect(params.appI18nKey).toBe('homepage.notification.type.collect');
    });

    it('converts underscores to hyphens for unknown types', () => {
      const notification = makeNotification({
        type: 'BLOG_POST',
        sender: 'user-1',
        params: { username: 'test' },
      });
      expect(notificationAdapter(notification).params.appCode).toBe(
        'blog-post',
      );
    });
  });

  describe('URI resolution', () => {
    it('prefers resourceUri over uri for user notifications', () => {
      // bookingNotificationArgus has uri (userbook) and resourceUri (booking)
      expect(notificationAdapter(bookingNotificationArgus).uri).toBe(
        '/rbs#/booking/9171/2026-04-16',
      );
    });

    it('falls back to uri when no resourceUri for user notifications', () => {
      // userMoodNotificationLoison only has uri, no resourceUri
      expect(notificationAdapter(userMoodNotificationLoison).uri).toBe(
        '/directory/annuaire#b92e3d37-16b0-4ed9-b4c3-992091687132#Teacher',
      );
    });

    it('finds the first *Uri param for system notifications', () => {
      expect(notificationAdapter(supportNotification).uri).toBe(
        '/support#/ticket/168',
      );
    });
  });

  describe('mood', () => {
    it('keeps the mood of a mood notification', () => {
      const notif = notificationAdapter(userMoodNotificationLoison);
      expect(notif.type === 'user' && notif.params.mood).toBe('serene');
    });

    it('does not set a mood on other user notifications', () => {
      const notif = notificationAdapter(
        makeNotification({
          type: 'BLOG',
          sender: 'user-1',
          params: { username: 'test', moodImg: 'serene' },
        }),
      );
      expect(notif.type === 'user' && notif.params.mood).toBeUndefined();
    });
  });

  describe('external notifications', () => {
    const eleaMessage =
      '<a href="/userbook/annuaire#sender-id#">Jean Martin</a> <a href="https://elea.example/mod/assign/view.php?id=88">DM n°2</a>';
    // Links are resolved, and the one leaving the platform opens in a new tab.
    const keptMessage = `<a href="${window.location.origin}/userbook/annuaire#sender-id#">Jean Martin</a> <a href="https://elea.example/mod/assign/view.php?id=88" target="_blank" rel="noopener noreferrer">DM n°2</a>`;

    const adaptExternalMessage = (message: string) =>
      notificationAdapter(
        makeNotification({
          type: 'ELEA',
          params: { projectId: 'elea' },
          message,
        }),
      ).message;

    it('keeps the message links and has no uri without resourceUri', () => {
      const result = notificationAdapter(
        makeNotification({
          type: 'ELEA',
          sender: 'sender-id',
          params: {
            projectId: 'elea',
            username: 'Jean Martin',
            uri: '/userbook/annuaire#sender-id#',
          },
          message: eleaMessage,
        }),
      );
      expect(result.message).toBe(keptMessage);
      expect(result.uri).toBeUndefined();
    });

    it('keeps the message links of a system external notification', () => {
      const result = notificationAdapter(
        makeNotification({
          type: 'ELEA',
          params: { projectId: 'elea' },
          message: eleaMessage,
        }),
      );
      expect(result.type).toBe('system');
      expect(result.message).toBe(keptMessage);
      expect(result.uri).toBeUndefined();
    });

    it.each([
      'javascript:alert(1)',
      ' JaVaScRiPt:alert(1)',
      'data:text/html,alert(1)',
      'vbscript:alert(1)',
    ])('renders a link to "%s" as plain text', (href) => {
      expect(adaptExternalMessage(`<a href="${href}">Cours</a>`)).toBe(
        '<strong>Cours</strong>',
      );
    });

    it('renders an anchor without href as plain text', () => {
      expect(adaptExternalMessage('<a name="top">Cours</a>')).toBe(
        '<strong>Cours</strong>',
      );
    });

    it('drops every attribute of a kept link but its href', () => {
      expect(
        adaptExternalMessage(
          '<a href="https://elea.example/" onclick="alert(1)" style="color:red" target="_top">Cours</a>',
        ),
      ).toBe(
        '<a href="https://elea.example/" target="_blank" rel="noopener noreferrer">Cours</a>',
      );
    });

    it('strips the links and uses resourceUri when it is provided', () => {
      const result = notificationAdapter(
        makeNotification({
          type: 'WORKSPACE',
          params: {
            projectId: 'workspace',
            resourceUri: '/workspace/workspace#/shared',
          },
          message: '<a href="/workspace/workspace#/shared">fichier</a>',
        }),
      );
      expect(result.message).toBe('<strong>fichier</strong>');
      expect(result.uri).toBe('/workspace/workspace#/shared');
    });

    it('does not change native notifications without resourceUri', () => {
      // userMoodNotificationLoison has no resourceUri and no projectId
      const result = notificationAdapter(userMoodNotificationLoison);
      expect(result.message).not.toContain('<a');
      expect(result.uri).toBe(
        '/directory/annuaire#b92e3d37-16b0-4ed9-b4c3-992091687132#Teacher',
      );
    });
  });
});
