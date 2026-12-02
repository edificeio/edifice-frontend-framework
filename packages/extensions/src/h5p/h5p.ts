import { Editor, mergeAttributes, Node } from '@tiptap/core';

import { isActivityId } from './activity-id';
import { createH5PPastePlugin, type H5PPasteEvent } from './paste-plugin';

export type { H5PPastedActivity, H5PPasteEvent } from './paste-plugin';

/**
 * Whether `value` is a valid `activityId` for the `h5p` node: a UUID and nothing
 * else. Defined here rather than re-exported, so that the `/h5p` subpath (built
 * with preserveModules) really exports it.
 */
export const isH5PActivityId = (value: unknown): value is string =>
  isActivityId(value);

/**
 * Name of the node, also written as `data-type` in the HTML. The toolbar and the
 * HTML rely on it: an extension that extends this node must keep it.
 */
export const H5P_NODE_NAME = 'h5p';

/**
 * Options of the `h5p` node.
 *
 * Both callbacks are empty by default. The `Exercices` extension of
 * `@edifice.io/exercices-frontend` fills them by extending this node; the
 * framework never imports that library.
 */
export interface H5POptions {
  /**
   * Opens the activity creation modal. Called by the `openH5PModal` command, which
   * is what the toolbar's "Activités interactives" entry runs. Once the activity is
   * saved, insert it with `editor.commands.insertH5PActivity({ activityId })`.
   *
   * It only opens the modal: it must not dispatch a transaction synchronously, since
   * it runs inside a command. When undefined, the toolbar hides the entry.
   */
  onOpenModal?: (props: { editor: Editor }) => void;
  /**
   * Called once per paste or drop that brought blocks needing an independent
   * copy of their activity (a copy creates a new activity, a move does not):
   * - clipboard paste: every block, except a move: a block this editor put on
   *   the clipboard at its last copy or cut, pasted while the clipboard still
   *   holds it (checked with a `data-h5p-clipboard` mark in the clipboard HTML)
   *   and whose `activityId` is nowhere else in the document, typically cut and
   *   paste in the same document;
   * - drag and drop: every dropped block when the drop copies (dragged with Alt
   *   on macOS or Ctrl elsewhere, or dropped from another editor, tab or
   *   application). An internal move is never reported.
   *
   * Called right after the content is inserted; an exception thrown here is
   * logged and does not stop the editor. Copy each activity on the server, then
   * call `replaceActivityId(copyId)` on its entry: positions are tracked
   * through later edits, including an internal drag, so this is safe after an
   * asynchronous request.
   * Undoing the paste or drop before the copy comes back, then redoing it,
   * restores the block with the original, shared `activityId` (see
   * `H5PPastedActivity.replaceActivityId`).
   *
   * When undefined, pasted and dropped blocks keep their `activityId`.
   */
  onPaste?: (event: H5PPasteEvent) => void;
  /** Label of the fallback link, for readers that do not render the block. */
  fallbackLabel: string;
  HTMLAttributes: Record<string, unknown>;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    h5p: {
      /**
       * Inserts an activity block at the current selection. Fails, and changes
       * nothing, when `activityId` is not a UUID.
       */
      insertH5PActivity: (options: { activityId: string }) => ReturnType;
      /**
       * Opens the activity creation modal through the `onOpenModal` option. Fails
       * when the option is not provided; `editor.can().openH5PModal()` does not
       * open it.
       */
      openH5PModal: () => ReturnType;
    };
  }
}

/**
 * An interactive activity (Exercices service) embedded in rich content.
 *
 * Only the activity id is persisted, as
 * `<div data-type="h5p" data-activity-id="…">`, with a fallback link to the
 * standalone player page `/exercices/embed/{id}` for readers that do not render
 * the block (mobile apps, previews, notifications). The link is regenerated on
 * render and any other attribute is dropped on parse.
 *
 * The framework only owns the schema, the HTML, the paste rule (which blocks
 * need a copy) and the toolbar entry. The rendering (NodeView), the modals and
 * the server-side copy belong to the `Exercices` extension of
 * `@edifice.io/exercices-frontend`, which extends this node:
 *
 * ```ts
 * export const Exercices = H5P.extend<ExercicesOptions>({
 *   addOptions() {
 *     return {
 *       ...(this.parent?.() as H5POptions),
 *       onOpenModal,
 *       onPaste,
 *     };
 *   },
 *   addNodeView() {
 *     return ReactNodeViewRenderer(H5PRenderer);
 *   },
 * });
 * ```
 *
 * Keep the name `h5p`, and call `this.parent?.()` when overriding `addOptions`,
 * `addCommands` or `addProseMirrorPlugins`.
 */
export const H5P = Node.create<H5POptions>({
  name: H5P_NODE_NAME,
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,

  addOptions() {
    return {
      onOpenModal: undefined,
      onPaste: undefined,
      fallbackLabel: 'Activité interactive',
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      activityId: {
        default: null,
        parseHTML: (element) => {
          const value = element.getAttribute('data-activity-id');
          return isH5PActivityId(value) ? value : null;
        },
        renderHTML: (attributes) =>
          isH5PActivityId(attributes.activityId)
            ? { 'data-activity-id': attributes.activityId }
            : {},
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: `div[data-type="${H5P_NODE_NAME}"]`,
        // The fallback link is regenerated on render: only the id is read back.
        getAttrs: (element) =>
          isH5PActivityId(
            (element as HTMLElement).getAttribute('data-activity-id'),
          )
            ? null
            : false,
      },
    ];
  },

  renderHTML({ HTMLAttributes, node }) {
    const activityId = node.attrs.activityId as string | null;
    return [
      'div',
      // `data-type` comes first, so it leads the HTML, and last, so that no
      // option or attribute of an extending node can override it.
      mergeAttributes(
        { 'data-type': H5P_NODE_NAME },
        this.options.HTMLAttributes,
        HTMLAttributes,
        { 'data-type': H5P_NODE_NAME },
      ),
      [
        'a',
        {
          href: isH5PActivityId(activityId)
            ? `/exercices/embed/${activityId}`
            : '#',
          target: '_blank',
          rel: 'noopener',
        },
        this.options.fallbackLabel,
      ],
    ];
  },

  addCommands() {
    return {
      insertH5PActivity:
        ({ activityId }) =>
        ({ commands }) =>
          isH5PActivityId(activityId) &&
          commands.insertContent({ type: this.name, attrs: { activityId } }),
      openH5PModal:
        () =>
        ({ editor, dispatch }) => {
          const { onOpenModal } = this.options;
          if (!onOpenModal) return false;
          if (dispatch) onOpenModal({ editor });
          return true;
        },
    };
  },

  addProseMirrorPlugins() {
    const { onPaste } = this.options;
    return onPaste
      ? [
          createH5PPastePlugin({
            editor: this.editor,
            nodeName: this.name,
            onPaste,
          }),
        ]
      : [];
  },
});
