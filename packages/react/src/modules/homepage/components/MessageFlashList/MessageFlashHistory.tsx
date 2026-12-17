import illuEmptyNotification from '@edifice.io/bootstrap/dist/images/homepage/illu-empty-notifications.png';
import { IFlashMessageModel } from '@edifice.io/client';
import { useTranslation } from 'react-i18next';
import { ButtonBeta, EmptyScreen, Flex, TextSkeleton } from '../../../..';
import { IconClose } from '../../../icons/components';
import MessageFlash from './MessageFlash';

export type MessageFlashHistoryProps = {
  /** Every flash message of the user, read ones included */
  messages?: IFlashMessageModel[];
  /** Loading state of the messages */
  isLoading?: boolean;
  /** Closes the history; the close button is only rendered when given */
  onClose?: () => void;
};

const SKELETON_ITEMS = [0, 1, 2];

/**
 * Read-only history of the flash messages of the user, read ones included,
 * laid out like the notifications panel.
 */
const MessageFlashHistory = ({
  messages,
  isLoading = false,
  onClose,
}: MessageFlashHistoryProps) => {
  const { t } = useTranslation();

  const renderContent = () => {
    if (isLoading) {
      return (
        <div
          className="message-flash-history-list"
          data-testid="message-flash-history-loading"
          aria-busy="true"
        >
          {SKELETON_ITEMS.map((key) => (
            <TextSkeleton key={key} size="lg" />
          ))}
        </div>
      );
    }

    if (!messages || messages.length === 0) {
      return (
        <div className="mx-24" data-testid="message-flash-history-empty">
          <EmptyScreen
            size={135}
            imageSrc={illuEmptyNotification}
            imageAlt={t('homepage.messageFlash.history.empty')}
            text={t('homepage.messageFlash.history.empty')}
          />
        </div>
      );
    }

    return (
      <ul className="message-flash-history-list">
        {messages.map((message) => (
          <li key={message.id}>
            <MessageFlash message={message} closable={false} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <section role="region" className="message-flash-history">
      <Flex direction="column" className="message-flash-history-body">
        <Flex
          justify="between"
          align="center"
          wrap="nowrap"
          className="py-16 ps-24 pe-8"
        >
          <h4 className="text-truncate">
            {t('homepage.messageFlash.history.title')}
          </h4>
          {onClose && (
            <ButtonBeta
              color="tertiary"
              variant="ghost"
              rightIcon={<IconClose />}
              onClick={onClose}
              aria-label={t('homepage.messageFlash.history.close')}
              title={t('homepage.messageFlash.history.close')}
              data-testid="message-flash-history-close-button"
            />
          )}
        </Flex>
        {renderContent()}
      </Flex>
    </section>
  );
};

MessageFlashHistory.displayName = 'MessageFlashHistory';

export default MessageFlashHistory;
