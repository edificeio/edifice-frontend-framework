import Mediacentre from './Mediacentre';
import { useMediacentre } from './hooks/useMediacentre';

export interface MediacentreContainerProps {
  /** Shows the Universalis search under the favorites. Hidden by default. */
  showUniversalisSearch?: boolean;
}

export function MediacentreContainer({
  showUniversalisSearch = false,
}: MediacentreContainerProps = {}) {
  const mediacentre = useMediacentre();

  const handleActionClick = (): void => {
    window.open('/mediacentre', '_self');
  };

  return (
    <Mediacentre
      handleActionClick={handleActionClick}
      showUniversalisSearch={showUniversalisSearch}
      {...mediacentre}
    />
  );
}

MediacentreContainer.displayName = 'MediacentreContainer';
