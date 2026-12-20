// wan2gp-zh-tw: swaps WanGP's English interface text for Traditional Chinese, in the page and in same-origin iframes (Showrunner).
// Only whole text nodes (and placeholder / title attributes) that match the dictionary exactly, or one of its {*} patterns, are changed:
// prompts, file names and everything typed into a field stay as they are.
(function (dict) {
  if (window.__wangpZhTw) return;
  window.__wangpZhTw = true;
  const exact = new Map();
  const patterns = [];
  for (const [en, zh] of Object.entries(dict)) {
    if (!en.includes('{*}')) { exact.set(en, zh); continue; }
    const literal = en.replace(/\{\*\}/g, '');
    if (literal.replace(/[^A-Za-z]/g, '').length < 4) continue; // too loose: would catch user text
    const source = '^' + en.split('{*}').map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$';
    patterns.push([new RegExp(source, 's'), zh]);
  }
  const cache = new Map();
  function lookup(text) {
    if (!/[A-Za-z]{2}/.test(text)) return null;
    if (exact.has(text)) return exact.get(text);
    if (cache.has(text)) return cache.get(text);
    let result = null;
    for (const [re, zh] of patterns) {
      const m = re.exec(text);
      if (!m) continue;
      let i = 1;
      result = zh.replace(/\{\*\}/g, () => { const part = (m[i++] || '').trim(); return exact.get(part) || part; });
      break;
    }
    if (cache.size > 5000) cache.clear();
    cache.set(text, result);
    return result;
  }
  const SKIP = 'script,style,textarea,code,pre,[contenteditable="true"],.wangp-zh-skip';
  const INLINE = new Set(['SPAN', 'B', 'STRONG', 'EM', 'I', 'A', 'SMALL', 'U', 'MARK', 'SUB', 'SUP', 'LABEL']);
  const norm = s => s.replace(/\s+/g, ' ').trim();
  // A word that is only a piece of a sentence ("No <span>Model</span> is Loaded") is changed only when every other
  // piece of that sentence can be changed too: half-translated sentences read worse than English ones.
  function wholeSentenceTranslatable(node) {
    let piece = node, container = node.parentElement;
    if (INLINE.has(container.tagName) && norm(container.textContent) === norm(node.data) && container.parentElement) {
      piece = container; container = container.parentElement;
    }
    for (const sibling of container.childNodes) {
      if (sibling === piece) continue;
      if (sibling.nodeType === 1 && !INLINE.has(sibling.tagName)) continue;
      if (sibling.nodeType !== 1 && sibling.nodeType !== 3) continue;
      const text = norm(sibling.textContent || '');
      if (/[A-Za-z]{2}/.test(text) && lookup(text) == null) return false;
    }
    return true;
  }
  function translateText(node) {
    const raw = node.data;
    if (!raw || raw.length > 400) return;
    const parent = node.parentElement;
    if (!parent || parent.closest(SKIP)) return;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw);
    const zh = lookup(m[2].replace(/\s+/g, ' '));
    if (zh != null && zh !== m[2] && wholeSentenceTranslatable(node)) node.data = m[1] + zh + m[3];
  }
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  function translateAttrs(el) {
    for (const name of ATTRS) {
      const value = el.getAttribute(name);
      if (!value) continue;
      const zh = lookup(value.replace(/\s+/g, ' ').trim());
      if (zh != null && zh !== value) el.setAttribute(name, zh);
    }
  }
  function translateTree(root) {
    if (root.nodeType === 3) { translateText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { translateAttrs(root); if (root.tagName === 'IFRAME') watchFrame(root); }
    const walker = (root.ownerDocument || root).createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 3) translateText(node);
      else { translateAttrs(node); if (node.tagName === 'IFRAME') watchFrame(node); }
    }
  }
  function watchDocument(doc) {
    if (!doc || !doc.body || doc.__wangpZhTw) return;
    doc.__wangpZhTw = true;
    translateTree(doc.body);
    new MutationObserver(records => {
      for (const r of records) {
        if (r.type === 'characterData') translateText(r.target);
        else if (r.type === 'attributes') translateAttrs(r.target);
        else for (const n of r.addedNodes) translateTree(n);
      }
    }).observe(doc.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function watchFrame(frame) {
    const attach = () => { try { watchDocument(frame.contentDocument); } catch (e) { /* cross-origin frame: left alone */ } };
    if (!frame.__wangpZhTw) { frame.__wangpZhTw = true; frame.addEventListener('load', attach); }
    attach();
  }
  const start = () => watchDocument(document);
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})(__WANGP_ZH_TW_DICT__);
