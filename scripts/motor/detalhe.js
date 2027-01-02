// Entra só na pintura das fachadas (gera.js): letreiros com letra comum em alta definição e paredes comuns com
// vitrine, porta, caixilho, cortina, ar-condicionado e marcas do tempo. As cores e a posição são as do Kart.
// ---------------------------------------------------------------- pixel art procedural (em 2x)
// Entra só na pintura das fachadas (gera.js): letreiros com letra comum em alta definição e paredes comuns com
// vitrine, porta, caixilho, cortina, ar-condicionado e marcas do tempo. As cores e a posição são as do Kart.
const HDK = 4;
function cnvH(w, h, k = HDK) { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d', { willReadFrequently: true }); g.scale(k, k); return letraHD(c, g); }
function letraHD(c, g) { const p = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font'); Object.defineProperty(g, 'font', { configurable: true, get() { return p.get.call(this); }, set(v) { const m = /(\d+(?:\.\d+)?)px "Press Start 2P"/.exec(v); p.set.call(this, m ? `bold ${m[1] * 1.22}px "Liberation Sans",Arial,Helvetica,sans-serif` : v); } }); return c; }
