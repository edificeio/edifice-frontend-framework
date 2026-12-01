import { RefObject } from 'react';

import { H5P, type H5POptions } from '@edifice.io/tiptap-extensions/h5p';
import { Editor } from '@tiptap/react';
import { renderHook } from '~/setup';
import { DropdownMenuOptions } from '../../../components';
import { MediaLibraryRef } from '../../multimedia';
import { createTestEditor } from '../test-utils/createTestEditor';
import { useActionOptions } from './useActionOptions';

type ActionOption = Exclude<DropdownMenuOptions, { type: 'divider' }>;

// The hook builds a fixed-order array (dividers asserted separately below);
// this narrows a raw index to the non-divider variant instead of casting,
// and throws a clear message if the source ever reorders the array so that
// a given index stops being an action item.
function actionAt(options: DropdownMenuOptions[], index: number): ActionOption {
  const option = options[index];
  if (option.type === 'divider') {
    throw new Error(
      `Expected an action option at index ${index}, got a divider`,
    );
  }
  return option;
}

// Chainable mock: every method returns the same object so calls like
// `.chain().focus().insertTable(...).run()` can be composed freely.
function createChainMock() {
  const chainMock: any = {};
  [
    'clearNodes',
    'unsetAllMarks',
    'focus',
    'insertTable',
    'toggleSuperscript',
    'toggleSubscript',
    'toggleBulletList',
    'toggleOrderedList',
    'setTextAlign',
    'run',
  ].forEach((method) => {
    chainMock[method] = vi.fn(() => chainMock);
  });
  return chainMock;
}

function nonDividerActions(options: any[]) {
  return options.filter((option) => option.type !== 'divider');
}

describe('useActionOptions', () => {
  it('does not throw when the editor is null', () => {
    const toggleMathsModal = vi.fn();
    const mediaLibraryRef = {
      current: { show: vi.fn() },
    } as unknown as RefObject<MediaLibraryRef>;

    const { result } = renderHook(() =>
      useActionOptions(null, toggleMathsModal, mediaLibraryRef),
    );

    const [options, listOptions, alignmentOptions] = result.current;

    expect(() => nonDividerActions(options)[0].action()).not.toThrow();
    expect(() => nonDividerActions(listOptions)[0].action()).not.toThrow();
    expect(() => nonDividerActions(alignmentOptions)[0].action()).not.toThrow();
  });

  it('builds options wired to the editor chain, maths modal and media library', () => {
    const chainMock = createChainMock();
    const editor = {
      chain: vi.fn(() => chainMock),
      // No H5P node: the "More" menu keeps its default entries only.
      extensionManager: { extensions: [] },
    } as unknown as Editor;
    const toggleMathsModal = vi.fn();
    const mediaLibraryRef = {
      current: { show: vi.fn() },
    } as unknown as RefObject<MediaLibraryRef>;

    const { result } = renderHook(() =>
      useActionOptions(editor, toggleMathsModal, mediaLibraryRef),
    );

    const [options, listOptions, alignmentOptions] = result.current;

    // Every option (excluding dividers) must expose a truthy string label.
    [...options, ...listOptions, ...alignmentOptions]
      .filter((option) => option.type !== 'divider')
      .forEach((option) => {
        expect(typeof option.label).toBe('string');
        expect(option.label).toBeTruthy();
      });

    // Dividers are placed between the logical groups of `options`.
    expect(options[1]).toEqual({ type: 'divider' });
    expect(options[3]).toEqual({ type: 'divider' });
    expect(options[7]).toEqual({ type: 'divider' });

    const removeFormat = actionAt(options, 0);
    removeFormat.action(undefined);
    expect(chainMock.clearNodes).toHaveBeenCalled();
    expect(chainMock.unsetAllMarks).toHaveBeenCalled();
    expect(chainMock.run).toHaveBeenCalled();

    const table = actionAt(options, 2);
    table.action(undefined);
    expect(chainMock.insertTable).toHaveBeenCalledWith({
      rows: 3,
      cols: 3,
      withHeaderRow: true,
    });

    const superscript = actionAt(options, 4);
    superscript.action(undefined);
    expect(chainMock.toggleSuperscript).toHaveBeenCalled();

    const subscript = actionAt(options, 5);
    subscript.action(undefined);
    expect(chainMock.toggleSubscript).toHaveBeenCalled();

    const maths = actionAt(options, 6);
    maths.action(undefined);
    expect(toggleMathsModal).toHaveBeenCalled();

    const embed = actionAt(options, 8);
    embed.action(undefined);
    expect(mediaLibraryRef.current?.show).toHaveBeenCalledWith('embedder');

    const bulletList = actionAt(listOptions, 0);
    bulletList.action(undefined);
    expect(chainMock.toggleBulletList).toHaveBeenCalled();

    const orderedList = actionAt(listOptions, 1);
    orderedList.action(undefined);
    expect(chainMock.toggleOrderedList).toHaveBeenCalled();

    const alignCenter = actionAt(alignmentOptions, 1);
    alignCenter.action(undefined);
    expect(chainMock.setTextAlign).toHaveBeenCalledWith('center');
  });

  describe('H5P entry of the "More" menu', () => {
    const H5P_LABEL = 'Interactive activities';

    // Real editors, so the lookup goes through the actual `h5p` extension
    // name and options rather than a hand-written mock.
    let editor: Editor | undefined;

    afterEach(() => {
      editor?.destroy();
      editor = undefined;
    });

    function renderPlusOptions(currentEditor: Editor) {
      const mediaLibraryRef = {
        current: { show: vi.fn() },
      } as unknown as RefObject<MediaLibraryRef>;
      const { result } = renderHook(() =>
        useActionOptions(currentEditor, vi.fn(), mediaLibraryRef),
      );
      return result.current[0];
    }

    it('is not listed when the editor has no H5P node', () => {
      editor = createTestEditor();

      const labels = nonDividerActions(renderPlusOptions(editor)).map(
        (option) => option.label,
      );

      expect(labels).not.toContain(H5P_LABEL);
    });

    it('is not listed when the h5p node has no onOpenModal', () => {
      editor = createTestEditor({ extensions: [H5P] });

      const labels = nonDividerActions(renderPlusOptions(editor)).map(
        (option) => option.label,
      );

      expect(labels).not.toContain(H5P_LABEL);
    });

    it('is listed last when onOpenModal is configured, and opens the modal through the command', () => {
      const onOpenModal = vi.fn();
      editor = createTestEditor({
        extensions: [H5P.configure({ onOpenModal })],
      });

      const options = renderPlusOptions(editor);
      const h5p = actionAt(options, options.length - 1);

      expect(h5p.label).toBe(H5P_LABEL);
      expect(onOpenModal).not.toHaveBeenCalled();

      h5p.action(null);

      expect(onOpenModal).toHaveBeenCalledTimes(1);
      expect(onOpenModal).toHaveBeenCalledWith({ editor });
    });

    it('is listed for an extension that extends the h5p node with onOpenModal', () => {
      // How the Exercices library plugs in: it extends the node and fills the
      // option, and the application passes it to <Editor extensions>.
      const onOpenModal = vi.fn();
      const Exercices = H5P.extend({
        addOptions() {
          return { ...(this.parent?.() as H5POptions), onOpenModal };
        },
      });
      editor = createTestEditor({ extensions: [Exercices] });

      const options = renderPlusOptions(editor);
      const h5p = actionAt(options, options.length - 1);
      h5p.action(null);

      expect(h5p.label).toBe(H5P_LABEL);
      expect(onOpenModal).toHaveBeenCalledWith({ editor });
    });
  });
});
