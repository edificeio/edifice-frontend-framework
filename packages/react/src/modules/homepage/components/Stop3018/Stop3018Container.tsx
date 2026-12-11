import { useState } from 'react';
import { useUser } from '../../../../hooks';
import Stop3018 from './Stop3018';
import { Stop3018Modal } from './Stop3018Modal';
import { Stop3018Audience, Stop3018Link } from './types';
import { openStop3018Link } from './utils';

export function Stop3018Container() {
  const { userDescription } = useUser();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Nothing until the profile is known, so that students never see the
  // relative version first.
  const profile = userDescription?.profiles?.[0];
  if (!profile) return null;

  const audience: Stop3018Audience =
    profile === 'Student' ? 'student' : 'relative';

  const openLink = (link: Stop3018Link) => openStop3018Link(audience, link);

  return (
    <>
      <Stop3018
        audience={audience}
        onLearnMoreClick={() => setIsModalOpen(true)}
        onLinkClick={openLink}
      />
      <Stop3018Modal
        isOpen={isModalOpen}
        audience={audience}
        onClose={() => setIsModalOpen(false)}
        onLinkClick={openLink}
      />
    </>
  );
}

Stop3018Container.displayName = 'Stop3018Container';
