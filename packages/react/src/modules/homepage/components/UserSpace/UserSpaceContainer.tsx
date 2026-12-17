import { ReactNode } from 'react';
import { useUser } from '../../../..';
import UserSpace from './UserSpace';

export interface UserSpaceContainerProps {
  children?: ReactNode;
  onCustomizeWidgetsClick?: () => void;
  /** Extra actions rendered in the top-right corner (see `UserSpace`). */
  actions?: ReactNode;
}

export function UserSpaceContainer({
  children,
  onCustomizeWidgetsClick,
  actions,
}: UserSpaceContainerProps) {
  const { user, avatar, userDescription } = useUser();

  if (!user || !userDescription) return null;

  const name = user.username || '';
  const profile = userDescription.profiles?.[0] || 'Guest';

  return (
    <UserSpace
      name={name}
      profile={profile}
      avatar={avatar}
      onCustomizeWidgetsClick={onCustomizeWidgetsClick}
      actions={actions}
    >
      {children}
    </UserSpace>
  );
}

UserSpaceContainer.displayName = 'UserSpaceContainer';
