// Paste in the browser console on a WanGP page (with this plugin disabled) to list the English strings on screen.
// Run it again on each tab / Showrunner page you open; it accumulates in localStorage, then copies the list.
(() => {
  const store = 'wangp_zh_harvest';
  const out = new Set(JSON.parse(localStorage.getItem(store) || '[]'));
  const skip = 'script,style,textarea,input,code,pre,svg,[contenteditable="true"]';
  function walk(doc) {
    if (!doc || !doc.body) return;
    const tw = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 1) {
        if (n.tagName === 'IFRAME') { try { walk(n.contentDocument); } catch (e) {} }
        for (const a of ['placeholder', 'title']) { const v = n.getAttribute(a); if (v && /[A-Za-z]{2}/.test(v) && v.length <= 160) out.add(v.replace(/\s+/g, ' ').trim()); }
        continue;
      }
      const p = n.parentElement; if (!p || p.closest(skip)) continue;
      const t = n.data.replace(/\s+/g, ' ').trim();
      if (!t || !/[A-Za-z]{2}/.test(t) || t.length > 160) continue;
      if ((p.textContent || '').replace(/\s+/g, ' ').trim() !== t) continue; // only whole strings, not pieces around a link
      if (p.closest('.prose,.md,[data-testid="markdown"]') && t.length > 60) continue; // guides and long help text
      out.add(t);
    }
  }
  walk(document);
  localStorage.setItem(store, JSON.stringify([...out]));
  copy(JSON.stringify([...out].sort(), null, 0));
  return `${out.size} strings copied`;
})();
