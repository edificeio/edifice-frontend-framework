import { waitFor } from '@testing-library/react';
import { ReactNode, useContext } from 'react';
import { renderHook, wrapper } from '~/setup';
import { EdificeClientContext } from '../../../providers/EdificeClientProvider/EdificeClientProvider.context';
import { useTipTapEditor } from './useTipTapEditor';

/** Mocked providers, with the user's language overridden. */
const wrapperWithLanguage =
  (currentLanguage: string) =>
  ({ children }: { children: ReactNode }) => {
    const LanguageOverride = ({ children }: { children: ReactNode }) => {
      const context = useContext(EdificeClientContext)!;
      return (
        <EdificeClientContext.Provider value={{ ...context, currentLanguage }}>
          {children}
        </EdificeClientContext.Provider>
      );
    };
    const MockedProviders = wrapper;
    return (
      <MockedProviders>
        <LanguageOverride>{children}</LanguageOverride>
      </MockedProviders>
    );
  };

// Combines one representative sample of every extension actually wired into the hook,
// mirroring edifice-tiptap-transformer's "kitchen-sink" fixture: catches interactions
// between extensions (e.g. a StarterKit/TextStyleKit duplicate) that an isolated,
// per-extension test in packages/extensions can't see.
const KITCHEN_SINK_HTML = `
  <h1>Title</h1>
  <p>Paragraph with <strong>bold</strong> and a <a href="https://example.com">link</a>.</p>
  <p>
    <span style="background-color: yellow;">highlighted</span>
    <span style="color: red; font-family: Arial; font-size: 20px; line-height: 1.5;">styled</span>
  </p>
  <table><tbody><tr><td style="background-color: lightblue;">cell</td></tr></tbody></table>
  <p class="info">Info alert</p>
  <p><a href="/blog#/view/1/2" data-id="1" data-app-prefix="blog">Blog link</a></p>
  <img src="/workspace/document/2">
  <div class="video-wrapper"><video src="/a.mp4" controls></video></div>
  <div class="audio-wrapper"><audio src="/a.mp3"></audio></div>
  <iframe src="https://example.com/embed"></iframe>
  <div class="attachments"><a href="/workspace/document/3" data-content-type="application/pdf">file.pdf</a></div>
  <div data-information-pane data-type="warning"><p>Pane</p></div>
  <p>Energy: <span data-type="inline-math" data-latex="E=mc^2"></span></p>
`;

// jsdom has no SpeechRecognition API: stub it so the SpeechRecognition
// extension does not warn on every editor creation. It is only instantiated
// when dictation starts, which these tests never do.
vi.stubGlobal('SpeechRecognition', class {});

describe('useTipTapEditor', () => {
  it('wires StarterKit/TextStyleKit without shadowing the custom heading/hyperlink extensions', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const content =
      '<h1>Title</h1><p><a href="https://example.com">link</a></p>';

    const { result } = renderHook(() => useTipTapEditor(true, content), {
      wrapper,
    });

    await waitFor(() => expect(result.current.editor).toBeTruthy());

    const editor = result.current.editor!;

    // StarterKit's bundled 'heading'/'link' must stay disabled, or they'd win the
    // parse instead of CustomHeading/Hyperlink below (see useTipTapEditor.ts).
    // CustomHeading is pinned back to the literal node name 'heading' (to match
    // already-stored content), so StarterKit's own heading winning instead would
    // look identical in the JSON - distinguish them by the custom command only
    // our CustomHeading registers.
    expect(typeof editor.commands.setCustomHeading).toBe('function');

    const types = JSON.stringify(editor.getJSON());
    expect(types).toContain('"hyperlink"');
    expect(types).not.toContain('"type":"link"');

    const duplicateWarning = warnSpy.mock.calls.find((args) =>
      String(args[0]).includes('Duplicate extension names'),
    );
    expect(duplicateWarning).toBeUndefined();

    warnSpy.mockRestore();
  });

  it('loads existing stored content whose heading node is typed "heading" (not "customHeading")', async () => {
    // Regression: the published package names this node 'customHeading', but
    // edifice-tiptap-transformer's own Heading model pins it back to
    // 'heading' for already-stored content (see its src/models/Heading.ts).
    // Without the same pin here, loading any content with a heading throws
    // "Unknown node type: heading" and the editor silently falls back to an
    // empty document - exactly the "my content is empty" bug this guards.
    const storedContent = {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Title' }],
        },
        { type: 'paragraph', content: [{ type: 'text', text: 'Body' }] },
      ],
    };
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { result } = renderHook(() => useTipTapEditor(true, storedContent), {
      wrapper,
    });

    await waitFor(() => expect(result.current.editor).toBeTruthy());

    expect(result.current.editor!.getText()).toBe('Title\n\nBody');
    const unknownNodeWarning = warnSpy.mock.calls.find((args) =>
      String(args[0]).includes('Invalid content'),
    );
    expect(unknownNodeWarning).toBeUndefined();

    warnSpy.mockRestore();
  });

  it('registers every node/mark shared with edifice-tiptap-transformer under the exact same name', async () => {
    // Guard against the whole bug class behind the test above: this hook and
    // edifice-tiptap-transformer's own extension list (src/controllers/
    // transformation-controller.ts) each independently choose how to name
    // every node/mark they both handle. The published package's *default*
    // name isn't always what either side actually registers (see heading:
    // renamed to 'customHeading' by the package, pinned back to 'heading' by
    // both this hook and the transformer). If the two sides ever drift again,
    // loading transformer-produced content throws "Unknown node/mark type"
    // and silently empties the editor - this list is the contract between
    // them. If a name below needs to change, change it on both sides first.
    const { result } = renderHook(() => useTipTapEditor(true, '<p></p>'), {
      wrapper,
    });

    await waitFor(() => expect(result.current.editor).toBeTruthy());

    const names = result.current
      .editor!.extensionManager.extensions.filter(
        (e) => e.type === 'node' || e.type === 'mark',
      )
      .map((e) => e.name);

    [
      'heading',
      'custom-image',
      'linker',
      'alert',
      'video',
      'audio',
      'iframe',
      'information-pane',
      'tableCell',
      'tableHeader',
      'hyperlink',
      'customHighlight',
      'inlineMath',
    ].forEach((name) => {
      expect(names).toContain(name);
    });
  });

  it('wires every extension in the kitchen-sink content without errors or duplicate names', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { result } = renderHook(
      () => useTipTapEditor(true, KITCHEN_SINK_HTML),
      { wrapper },
    );

    await waitFor(() => expect(result.current.editor).toBeTruthy());

    const types = JSON.stringify(result.current.editor!.getJSON());

    // Pinned back to the literal node name 'heading' - see the dedicated test
    // above for why (matches what's already stored for existing content).
    expect(types).toContain('"type":"heading"');
    expect(types).toContain('"hyperlink"');
    expect(types).toContain('"customHighlight"');
    expect(types).toContain('"linker"');
    expect(types).toContain('"alert"');
    expect(types).toContain('"tableCell"');
    expect(types).toContain('"backgroundColor":"lightblue"');
    // Regression: v3's TextStyleKit bundles its own backgroundColor/lineHeight
    // sub-extensions (new in v3, absent in v2) - left enabled, the
    // "background-color: yellow" span above would be double-parsed into both
    // customHighlight (intended) AND a textStyle mark carrying the same
    // backgroundColor, which v2 never produced.
    expect(types).not.toContain('"backgroundColor":"yellow"');
    expect(types).not.toContain('"lineHeight"');
    expect(types).toContain('"custom-image"');
    expect(types).toContain('"video"');
    expect(types).toContain('"audio"');
    expect(types).toContain('"iframe"');
    expect(types).toContain('"attachments"');
    expect(types).toContain('"information-pane"');
    expect(types).toContain('"inlineMath"');
    expect(types).toContain('"latex":"E=mc^2"');

    const duplicateWarning = warnSpy.mock.calls.find((args) =>
      String(args[0]).includes('Duplicate extension names'),
    );
    expect(duplicateWarning).toBeUndefined();

    warnSpy.mockRestore();
  });

  it.each([
    ['fr', 'fr-FR'],
    ['en', 'en-GB'],
  ])(
    'configures speech synthesis and recognition with the BCP-47 locale of "%s"',
    async (currentLanguage, expectedLocale) => {
      const { result } = renderHook(() => useTipTapEditor(true, '<p></p>'), {
        wrapper: wrapperWithLanguage(currentLanguage),
      });

      await waitFor(() => expect(result.current.editor).toBeTruthy());

      const langOf = (name: string) =>
        result.current.editor!.extensionManager.extensions.find(
          (e) => e.name === name,
        )?.options.lang;

      // Regression (ENABLING-1152): recognition (dictation) had no lang and
      // always ran in fr-FR, synthesis used a hard-coded `xx-XX` hack.
      expect(langOf('speechSynthesis')).toBe(expectedLocale);
      // The recognition extension is registered as 'SpeechRecognition'.
      expect(langOf('SpeechRecognition')).toBe(expectedLocale);
    },
  );

  it('does not call onContentChange when the content prop changes programmatically', async () => {
    const onContentChange = vi.fn();

    const { result, rerender } = renderHook(
      ({ content }) =>
        useTipTapEditor(true, content, undefined, undefined, onContentChange),
      { wrapper, initialProps: { content: '<p>Hello</p>' } },
    );

    await waitFor(() => expect(result.current.editor).toBeTruthy());

    // Re-render with a genuinely different `content` prop, the same way a
    // parent switching documents would - not a real user edit.
    rerender({ content: '<p>Switched document</p>' });

    await waitFor(() =>
      expect(result.current.editor!.getText()).toBe('Switched document'),
    );

    // v3's setContent emits 'update' by default (v2 didn't); useTipTapEditor
    // must keep its own programmatic sync silent, or onContentChange would
    // fire on every content-prop change, not just real user edits.
    expect(onContentChange).not.toHaveBeenCalled();
  });

  it('does not throw when content changes after the editor instance has been destroyed', async () => {
    // Regression: in production (React StrictMode double-mount racing a
    // <Suspense> remount), an editor can be destroyed before this hook's own
    // effects re-run against it. v3's destroy() nulls out the internal
    // command manager, so without the isDestroyed guard below, this throws
    // "Cannot read properties of null (reading 'commands')" instead of
    // silently no-op'ing like v2 did.
    const { result, rerender } = renderHook(
      ({ content }) => useTipTapEditor(true, content),
      { wrapper, initialProps: { content: '<p>Hello</p>' } },
    );

    await waitFor(() => expect(result.current.editor).toBeTruthy());
    result.current.editor!.destroy();

    expect(() => rerender({ content: '<p>Changed</p>' })).not.toThrow();
  });

  it('does not throw when editable changes after the editor instance has been destroyed', async () => {
    const { result, rerender } = renderHook(
      ({ editable }) => useTipTapEditor(editable, '<p>Hello</p>'),
      { wrapper, initialProps: { editable: true } },
    );

    await waitFor(() => expect(result.current.editor).toBeTruthy());
    result.current.editor!.destroy();

    expect(() => rerender({ editable: false })).not.toThrow();
  });

  it('does not throw when focus changes after the editor instance has been destroyed', async () => {
    const { result, rerender } = renderHook(
      ({ focus }: { focus: 'start' | 'end' }) =>
        useTipTapEditor(true, '<p>Hello</p>', focus),
      { wrapper, initialProps: { focus: 'start' } },
    );

    await waitFor(() => expect(result.current.editor).toBeTruthy());
    result.current.editor!.destroy();

    expect(() => rerender({ focus: 'end' })).not.toThrow();
  });

  it('still calls onContentChange for a real, user-driven edit', async () => {
    const onContentChange = vi.fn();

    const { result } = renderHook(
      () =>
        useTipTapEditor(
          true,
          '<p>Hello</p>',
          undefined,
          undefined,
          onContentChange,
        ),
      { wrapper },
    );

    await waitFor(() => expect(result.current.editor).toBeTruthy());

    result.current.editor!.commands.insertContent(' world');

    expect(onContentChange).toHaveBeenCalled();
  });
});
