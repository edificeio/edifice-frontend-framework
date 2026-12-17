import illuEmptyFavorite from '@edifice.io/bootstrap/dist/images/homepage/illu-empty-favorite-mediacentre.svg';
import illuError from '@edifice.io/bootstrap/dist/images/homepage/illu-error-mediacentre.svg';
import { School } from '@edifice.io/client';
import clsx from 'clsx';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dropdown, LinkPill, TextSkeleton } from '../../../../components';
import { getRotateTransitionStyle } from '../../../../utilities';
import { IconExternalLink, IconRafterDown } from '../../../icons/components';
import { HomeCard } from '../HomeCard';
import { MediacentreUniversalisSearch } from './components/MediacentreUniversalisSearch';
import { MediacentreResource, MediacentreView } from './types';

export const MAX_DISPLAYED_RESOURCES = 4;

const EMPTY_TEXT_KEYS: Record<MediacentreView, string> = {
  favorites: 'homepage.widget.mediacentre.empty',
  pins: 'homepage.widget.mediacentre.emptyPins',
  orientation: 'homepage.widget.mediacentre.emptyOrientation',
};

export interface MediacentreProps {
  /** Opens the Médiacentre application. */
  handleActionClick: () => void;
  /** The resources of the displayed list. */
  resources: MediacentreResource[];
  isLoading?: boolean;
  isError?: boolean;
  /** Whether the user has access to Universalis; the search is hidden otherwise. */
  hasUniversalis?: boolean;
  /** UAI code of the user's school, required by the Universalis search. */
  uai?: string;
  /**
   * The lists the user can switch between. The list selector is only shown
   * when there are several.
   * @default ['favorites']
   */
  views?: MediacentreView[];
  /**
   * The displayed list.
   * @default the first of `views`
   */
  view?: MediacentreView;
  onViewChange?: (view: MediacentreView) => void;
  /**
   * The user's schools. On the `pins` list, a school selector is shown when
   * there are several.
   */
  schools?: School[];
  /** The school whose pins are displayed. */
  selectedSchool?: School;
  onSelectedSchoolChange?: (school: School) => void;
}

export default function Mediacentre({
  handleActionClick,
  resources,
  isLoading = false,
  isError = false,
  hasUniversalis = false,
  uai,
  views = ['favorites'],
  view = views[0],
  onViewChange,
  schools = [],
  selectedSchool,
  onSelectedSchoolChange,
}: MediacentreProps) {
  const { t } = useTranslation();
  const [isSchoolMenuOpen, setIsSchoolMenuOpen] = useState(false);

  const hasSchoolSelector = view === 'pins' && schools.length > 1;

  const renderViewSelector = () => (
    <div
      className="mediacentre__views"
      role="group"
      aria-label={t('homepage.widget.mediacentre.views')}
    >
      {views.map((item) => (
        <button
          key={item}
          type="button"
          className={clsx('mediacentre__chip', {
            'mediacentre__chip-active': item === view,
          })}
          aria-pressed={item === view}
          onClick={() => onViewChange?.(item)}
          data-testid={`mediacentre-view-${item}`}
        >
          {t(`homepage.widget.mediacentre.view.${item}`)}
        </button>
      ))}
    </div>
  );

  // Same school selector as the Universalis widget.
  const renderSchoolSelector = () => (
    <div className="mediacentre__school">
      <Dropdown placement="bottom-end" onToggle={setIsSchoolMenuOpen}>
        {(triggerProps: React.ComponentPropsWithRef<'button'>) => (
          <>
            <button
              {...triggerProps}
              type="button"
              aria-expanded={isSchoolMenuOpen}
              className={clsx('mediacentre__school-selector', {
                'mediacentre__school-selector--open': isSchoolMenuOpen,
              })}
              data-testid="mediacentre-school-selector"
            >
              <span className="mediacentre__school-selector-label">
                {selectedSchool?.name}
              </span>
              <IconRafterDown
                aria-hidden="true"
                className="mediacentre__school-selector-icon"
                style={getRotateTransitionStyle(isSchoolMenuOpen, {
                  degrees: 180,
                })}
              />
            </button>
            <Dropdown.Menu>
              {schools.map((school) => (
                <Dropdown.Item
                  key={school.id}
                  onClick={() => onSelectedSchoolChange?.(school)}
                >
                  {school.name}
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </>
        )}
      </Dropdown>
    </div>
  );

  const renderResources = () => {
    if (isLoading) {
      return (
        <div className="mediacentre__list" data-testid="mediacentre-loading">
          <TextSkeleton size="lg" />
          <TextSkeleton size="lg" />
          <TextSkeleton size="lg" />
        </div>
      );
    }

    if (isError) {
      return (
        <div
          className="mediacentre__state mediacentre__state-error"
          data-testid="mediacentre-error"
        >
          <img
            src={illuError}
            alt=""
            className="mediacentre__state-illustration-error"
          />
          <p className="mediacentre__state-text">
            {t('homepage.widget.mediacentre.error')}
          </p>
        </div>
      );
    }

    if (resources.length === 0) {
      return (
        <div className="mediacentre__state" data-testid="mediacentre-empty">
          <img
            src={illuEmptyFavorite}
            alt=""
            className="mediacentre__state-illustration-empty"
          />
          <p className="mediacentre__state-text">{t(EMPTY_TEXT_KEYS[view])}</p>
        </div>
      );
    }

    return (
      <div className="mediacentre__list">
        {resources.slice(0, MAX_DISPLAYED_RESOURCES).map((resource) => (
          <LinkPill
            key={resource.id}
            href={resource.href}
            label={resource.title}
            subtitle={resource.subtitle}
            data-testid="mediacentre-resource-link"
            // Without a cover, LinkPill falls back to its default link icon.
            {...(resource.imageUrl
              ? {
                  illustrationType: 'img' as const,
                  illustration: <img src={resource.imageUrl} alt="" />,
                }
              : {})}
          />
        ))}
      </div>
    );
  };

  return (
    <HomeCard variant="primary" className="mediacentre">
      <HomeCard.Header
        className="mediacentre__header"
        title={t('homepage.widget.mediacentre.title')}
        actionLabel={t('homepage.widget.mediacentre.seeMore')}
        actionRightIcon={<IconExternalLink />}
        onActionClick={handleActionClick}
        actionProps={{ 'data-testid': 'mediacentre-see-more-button' }}
      />
      <HomeCard.Content className="mediacentre__content">
        {views.length > 1 && renderViewSelector()}
        {hasSchoolSelector && renderSchoolSelector()}
        {renderResources()}
        {hasUniversalis && <MediacentreUniversalisSearch uai={uai} />}
      </HomeCard.Content>
    </HomeCard>
  );
}
