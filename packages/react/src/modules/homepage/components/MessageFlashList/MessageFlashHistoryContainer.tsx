import MessageFlashHistory from './MessageFlashHistory';
import { useMessagesFlashHistory } from './services/queries/messagesFlash';

export interface MessageFlashHistoryContainerProps {
  /** Closes the history (e.g. the overlay holding it) */
  onClose?: () => void;
}

/** History of the flash messages of the user, read ones included. */
export const MessageFlashHistoryContainer = ({
  onClose,
}: MessageFlashHistoryContainerProps) => {
  const { data: messages, isLoading } = useMessagesFlashHistory();

  return (
    <MessageFlashHistory
      messages={messages}
      isLoading={isLoading}
      onClose={onClose}
    />
  );
};

MessageFlashHistoryContainer.displayName = 'MessageFlashHistoryContainer';

export default MessageFlashHistoryContainer;
