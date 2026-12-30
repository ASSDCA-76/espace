/* Lecture des PDF dans l'Espace, avec PDF.js de Mozilla. Chargé seulement quand un PDF est ouvert.
   Les pages sont dessinées comme des images : ni script, ni lien, ni formulaire du PDF n'est actif. */
'use strict';
(() => {
  const BASE = new URL('../vendor/pdfjs/', document.currentScript.src).href; let lib = null;
  const charge = () => lib || (lib = import(BASE + 'pdf.min.js').then(m => { m.GlobalWorkerOptions.workerSrc = BASE + 'pdf.worker.min.js'; return m; }).catch(e => { lib = null; throw e; }));
  async function pdf(blob, zone) {
    const m = await charge(), tache = m.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), enableXfa: false, isEvalSupported: false, useWasm: false, wasmUrl: BASE, standardFontDataUrl: BASE + 'polices/' });
    const doc = await tache.promise, pages = []; let z = 1, fini = false;
    const large = () => Math.max(200, zone.clientWidth - 16);
    const dessine = async p => {
      const l = Math.round(large() * z); if (fini || p.l === l || p.en) return; p.en = true;
      try {
        const pg = p.pg || (p.pg = await doc.getPage(p.n)), v0 = pg.getViewport({ scale: 1 }); p.r = v0.height / v0.width; taille(p);
        // La finesse est limitée pour ne pas saturer la mémoire d'un téléphone
        const k = Math.min(l / v0.width * Math.min(2, window.devicePixelRatio || 1), Math.sqrt(9e6 / (v0.width * v0.height))), v = pg.getViewport({ scale: k }), c = document.createElement('canvas'); c.width = Math.floor(v.width); c.height = Math.floor(v.height);
        c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Page ' + p.n + ' sur ' + doc.numPages);
        await pg.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: v }).promise; if (!fini) p.d.replaceChildren(c); p.l = l;
      } finally { p.en = false; }
      if (p.vu && p.l !== Math.round(large() * z)) dessine(p);
    };
    const taille = p => { const l = large() * z; p.d.style.width = l + 'px'; p.d.style.height = l * p.r + 'px'; };
    const p1 = await doc.getPage(1), v1 = p1.getViewport({ scale: 1 }); zone.replaceChildren();
    const oeil = new IntersectionObserver(l => l.forEach(e => { const p = pages[+e.target.dataset.n - 1]; p.vu = e.isIntersecting; if (p.vu) dessine(p).catch(() => {}); else if (p.l) { p.d.replaceChildren(); p.l = 0; } }), { root: zone, rootMargin: '600px' });
    for (let n = 1; n <= doc.numPages; n++) { const d = document.createElement('div'); d.className = 'pgp'; d.dataset.n = n; const p = { n, d, r: v1.height / v1.width, l: 0 }; if (n === 1) p.pg = p1; pages.push(p); taille(p); zone.appendChild(d); oeil.observe(d); }
    await dessine(pages[0]);
    return { zoom: x => { const h = zone.scrollTop / z; z = x; pages.forEach(taille); zone.scrollTop = h * z; pages.filter(p => p.vu).forEach(p => dessine(p).catch(() => {})); }, ferme: () => { fini = true; oeil.disconnect(); tache.destroy(); } };
  }
  window.LECTEUR = { pdf };
})();
