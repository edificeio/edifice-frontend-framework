import { useState } from 'react';

import { WorkspaceElement } from '@edifice.io/client';
import { useTranslation } from 'react-i18next';

import iconExcel from '@edifice.io/bootstrap/dist/images/homepage/tools/excel.svg';
import iconPowerpoint from '@edifice.io/bootstrap/dist/images/homepage/tools/powerpoint.svg';
import iconStudioAudio from '@edifice.io/bootstrap/dist/images/homepage/tools/studio-audio.svg';
import iconStudioVideo from '@edifice.io/bootstrap/dist/images/homepage/tools/studio-video.svg';
import iconWord from '@edifice.io/bootstrap/dist/images/homepage/tools/word.svg';
import { Flex, Tooltip } from '../../../../components';
import { IconExternalLink } from '../../../icons/components';
import { CaptationAudio } from '../Captation/CaptationAudio/CaptationAudio';
import { CaptationVideo } from '../Captation/CaptationVideo/CaptationVideo';
import HomeCard from '../HomeCard/HomeCard';

export type OfficeToolType = 'word' | 'powerpoint' | 'excel';
export type CaptationToolType = 'video' | 'audio';
export type ToolType = OfficeToolType | CaptationToolType;
/** Service creating the office documents. */
export type OfficeProvider = 'lool' | 'nextcloud';

const TOOL_ICONS: Record<ToolType, string> = {
  word: iconWord,
  powerpoint: iconPowerpoint,
  excel: iconExcel,
  video: iconStudioVideo,
  audio: iconStudioAudio,
};

export const DEFAULT_TOOLS: ToolType[] = [
  'word',
  'powerpoint',
  'excel',
  'video',
  'audio',
];

const isCaptationTool = (tool: ToolType): tool is CaptationToolType =>
  tool === 'video' || tool === 'audio';

export interface ToolsProps {
  /** Tools to display, in order. Defaults to every available tool. */
  tools?: ToolType[];
  /**
   * Callback invoked when an office tool (word, powerpoint, excel) is clicked.
   * Captation tools (video, audio) open their own recording modal instead.
   */
  onOfficeToolClick?: (tool: OfficeToolType) => void;
  /** Callback invoked once a video or audio record has been saved. */
  onCaptationSaveSuccess?: (
    tool: CaptationToolType,
    resource: WorkspaceElement,
  ) => void;
  /**
   * Opens the service holding the created documents. The header shows a
   * "see all" action only when it is given.
   */
  onSeeAllClick?: () => void;
  /**
   * Called on a video or audio click instead of opening its recording modal:
   * call `open` to open it (possibly later, e.g. once the user is connected
   * to the service storing the records).
   */
  onCaptationToolClick?: (tool: CaptationToolType, open: () => void) => void;
  /**
   * Shows the recording modals' toast once a record is saved.
   * @default true
   */
  showCaptationSuccessToast?: boolean;
}

export function Tools({
  tools = DEFAULT_TOOLS,
  onOfficeToolClick,
  onCaptationSaveSuccess,
  onSeeAllClick,
  onCaptationToolClick,
  showCaptationSuccessToast = true,
}: ToolsProps) {
  const { t } = useTranslation();
  const [openedCaptation, setOpenedCaptation] =
    useState<CaptationToolType | null>(null);

  const handleToolClick = (tool: ToolType) => {
    if (isCaptationTool(tool)) {
      const open = () => setOpenedCaptation(tool);
      if (onCaptationToolClick) {
        onCaptationToolClick(tool, open);
      } else {
        open();
      }
    } else {
      onOfficeToolClick?.(tool);
    }
  };

  const handleCaptationClose = () => setOpenedCaptation(null);

  if (tools.length === 0) return null;

  return (
    <>
      <HomeCard variant="secondary">
        <HomeCard.Header
          title={t('homepage.tools.title')}
          {...(onSeeAllClick
            ? {
                actionLabel: t('homepage.tools.seeAll'),
                actionRightIcon: <IconExternalLink />,
                onActionClick: onSeeAllClick,
                actionProps: { 'data-testid': 'homepage-tools-see-all-button' },
              }
            : {})}
        />
        <HomeCard.Content>
          <div className="tools-content">
            <Flex wrap="wrap" gap="12">
              {tools.map((tool) => {
                const label = t(`homepage.tools.${tool}`);
                return (
                  <Tooltip
                    key={tool}
                    message={t(`homepage.tools.tooltip.${tool}`)}
                    placement="top"
                  >
                    <button
                      type="button"
                      className="tools-item"
                      aria-label={label}
                      onClick={() => handleToolClick(tool)}
                      data-testid={`homepage-tools-${tool}-button`}
                    >
                      <img
                        src={TOOL_ICONS[tool]}
                        alt=""
                        width={40}
                        height={40}
                      />
                    </button>
                  </Tooltip>
                );
              })}
            </Flex>
          </div>
        </HomeCard.Content>
      </HomeCard>
      {openedCaptation === 'video' && (
        <CaptationVideo
          isOpen
          onClose={handleCaptationClose}
          showSuccessToast={showCaptationSuccessToast}
          onSaveSuccess={(resource) =>
            onCaptationSaveSuccess?.('video', resource)
          }
        />
      )}
      {openedCaptation === 'audio' && (
        <CaptationAudio
          isOpen
          onClose={handleCaptationClose}
          showSuccessToast={showCaptationSuccessToast}
          onSaveSuccess={(resource) =>
            onCaptationSaveSuccess?.('audio', resource)
          }
        />
      )}
    </>
  );
}
