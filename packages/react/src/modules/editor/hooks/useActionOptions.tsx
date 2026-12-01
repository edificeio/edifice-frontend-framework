import {
  H5P_NODE_NAME,
  type H5POptions,
} from '@edifice.io/tiptap-extensions/h5p';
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

/**
 * Whether the editor loads an extension named `h5p` that provides `onOpenModal`
 * (e.g. the `Exercices` extension, passed through the `extensions` prop of
 * `<Editor>`). Only the name and the option are checked, so the toolbar knows
 * nothing about the extension that fills them.
 */
const canOpenH5PModal = (editor: Editor | null) => {
  const options = editor?.extensionManager.extensions.find(
    (extension) => extension.name === H5P_NODE_NAME,
  )?.options as Partial<H5POptions> | undefined;
  return typeof options?.onOpenModal === 'function';
};

export const useActionOptions = (
  editor: Editor | null,
  toggleMathsModal: () => void,
  mediaLibraryRef: RefObject<MediaLibraryRef>,
) => {
  const { t } = useTranslation();
  const showH5P = canOpenH5PModal(editor);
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
    // Only listed when an `h5p` extension provides onOpenModal (see
    // canOpenH5PModal). Last entry of the embed section, as in the Figma
    // design; the design's "shapes" pictogram is not in the icon set,
    // IconApplications is the closest one.
    ...(editor && showH5P
      ? [
          {
            icon: <IconApplications />,
            label: t('tiptap.toolbar.h5p', 'Activités interactives'),
            action: () => editor.commands.openH5PModal(),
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
