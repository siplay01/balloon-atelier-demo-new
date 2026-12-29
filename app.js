(function () {
"use strict";
var $ = function (id) { return document.getElementById(id); };
var COLORS = { "Deep Merlot": "#8a2a3d", "Dusk Pink": "#d39da1", "Blush": "#efcfca", "Nude": "#d8b79f", "Cream": "#f1e5d3", "Pearl White": "#f8f5ef", "Soft Blue": "#b4cfdf" };
var INKS = { "Merlot": "#6e1f2e", "Gold": "#a47a30", "White": "#ffffff" };
var TYPES = { // inch sets the size in the drawing, order puts large balloons in the middle
  jumbo: { name: "Signature Jumbo", sub: "24 inch, with your words", inch: 24, max: 2, order: 0 },
  over: { name: "Oversized", sub: "Large and round", inch: 18, order: 1 },
  glass: { name: "Glass", sub: "Color inside a clear shell", inch: 14, order: 2 },
  gloss: { name: "Glossy", sub: "For bouquets", inch: 12, order: 3 }
};
var FILLS = ["Clear", "Clear with dried hydrangeas"], MAX = 30;
// Each palette also paints the wall, so the chosen balloons always stand out from it.
var PALS = {
  "Merlot and dusk pink": { c: ["Deep Merlot", "Dusk Pink"], jumbo: "Cream", wall: "#eedad2", floor: "#e0c4b9" },
  "Blush and cream": { c: ["Blush", "Cream"], jumbo: "Pearl White", wall: "#d3aea3", floor: "#c69d91" },
  "All blush": { c: ["Blush", "Blush"], jumbo: "Cream", wall: "#d3aea3", floor: "#c69d91" },
  "Nude and cream": { c: ["Nude", "Cream"], jumbo: "Pearl White", wall: "#cdb3a6", floor: "#bfa294" },
  "Soft blue and white": { c: ["Soft Blue", "Pearl White"], jumbo: "Pearl White", wall: "#dfcabd", floor: "#d2b8a9" }
};
var SETS = {
  signature: { name: "Signature Set", price: 125, text: "A 24-inch balloon with your words and a bouquet in matching colors. The drawing is an example. We'll agree on the exact balloons in the chat." },
  reveal: { name: "Gender Reveal Box", price: 180, text: "50 balloons in a box with your words, a big bow and ribbons." },
  themed: { name: "Themed set", price: 163, text: "Built around what they love: mermaids, ballet, trucks. The drawing is an example. We'll agree on the exact balloons in the chat." },
  bouquet: { name: "Glossy bouquet", text: "Glossy balloons with gold metallic tails, 5 to 15 of them." },
  glass: { name: "Glass balloon set", start: "Blush and cream", text: "Four glass balloons with a personal message. I have made it in blush and cream. For other colors, ask me in the chat." },
  room: { name: "Floor to ceiling", start: "All blush", text: "20 oversized balloons on gold ribbons and one with your words. I have made it in blush. For other colors, ask me in the chat." },
  own: { name: "Build your own", text: "Choose every balloon yourself: the kind, the color and how many." }
};
var st = { set: "signature", pal: "", size: "7", named: "", theme: "Mermaid", inside: "A friend will tell you", kind: {}, ink: "", tails: "Gold metallic tails", way: "Pickup", name: "", line2: "", over: {}, own: [{ t: "jumbo", c: "Cream" }], cur: "Dusk Pink" };
var uid = 0, spot = 0;

function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
function mix(h, to, k) { var a = rgb(h), b = rgb(to); return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(",") + ")"; }
function lum(h) { var c = rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
function f(n) { return n.toFixed(1); }
function skin(x, y, r) { // glossy teardrop
  return "M" + f(x) + " " + f(y - r) + "C" + f(x + r * .6) + " " + f(y - r) + " " + f(x + r) + " " + f(y - r * .56) + " " + f(x + r) + " " + f(y) +
    "C" + f(x + r) + " " + f(y + r * .56) + " " + f(x + r * .46) + " " + f(y + r * .98) + " " + f(x + r * .07) + " " + f(y + r * 1.17) + "L" + f(x - r * .07) + " " + f(y + r * 1.17) +
    "C" + f(x - r * .46) + " " + f(y + r * .98) + " " + f(x - r) + " " + f(y + r * .56) + " " + f(x - r) + " " + f(y) + "C" + f(x - r) + " " + f(y - r * .56) + " " + f(x - r * .6) + " " + f(y - r) + " " + f(x) + " " + f(y - r) + "Z";
}
function shine(x, y, r, o) {
  return '<ellipse cx="' + f(x - r * .4) + '" cy="' + f(y - r * .48) + '" rx="' + f(r * .22) + '" ry="' + f(r * .11) + '" transform="rotate(-42 ' + f(x - r * .4) + " " + f(y - r * .48) + ')" fill="#fff" opacity="' + o + '"/>' +
    '<path d="M' + f(x + r * .82) + " " + f(y + r * .12) + "Q" + f(x + r * .74) + " " + f(y + r * .55) + " " + f(x + r * .36) + " " + f(y + r * .82) + '" stroke="#fff" stroke-width="' + f(r * .045) + '" stroke-linecap="round" fill="none" opacity="' + f(o * .45) + '"/>';
}
function balloon(x, y, r, c) {
  var id = "g" + (++uid), d = skin(x, y, r);
  return '<radialGradient id="' + id + '" cx=".36" cy=".28" r=".82"><stop offset="0" stop-color="' + mix(c, "#ffffff", .5) + '"/><stop offset=".34" stop-color="' + c + '"/><stop offset=".78" stop-color="' + mix(c, "#4a1a18", .2) + '"/><stop offset="1" stop-color="' + mix(c, "#3a1214", .42) + '"/></radialGradient>' +
    '<path d="' + d + '" fill="url(#' + id + ')"/><path d="M' + f(x) + " " + f(y + r * 1.13) + "l" + f(r * .11) + " " + f(r * .13) + "h" + f(-r * .22) + 'z" fill="' + mix(c, "#3a1214", .4) + '"/>' + shine(x, y, r, .8);
}
function round(x, y, r) { return "M" + f(x - r) + " " + f(y) + "a" + f(r) + " " + f(r) + " 0 1 1 " + f(2 * r) + " 0a" + f(r) + " " + f(r) + " 0 1 1 " + f(-2 * r) + " 0z"; }
function glow(x, y, r) { // window light on a big round balloon
  function q(a, b) { return f(x + a * r) + " " + f(y + b * r); }
  return '<path d="M' + q(-.74, -.3) + "Q" + q(-.62, -.62) + " " + q(-.34, -.78) + "L" + q(-.24, -.5) + "Q" + q(-.44, -.4) + " " + q(-.52, -.16) + 'Z" fill="#fff" opacity=".5"/><path d="M' + q(.9, .14) + "Q" + q(.78, .66) + " " + q(.3, .88) + '" stroke="#fff" stroke-width="' + f(r * .03) + '" stroke-linecap="round" fill="none" opacity=".5"/>';
}
function orb(x, y, r, c) {
  var id = "g" + (++uid);
  return '<radialGradient id="' + id + '" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="' + mix(c, "#ffffff", .65) + '"/><stop offset=".45" stop-color="' + c + '"/><stop offset=".85" stop-color="' + mix(c, "#6b3a30", .16) + '"/><stop offset="1" stop-color="' + mix(c, "#4a1a18", .34) + '"/></radialGradient>' +
    '<path d="M' + f(x) + " " + f(y + r * .98) + "l" + f(r * .08) + " " + f(r * .13) + "h" + f(-r * .16) + 'z" fill="' + mix(c, "#3a1214", .4) + '"/><path d="' + round(x, y, r) + '" fill="url(#' + id + ')"/>' + glow(x, y, r);
}
function clear(x, y, r) {
  var id = "g" + (++uid);
  return '<radialGradient id="' + id + '" cx=".4" cy=".34" r=".68"><stop offset="0" stop-color="#fff" stop-opacity=".86"/><stop offset=".7" stop-color="#f6e6de" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></radialGradient><path d="' + round(x, y, r) + '" fill="url(#' + id + ')" stroke="#fff" stroke-opacity=".75" stroke-width="1"/>';
}
function petals(x, y, r, airy) {
  var s = "", seed = 90210, i, k; function rnd() { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }
  for (i = 0; i < 42; i++) {
    var a = (airy && i % 2 ? rnd() * 2 : .12 + rnd() * .76) * Math.PI, d = (.5 + rnd() * .43) * r, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, z = r * (.035 + rnd() * .025);
    s += '<g fill="#fffaf3" stroke="#d9c3ae" stroke-width=".4">';
    for (k = 0; k < 4; k++) s += '<circle cx="' + f(px + Math.cos(k * 1.57 + i) * z) + '" cy="' + f(py + Math.sin(k * 1.57 + i) * z) + '" r="' + f(z * .85) + '"/>';
    s += "</g>";
  }
  return s;
}
function text(x, y, t, size, max, fam, ink) {
  return t ? '<text x="' + f(x) + '" y="' + f(y) + '" text-anchor="middle" font-family="' + fam + '" font-size="' + f(size) + '" data-max="' + f(max) + '" fill="' + ink + '">' + esc(t) + "</text>" : "";
}
function fit(svg) { // shrink long names until they stay inside the balloon
  [].forEach.call(svg.querySelectorAll("text[data-max]"), function (t) {
    var max = +t.dataset.max, size = +t.getAttribute("font-size"), w, n = 0;
    while ((w = t.getBBox().width) > max && n++ < 5) { size *= max / w * .98; t.setAttribute("font-size", f(size)); }
  });
}
function gold(id) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1" spreadMethod="repeat"><stop offset="0" stop-color="#b98c42"/><stop offset=".3" stop-color="#f3dca6"/><stop offset=".55" stop-color="#c79d52"/><stop offset=".8" stop-color="#f0d596"/><stop offset="1" stop-color="#a87c36"/></linearGradient>'; }
function ring(x, y, r) { return '<circle class="ring" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 1.06) + '"/>'; }
var MOTIFS = { // drawn in a 100 x 60 box
  Trucks: '<g fill="#a3202f"><path d="M50 -190l3.2 7l7.6 .7l-5.7 5.1l1.7 7.5l-6.8-4l-6.8 4l1.7-7.5l-5.7-5.1l7.6-.7z"/><path d="M-20 -160l3.2 7l7.6 .7l-5.7 5.1l1.7 7.5l-6.8-4l-6.8 4l1.7-7.5l-5.7-5.1l7.6-.7z"/><path d="M118 -150l3.2 7l7.6 .7l-5.7 5.1l1.7 7.5l-6.8-4l-6.8 4l1.7-7.5l-5.7-5.1l7.6-.7z"/><path d="M-46 -60l3.2 7l7.6 .7l-5.7 5.1l1.7 7.5l-6.8-4l-6.8 4l1.7-7.5l-5.7-5.1l7.6-.7z"/><path d="M146 -62l3.2 7l7.6 .7l-5.7 5.1l1.7 7.5l-6.8-4l-6.8 4l1.7-7.5l-5.7-5.1l7.6-.7z"/><path d="M-30 0l3.2 7l7.6 .7l-5.7 5.1l1.7 7.5l-6.8-4l-6.8 4l1.7-7.5l-5.7-5.1l7.6-.7z"/><path d="M130 0l3.2 7l7.6 .7l-5.7 5.1l1.7 7.5l-6.8-4l-6.8 4l1.7-7.5l-5.7-5.1l7.6-.7z"/></g><path d="M4 12h52v32H4z" fill="#d9973a"/><path d="M56 22h20l14 13v9H56z" fill="#6e1f2e"/><path d="M62 27h12l7 8H62z" fill="#f8f5ef"/><path d="M2 44h90v4H2z" fill="#4a3231"/><g fill="#2b191a"><circle cx="20" cy="49" r="8"/><circle cx="72" cy="49" r="8"/></g><g fill="#e0cdc3"><circle cx="20" cy="49" r="3"/><circle cx="72" cy="49" r="3"/></g>',
  Mermaid: '<path d="M44 60C40 44 42 34 50 24C58 34 60 44 56 60Z" fill="#7fa9b4"/><path d="M50 26C38 24 22 16 16 2C32 2 46 8 50 20C54 8 68 2 84 2C78 16 62 24 50 26Z" fill="#94bcc4"/><g fill="none" stroke="#f8f5ef" stroke-width="1.3" opacity=".85"><path d="M44 42q3 4 6 0q3 4 6 0M43 50q3.5 4 7 0q3.5 4 7 0M26 8q10 8 22 12M74 8q-10 8-22 12"/></g>',
  Ballet: '<path d="M42 0Q50 8 58 0L60 22H40Z" fill="#c98b91"/><path d="M40 21H60Q84 30 96 46Q88 52 80 47Q72 56 62 50Q50 58 38 50Q28 56 20 47Q12 52 4 46Q16 30 40 21Z" fill="#e8bfc1"/><path d="M42 23L24 45M48 23L42 49M52 23L58 49M58 23L76 45" stroke="#c98b91" stroke-width="1.4" fill="none"/><path d="M39 20H61V24H39Z" fill="#a47a30"/>'
};
function words(x, y, r, a, b, ink) {
  var mid = a.length / 2, cut = a.length > 13 ? a.split("").reduce(function (m, ch, i) { return ch === " " && (m < 0 || Math.abs(i - mid) < Math.abs(m - mid)) ? i : m; }, -1) : -1;
  if (cut > 0) return text(x, y - r * .22, a.slice(0, cut), r * .42, r * 1.45, "Pinyon Script", ink) + text(x, y + r * .16, a.slice(cut + 1), r * .42, r * 1.6, "Pinyon Script", ink) + text(x, y + r * .47, b, r * .19, r * 1.3, "Bellefair", ink);
  return text(x, y + (b ? r * -.02 : r * .12), a, r * .56, r * 1.55, "Pinyon Script", ink) + text(x, y + r * .43, b, r * .21, r * 1.3, "Bellefair", ink);
}

// ---- what is in the picture ----
function typed() { return !!(st.name.trim() || st.line2.trim()); }
function named() { return st.named || (typed() ? "Yes" : "No"); } // a typed name goes on the bouquet unless the customer says no
function hasName(k) { return k === "own" ? st.own.some(function (b) { return b.t === "jumbo" || b.t === "glass"; }) : k !== "bouquet" || named() === "Yes"; }
function kind(k) { return st.kind[k] || "Solid color"; } // each set keeps its own choice
function palName(k) { return st.pal || SETS[k].start || "Merlot and dusk pink"; }
function balloons(k) { // [{t, c}], a tapped balloon keeps its own color in st.over
  if (k === "own") return st.own.map(function (b, i) { return { t: b.t, c: b.c, key: i }; });
  var p = st.mix || PALS[palName(k)], own = st.over[k] || {}, out = [], i, n;
  if (k === "reveal") { var c = st.inside === "Pink" ? ["Dusk Pink", "Blush"] : st.inside === "Blue" ? ["Soft Blue", "Pearl White"] : ["Cream", "Nude"]; for (i = 0; i < 50; i++) out.push({ t: "gloss", c: c[i % 2] }); return out; }
  if (k !== "glass" && hasName(k)) out.push({ t: "jumbo", c: st.mix ? p.jumbo : k === "themed" ? "Clear" : kind(k) !== "Solid color" ? kind(k) : own.j || p.jumbo, key: "j" });
  n = k === "bouquet" ? +st.size : k === "glass" ? 4 : k === "room" ? 20 : 6;
  for (i = 0; i < n; i++) out.push({ t: k === "glass" ? "glass" : k === "room" ? "over" : "gloss", c: own[i] || p.c[i % 2], key: i });
  return out;
}
var memo = {};
function pack(list, cap) { // greedy packing around the first balloon, then scaled to the drawing area
  var P = [], angs = [], a, k, key = cap + list.map(function (b) { return b.t; }).join();
  if (memo[key]) return Object.assign(memo[key].map(function (p) { return { x: p.x, y: p.y, r: p.r, it: list[p.i], i: p.i }; }), { tall: memo[key].tall, wide: memo[key].wide });
  for (a = 0; a <= 180; a += 12) { angs.push(-90 - a); if (a && a < 180) angs.push(-90 + a); }
  list.forEach(function (it, i) {
    var r = TYPES[it.t].inch * 1.65;
    for (var d = 0; d < 900; d += 3) for (var j = 0; j < angs.length; j++) {
      var g = angs[j] * Math.PI / 180, x = Math.cos(g) * d * (list.length < 5 ? 1 : .82), y = Math.sin(g) * d;
      if (P.every(function (p) { return Math.hypot(p.x - x, p.y - y) > (p.r + r) * .82; })) { P.push({ x: x, y: y, r: r, it: it, i: i }); return; }
      if (!d) break;
    }
  });
  var lo = function (fn) { return Math.min.apply(null, P.map(fn)); }, hi = function (fn) { return Math.max.apply(null, P.map(fn)); };
  var x0 = lo(function (p) { return p.x - p.r; }), x1 = hi(function (p) { return p.x + p.r; }), y0 = lo(function (p) { return p.y - p.r; }), y1 = hi(function (p) { return p.y + p.r * 1.25; });
  k = Math.min(cap, 380 / (x1 - x0), 420 / (y1 - y0));
  P.forEach(function (p) { p.x = 200 + (p.x - (x0 + x1) / 2) * k; p.y = 430 - (y1 - p.y) * k; p.r *= k; });
  P.tall = (y1 - y0) / 3.3; P.wide = (x1 - x0) / 3.3; // inches
  memo[key] = P;
  return P;
}
function ceiling(list) { // floor to ceiling: rows under the ceiling, ribbons down to the floor, the name in the middle
  return list.map(function (it, i) {
    if (it.t === "jumbo") return { x: 200, y: 318, r: 84, it: it, i: i };
    var row = Math.floor((i - 1) / 5), col = (i - 1) % 5;
    return { x: 38 + col * 76 + (row % 2 ? 20 : 0), y: 44 + row * 46 + (col % 2) * 14, r: 37, it: it, i: i };
  });
}
function carriers(P) { // the words go on every jumbo, or on the lowest glass balloon
  var j = P.filter(function (p) { return p.it.t === "jumbo"; });
  return j.length ? j : P.filter(function (p) { return p.it.t === "glass"; }).sort(function (p, q) { return q.y - p.y; }).slice(0, 1);
}
// The lower cap keeps a bouquet of 5 smaller than a bouquet of 15.
function place(k) { var all = balloons(k); return k === "room" ? ceiling(all) : all.length ? pack(all, k === "bouquet" ? 2 : 2.8) : []; }
function worded(k) { return k === "reveal" ? [] : carriers(place(k)).map(function (p) { return p.it.c; }); } // colors of the balloons with words
function letters(k) { return st.ink || (worded(k).length ? ink(worded(k)[0]) : "Merlot"); }
function draw(k, live, dark) {
  var id = "g" + (++uid), box = k === "reveal", room = k === "room", kx = 200, ky = box ? 470 : 496, out = "<defs>" + gold(id) + "</defs>", i;
  var P = place(k), pen = INKS[letters(k)];
  if (!P.length) return '<svg viewBox="0 0 400 610" aria-hidden="true"><text x="200" y="300" text-anchor="middle" font-family="Bellefair" font-size="30" fill="' + (dark ? "#e3cbc1" : "#5d3d3d") + '">Your set appears here</text></svg>';
  var a = st.blank ? "" : st.name.trim() || (box ? "Boy or girl?" : "Sofia"), b = st.blank ? "" : typed() ? st.line2.trim() : box ? "" : "sweet sixteen";
  P.forEach(function (p) {
    out += room ? '<path d="M' + f(p.x) + " " + f(p.y + p.r) + "q" + (p.i % 2 ? 9 : -9) + " " + f((600 - p.y) * .3) + " 0 " + f((590 - p.y - p.r) * .6) + "t" + (p.i % 3 - 1) * 5 + " " + f((590 - p.y - p.r) * .4) + '" stroke="url(#' + id + ')" stroke-width="' + (p.it.t === "jumbo" ? 3 : 1.6) + '" fill="none"/>'
      : '<path d="M' + f(p.x) + " " + f(p.y + p.r * 1.2) + "Q" + f(kx + (p.x - kx) * .42) + " " + f(ky - 60) + " " + kx + " " + ky + '" stroke="' + (dark ? "#d9b670" : "#a47a30") + '" stroke-width="1.4" fill="none" opacity=".75"/>';
  });
  if (!box && !room && st.tails === "Gold ribbons") for (i = 0; i < 6; i++) { var e = (i - 2.5) * 15, l = 104 - Math.abs(i - 2.5) * 5 + i % 2 * 7; out += '<path d="M200 496q' + f(e + 13) + " " + f(l * .28) + " " + f(e * .6) + " " + f(l * .55) + "t" + f(e * .4) + " " + f(l * .42) + '" stroke="url(#' + id + ')" stroke-width="1.7" fill="none"/>'; }
  else if (!box && !room) for (i = 0; i < 11; i++) { var o = i - 5, len = 104 - Math.abs(o) * 5 + i % 2 * 7; out += '<path d="M200 496Q' + f(200 + o * 5.8) + " " + f(496 + len * .35) + " " + f(200 + o * 6.5) + " " + f(496 + len) + '" stroke="url(#' + id + ')" stroke-width="3" fill="none"/>'; }
  var front = carriers(P);
  function lettered(p) { return front.indexOf(p) > -1; }
  P.slice().sort(function (p, q) { return lettered(p) - lettered(q) || p.y - q.y; }).forEach(function (p, n) {
    var t = p.it.t, c = COLORS[p.it.c], tap = live && !box && !!COLORS[p.it.c], g;
    if (t === "jumbo") g = (c ? orb(p.x, p.y, p.r, c) : clear(p.x, p.y, p.r) + (p.it.c === FILLS[1] ? petals(p.x, p.y, p.r) : "") + glow(p.x, p.y, p.r)) + (k === "themed" && MOTIFS[st.theme] ? motif(st.theme, p) : "");
    else if (t === "over") g = orb(p.x, p.y, p.r, c);
    else if (t === "glass") g = balloon(p.x, p.y, p.r * .84, c) + '<path d="' + skin(p.x, p.y, p.r) + '" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".9" stroke-width="1.6"/>' + shine(p.x, p.y, p.r, .7);
    else g = balloon(p.x, p.y, p.r, c);
    if (lettered(p)) g += words(p.x, p.y - (k === "themed" ? p.r * .2 : 0), p.r * (t === "glass" ? .8 : 1), a, b, pen);
    out += '<g class="b" style="--i:' + n + '"' + (tap ? ' role="button" data-i="' + p.i + '" tabindex="-1" aria-label="Balloon ' + (p.i + 1) + ", " + p.it.c + '. Change color"' : "") + ">" + g + (tap ? ring(p.x, p.y, p.r) : "") + "</g>";
  });
  if (box) out += '<path d="M82 474h236v122H82z" fill="#fbf6f0"/><path d="M200 474h118v122H200z" fill="#f1e6dc"/><path d="M74 462h252v16H74z" fill="#fffdfa"/><g fill="none" stroke="url(#' + id + ')" stroke-width="7" stroke-linejoin="round"><path d="M200 466C170 432 134 444 148 462C158 476 184 474 200 466Z"/><path d="M200 466C230 432 266 444 252 462C242 476 216 474 200 466Z"/><path d="M196 468l-20 34M204 468l20 34"/></g>' + text(200, b ? 545 : 556, a, 40, 205, "Pinyon Script", INKS.Merlot) + text(200, 576, b, 17, 190, "Bellefair", INKS.Merlot);
  else if (!room) out += '<path d="M190 492h20v8h-20z" fill="url(#' + id + ')"/>';
  if (live && !dark && k === "signature") {
    var big = front[0], x = 412, y0 = big.y - big.r, y1 = big.y + big.r;
    out += '<g fill="none" stroke="#32151a" stroke-width="1.2"><path d="M' + (x - 6) + " " + f(y0) + "h12M" + (x - 6) + " " + f(y1) + "h12M" + x + " " + f(y0) + "V" + f(y1) + '"/></g><text x="' + (x + 10) + '" y="' + f(big.y + 6) + '" class="inch" fill="#32151a">24 in</text>';
  }
  return '<svg viewBox="0 0 400 610"' + (live ? ' role="group" aria-label="Drawing of the ' + SETS[k].name + '"' : ' aria-hidden="true"') + ">" + out + "</svg>";
}
function motif(k, p) { var z = p.r * .72 / 100; return '<g transform="translate(' + f(p.x - p.r * .36) + " " + f(p.y + p.r * .5) + ") scale(" + z.toFixed(3) + ')">' + MOTIFS[k] + "</g>"; }
function ink(c) { return COLORS[c] && contrast(INKS.Merlot, COLORS[c]) < 3.2 ? "White" : "Merlot"; }

// ---- price and message ----
function real(k) { return SETS[k].price && (k !== "themed" || st.theme === "Mermaid") && (k !== "signature" || kind(k) === "Solid color"); }
function note(k) {
  if (k === "own") return "I'll tell you the price in the chat.";
  if (k === "themed") return "$163 is the price of the mermaid set." + (real(k) ? "" : " I'll tell you the price for this theme in the chat.");
  if (k === "signature" && !real(k)) return "With a clear balloon, I'll confirm the price in the chat.";
  return real(k) ? "" : "I'll tell you the price in the chat.";
}
function price(k) { return real(k) ? "$" + SETS[k].price : "Price by message"; }
function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function colors(list) { return list.map(function (b) { return b.c; }).filter(function (c, i, a) { return a.indexOf(c) === i; }); }
function groups() { // the own set as rows: [{t, c, q}]
  return st.own.reduce(function (a, b) { var g = a.filter(function (x) { return x.t === b.t && x.c === b.c; })[0]; if (g) g.q++; else a.push({ t: b.t, c: b.c, q: 1 }); return a; }, []);
}
function message() {
  var k = st.set, s = SETS[k], all = balloons(k), big = all.filter(function (b) { return b.t === "jumbo"; })[0], rest = all.filter(function (b) { return b.t !== "jumbo"; }), box = k === "reveal", m = ["Hi! I'd like to order:", ""];
  var a = st.name.trim(), b = st.line2.trim(), d = $("date").value;
  m.push("Set: " + (k === "own" ? "my own set, " + all.length + (all.length === 1 ? " balloon" : " balloons") : s.name + (k === "bouquet" ? " of " + st.size : "")));
  if (k === "own") groups().forEach(function (g) { m.push(g.q + " x " + TYPES[g.t].name + ", " + g.c); });
  if (hasName(k)) { m.push((box ? "Words on the box: " : all.filter(function (x) { return x.t === "jumbo"; }).length > 1 ? "Name or message on both jumbos: " : "Name or message: ") + (a || (box ? "(add your words)" : "(add a name or message)"))); if (b) m.push("Second line: " + b); if (!box) m.push("Lettering: " + letters(k)); }
  else if (k === "own" && typed()) m.push("Name or message: " + [a, b].filter(Boolean).join(" / ") + " (not on a balloon yet)");
  if (k === "themed") m.push("Theme: " + (st.theme === "Something else" ? $("other").value.trim() || "(add the theme)" : st.theme));
  if (box) m.push("Color inside: " + (st.inside === "A friend will tell you" ? "a friend will tell you" : st.inside.toLowerCase()));
  else if (k !== "own") {
    var each = colors(rest).map(function (c) { return rest.filter(function (x) { return x.c === c; }).length + " " + c; }).join(", ");
    if (!s.price) m.push("Colors: " + each);
    else if (rest.some(function (x) { return (st.over[k] || {})[x.key]; })) m.push("Colors as I set them in the drawing: " + each + " (the drawing is an example)");
    else m.push("Colors: " + colors(rest).join(", "));
    if (big) m.push("Balloon with the name: " + (COLORS[big.c] ? big.c : big.c.toLowerCase()));
  }
  if (!box) m.push("Tails: " + (k === "room" ? "Gold ribbons" : st.tails).toLowerCase());
  m.push("", st.way === "Pickup" ? "Pickup in Studio City" : "Delivery to: " + ($("place").value.trim() || "(add the address or ZIP)"));
  m.push("Date: " + (d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }) : "(add a date)"));
  if ($("note").value.trim()) m.push("Notes: " + $("note").value.trim());
  m.push("");
  if (real(k)) m.push("Price on the site: " + price(k));
  m.push(real(k) ? "Can you confirm the price and the date?" : "Can you tell me the price and confirm the date?");
  return m.join("\n");
}

// ---- controls ----
function mixed() { return '<svg viewBox="0 0 100 90" aria-hidden="true">' + balloon(20, 48, 17, COLORS["Deep Merlot"]) + balloon(82, 50, 15, COLORS["Soft Blue"]) + orb(50, 36, 30, COLORS.Cream) + balloon(66, 66, 13, COLORS["Dusk Pink"]) + "</svg>"; }
function radios(id, opts, inner) {
  $(id).innerHTML = opts.map(function (o) { return '<label><input type="radio" name="' + id + '" value="' + esc(o) + '">' + (inner ? inner(o) : "<span>" + esc(o) + "</span>") + "</label>"; }).join("");
  $(id).addEventListener("change", function (e) {
    if (id === "kind") st.kind[st.set] = e.target.value; else st[id === "sets" ? "set" : id] = e.target.value;
    if (id === "cur") { $("curName").textContent = st.cur; drawAdds(); return; }
    if (id === "pal") st.over = {};
    if (id !== "way" && id !== "ink" && id !== "tails") spot = 0;
    paint(id === "sets" || id === "size" || id === "named"); clearErrors();
  });
}
radios("sets", Object.keys(SETS), function (k) { return '<span class="pic"' + (k === "own" ? ">" + mixed() : ' data-k="' + k + '">') + '</span><span class="t"><strong>' + SETS[k].name + "</strong>" + (k === "own" ? "<small>Choose each balloon</small>" : "") + '<span data-p="' + k + '"></span></span>'; });
radios("size", ["5", "7", "10", "15"]); radios("named", ["No", "Yes"]); radios("theme", ["Mermaid", "Ballet", "Trucks", "Something else"]);
radios("inside", ["Pink", "Blue", "A friend will tell you"]); radios("kind", ["Solid color"].concat(FILLS)); radios("ink", Object.keys(INKS)); radios("tails", ["Gold metallic tails", "Gold ribbons"]);
radios("way", ["Pickup", "Delivery"], function (w) { return "<span><strong>" + w + "</strong>" + (w === "Pickup" ? "Free, in Studio City. We agree on the time in the chat." : "Across Los Angeles, for a fee. I'll tell you the fee for your address in the chat.") + "</span>"; });
radios("cur", Object.keys(COLORS), function (c) { return '<span title="' + c + '" style="background:' + COLORS[c] + '"></span><span class="vh">' + c + "</span>"; });
radios("pal", Object.keys(PALS), function (n) { var p = PALS[n]; return '<svg viewBox="0 0 66 34" aria-hidden="true">' + [p.c[0], p.jumbo, p.c[1]].map(function (c, i) { return '<circle cx="' + (17 + i * 16) + '" cy="17" r="15.5" fill="' + COLORS[c] + '" stroke="#8d6660" stroke-width=".8"/>'; }).join("") + "</svg><span>" + n + "</span>"; });

function fail(id, t) { $(id + "E").textContent = t; if (t && id !== "own") $(id).setAttribute("aria-invalid", "true"); else $(id).removeAttribute("aria-invalid"); return t ? $(id) : null; }
function clearErrors() { ["own", "name", "other", "date", "place"].forEach(function (i) { fail(i, ""); }); $("status").textContent = ""; }
function check() {
  var d = $("date").value;
  return [
    fail("own", st.set === "own" && !st.own.length ? "Add at least one balloon first." : "") && $("adds").firstChild,
    fail("name", hasName(st.set) && !st.name.trim() ? "Type the name or a message." : ""),
    fail("other", st.set === "themed" && st.theme === "Something else" && !$("other").value.trim() ? "Type the theme." : ""),
    fail("place", st.way === "Delivery" && !$("place").value.trim() ? "Add the address or ZIP." : ""),
    fail("date", !d ? "Choose the date." : d < iso(new Date()) ? "This date has passed. Choose another." : "")
  ].filter(Boolean)[0];
}
function copy(e) { // synchronous on purpose: the same tap must still be allowed to open Instagram
  var bad = check(), sel = getSelection(), r = document.createRange(), ok = false;
  if (bad) { e.preventDefault(); $("status").textContent = "Something is missing. Please check the field marked in red."; bad.focus({ preventScroll: true }); bad.scrollIntoView({ block: "center" }); return; }
  r.selectNodeContents($("msg")); sel.removeAllRanges(); sel.addRange(r);
  document.addEventListener("copy", function (ev) { ev.clipboardData.setData("text/plain", message()); ev.preventDefault(); }, { once: true });
  try { ok = document.execCommand("copy"); } catch (x) {}
  if (ok) sel.removeAllRanges(); else e.preventDefault();
  $("status").textContent = ok ? "Copied. Paste it into the chat." : "The message is selected. Copy it, then open Instagram.";
}
$("send").addEventListener("click", copy); $("copy").addEventListener("click", copy);
$("build").addEventListener("submit", function (e) { e.preventDefault(); });

// ---- tap a balloon to change its color ----
var LIST = Object.keys(COLORS);
function recolor(i, el) {
  var b = balloons(st.set)[i], c = LIST[(LIST.indexOf(b.c) + 1) % LIST.length];
  if (st.set === "own") st.own[i].c = c; else (st.over[st.set] = st.over[st.set] || {})[b.key] = c;
  spot = i; paint(); el.querySelector('[data-i="' + i + '"]').focus({ preventScroll: true });
}
[$("hero"), $("art")].forEach(function (el) {
  el.addEventListener("click", function (e) { var g = e.target.closest("[data-i]"); if (g) recolor(+g.dataset.i, el); });
  el.addEventListener("keydown", function (e) {
    var g = e.target.closest("[data-i]"); if (!g) return;
    var all = [].slice.call(el.querySelectorAll("[data-i]")).sort(function (a, b) { return a.dataset.i - b.dataset.i; }), at = all.indexOf(g), step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); recolor(+g.dataset.i, el); }
    else if (step) { e.preventDefault(); var to = all[(at + step + all.length) % all.length]; g.tabIndex = -1; to.tabIndex = 0; spot = +to.dataset.i; to.focus(); }
  });
});

// ---- build your own ----
function add(t, c) {
  var T = TYPES[t], i = st.own.length;
  if (T.max && st.own.filter(function (b) { return b.t === t; }).length >= T.max) return say("You can add up to " + T.max + " jumbo balloons.");
  if (i >= MAX) return say("You can add up to " + MAX + " balloons here. If you need more, write it in the notes.");
  while (i && TYPES[st.own[i - 1].t].order > T.order) i--;
  st.own.splice(i, 0, { t: t, c: c }); changed(T.name + ", " + c + " added.");
}
function changed(t) { spot = 0; fail("own", ""); fail("name", ""); $("status").textContent = ""; paint(); say(t + " Balloons in your set: " + st.own.length + "."); }
function say(t) { $("addNote").textContent = t; }
Object.keys(TYPES).forEach(function (t) { var b = document.createElement("button"); b.type = "button"; b.dataset.t = t; b.onclick = function () { add(t, st.cur); }; $("adds").appendChild(b); });
function drawAdds() {
  [].forEach.call($("adds").children, function (b) {
    var t = b.dataset.t, r = TYPES[t].inch * .58, c = COLORS[st.cur];
    b.innerHTML = '<svg viewBox="0 0 30 40" aria-hidden="true">' + (t === "glass" ? balloon(15, 17, r * .8, c) + '<path d="' + skin(15, 17, r) + '" fill="none" stroke="#a5827a"/>' : t === "gloss" ? balloon(15, 17, r, c) : orb(15, 17, r, c)) + "</svg><span>" + TYPES[t].name + "<small>" + TYPES[t].sub + "</small></span>";
  });
}
function drawLines() {
  var ul = $("lines"), act = document.activeElement, keep = ul.contains(act) && act.dataset.a; ul.innerHTML = "";
  groups().forEach(function (g, i) {
    var li = document.createElement("li"), nm = g.c + " " + TYPES[g.t].name, mine = function (b) { return b.t === g.t && b.c === g.c; };
    li.innerHTML = "<div><span>" + TYPES[g.t].name + '</span><select data-a="c' + i + '" aria-label="Color of ' + nm + '">' + (g.t === "jumbo" ? FILLS : []).concat(LIST).map(function (c) { return "<option" + (c === g.c ? " selected" : "") + ">" + c + "</option>"; }).join("") + '</select></div><div class="count"><button type="button" data-a="m' + i + '" aria-label="Remove one ' + nm + '">&minus;</button><output>' + g.q + '</output><button type="button" data-a="p' + i + '" aria-label="Add one ' + nm + '">+</button></div>';
    li.querySelector("select").onchange = function () { var c = this.value; st.own.forEach(function (b) { if (mine(b)) b.c = c; }); changed(TYPES[g.t].name + " is now " + c + "."); };
    var bs = li.querySelectorAll("button");
    bs[0].onclick = function () { st.own.splice(st.own.map(mine).lastIndexOf(true), 1); changed(nm + " removed."); };
    bs[1].onclick = function () { add(g.t, g.c); };
    ul.appendChild(li);
  });
  if (keep) (ul.querySelector('[data-a="' + keep + '"]') || ul.querySelector("li:last-child [data-a^=m]") || $("adds").firstChild).focus({ preventScroll: true }); // the rows are rebuilt, focus stays
}
function own() {
  var n = st.own.length, P = place("own");
  drawAdds(); drawLines(); $("curName").textContent = st.cur; $("empty").hidden = n > 0; $("mCount").textContent = n;
  // Cluster in inches, x0.7 because real bouquets overlap front to back, plus 30 inches of tails.
  $("mTall").textContent = n ? f((P.tall * .7 + 30) / 12) + " ft" : "0 ft";
  $("mCar").textContent = !n ? "Any car" : n <= 7 && P.wide < 40 ? "Sedan" : n <= 15 ? "SUV" : "Van";
}

// ---- paint ----
function paint(rise) {
  var k = st.set, s = SETS[k], p = PALS[palName(k)], root = document.documentElement.style, bad = worded(k).some(function (c) { return contrast(INKS[letters(k)], COLORS[c] || "#f6e9e2") < 2; });
  $("own").hidden = k !== "own"; if (k === "own") own(); document.querySelector(".opts").classList.toggle("mine", k === "own");
  root.setProperty("--wall", p.wall); root.setProperty("--floor", p.floor);
  ["set", "size", "named", "theme", "inside", "kind", "way", "pal", "ink", "tails", "cur"].forEach(function (n) { [].forEach.call($(n === "set" ? "sets" : n).querySelectorAll("input"), function (i) { i.checked = i.value === (n === "pal" ? palName(k) : n === "named" ? named() : n === "kind" ? kind(k) : n === "ink" ? letters(k) : st[n]); }); });
  [].forEach.call(document.querySelectorAll("[data-for]"), function (el) { el.hidden = el.dataset.for !== k; });
  $("palRow").hidden = k === "reveal" || k === "own"; $("inkRow").hidden = k === "reveal" || !hasName(k); $("tailsRow").hidden = k === "reveal" || k === "room"; $("kindRow").hidden = !(k === "signature" || k === "room" || k === "bouquet" && hasName(k));
  $("otherRow").hidden = !(k === "themed" && st.theme === "Something else"); $("placeRow").hidden = st.way !== "Delivery";
  $("s3t").textContent = k === "own" ? "Build your own" : "Choose the colors";
  $("aboutText").textContent = s.text;
  [].forEach.call(document.querySelectorAll("[data-name]"), function (el) { el.textContent = k === "own" ? "My own set" : s.name + (k === "bouquet" ? " of " + st.size : ""); });
  [].forEach.call(document.querySelectorAll("[data-price]"), function (el) { el.textContent = real(k) ? price(k) : "Price by message"; });
  $("inkNote").textContent = bad ? letters(k) + " is hard to read on this balloon. Try another lettering color." : "";
  [].forEach.call(document.querySelectorAll("[data-note]"), function (el) { var t = note(k); if (el.textContent !== t) el.textContent = t; });
  $("kindNote").hidden = k !== "signature"; lostName();
  [].forEach.call(document.querySelectorAll("[data-p]"), function (el) { el.textContent = price(el.dataset.p); });
  drawAll();
  [$("hero"), $("art")].forEach(function (el) { el.classList.toggle("up", !!rise); });
  write();
}
function lostName() { // a typed name is never dropped without telling the customer
  var k = st.set, t = "“" + (st.name.trim() || st.line2.trim()) + "”";
  $("nameNote").textContent = !typed() || hasName(k) ? "" : k === "own" ? t + " has no balloon yet. Add a Signature Jumbo or a Glass balloon for it." : t + " will not be on this bouquet.";
}
var wide = matchMedia("(min-width:1080px)");
function drawAll() {
  var on = wide.matches ? $("hero") : $("art"); // the drawing people can tap: the card on a wide screen, the pinned one on a phone
  $("hero").innerHTML = draw(st.set, wide.matches, true); fit($("hero"));
  $("art").innerHTML = wide.matches ? "" : draw(st.set, true); fit($("art"));
  var tap = on.querySelector('[data-i="' + spot + '"]') || on.querySelector("[data-i]"); if (tap) tap.setAttribute("tabindex", "0");
  [].forEach.call(document.querySelectorAll("[data-k]"), function (el) { el.innerHTML = draw(el.dataset.k); fit(el); });
}
function write() { $("msg").textContent = message(); }
["name", "line2"].forEach(function (i) { $(i).addEventListener("input", function () { st[i] = this.value; fail("name", ""); $("status").textContent = ""; [$("hero"), $("art")].forEach(function (el) { el.classList.remove("up"); }); if (st.set === "bouquet") paint(); else { lostName(); drawAll(); write(); } }); });
["other", "date", "place", "note"].forEach(function (i) { $(i).addEventListener("input", function () { if (i !== "note") fail(i, ""); $("status").textContent = ""; write(); }); });
$("date").min = iso(new Date());
[].forEach.call(document.querySelectorAll("[data-start]"), function (a) { a.addEventListener("click", function (e) { e.preventDefault(); $("name").focus({ preventScroll: true }); document.querySelector(".words").scrollIntoView(); }); });
wide.addEventListener("change", function () { drawAll(); });

function hotel() {
  var s = '<path d="M0 0h820v500H0z" fill="#e6d5c3"/><path d="M0 0h820v34H0z" fill="#f4eae0"/><path d="M0 34h820v5H0z" fill="#cfb9a4"/><g fill="none" stroke="#d3bfab" stroke-width="3"><path d="M236 66h110v330H236zM366 66h250v330H366zM636 66h150v330H636z"/></g>' +
    '<path d="M0 39h150q-14 200 0 400H0z" fill="#b9a48f"/><path d="M30 39q-10 200 0 400M66 39q-10 200 0 400M102 39q-10 200 0 400" fill="none" stroke="#a48e79" stroke-width="5"/><path d="M0 432h820v68H0z" fill="#8d6f5c"/>' +
    '<circle cx="738" cy="262" r="92" fill="#fff3d4" opacity=".45"/><path d="M706 224h64l14 58h-92z" fill="#fff1cf"/><path d="M734 282h8v50h-8z" fill="#a47a30"/><path d="M694 332h92v104h-92z" fill="#4a3231"/>' +
    '<path d="M318 262q172-46 344 0v150H318z" fill="#cdb298"/><path d="M304 348h372v96H304z" fill="#fffdfb"/><path d="M304 392h372v60H304z" fill="#efe3d8"/><rect x="340" y="306" width="136" height="54" rx="18" fill="#fff" stroke="#e6d5c3"/><rect x="504" y="306" width="136" height="54" rx="18" fill="#fff" stroke="#e6d5c3"/>';
  [[286, "Blush"], [338, "Nude"], [392, "Blush"], [446, "Cream"], [500, "Nude"], [554, "Blush"], [608, "Nude"], [662, "Blush"]].forEach(function (b, i) {
    var y = 62 + (i % 3) * 16; s += '<path d="M' + b[0] + " " + (y + 38) + "q8 60 0 " + (90 + i % 4 * 18) + "t" + (i % 2 ? 6 : -6) + " " + (76 + i % 3 * 20) + '" fill="none" stroke="#c39a4b" stroke-width="2.2"/>' + balloon(b[0], y, 33, COLORS[b[1]]);
  });
  [[372, 372, 21, "Blush"], [426, 384, 18, "Nude"], [566, 376, 22, "Blush"], [618, 390, 17, "Cream"]].forEach(function (b) { s += balloon(b[0], b[1], b[2], COLORS[b[3]]); });
  return s + '<path d="M196 292q-10 70 4 120t-6 60M200 292q10 60-2 110t8 66" fill="none" stroke="#f8f5ef" stroke-width="6"/>' + orb(198, 214, 82, COLORS["Pearl White"]) + words(198, 214, 82, "Grace", "happy birthday", INKS.Merlot);
}
function sample(k, o) { var keep = st, s; st = Object.assign({}, st, { over: {}, name: "", line2: "", named: "No", kind: {}, ink: "", tails: "Gold metallic tails" }, o); s = draw(k); st = keep; return s; }
function tree() {
  var s = '<path d="M-600 446h1600v54H-600z" fill="#3a131a"/><path d="M184 420h32v44h-32z" fill="#5b3a2a"/>', reds = ["#a3202f", "#8a2a3d", "#b8323c"], n = 0;
  [[330, 150, 112], [240, 122, 104], [150, 92, 100], [66, 60, 96]].forEach(function (t, i) { s += '<path d="M200 ' + (t[0] - 20) + "L" + (200 + t[1]) + " " + (t[0] + t[2]) + "Q200 " + (t[0] + t[2] + 24) + " " + (200 - t[1]) + " " + (t[0] + t[2]) + 'Z" fill="' + ["#2f4a3b", "#365443", "#3d5d4a", "#456852"][i] + '"/>'; });
  [[126, [0]], [186, [-34, 32]], [252, [-62, 0, 60]], [322, [-88, -30, 30, 88]], [396, [-112, -56, 0, 56, 112]]].forEach(function (row) { row[1].forEach(function (x) { s += balloon(200 + x, row[0], 20, reds[n++ % 3]); }); });
  [[166, 0], [220, 0], [288, -31], [288, 31], [360, -60], [360, 0], [360, 60]].forEach(function (b) { s += '<g transform="translate(' + (200 + b[1]) + " " + b[0] + ')" fill="none" stroke="#e0455a" stroke-width="2.6" stroke-linejoin="round"><path d="M0 0C-8-9-17-7-14 0C-12 5-5 4 0 0C8-9 17-7 14 0C12 5 5 4 0 0M0 0l-6 12M0 0l6 12"/></g>'; });
  return s + '<path d="M200 22l6 14 15 1-12 10 4 15-13-8-13 8 4-15-12-10 15-1z" fill="#f0d596"/>';
}
var POSTS = {
  flowers: function () { return sample("signature", { pal: "Nude and cream", kind: { signature: "Clear with dried hydrangeas" }, blank: true }); },
  trucks: function () { return sample("themed", { mix: { c: ["Pearl White", "Soft Blue"], jumbo: "Soft Blue" }, theme: "Trucks", name: "Leo", line2: "is three" }); },
  reveal: function () { return sample("reveal", { inside: "Blue" }); },
  bouquets: function () { return sample("bouquet", { mix: { c: ["Blush", "Nude"] }, size: "15" }); },
  tree: function () { return '<svg viewBox="0 0 400 480" aria-hidden="true">' + tree() + "</svg>"; }
};
function room() {
  [].forEach.call(document.querySelectorAll("[data-post]"), function (el) { el.innerHTML = POSTS[el.dataset.post](); fit(el); });
  $("hotel").innerHTML = '<svg viewBox="0 0 820 500" preserveAspectRatio="xMinYMid slice" aria-hidden="true">' + hotel() + "</svg>"; fit($("hotel"));
}
["name", "line2", "other", "place", "note"].forEach(function (i) { $(i).value = ""; }); $("date").value = "";
paint(true); room();
if (document.fonts) { document.fonts.ready.then(function () { drawAll(); room(); }); document.fonts.addEventListener("loadingdone", function () { drawAll(); room(); }); }
})();
