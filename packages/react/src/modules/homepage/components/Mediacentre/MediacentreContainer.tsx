import { School } from '@edifice.io/client';
import { useState } from 'react';
import { useSession } from 'src/hooks/useSession';
import Mediacentre from './Mediacentre';
import { useMediacentre } from './hooks/useMediacentre';
import { MediacentreView } from './types';

export interface MediacentreContainerProps {
  /**
   * The lists the user can switch between, e.g.
   * `['favorites', 'pins', 'orientation']`.
   * @default ['favorites']
   */
  views?: MediacentreView[];
}

export function MediacentreContainer({
  views = ['favorites'],
}: MediacentreContainerProps) {
  const { data: session } = useSession();
  const schools = session?.userDescription?.schools ?? [];
  const [view, setView] = useState<MediacentreView>(views[0]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>();
  const selectedSchool =
    schools.find((school) => school.id === selectedSchoolId) ?? schools[0];

  const mediacentre = useMediacentre({ view, school: selectedSchool });

  const handleActionClick = (): void => {
    window.open('/mediacentre', '_self');
  };

  return (
    <Mediacentre
      handleActionClick={handleActionClick}
      {...mediacentre}
      views={views}
      view={view}
      onViewChange={setView}
      schools={schools}
      selectedSchool={selectedSchool}
      onSelectedSchoolChange={(school: School) =>
        setSelectedSchoolId(school.id)
      }
    />
  );
}

MediacentreContainer.displayName = 'MediacentreContainer';
