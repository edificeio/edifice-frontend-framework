import type { H5POptions } from '@edifice.io/tiptap-extensions/h5p';
import { RefObject } from 'react';

import { Editor } from '@tiptap/react';
import { useTranslation } from 'react-i18next';
import { DropdownMenuOptions } from '../../../components';
import {
  IconAlignCenter,
  IconAlignJustify,
  IconAlignLeft,
  IconAlignRight,
  IconApplications,
  IconBulletList,
  IconCode,
  IconOrderedList,
  IconSquareRoot,
  IconSubscript,
  IconSuperscript,
  IconTable,
  IconTextVanilla,
} from '../../icons/components';
import { MediaLibraryRef } from '../../multimedia';

/** Options of the editor's H5P node, when enabled (see H5PNodeView). */
const getH5POptions = (editor: Editor | null) =>
  editor?.extensionManager.extensions.find(
    (extension) => extension.name === 'h5p',
  )?.options as H5POptions | undefined;

export const useActionOptions = (
  editor: Editor | null,
  toggleMathsModal: () => void,
  mediaLibraryRef: RefObject<MediaLibraryRef>,
) => {
  const { t } = useTranslation();
  const onRequestH5PEdit = getH5POptions(editor)?.onRequestEdit;
  const options: DropdownMenuOptions[] = [
    {
      icon: <IconTextVanilla />,
      label: t('tiptap.toolbar.removeFormat'),
      action: () => editor?.chain().clearNodes().unsetAllMarks().run(),
    },
    {
      type: 'divider',
    },
    {
      icon: <IconTable />,
      label: t('tiptap.toolbar.table'),
      action: () =>
        editor
          ?.chain()
          .focus()
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
    },
    {
      type: 'divider',
    },
    {
      icon: <IconSuperscript />,
      label: t('tiptap.toolbar.superscript'),
      action: () => editor?.chain().focus().toggleSuperscript().run(),
    },
    {
      icon: <IconSubscript />,
      label: t('tiptap.toolbar.subscript'),
      action: () => editor?.chain().focus().toggleSubscript().run(),
    },
    {
      icon: <IconSquareRoot />,
      label: t('tiptap.toolbar.mathjax'),
      action: () => {
        toggleMathsModal();
      },
    },
    {
      type: 'divider',
    },
    {
      icon: <IconCode />,
      label: t('tiptap.toolbar.embed.iframe'),
      action: () => mediaLibraryRef.current?.show('embedder'),
    },
    // Only listed when the application enabled H5PNodeView with onRequestEdit.
    // Last entry of the embed section, as in the Figma design; the design's
    // "shapes" pictogram is not in the icon set, IconApplications is the
    // closest one.
    ...(editor && onRequestH5PEdit
      ? [
          {
            icon: <IconApplications />,
            label: t('tiptap.toolbar.h5p', 'Activités interactives'),
            action: () => onRequestH5PEdit({ editor }),
          },
        ]
      : []),
  ];
  const listOptions: DropdownMenuOptions[] = [
    {
      icon: <IconBulletList />,
      label: t('tiptap.toolbar.ulist'),
      action: () => editor?.chain().focus().toggleBulletList().run(),
    },
    {
      icon: <IconOrderedList />,
      label: t('tiptap.toolbar.olist'),
      action: () => editor?.chain().focus().toggleOrderedList().run(),
    },
  ];
  const alignmentOptions: DropdownMenuOptions[] = [
    {
      icon: <IconAlignLeft />,
      label: t('tiptap.toolbar.text.left'),
      action: () => editor?.chain().focus().setTextAlign('left').run(),
    },
    {
      icon: <IconAlignCenter />,
      label: t('tiptap.toolbar.text.center'),
      action: () => editor?.chain().focus().setTextAlign('center').run(),
    },
    {
      icon: <IconAlignRight />,
      label: t('tiptap.toolbar.text.right'),
      action: () => editor?.chain().focus().setTextAlign('right').run(),
    },
    {
      icon: <IconAlignJustify />,
      label: t('tiptap.toolbar.text.justify'),
      action: () => editor?.chain().focus().setTextAlign('justify').run(),
    },
  ];
  return [options, listOptions, alignmentOptions];
};
