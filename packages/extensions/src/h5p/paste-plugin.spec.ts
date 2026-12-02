import { Editor, Extension } from '@tiptap/core';
import type { Node as ProseMirrorNode } from '@tiptap/pm/model';
import { Plugin } from '@tiptap/pm/state';
import StarterKit from '@tiptap/starter-kit';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { H5P } from './h5p';
import type { H5PPasteEvent } from './paste-plugin';

const ORIGINAL = '0b8c2a4e-6f1d-4c3b-9a7e-2d5f8e1c0a93';
const OTHER = '5f2b9c1d-8e3a-4b7c-a6d5-1e0f2a3b4c5d';
const COPY = '7d1e4f0a-3b2c-4d5e-8f9a-0b1c2d3e4f5a';

const block = (activityId: string) =>
  `<div data-type="h5p" data-activity-id="${activityId}"><a href="/exercices/embed/${activityId}" target="_blank" rel="noopener">Activité interactive</a></div>`;

/** `<p>before</p>` takes positions 0 to 8: the first block starts at 8. */
const BLOCK_POS = 8;
const DOC = `<p>before</p>${block(ORIGINAL)}<p>after</p>`;

/** In-memory `DataTransfer`, filled by ProseMirror's own copy and cut handlers. */
const createClipboard = () => {
  const store = new Map<string, string>();
  return {
    files: [] as File[],
    types: [] as string[],
    getData: (type: string) => store.get(type) ?? '',
    setData: (type: string, value: string) => {
      store.set(type, value);
    },
    clearData: () => store.clear(),
  };
};
type Clipboard = ReturnType<typeof createClipboard>;

const fire = (
  editor: Editor,
  type: 'copy' | 'cut' | 'paste' | 'dragstart' | 'drop',
  data: Clipboard,
  modifiers: { altKey?: boolean; ctrlKey?: boolean } = {},
) => {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(
    event,
    type === 'dragstart' || type === 'drop' ? 'dataTransfer' : 'clipboardData',
    { value: data },
  );
  (Object.keys(modifiers) as (keyof typeof modifiers)[]).forEach((key) =>
    Object.defineProperty(event, key, { value: modifiers[key] }),
  );
  editor.view.dom.dispatchEvent(event);
};

/** jsdom has no layout: positions under the pointer are given. */
const pointAt = (editor: Editor, pos: number) =>
  vi
    .spyOn(editor.view, 'posAtCoords')
    .mockReturnValue({ pos, inside: -1, affinity: 1 });

/**
 * Starts dragging the block at `pos` through ProseMirror's own dragstart
 * handler, which serializes it into the returned drag data and records the drag
 * on the view.
 */
const startDrag = (editor: Editor, pos: number) => {
  editor.commands.setNodeSelection(pos);
  pointAt(editor, pos);
  const data = createClipboard();
  fire(editor, 'dragstart', data);
  return data;
};

/**
 * Drops at `pos`. With `copyModifier`, holds the key that turns a drag into a
 * copy: Alt on macOS, Ctrl elsewhere; both are pressed to work everywhere.
 */
const dropAt = (
  editor: Editor,
  pos: number,
  data: Clipboard,
  { copyModifier = false } = {},
) => {
  pointAt(editor, pos);
  fire(
    editor,
    'drop',
    data,
    copyModifier ? { altKey: true, ctrlKey: true } : {},
  );
};

/** Drops at the end of the last paragraph. */
const dropAtEnd = (
  editor: Editor,
  data: Clipboard,
  options?: { copyModifier?: boolean },
) => dropAt(editor, editor.state.doc.content.size - 1, data, options);

/** Selects the block at `pos` and copies or cuts it, as Ctrl+C or Ctrl+X do. */
const takeBlock = (editor: Editor, pos: number, type: 'copy' | 'cut') => {
  editor.commands.setNodeSelection(pos);
  const clipboard = createClipboard();
  fire(editor, type, clipboard);
  return clipboard;
};

/** Pastes at the end of the document, as Ctrl+V does. */
const pasteAtEnd = (editor: Editor, clipboard: Clipboard) => {
  editor.commands.setTextSelection(editor.state.doc.content.size - 1);
  fire(editor, 'paste', clipboard);
};

/** Top-level content, blocks shown as `h5p:<id>`, empty paragraphs left out. */
const outline = (editor: Editor) => {
  const items: string[] = [];
  editor.state.doc.forEach((node) => {
    if (node.type.name === 'h5p') items.push(`h5p:${node.attrs.activityId}`);
    else if (node.textContent) items.push(node.textContent);
  });
  return items;
};

const blocks = (editor: Editor) => {
  const found: { pos: number; activityId: string }[] = [];
  editor.state.doc.descendants((node: ProseMirrorNode, pos: number) => {
    if (node.type.name === 'h5p') {
      found.push({ pos, activityId: node.attrs.activityId });
    }
  });
  return found;
};

describe('H5P paste rule', () => {
  const editors: Editor[] = [];

  afterEach(() => {
    editors.splice(0).forEach((editor) => editor.destroy());
    vi.restoreAllMocks();
  });

  const createEditor = (content: string) => {
    const onPaste = vi.fn<(event: H5PPasteEvent) => void>();
    const editor = new Editor({
      element: document.createElement('div'),
      extensions: [StarterKit, H5P.configure({ onPaste })],
      content,
    });
    editors.push(editor);
    return { editor, onPaste };
  };

  const pastedActivities = (onPaste: ReturnType<typeof vi.fn>) =>
    (onPaste.mock.calls[0][0] as H5PPasteEvent).activities;

  it('reports a block copied and pasted in the same document, then points it to the copy', () => {
    const { editor, onPaste } = createEditor(DOC);

    pasteAtEnd(editor, takeBlock(editor, BLOCK_POS, 'copy'));

    expect(onPaste).toHaveBeenCalledTimes(1);
    expect(onPaste.mock.calls[0][0].editor).toBe(editor);
    const [pasted] = pastedActivities(onPaste);
    expect(pastedActivities(onPaste)).toHaveLength(1);
    expect(pasted.activityId).toBe(ORIGINAL);

    const pastedPos = pasted.getPos();
    expect(pastedPos).not.toBe(BLOCK_POS);
    expect(blocks(editor)).toEqual([
      { pos: BLOCK_POS, activityId: ORIGINAL },
      { pos: pastedPos, activityId: ORIGINAL },
    ]);

    expect(pasted.replaceActivityId(COPY)).toBe(true);
    expect(blocks(editor)).toEqual([
      { pos: BLOCK_POS, activityId: ORIGINAL },
      { pos: pastedPos, activityId: COPY },
    ]);
    expect(pasted.getPos()).toBeUndefined();
  });

  it('keeps the id change out of the undo history: undo removes the pasted block', () => {
    const { editor, onPaste } = createEditor(DOC);
    pasteAtEnd(editor, takeBlock(editor, BLOCK_POS, 'copy'));
    // The copy comes back from the server later than the history's grouping
    // delay (500 ms): a change kept in the history would be undone on its own.
    const later = Date.now() + 2000;
    vi.spyOn(Date, 'now').mockReturnValue(later);
    pastedActivities(onPaste)[0].replaceActivityId(COPY);

    editor.commands.undo();

    expect(blocks(editor)).toEqual([{ pos: BLOCK_POS, activityId: ORIGINAL }]);
  });

  it('does not report a block cut and pasted back in the same document', () => {
    const { editor, onPaste } = createEditor(DOC);
    const clipboard = takeBlock(editor, BLOCK_POS, 'cut');

    pasteAtEnd(editor, clipboard);

    expect(onPaste).not.toHaveBeenCalled();
    expect(outline(editor)).toEqual(['before', 'after', `h5p:${ORIGINAL}`]);
    // The clipboard carries this editor's mark; the document never does.
    expect(clipboard.getData('text/html')).toMatch(/data-h5p-clipboard="/);
    expect(editor.getHTML()).not.toContain('data-h5p-clipboard');
  });

  it('reports a block cut here when the clipboard then holds a copy made in another document', () => {
    const target = createEditor(DOC);
    const other = createEditor(DOC);
    takeBlock(target.editor, BLOCK_POS, 'cut');
    const fromOther = takeBlock(other.editor, BLOCK_POS, 'copy');

    pasteAtEnd(target.editor, fromOther);

    expect(target.onPaste).toHaveBeenCalledTimes(1);
    expect(pastedActivities(target.onPaste).map((a) => a.activityId)).toEqual([
      ORIGINAL,
    ]);
  });

  it('reports a block cut here when external HTML with the same activity is pasted', () => {
    const { editor, onPaste } = createEditor(DOC);
    takeBlock(editor, BLOCK_POS, 'cut');
    const external = createClipboard();
    external.setData('text/html', block(ORIGINAL));

    pasteAtEnd(editor, external);

    expect(onPaste).toHaveBeenCalledTimes(1);
    expect(pastedActivities(onPaste).map((a) => a.activityId)).toEqual([
      ORIGINAL,
    ]);
  });

  it('reports the second paste of a cut block, which is a copy', () => {
    const { editor, onPaste } = createEditor(DOC);
    const clipboard = takeBlock(editor, BLOCK_POS, 'cut');

    pasteAtEnd(editor, clipboard);
    pasteAtEnd(editor, clipboard);

    expect(onPaste).toHaveBeenCalledTimes(1);
    expect(pastedActivities(onPaste).map((a) => a.activityId)).toEqual([
      ORIGINAL,
    ]);
    expect(blocks(editor)).toHaveLength(2);
  });

  it('reports a block that comes from another document, even cut there', () => {
    const source = createEditor(DOC);
    const { editor, onPaste } = createEditor('<p>target</p>');

    pasteAtEnd(editor, takeBlock(source.editor, BLOCK_POS, 'cut'));

    expect(source.onPaste).not.toHaveBeenCalled();
    expect(onPaste).toHaveBeenCalledTimes(1);
    expect(pastedActivities(onPaste).map((a) => a.activityId)).toEqual([
      ORIGINAL,
    ]);
  });

  it('reports every pasted block that needs a copy, in document order', () => {
    const { editor, onPaste } = createEditor(
      `<p>before</p>${block(ORIGINAL)}${block(OTHER)}<p>after</p>`,
    );
    editor.commands.selectAll();
    const clipboard = createClipboard();
    fire(editor, 'copy', clipboard);

    pasteAtEnd(editor, clipboard);

    const pasted = pastedActivities(onPaste);
    expect(pasted.map((a) => a.activityId)).toEqual([ORIGINAL, OTHER]);
    expect(pasted[0].getPos()).toBeLessThan(pasted[1].getPos()!);
  });

  it('does not report a paste without blocks', () => {
    const { editor, onPaste } = createEditor(DOC);
    const clipboard = createClipboard();
    clipboard.setData('text/html', '<p>some <strong>text</strong></p>');

    pasteAtEnd(editor, clipboard);

    expect(editor.getText()).toContain('some text');
    expect(onPaste).not.toHaveBeenCalled();
  });

  describe('drag and drop', () => {
    it('never reports a block moved inside the document', () => {
      const { editor, onPaste } = createEditor(DOC);

      dropAtEnd(editor, startDrag(editor, BLOCK_POS));

      expect(outline(editor)).toEqual(['before', 'after', `h5p:${ORIGINAL}`]);
      expect(onPaste).not.toHaveBeenCalled();
    });

    it('follows a pasted block moved before its copy comes back', () => {
      const { editor, onPaste } = createEditor(DOC);
      pasteAtEnd(editor, takeBlock(editor, BLOCK_POS, 'copy'));
      const [pasted] = pastedActivities(onPaste);

      // Drag the pasted block to the start of the document.
      dropAt(editor, 1, startDrag(editor, pasted.getPos()!));

      expect(onPaste).toHaveBeenCalledTimes(1);
      expect(outline(editor)).toEqual([
        `h5p:${ORIGINAL}`,
        'before',
        `h5p:${ORIGINAL}`,
        'after',
      ]);
      expect(pasted.getPos()).toBe(0);
      expect(pasted.replaceActivityId(COPY)).toBe(true);
      expect(outline(editor)).toEqual([
        `h5p:${COPY}`,
        'before',
        `h5p:${ORIGINAL}`,
        'after',
      ]);
    });

    it('reports a block duplicated with the copy modifier, then points it to the copy', () => {
      const { editor, onPaste } = createEditor(DOC);

      dropAtEnd(editor, startDrag(editor, BLOCK_POS), { copyModifier: true });

      expect(outline(editor)).toEqual([
        'before',
        `h5p:${ORIGINAL}`,
        'after',
        `h5p:${ORIGINAL}`,
      ]);
      expect(onPaste).toHaveBeenCalledTimes(1);
      const [dropped] = pastedActivities(onPaste);
      expect(pastedActivities(onPaste)).toHaveLength(1);
      expect(dropped.activityId).toBe(ORIGINAL);
      expect(dropped.getPos()).toBe(blocks(editor)[1].pos);

      expect(dropped.replaceActivityId(COPY)).toBe(true);
      expect(outline(editor)).toEqual([
        'before',
        `h5p:${ORIGINAL}`,
        'after',
        `h5p:${COPY}`,
      ]);
    });

    it('reports a block dragged from another editor of the page, which keeps its own', () => {
      const source = createEditor(DOC);
      const { editor, onPaste } = createEditor('<p>target</p>');

      dropAtEnd(editor, startDrag(source.editor, BLOCK_POS));

      expect(outline(editor)).toEqual(['target', `h5p:${ORIGINAL}`]);
      expect(outline(source.editor)).toEqual([
        'before',
        `h5p:${ORIGINAL}`,
        'after',
      ]);
      expect(onPaste).toHaveBeenCalledTimes(1);
      expect(pastedActivities(onPaste).map((a) => a.activityId)).toEqual([
        ORIGINAL,
      ]);
      expect(source.onPaste).not.toHaveBeenCalled();
    });

    it('reports a block dropped as HTML from another tab or application', () => {
      const { editor, onPaste } = createEditor('<p>target</p>');
      const data = createClipboard();
      data.setData('text/html', block(ORIGINAL));

      dropAtEnd(editor, data);

      expect(outline(editor)).toEqual(['target', `h5p:${ORIGINAL}`]);
      expect(onPaste).toHaveBeenCalledTimes(1);
      expect(pastedActivities(onPaste).map((a) => a.activityId)).toEqual([
        ORIGINAL,
      ]);
    });

    it('does not report a dropped content without blocks', () => {
      const { editor, onPaste } = createEditor(DOC);
      const data = createClipboard();
      data.setData('text/html', '<p>dropped text</p>');

      dropAtEnd(editor, data);

      expect(editor.getText()).toContain('dropped text');
      expect(onPaste).not.toHaveBeenCalled();
    });
  });

  it('follows the pasted block through later edits, until it is removed', () => {
    const { editor, onPaste } = createEditor(DOC);
    pasteAtEnd(editor, takeBlock(editor, BLOCK_POS, 'copy'));
    const [pasted] = pastedActivities(onPaste);
    const pastedPos = pasted.getPos()!;

    editor.commands.insertContentAt(1, 'ab');
    expect(pasted.getPos()).toBe(pastedPos + 2);
    expect(pasted.replaceActivityId('not-a-uuid')).toBe(false);

    editor.commands.deleteRange({ from: pastedPos + 2, to: pastedPos + 3 });
    expect(pasted.getPos()).toBeUndefined();
    expect(pasted.replaceActivityId(COPY)).toBe(false);
    expect(blocks(editor).map(({ activityId }) => activityId)).toEqual([
      ORIGINAL,
    ]);
  });

  it('pastes as usual when no onPaste is provided', () => {
    const editor = new Editor({
      element: document.createElement('div'),
      extensions: [StarterKit, H5P],
      content: DOC,
    });
    editors.push(editor);

    pasteAtEnd(editor, takeBlock(editor, BLOCK_POS, 'copy'));

    expect(blocks(editor)).toHaveLength(2);
  });

  it('keeps the next plugin views running when onPaste throws', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    // Block count seen by a plugin view registered after the h5p one.
    const seen: number[] = [];
    const Probe = Extension.create({
      name: 'probe',
      addProseMirrorPlugins: () => [
        new Plugin({
          view: () => ({
            update: (view) => {
              let count = 0;
              view.state.doc.descendants((node) => {
                if (node.type.name === 'h5p') count += 1;
              });
              seen.push(count);
            },
          }),
        }),
      ],
    });
    const editor = new Editor({
      element: document.createElement('div'),
      extensions: [
        StarterKit,
        H5P.configure({
          onPaste: () => {
            throw new Error('boom');
          },
        }),
        Probe,
      ],
      content: DOC,
    });
    editors.push(editor);

    pasteAtEnd(editor, takeBlock(editor, BLOCK_POS, 'copy'));

    expect(blocks(editor)).toHaveLength(2);
    expect(seen[seen.length - 1]).toBe(2);
    expect(consoleError).toHaveBeenCalledWith(
      '[h5p] onPaste failed:',
      expect.any(Error),
    );
  });
});
