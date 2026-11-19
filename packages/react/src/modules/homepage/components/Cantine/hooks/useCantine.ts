import type { School } from '@edifice.io/client';
import { useState } from 'react';
import { useCantineMenu } from './useCantineMenu';
import { useDate } from '../../../../../hooks';

/**
 * Today's lunch menu for the given school (see `useUserSchools`).
 *
 * Only lunch is exposed: the widget design has no lunch/dinner toggle, unlike
 * the modal and the legacy AngularJS widget.
 */
export function useCantine(school?: School) {
  const { formatDate } = useDate();

  const { sections, status } = useCantineMenu(
    school?.UAI ?? '',
    formatDate(new Date(), 'YYYY-MM-DD'),
  );

  // Only the first load hides the whole card: a later reload, after a
  // school change, keeps the card and shows its own loading state.
  const [hasLoaded, setHasLoaded] = useState(false);
  if (!hasLoaded && status !== 'loading') setHasLoaded(true);

  return {
    sections,
    status,
    isLoading: !hasLoaded && status === 'loading',
  };
}
