import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Markdown } from './Markdown';

describe('Markdown', () => {
  it('renders inline formatting (bold / italic)', () => {
    render(<Markdown>{'This is **bold** and *italic* text'}</Markdown>);

    // `<strong>` from `**bold**`
    const bold = screen.getByText('bold');
    expect(bold.tagName).toBe('STRONG');

    // `<em>` from `*italic*`
    const italic = screen.getByText('italic');
    expect(italic.tagName).toBe('EM');
  });

  it('renders lists', () => {
    render(<Markdown>{'- one\n- two\n- three'}</Markdown>);

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('one');
  });

  it('forces links to open in a new tab with safe rel', () => {
    render(<Markdown>{'[docs](https://example.com)'}</Markdown>);

    const link = screen.getByRole('link', { name: 'docs' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('rel')).toContain('noreferrer');
    expect(link.getAttribute('rel')).toContain('noopener');
  });

  it('does not render raw HTML (security — react-markdown escapes by default)', () => {
    const { container } = render(<Markdown>{'<script>alert(1)</script> hello'}</Markdown>);

    // The script tag should be escaped, not parsed. No real <script> in the DOM.
    expect(container.querySelector('script')).toBeNull();
  });

  describe('line breaks', () => {
    it('keeps a typed line break as a line break', () => {
      // The reported bug: four things typed on four lines came back as one
      // run-on paragraph. CommonMark folds a single newline into a space —
      // correct by the spec, wrong for a notes field.
      const { container } = render(
        <Markdown>{'Perritos (entregar)\nGTA VI\nSpidey\nDisk gun'}</Markdown>,
      );

      expect(container.querySelectorAll('br')).toHaveLength(3);
      expect(container.querySelectorAll('p')).toHaveLength(1);
    });

    it('still starts a new paragraph on a blank line', () => {
      const { container } = render(<Markdown>{'first\n\nsecond'}</Markdown>);

      expect(container.querySelectorAll('p')).toHaveLength(2);
    });

    it('leaves the inside of a code block alone', () => {
      // A hard break inside fenced code would corrupt what was pasted there.
      const { container } = render(<Markdown>{'```\nline one\nline two\n```'}</Markdown>);

      const pre = container.querySelector('pre');
      expect(pre).not.toBeNull();
      expect(pre?.querySelectorAll('br')).toHaveLength(0);
      expect(pre?.textContent).toContain('line one\nline two');
    });
  });

  describe('GFM', () => {
    it('renders the tables the field hint promises', () => {
      render(<Markdown>{'| a | b |\n| --- | --- |\n| 1 | 2 |'}</Markdown>);

      expect(screen.getByRole('table')).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'a' })).toBeInTheDocument();
      expect(screen.getByRole('cell', { name: '1' })).toBeInTheDocument();
    });

    it('renders a task list as checkboxes that cannot be ticked', () => {
      // This is a rendered note, not a form: a tick here would never reach the
      // stored text, so the box says what the text says and nothing more.
      render(<Markdown>{'- [x] done\n- [ ] pending'}</Markdown>);

      const boxes = screen.getAllByRole('checkbox');
      expect(boxes).toHaveLength(2);
      expect(boxes[0]).toBeChecked();
      expect(boxes[1]).not.toBeChecked();
      expect(boxes[0]).toHaveAttribute('readonly');
    });

    it('renders strikethrough', () => {
      render(<Markdown>{'~~gone~~'}</Markdown>);

      expect(screen.getByText('gone').tagName).toBe('DEL');
    });
  });
});
