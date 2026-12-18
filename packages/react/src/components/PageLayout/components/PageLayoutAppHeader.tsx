import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import clsx from 'clsx';

export interface PageLayoutAppHeaderProps extends ComponentPropsWithoutRef<'div'> {
  children: ReactNode;
  render?: () => JSX.Element | null;
}

const PageLayoutAppHeader = ({
  children,
  render,
  className,
  ...props
}: PageLayoutAppHeaderProps) => {
  return (
    <div className={clsx('pagelayout__appheader', className)} {...props}>
      {children}
      {render ? (
        <div className="pagelayout__appheader-actions">{render()}</div>
      ) : null}
    </div>
  );
};

PageLayoutAppHeader.displayName = 'PageLayout.AppHeader';

export default PageLayoutAppHeader;
