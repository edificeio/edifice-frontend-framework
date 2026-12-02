import type { Editor } from '@tiptap/core';
import { DOMSerializer } from '@tiptap/pm/model';
import type {
  Fragment,
  Node as ProseMirrorNode,
  Schema,
} from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { Transaction } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';

import { isActivityId } from './activity-id';

/**
 * A pasted or dropped `h5p` block whose activity must be copied on the server.
 */
export interface H5PPastedActivity {
  /**
   * `activityId` carried by the pasted or dropped block: the activity to copy
   * (`POST /exercices/api/activities/:id/copies`).
   */
  readonly activityId: string;
  /**
   * Current position of the block in the document. It follows later edits,
   * including a move by drag and drop inside the editor, so it stays valid after
   * an asynchronous request. `undefined` once the block was removed, cut or given
   * another `activityId`.
   */
  getPos: () => number | undefined;
  /**
   * Points the block to `newActivityId`, the server-side copy. The change is kept
   * out of the undo history: undo never brings back the shared id. Returns `false`,
   * and changes nothing, when `newActivityId` is not a UUID or when `getPos()` is
   * `undefined`.
   *
   * Known limit: when the paste or drop is undone before the copy comes back,
   * this returns `false` (the copy is left unused), and redoing it afterwards
   * brings the block back with the original, shared `activityId`, without a new
   * `onPaste` call.
   */
  replaceActivityId: (newActivityId: string) => boolean;
}

/** Argument of the `onPaste` option of the `h5p` node. */
export interface H5PPasteEvent {
  editor: Editor;
  /** Pasted or dropped blocks that need a copy, in document order. Never empty. */
  activities: H5PPastedActivity[];
}

interface TrackedBlock {
  readonly key: number;
  readonly pos: number;
  readonly activityId: string;
}

interface PasteState {
  /** Blocks still waiting for their copy, with up-to-date positions. */
  readonly tracked: readonly TrackedBlock[];
  /** Blocks of the latest paste or drop that needed a copy: a new array each time. */
  readonly lastPaste: readonly TrackedBlock[] | null;
}

const h5pPastePluginKey = new PluginKey<PasteState>('h5pPaste');

/**
 * Written on every block of the HTML this editor puts on the clipboard (copy or
 * cut), with a value unique to the editor and to that copy. Never read back as
 * node data: the node only parses `data-activity-id`.
 */
const CLIPBOARD_MARK_ATTRIBUTE = 'data-h5p-clipboard';

/** The schema's default serializer, plus the clipboard mark on every block. */
class MarkingSerializer extends DOMSerializer {
  constructor(
    schema: Schema,
    private readonly takeMark: () => string | null,
  ) {
    const base = DOMSerializer.fromSchema(schema);
    super(base.nodes, base.marks);
  }

  serializeFragment(
    fragment: Fragment,
    options: { document?: Document } = {},
    target?: HTMLElement | DocumentFragment,
  ): HTMLElement | DocumentFragment {
    const dom = super.serializeFragment(fragment, options, target);
    const mark = this.takeMark();
    if (mark) {
      dom
        .querySelectorAll('[data-activity-id]')
        .forEach((element) =>
          element.setAttribute(CLIPBOARD_MARK_ATTRIBUTE, mark),
        );
    }
    return dom;
  }
}

/**
 * Paste rule of the `h5p` node: reports the pasted or dropped blocks that must
 * become an independent copy of their activity (a copy creates a new activity, a
 * move does not), then lets the caller point each one to its copy (see
 * `H5PPastedActivity`).
 *
 * - Clipboard paste (`uiEvent` "paste"): a block is a move only when the
 *   clipboard holds what this editor wrote at its last copy or cut (checked with
 *   a mark written in the clipboard HTML), the block was part of it, and its
 *   `activityId` is nowhere else in the document. Anything else is a copy:
 *   copy and paste, content from another editor, tab or application.
 * - Drag and drop (`uiEvent` "drop"): every dropped block needs a copy when the
 *   drop copies (`handleDrop` with `moved === false`: dragged with the copy
 *   modifier, Alt on macOS and Ctrl elsewhere, or dropped from another editor,
 *   tab or application). An internal move (`moved === true`) is never reported,
 *   and a block waiting for its copy is followed to its new place.
 *
 * The rule does not rely on `transformPasted`, which runs for pastes and drops
 * alike and cannot tell a move from a copy. It provides the editor's
 * `clipboardSerializer`: another plugin providing one first would disable the
 * mark, and every pasted block would then count as a copy.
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
  const editorToken = Math.random().toString(36).slice(2);
  let sequence = 0;
  /** What this editor last wrote to the clipboard, by a copy or a cut. */
  let clipboard: { mark: string; ids: Set<string> } | null = null;
  /** Mark for the clipboard serialization of the copy or cut being handled. */
  let pendingMark: string | null = null;
  /**
   * Ids of the paste being handled that come from this editor's last copy or
   * cut, `null` when the clipboard holds something else. Set by `handlePaste`,
   * read once by the paste transaction ProseMirror dispatches next.
   */
  let pasteOwnIds: Set<string> | null = null;
  /**
   * Whether the drop being handled copies its content (`!moved`). Set by
   * `handleDrop`, read once by the drop transaction ProseMirror dispatches next.
   */
  let dropCopies: boolean | null = null;
  let nextKey = 0;

  const isBlock = (node: ProseMirrorNode) => node.type.name === nodeName;

  const recordClipboard = (view: EditorView) => {
    const { selection } = view.state;
    if (selection.empty) return false;
    const ids = new Set<string>();
    selection.content().content.descendants((node) => {
      if (!isBlock(node)) return true;
      if (isActivityId(node.attrs.activityId)) ids.add(node.attrs.activityId);
      return false;
    });
    sequence += 1;
    clipboard = { mark: `${editorToken}-${sequence}`, ids };
    pendingMark = clipboard.mark;
    // Let ProseMirror write the clipboard as usual, through MarkingSerializer.
    return false;
  };

  const holdsOwnClipboard = (html: string) =>
    !!clipboard &&
    (html.includes(`${CLIPBOARD_MARK_ATTRIBUTE}="${clipboard.mark}"`) ||
      html.includes(`${CLIPBOARD_MARK_ATTRIBUTE}='${clipboard.mark}'`));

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

  const track = (blocks: [number, ProseMirrorNode][]): TrackedBlock[] =>
    blocks
      .filter(([, node]) => isActivityId(node.attrs.activityId))
      .map(([pos, node]) => ({
        key: nextKey++,
        pos,
        activityId: node.attrs.activityId as string,
      }));

  /**
   * Maps the tracked blocks through `tr`. A block that was removed or given
   * another id is dropped, unless `tr` is an internal drag that reinserted a
   * block with the same id: the block is then followed to its new place.
   */
  const follow = (
    tr: Transaction,
    tracked: readonly TrackedBlock[],
    isMove: boolean,
  ) => {
    const kept: TrackedBlock[] = [];
    const lost: TrackedBlock[] = [];
    for (const block of tracked) {
      const { pos, deleted } = tr.mapping.mapResult(block.pos, 1);
      const node = deleted ? null : tr.doc.nodeAt(pos);
      if (node && isBlock(node) && node.attrs.activityId === block.activityId) {
        kept.push({ ...block, pos });
      } else {
        lost.push(block);
      }
    }
    if (isMove && lost.length > 0) {
      const taken = new Set(kept.map((block) => block.pos));
      const inserted = insertedBlocks(tr);
      for (const block of lost) {
        const match = inserted.find(
          ([pos, node]) =>
            !taken.has(pos) && node.attrs.activityId === block.activityId,
        );
        if (match) {
          taken.add(match[0]);
          kept.push({ ...block, pos: match[0] });
        }
      }
    }
    return kept;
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

  /** Pasted blocks that need a copy (see the rule above). */
  const pastedCopies = (tr: Transaction, ownIds: Set<string> | null) => {
    const blocks = insertedBlocks(tr);
    if (blocks.length === 0) return [];
    const counts = countIds(tr.doc);
    return track(
      blocks.filter(([, node]) => {
        const id = node.attrs.activityId as string;
        return (counts.get(id) ?? 0) > 1 || !ownIds?.has(id);
      }),
    );
  };

  return new Plugin<PasteState>({
    key: h5pPastePluginKey,
    state: {
      init: () => ({ tracked: [], lastPaste: null }),
      apply(tr, state) {
        const uiEvent = tr.getMeta('uiEvent');
        let dropIsCopy: boolean | null = null;
        let ownIds: Set<string> | null = null;
        if (uiEvent === 'drop') {
          dropIsCopy = dropCopies;
          dropCopies = null;
        } else if (uiEvent === 'paste') {
          ownIds = pasteOwnIds;
          pasteOwnIds = null;
        }

        let { tracked } = state;
        if (tr.docChanged && tracked.length > 0) {
          tracked = follow(tr, tracked, dropIsCopy === false);
        }

        const copies =
          uiEvent === 'paste'
            ? pastedCopies(tr, ownIds)
            : dropIsCopy
              ? track(insertedBlocks(tr))
              : [];
        if (copies.length > 0) {
          return { tracked: [...tracked, ...copies], lastPaste: copies };
        }
        return tracked === state.tracked ? state : { ...state, tracked };
      },
    },
    props: {
      clipboardSerializer: new MarkingSerializer(editor.schema, () => {
        const mark = pendingMark;
        pendingMark = null;
        return mark;
      }),
      handleDOMEvents: {
        copy: recordClipboard,
        cut: recordClipboard,
      },
      handlePaste: (_view, event) => {
        const html = event.clipboardData?.getData('text/html') ?? '';
        pasteOwnIds = holdsOwnClipboard(html) ? clipboard!.ids : null;
        // Let ProseMirror insert the pasted content as usual.
        return false;
      },
      handleDrop: (_view, _event, _slice, moved) => {
        dropCopies = !moved;
        // Let ProseMirror insert the dropped content as usual.
        return false;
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
        try {
          onPaste({ editor, activities: lastPaste.map(toPastedActivity) });
        } catch (error) {
          // A failing callback must not break the other plugin views.
          console.error('[h5p] onPaste failed:', error);
        }
      },
    }),
  });
}
