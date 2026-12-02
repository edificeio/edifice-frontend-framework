import { Editor } from '@tiptap/core';
import { generateHTML, generateJSON } from '@tiptap/html';
import StarterKit from '@tiptap/starter-kit';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { H5P } from './h5p';

const ACTIVITY_ID = '0b8c2a4e-6f1d-4c3b-9a7e-2d5f8e1c0a93';
const STORED = `<div data-type="h5p" data-activity-id="${ACTIVITY_ID}"><a href="/exercices/embed/${ACTIVITY_ID}" target="_blank" rel="noopener">Activité interactive</a></div>`;

describe('H5P', () => {
  let editor: Editor | undefined;

  afterEach(() => {
    editor?.destroy();
    editor = undefined;
  });

  const createEditor = (
    content = '<p></p>',
    h5p: typeof H5P | ReturnType<typeof H5P.configure> = H5P,
  ) => {
    editor = new Editor({ extensions: [StarterKit, h5p], content });
    return editor;
  };

  describe('HTML', () => {
    it('keeps the activity through an HTML round trip', () => {
      const current = createEditor(STORED);

      expect(current.getJSON().content?.[0]).toEqual({
        type: 'h5p',
        attrs: { activityId: ACTIVITY_ID },
      });
      expect(current.getHTML()).toBe(STORED);
    });

    it('parses and renders without an editor, as the transformer does', () => {
      const json = generateJSON(STORED, [StarterKit, H5P]);

      expect(json.content[0]).toEqual({
        type: 'h5p',
        attrs: { activityId: ACTIVITY_ID },
      });
      expect(generateHTML(json, [StarterKit, H5P])).toBe(STORED);
    });

    it('regenerates the fallback link and drops foreign attributes', () => {
      const current = createEditor(
        `<div data-type="h5p" data-activity-id="${ACTIVITY_ID}" class="evil" onclick="alert(1)" data-src="https://evil.example"><a href="javascript:alert(1)">x</a></div>`,
      );

      expect(current.getHTML()).toBe(STORED);
    });

    it('ignores a block whose id is not a UUID, or that has no id', () => {
      const current = createEditor(
        '<div data-type="h5p" data-activity-id="../../admin">texte</div><div data-type="h5p">texte</div>',
      );

      expect(
        current.getJSON().content?.some((node) => node.type === 'h5p'),
      ).toBe(false);
    });

    it('does not read the former H5P format', () => {
      const current = createEditor(
        `<div class="h5p-activity" data-h5p-id="${ACTIVITY_ID}"><a href="/h5p/embed/${ACTIVITY_ID}">Activité interactive</a></div>`,
      );

      expect(
        current.getJSON().content?.some((node) => node.type === 'h5p'),
      ).toBe(false);
    });

    it('renders the configured fallback label and attributes, never another data-type', () => {
      const current = createEditor(
        STORED,
        H5P.configure({
          fallbackLabel: 'Interactive activity',
          HTMLAttributes: { 'class': 'exercise', 'data-type': 'other' },
        }),
      );

      expect(current.getHTML()).toBe(
        `<div data-type="h5p" class="exercise" data-activity-id="${ACTIVITY_ID}"><a href="/exercices/embed/${ACTIVITY_ID}" target="_blank" rel="noopener">Interactive activity</a></div>`,
      );
    });

    it('keeps data-type="h5p" when an extending node renders its own data-type', () => {
      const Extended = H5P.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            kind: {
              default: 'other',
              renderHTML: (attributes) => ({ 'data-type': attributes.kind }),
            },
          };
        },
      });
      const current = createEditor(STORED, Extended);

      expect(current.getHTML()).toBe(STORED);
    });
  });

  describe('insertH5PActivity', () => {
    it('inserts an activity, only with a UUID', () => {
      const current = createEditor();

      expect(
        current.commands.insertH5PActivity({ activityId: 'not-a-uuid' }),
      ).toBe(false);
      expect(current.getHTML()).not.toContain('data-type="h5p"');

      expect(
        current.commands.insertH5PActivity({ activityId: ACTIVITY_ID }),
      ).toBe(true);
      expect(current.getHTML()).toContain(STORED);
    });
  });

  describe('openH5PModal', () => {
    it('fails without onOpenModal', () => {
      const current = createEditor();

      expect(current.can().openH5PModal()).toBe(false);
      expect(current.commands.openH5PModal()).toBe(false);
    });

    it('calls onOpenModal with the editor, but not on a can() check', () => {
      const onOpenModal = vi.fn();
      const current = createEditor('<p></p>', H5P.configure({ onOpenModal }));

      expect(current.can().openH5PModal()).toBe(true);
      expect(onOpenModal).not.toHaveBeenCalled();

      expect(current.commands.openH5PModal()).toBe(true);
      expect(onOpenModal).toHaveBeenCalledTimes(1);
      expect(onOpenModal).toHaveBeenCalledWith({ editor: current });
    });
  });
});
