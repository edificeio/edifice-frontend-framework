import { IFlashMessageModel } from '@edifice.io/client';
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { messageFlashService } from '../api';

export const messagesFlashQueryKeys = {
  all: () => ['messagesFlash'] as const,
  history: () => [...messagesFlashQueryKeys.all(), 'history'] as const,
};

export const messagesFlashQueryOptions = {
  getMessagesFlash() {
    return queryOptions({
      queryKey: messagesFlashQueryKeys.all(),
      queryFn: async (): Promise<IFlashMessageModel[]> =>
        messageFlashService.getMessagesFlash(),
    });
  },
  getMessagesFlashHistory() {
    return queryOptions({
      queryKey: messagesFlashQueryKeys.history(),
      queryFn: async (): Promise<IFlashMessageModel[]> =>
        messageFlashService.getMessagesFlashHistory(),
    });
  },
};

export const useMessagesFlash = () => {
  return useQuery(messagesFlashQueryOptions.getMessagesFlash());
};

export const useMessagesFlashHistory = () => {
  return useQuery(messagesFlashQueryOptions.getMessagesFlashHistory());
};

export const useMarkAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (message: IFlashMessageModel) =>
      messageFlashService.markAsRead(message),
    onMutate: async (message) => {
      // Optimistic update
      queryClient.setQueryData(
        messagesFlashQueryKeys.all(),
        (oldMessages: IFlashMessageModel[]) =>
          oldMessages.filter((msg) => msg.id !== message.id),
      );
    },
    onError() {
      queryClient.invalidateQueries({ queryKey: messagesFlashQueryKeys.all() });
    },
  });
};
