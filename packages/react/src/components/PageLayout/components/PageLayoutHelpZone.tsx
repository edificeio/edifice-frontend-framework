import { useUiOverride } from '../../../hooks/useUiOverride';
import { useZendeskGuide } from '../../../hooks/useZendeskGuide';
import HelpZone from '../../../modules/HelpZone/HelpZone';

/**
 * Opt-in slot for the platform help, with the same rule as `Layout`: the
 * floating Edifice help zone (badge + support button) where the platform opts
 * in through the `{ "layout.helpzone": "edifice-in-product" }` override, the
 * support widget launcher elsewhere. Requires `EdificeClientProvider` and
 * `EdificeThemeProvider` higher in the tree (used internally by
 * `useZendeskGuide`) — kept opt-in rather than baked into `PageLayout` itself
 * so standalone consumers without those providers don't crash at render.
 */
const PageLayoutHelpZone = () => {
  const isEdificeInProductHelp =
    useUiOverride('layout.helpzone')?.variant === 'edifice-in-product';
  // Loads the support widget on both paths: the help zone hides its launcher.
  const { isReady, isOpen, open, close } = useZendeskGuide();

  return isEdificeInProductHelp ? (
    <HelpZone isReady={isReady} isOpen={isOpen} onOpen={open} onClose={close} />
  ) : null;
};

PageLayoutHelpZone.displayName = 'PageLayout.HelpZone';

export default PageLayoutHelpZone;
