import { useState } from 'react';
import { useEdificeClient } from '../../../../../providers/EdificeClientProvider/EdificeClientProvider.hook';
import { useDailyScreenTime } from '../services/queries/screenTime';
import { ScreenTimeKid, ScreenTimeStatus } from '../types';
import { addDays, getScreenTimeStatus, getToday, sumMinutes } from '../utils';
import { useScreenTimeKids } from './useScreenTimeKids';

export interface UseScreenTimeContainerReturn {
  kids: ScreenTimeKid[];
  selectedKid?: ScreenTimeKid;
  onKidChange: (kidId: string) => void;
  todayMinutes: number;
  yesterdayMinutes: number;
  status: ScreenTimeStatus;
  isLoading: boolean;
}

/**
 * Custom hook that provides today's and yesterday's total screen time of the
 * selected kid.
 */
export const useScreenTimeContainer = (): UseScreenTimeContainerReturn => {
  const kids = useScreenTimeKids();
  const { sessionQuery } = useEdificeClient();
  const [selectedKidId, setSelectedKidId] = useState<string>();

  const selectedKid = kids.find((kid) => kid.id === selectedKidId) ?? kids[0];

  const today = getToday();
  const yesterday = addDays(today, -1);
  const todayQuery = useDailyScreenTime(selectedKid?.id, today);
  const yesterdayQuery = useDailyScreenTime(selectedKid?.id, yesterday);

  let status = getScreenTimeStatus([todayQuery, yesterdayQuery]);
  if (!selectedKid) status = sessionQuery.isError ? 'error' : 'loading';

  // Only the first load hides the whole card: a later reload, after a
  // kid change, keeps the card and shows its own loading state.
  const [hasLoaded, setHasLoaded] = useState(false);
  if (!hasLoaded && status !== 'loading') setHasLoaded(true);

  return {
    kids,
    selectedKid,
    onKidChange: setSelectedKidId,
    todayMinutes: sumMinutes(todayQuery.data ?? []),
    yesterdayMinutes: sumMinutes(yesterdayQuery.data ?? []),
    status,
    isLoading: !hasLoaded && status === 'loading',
  };
};
