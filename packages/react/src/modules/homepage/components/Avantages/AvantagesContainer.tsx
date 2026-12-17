import imgTextbooks from '@edifice.io/bootstrap/dist/images/homepage/avantages/books.jpg';
import imgDrivingLicence from '@edifice.io/bootstrap/dist/images/homepage/avantages/permis.jpg';
import imgTutoring from '@edifice.io/bootstrap/dist/images/homepage/avantages/soutien.png';
import imgTer from '@edifice.io/bootstrap/dist/images/homepage/avantages/train.jpg';
import imgTransport from '@edifice.io/bootstrap/dist/images/homepage/avantages/transport.jpg';
import { useTranslation } from 'react-i18next';
import Avantages from './Avantages';
import { AvantagesItem } from './types';

const AVANTAGES_URL = 'https://jeunes.nouvelle-aquitaine.fr';

/** The benefits the Nouvelle-Aquitaine region offers its high school pupils. */
export function AvantagesContainer() {
  const { t } = useTranslation();

  const items: AvantagesItem[] = [
    {
      id: 'textbooks',
      title: t('homepage.widget.avantages.textbooks'),
      subtitle: t('homepage.widget.avantages.textbooksDescription'),
      href: `${AVANTAGES_URL}/formation/accompagnement-scolaire/gratuite-des-manuels-scolaires-pour-les-lyceens`,
      imageUrl: imgTextbooks,
    },
    {
      id: 'transport',
      title: t('homepage.widget.avantages.transport'),
      subtitle: t('homepage.widget.avantages.transportDescription'),
      href: `${AVANTAGES_URL}/vie-quotidienne/se-deplacer/transport-et-abonnements-scolaires`,
      imageUrl: imgTransport,
    },
    {
      id: 'tutoring',
      title: t('homepage.widget.avantages.tutoring'),
      subtitle: t('homepage.widget.avantages.tutoringDescription'),
      href: `${AVANTAGES_URL}/formation/accompagnement-scolaire/aide-aux-devoirs-et-soutien-scolaire-gratuits`,
      imageUrl: imgTutoring,
    },
    {
      id: 'drivingLicence',
      title: t('homepage.widget.avantages.drivingLicence'),
      subtitle: t('homepage.widget.avantages.drivingLicenceDescription'),
      href: `${AVANTAGES_URL}/vie-quotidienne/se-deplacer/aide-au-financement-du-permis-b`,
      imageUrl: imgDrivingLicence,
    },
    {
      id: 'ter',
      title: t('homepage.widget.avantages.ter'),
      subtitle: t('homepage.widget.avantages.terDescription'),
      href: `${AVANTAGES_URL}/vie-quotidienne/se-deplacer/ter-se-deplacer-prix-reduits`,
      imageUrl: imgTer,
    },
  ];

  const handleActionClick = (): void => {
    window.open(`${AVANTAGES_URL}/`, '_blank', 'noopener,noreferrer');
  };

  return <Avantages handleActionClick={handleActionClick} items={items} />;
}

AvantagesContainer.displayName = 'AvantagesContainer';
