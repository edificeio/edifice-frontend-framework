import { useTranslation } from 'react-i18next';
import { Flex, LinkPill } from '../../../../components';
import { IconExternalLink } from '../../../icons/components';
import { HomeCard } from '../HomeCard';
import { AvantagesItem } from './types';

export interface AvantagesProps {
  /** Opens the page listing every benefit; the header shows no action without it. */
  handleActionClick?: () => void;
  /** The benefits to display. */
  items: AvantagesItem[];
}

/**
 * "Mes avantages" widget: links to the benefits offered to the users (free
 * textbooks, transport, driving licence…), configured by the super admins.
 */
export default function Avantages({
  handleActionClick,
  items,
}: AvantagesProps) {
  const { t } = useTranslation();

  return (
    <HomeCard variant="primary">
      <HomeCard.Header
        title={t('homepage.widget.avantages.title')}
        actionLabel={t('homepage.widget.avantages.seeMore')}
        actionRightIcon={<IconExternalLink />}
        onActionClick={handleActionClick}
        actionProps={{ 'data-testid': 'avantages-see-more-button' }}
      />
      <HomeCard.Content>
        <Flex direction="column" gap="8">
          {items.map((item) => (
            <LinkPill
              key={item.id}
              href={item.href}
              label={item.title}
              subtitle={item.subtitle}
              data-testid={`avantages-${item.id}-link`}
              // Without an image, LinkPill falls back to its default link icon.
              {...(item.imageUrl
                ? {
                    illustrationType: 'img' as const,
                    illustration: <img src={item.imageUrl} alt="" />,
                  }
                : {})}
            />
          ))}
        </Flex>
      </HomeCard.Content>
    </HomeCard>
  );
}
