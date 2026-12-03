import { IUserDescription, IUserInfo } from '@edifice.io/client';
import noAvatar from '@edifice.io/bootstrap/dist/images/avatar/no-avatar.svg';
import { useEdificeClient } from '../../providers/EdificeClientProvider/EdificeClientProvider.hook';
import { useEdificeTheme } from '../../providers/EdificeThemeProvider/EdificeThemeProvider.hook';

export interface useUserProps {
  user: IUserInfo | undefined;
  avatar: string;
  userDescription: Partial<IUserDescription> | undefined;
}

export default function useUser(): useUserProps {
  const { user, userDescription } = useEdificeClient();
  const { theme } = useEdificeTheme();

  function avatarUrl(): string {
    let avatar = userDescription?.picture;
    if (!avatar || avatar === 'no-avatar.jpg' || avatar === 'no-avatar.svg') {
      // Until the theme is loaded there is no basePath: use the bundled default
      // avatar rather than requesting `undefined/img/...` (404).
      avatar = theme?.basePath
        ? `${theme.basePath}/img/illustrations/no-avatar.svg`
        : noAvatar;
    }
    return avatar;
  }

  return {
    user,
    avatar: avatarUrl(),
    userDescription,
  };
}
