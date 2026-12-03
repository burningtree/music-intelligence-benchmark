// Turns GitHub-style alerts into styled callouts:
//
//   > [!PRINCIPLE] Optional title
//   > Body text…
//
// Supported kinds: NOTE, PRINCIPLE, EXAMPLE, WARNING, MVP.
// The markdown stays readable on GitHub and in any editor.

const KINDS = {
  NOTE: 'Note',
  PRINCIPLE: 'Principle',
  EXAMPLE: 'Example',
  WARNING: 'Caution',
  MVP: 'First release',
};

function walk(node, fn) {
  fn(node);
  if (node.children) node.children.forEach((c) => walk(c, fn));
}

/**
 * Prefixes root-relative links ("/spec/…") with the site base path, so Markdown
 * can keep writing plain absolute links while the site is served from a subpath.
 */
export function rehypeBaseLinks({ base = '' } = {}) {
  const prefix = base.replace(/\/$/, '');
  return (tree) => {
    if (!prefix) return;
    walk(tree, (node) => {
      const h = node.type === 'element' && node.tagName === 'a' && node.properties?.href;
      if (typeof h === 'string' && h.startsWith('/') && !h.startsWith('//')) {
        node.properties.href = prefix + h;
      }
    });
  };
}

/** Wraps every <table> in a horizontally scrollable container. */
export function rehypeTableWrap() {
  return (tree) => {
    walk(tree, (node) => {
      if (!node.children || node.properties?.className?.includes('table-wrap')) return;
      node.children = node.children.map((child) =>
        child.type === 'element' && child.tagName === 'table'
          ? {
              type: 'element',
              tagName: 'div',
              properties: { className: ['table-wrap'] },
              children: [child],
            }
          : child,
      );
    });
  };
}

export function remarkCallouts() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type !== 'blockquote') return;
      const first = node.children?.[0];
      if (!first || first.type !== 'paragraph') return;
      const text = first.children?.[0];
      if (!text || text.type !== 'text') return;
      const m = text.value.match(/^\[!(\w+)\][ \t]*([^\n]*)\n?/);
      if (!m) return;
      const kind = m[1].toUpperCase();
      if (!KINDS[kind]) return;
      const title = m[2].trim() || KINDS[kind];
      text.value = text.value.slice(m[0].length);
      if (!text.value) first.children.shift();
      if (first.children.length === 0) node.children.shift();

      node.data = {
        hName: 'aside',
        hProperties: { className: ['callout', `callout-${kind.toLowerCase()}`] },
      };
      node.children.unshift({
        type: 'paragraph',
        data: { hName: 'p', hProperties: { className: ['callout-title'] } },
        children: [{ type: 'text', value: title }],
      });
    });
  };
}
