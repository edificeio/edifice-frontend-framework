import type { Editor } from '@tiptap/core';
import type { Node as ProseMirrorNode, Slice } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { Transaction } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';

import { isActivityId } from './activity-id';

/** A pasted `h5p` block whose activity must be copied on the server. */
export interface H5PPastedActivity {
  /**
   * `activityId` carried by the pasted block: the activity to copy
   * (`POST /exercices/api/activities/:id/copies`).
   */
  readonly activityId: string;
  /**
   * Current position of the block in the document. It follows later edits, so it
   * stays valid after an asynchronous request. `undefined` once the block was
   * removed, moved (drag and drop, cut) or given another `activityId`.
   */
  getPos: () => number | undefined;
  /**
   * Points the block to `newActivityId`, the server-side copy. The change is kept
   * out of the undo history: undo never brings back the shared id. Returns `false`,
   * and changes nothing, when `newActivityId` is not a UUID or when `getPos()` is
   * `undefined`.
   */
  replaceActivityId: (newActivityId: string) => boolean;
}

/** Argument of the `onPaste` option of the `h5p` node. */
export interface H5PPasteEvent {
  editor: Editor;
  /** Pasted blocks that need a copy, in document order. Never empty. */
  activities: H5PPastedActivity[];
}

interface TrackedBlock {
  readonly key: number;
  readonly pos: number;
  readonly activityId: string;
}

interface PasteState {
  /** Pasted blocks still waiting for their copy, with up-to-date positions. */
  readonly tracked: readonly TrackedBlock[];
  /** Blocks of the latest paste that needed a copy: a new array per paste. */
  readonly lastPaste: readonly TrackedBlock[] | null;
}

const h5pPastePluginKey = new PluginKey<PasteState>('h5pPaste');

/**
 * Paste rule of the `h5p` node: reports the pasted blocks that must become an
 * independent copy of their activity, then lets the caller point each one to its
 * copy (see `H5PPastedActivity`).
 *
 * A pasted block needs a copy when its `activityId` is also elsewhere in the
 * document (copy and paste), or when this editor did not put it on the clipboard
 * itself (content from another document). A block this editor cut and that is
 * pasted back is a move: no copy.
 *
 * Only clipboard pastes count (`uiEvent` "paste"). Drag and drop also runs
 * `transformPasted`, which is why the rule does not rely on it: a drop is never
 * reported.
 */
export function createH5PPastePlugin({
  editor,
  nodeName,
  onPaste,
}: {
  editor: Editor;
  nodeName: string;
  onPaste: (event: H5PPasteEvent) => void;
}): Plugin<PasteState> {
  /** Ids this editor last wrote to the clipboard, by a copy or a cut. */
  let clipboardIds = new Set<string>();
  let nextKey = 0;

  const isBlock = (node: ProseMirrorNode) => node.type.name === nodeName;

  const recordClipboard = (view: EditorView) => {
    const ids = new Set<string>();
    const slice: Slice = view.state.selection.content();
    slice.content.descendants((node) => {
      if (!isBlock(node)) return true;
      if (isActivityId(node.attrs.activityId)) ids.add(node.attrs.activityId);
      return false;
    });
    clipboardIds = ids;
    // Let ProseMirror write the clipboard as usual.
    return false;
  };

  const countIds = (doc: ProseMirrorNode) => {
    const counts = new Map<string, number>();
    doc.descendants((node) => {
      if (!isBlock(node)) return true;
      const id = node.attrs.activityId as string;
      counts.set(id, (counts.get(id) ?? 0) + 1);
      return false;
    });
    return counts;
  };

  /** Blocks inserted by `tr`, with their position in `tr.doc`, in document order. */
  const insertedBlocks = (tr: Transaction) => {
    const blocks = new Map<number, ProseMirrorNode>();
    tr.mapping.maps.forEach((map, index) => {
      const later = tr.mapping.slice(index + 1);
      map.forEach((_oldStart, _oldEnd, newStart, newEnd) => {
        const from = later.map(newStart, -1);
        const to = later.map(newEnd, 1);
        tr.doc.nodesBetween(from, to, (node, pos) => {
          if (!isBlock(node)) return true;
          if (pos >= from && pos + node.nodeSize <= to) blocks.set(pos, node);
          return false;
        });
      });
    });
    return [...blocks.entries()].sort(([a], [b]) => a - b);
  };

  const getPos = (key: number) =>
    editor.isDestroyed
      ? undefined
      : h5pPastePluginKey
          .getState(editor.state)
          ?.tracked.find((block) => block.key === key)?.pos;

  const toPastedActivity = ({
    key,
    activityId,
  }: TrackedBlock): H5PPastedActivity => ({
    activityId,
    getPos: () => getPos(key),
    replaceActivityId: (newActivityId) => {
      const pos = getPos(key);
      if (!isActivityId(newActivityId) || pos === undefined) return false;
      editor.view.dispatch(
        editor.state.tr
          .setNodeAttribute(pos, 'activityId', newActivityId)
          .setMeta('addToHistory', false),
      );
      return true;
    },
  });

  return new Plugin<PasteState>({
    key: h5pPastePluginKey,
    state: {
      init: () => ({ tracked: [], lastPaste: null }),
      apply(tr, state) {
        let { tracked } = state;
        if (tr.docChanged && tracked.length > 0) {
          const kept: TrackedBlock[] = [];
          for (const block of tracked) {
            const { pos, deleted } = tr.mapping.mapResult(block.pos, 1);
            const node = deleted ? null : tr.doc.nodeAt(pos);
            // Drop a block that was removed, moved away or given another id.
            if (
              node &&
              isBlock(node) &&
              node.attrs.activityId === block.activityId
            ) {
              kept.push({ ...block, pos });
            }
          }
          tracked = kept;
        }

        const copies =
          tr.getMeta('uiEvent') === 'paste' ? pastedCopies(tr) : [];
        if (copies.length > 0) {
          return { tracked: [...tracked, ...copies], lastPaste: copies };
        }
        return tracked === state.tracked ? state : { ...state, tracked };
      },
    },
    props: {
      handleDOMEvents: {
        copy: recordClipboard,
        cut: recordClipboard,
      },
    },
    view: () => ({
      update(view, prevState) {
        const lastPaste = h5pPastePluginKey.getState(view.state)?.lastPaste;
        if (
          !lastPaste ||
          lastPaste === h5pPastePluginKey.getState(prevState)?.lastPaste
        ) {
          return;
        }
        onPaste({ editor, activities: lastPaste.map(toPastedActivity) });
      },
    }),
  });

  function pastedCopies(tr: Transaction): TrackedBlock[] {
    const blocks = insertedBlocks(tr);
    if (blocks.length === 0) return [];
    const counts = countIds(tr.doc);
    return blocks
      .filter(([, node]) => {
        const id = node.attrs.activityId;
        return (
          isActivityId(id) &&
          ((counts.get(id) ?? 0) > 1 || !clipboardIds.has(id))
        );
      })
      .map(([pos, node]) => ({
        key: nextKey++,
        pos,
        activityId: node.attrs.activityId as string,
      }));
  }
}
