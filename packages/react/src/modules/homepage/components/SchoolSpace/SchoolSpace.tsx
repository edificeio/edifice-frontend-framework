import { School } from '@edifice.io/client';
import clsx from 'clsx';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ButtonBeta as Button,
  Dropdown,
  Flex,
  VisuallyHidden,
} from '../../../..';
import { getRotateTransitionStyle } from '../../../../utilities';
import { IconRafterUp, IconUserSearch } from '../../../icons/components';

/**
 * SchoolSpace component displays the currently selected school and provides
 * a dropdown menu to switch between multiple schools if available.
 */
export interface SchoolSpaceProps {
  selectedSchool: School | undefined;
  onSelectedSchoolChange?: (school: School) => void;
  schools?: School[];
}

const SchoolSpace = ({
  schools,
  selectedSchool,
  onSelectedSchoolChange,
}: SchoolSpaceProps) => {
  // Mirror the dropdown `visible` state (not a toggle: `onToggle` is also
  // called on mount and may be called twice in StrictMode).
  const [isExpanded, setIsExpanded] = useState(false);
  const { t } = useTranslation();

  // Do not render anything if no school is selected
  if (!selectedSchool) return null;

  // Only show dropdown if there are multiple schools to choose from
  const hasManySchools = schools && schools.length > 1;

  const directoryUrl = `/userbook/annuaire#/search?${new URLSearchParams({
    structure: selectedSchool.id,
  }).toString()}`;

  return (
    <Flex gap="4" direction="column" className="school-space">
      <Flex
        className="school-space-container"
        justify="center"
        gap="4"
        align="center"
      >
        {hasManySchools ? (
          <Dropdown placement={'bottom-end'} onToggle={setIsExpanded}>
            {(triggerProps: React.ComponentPropsWithRef<'button'>) => (
              <>
                {/* The whole label (name + chevron) opens the school list. */}
                <button
                  {...triggerProps}
                  type="button"
                  className={clsx(
                    'school-space-trigger',
                    triggerProps.className,
                  )}
                >
                  <span className="school-space__name">
                    {selectedSchool.name}
                  </span>
                  <VisuallyHidden>
                    {t('homepage.school-space.change')}
                  </VisuallyHidden>
                  <IconRafterUp
                    aria-hidden="true"
                    data-testid="homepage-school-space-chevron"
                    className="school-space-trigger-icon"
                    // Points down when closed, up when open.
                    style={getRotateTransitionStyle(!isExpanded, {
                      degrees: 180,
                    })}
                  />
                </button>
                <Dropdown.Menu className="school-space-menu">
                  {schools.map((school) => (
                    <Dropdown.Item
                      key={school.id}
                      onClick={() => onSelectedSchoolChange?.(school)}
                    >
                      <Flex direction="column">
                        <p>{school.name}</p>
                      </Flex>
                    </Dropdown.Item>
                  ))}
                </Dropdown.Menu>
              </>
            )}
          </Dropdown>
        ) : (
          <b>{selectedSchool.name}</b>
        )}
      </Flex>
      <Button
        variant="outline"
        className="school-space-directory-button"
        leftIcon={<IconUserSearch />}
        onClick={() => (window.location.href = directoryUrl)}
      >
        {t('homepage.school-space.directory')}
      </Button>
    </Flex>
  );
};

SchoolSpace.displayName = 'SchoolSpace';

export default SchoolSpace;
