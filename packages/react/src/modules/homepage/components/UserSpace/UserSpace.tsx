import { UserProfile } from '@edifice.io/client';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, ButtonBeta, Flex, IconButton } from '../../../..';
import { IconAddWidget, IconClass } from '../../../icons/components';
import { HomeCard } from '../HomeCard';
import { useProfileLinks } from './hooks/useProfileLinks';

export type UserSpaceProps = {
  name: string;
  avatar: string;
  profile: UserProfile[number];
  children?: ReactNode;
  /** Renders a trigger button in the top-right corner when provided. */
  onCustomizeWidgetsClick?: () => void;
  /**
   * Extra actions of the platform (e.g. a button opening a panel), rendered
   * in the top-right corner, before the customize-widgets button.
   */
  actions?: ReactNode;
};

export default function UserSpace({
  name,
  avatar,
  profile,
  children,
  onCustomizeWidgetsClick,
  actions,
}: UserSpaceProps) {
  const { t } = useTranslation();
  const links = useProfileLinks(profile);

  return (
    <HomeCard
      variant="user"
      footer={
        !!links && (
          <Flex>
            {links.map((link, index) => (
              <ButtonBeta
                key={`${link.url}-${index}`}
                size="sm"
                variant="ghost"
                leftIcon={<IconClass />}
                onClick={() => (window.location.href = link.url)}
              >
                {link.text}
              </ButtonBeta>
            ))}
          </Flex>
        )
      }
    >
      <Flex className={'user-space'} direction="row" justify="between" gap="8">
        <Flex className={'user-space--identity'} direction="row" gap="8">
          <Avatar
            className={'user-space--avatar'}
            size={'auto'}
            alt={name}
            src={avatar}
            variant="circle"
          />
          <Flex className={'user-space--infos'} direction="column">
            <div data-testid="user-space-name" className={'user-space--name'}>
              {name}
            </div>
            <div
              data-testid="user-space-profile"
              className={'user-space--profile'}
            >
              {t(profile)}
            </div>
          </Flex>
        </Flex>
        {(actions || onCustomizeWidgetsClick) && (
          <Flex
            className={'user-space--actions'}
            align="center"
            gap="8"
            data-testid="user-space-actions"
          >
            {actions}
            {onCustomizeWidgetsClick && (
              <IconButton
                className={'user-space--customize-widgets'}
                icon={<IconAddWidget />}
                variant="ghost"
                color="tertiary"
                aria-label={t('homepage.userSpace.customizeWidgets')}
                onClick={onCustomizeWidgetsClick}
              />
            )}
          </Flex>
        )}
      </Flex>
      {children && <HomeCard.Content>{children}</HomeCard.Content>}
    </HomeCard>
  );
}

UserSpace.displayName = 'UserSpace';
