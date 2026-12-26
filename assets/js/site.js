/* BTAG Corporation — scripts du site (menu, profil de course, rapport). */
{
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- Menu mobile ---------- */
const burger = $("burger"), nav = $("nav");
if (burger && nav) burger.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});

/* ---------- Profil de course façon cours de bourse ---------- */
// Profil simplifié et indicatif (km, altitude en m), Saint-Étienne → Lyon.
const PROFILE = [[0.0,520],[2.9,590],[5.9,700],[8.8,780],[11.7,820],[14.6,870],[17.6,830],[20.5,880],[23.4,900],[26.3,800],[29.3,840],[32.2,760],[35.1,790],[38.0,700],[41.0,740],[43.9,640],[46.8,690],[49.8,590],[52.7,620],[55.6,520],[58.5,560],[61.5,470],[64.4,430],[67.3,380],[70.2,330],[73.2,290],[76.1,230],[78.0,190],[80.0,170]];
const TEAM_KM = [{k:33.2,l:"B"},{k:34.4,l:"T"},{k:35.6,l:"A"},{k:36.8,l:"G"}];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const drawProfile = svg => {
  const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
  const m = {l: 0, r: W < 600 ? 0 : 54, t: 40, b: 34};
  const x = k => m.l + (W - m.l - m.r) * k / 80;
  const y = a => m.t + (H - m.t - m.b) * (1 - (a - 100) / 900);
  const alt = k => { for (let i = 1; i < PROFILE.length; i++) { const [k1,a1] = PROFILE[i-1], [k2,a2] = PROFILE[i]; if (k <= k2) return a1 + (a2 - a1) * (k - k1) / (k2 - k1); } return 170; };
  // courbe lissée
  const pts = PROFILE.map(([k,a]) => [x(k), y(a)]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) { const [x0,y0] = pts[i-1], [x1,y1] = pts[i], cx = (x0 + x1) / 2; d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`; }
  let g = `<defs>
    <linearGradient id="pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7cff" stop-opacity=".32"/><stop offset="1" stop-color="#4f7cff" stop-opacity="0"/></linearGradient>
    <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2443"/><stop offset="1" stop-color="#0a0d16"/></linearGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".9"/><stop offset=".25" stop-color="#86a8ff" stop-opacity=".45"/><stop offset="1" stop-color="#4f7cff" stop-opacity="0"/></radialGradient>
  </defs>`;
  // étoiles
  seed = 7;
  for (let i = 0; i < Math.round(W / 9); i++) g += `<circle cx="${(rnd()*W).toFixed(1)}" cy="${(rnd()*(H*.45)).toFixed(1)}" r="${(rnd()*1.1+.3).toFixed(2)}" fill="#fff" opacity="${(rnd()*.5+.15).toFixed(2)}"/>`;
  // collines lointaines
  const ridge = (off, amp, f) => { let p = `M0,${H}`; for (let i = 0; i <= 40; i++) { const xx = W * i / 40; p += ` L${xx.toFixed(1)},${(y(alt(80*i/40)) - off + Math.sin(i*f)*amp).toFixed(1)}`; } return p + ` L${W},${H} Z`; };
  g += `<path d="${ridge(90, 22, 1.3)}" fill="#141b31" opacity=".8"/><path d="${ridge(45, 14, 2.1)}" fill="#111729"/>`;
  // grille d'altitude façon graphique boursier
  [300, 600, 900].forEach(a => {
    g += `<line x1="0" x2="${W - m.r}" y1="${y(a)}" y2="${y(a)}" stroke="#fff" stroke-opacity=".08" stroke-dasharray="3 6"/>`;
    if (m.r) g += `<text x="${W - m.r + 8}" y="${y(a) + 4}" font-size="13" fill="#9aa3bd">${a} m</text>`;
  });
  g += `<path d="${d} L${x(80)},${H - m.b} L${x(0)},${H - m.b} Z" fill="url(#pf)"/>`;
  g += `<path d="${d}" fill="none" stroke="#86a8ff" stroke-width="2" stroke-opacity=".75"/>`;
  // les autres frontales le long du tracé
  seed = 11;
  for (let k = 0.6; k < 79.5; k += 0.55 + rnd()*0.9) {
    if (k > 32 && k < 38) continue;
    const yy = y(alt(k)) - 3 - rnd()*4;
    g += `<circle class="lamp" style="animation-delay:${(rnd()*3).toFixed(2)}s" cx="${x(k).toFixed(1)}" cy="${yy.toFixed(1)}" r="${(1.3 + rnd()*.9).toFixed(2)}" fill="#dce6ff" opacity="${(.45 + rnd()*.4).toFixed(2)}"/>`;
  }
  // nos quatre frontales
  TEAM_KM.forEach((t, i) => {
    const cx = x(t.k), cy = y(alt(t.k)) - 6;
    g += `<circle cx="${cx}" cy="${cy}" r="${W < 600 ? 16 : 24}" fill="url(#halo)"/><circle cx="${cx}" cy="${cy}" r="3.6" fill="#fff"/>`;
    const ly = cy - (W < 600 ? 22 : 34) - (i % 2) * 18;
    g += `<line x1="${cx}" x2="${cx}" y1="${cy - 6}" y2="${ly + 6}" stroke="#cfe0ff" stroke-opacity=".5"/>`;
    g += `<text x="${cx}" y="${ly}" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="900" font-size="${W < 600 ? 14 : 17}" fill="#fff">${t.l}</text>`;
  });
  // repères
  [[0,"Saint-Étienne","start"],[80,"Lyon","end"]].forEach(([k,l,a]) => {
    g += `<text x="${x(k) + (a === "start" ? 2 : -2)}" y="${H - 10}" text-anchor="${a}" font-size="14" font-weight="600" fill="#eef1f8">${l}</text>`;
  });
  [20, 40, 60].forEach(k => g += `<text x="${x(k)}" y="${H - 10}" text-anchor="middle" font-size="13" fill="#9aa3bd">km ${k}</text>`);
  svg.innerHTML = g;
};
const prof = $("profile");
if (prof) { const roProfile = new ResizeObserver(() => drawProfile(prof)); roProfile.observe(prof); }

/* ---------- Rapport de performance ---------- */
const NAMES = {"baptiste-gosset":"Baptiste Gosset","thibault-fouquet":"Thibault Fouquet","arthur-plauche":"Arthur Plauche","georges-etienne-florentin":"Georges-Étienne Florentin"};
const PHASES = [
  {n:"Bilan",c:"#7f8aa6",w:3,a:22,b:28},{n:"Fondations",c:"#5b7cff",w:13,a:30,b:50},{n:"Terrain",c:"#3fb6c2",w:13,a:45,b:65},
  {n:"Volume",c:"#e7c35a",w:13,a:55,b:80},{n:"Nuit",c:"#ef7a5a",w:7,a:65,b:85},{n:"Affûtage",c:"#c9d3ee",w:2,a:45,b:30}];
const WEEKS = []; { let wi = 0;
  PHASES.forEach((p, pi) => { for (let i = 0; i < p.w; i++) { wi++; let v = p.w > 1 ? p.a + (p.b - p.a) * i / (p.w - 1) : p.a; if (pi > 0 && pi < 5 && wi % 4 === 0) v *= .7; WEEKS.push({w: wi, v: Math.round(v), c: p.c}); } });
  WEEKS.push({w: 52, v: 80, c: "#ffffff", race: true}); }
const START = new Date(2026, 10, 30);
const MOIS = ["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const D = window.BTAG_KPI || {associes:{}, semaines:{}};

const drawChart = svg => {
  const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
  const m = {l: 34, r: 8, t: 26, b: 34}, max = 90, iw = W - m.l - m.r, ih = H - m.t - m.b, bw = iw / WEEKS.length;
  const y = v => m.t + ih - ih * v / max;
  let g = "";
  [0, 30, 60, 90].forEach(v => g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#fff" stroke-opacity=".08"/><text x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end" font-size="13" fill="#9aa3bd">${v}</text>`);
  WEEKS.forEach((wk, i) => {
    const bx = m.l + i * bw + bw * .15, h = ih * wk.v / max;
    g += `<rect x="${bx.toFixed(1)}" y="${(m.t + ih - h).toFixed(1)}" width="${(bw * .7).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${wk.c}" opacity="${wk.race ? 1 : .55}"><title>Semaine ${wk.w} : ${wk.v} km prévus</title></rect>`;
  });
  let last = -1;
  WEEKS.forEach((wk, i) => { const d = new Date(START); d.setDate(d.getDate() + i * 7); const mo = d.getMonth();
    if (mo !== last && (W > 640 || mo % 2 === 0)) { g += `<text x="${m.l + i * bw}" y="${H - 10}" font-size="13" fill="#9aa3bd">${MOIS[mo]}</text>`; } last = mo; });
  const lastBar = WEEKS[WEEKS.length - 1];
  g += `<text x="${m.l + (WEEKS.length - .5) * bw}" y="${y(lastBar.v) - 8}" text-anchor="end" font-size="13" font-weight="700" fill="#fff">SaintéLyon · 80 km</text>`;
  const act = Object.entries(D.semaines || {}).map(([w, v]) => [+w, +v]).filter(([w, v]) => w >= 1 && w <= 52 && isFinite(v)).sort((a, b) => a[0] - b[0]);
  if (act.length) {
    const px = w => m.l + (w - .5) * bw;
    g += `<polyline points="${act.map(([w, v]) => `${px(w)},${y(v)}`).join(" ")}" fill="none" stroke="#fff" stroke-width="2"/>`;
    act.forEach(([w, v]) => g += `<circle cx="${px(w)}" cy="${y(v)}" r="4" fill="#fff"><title>Semaine ${w} : ${v} km courus</title></circle>`);
  } else {
    g += `<text x="${m.l + 12}" y="${m.t + 10}" font-size="14" fill="#cfe0ff">Réalisé : premiers points ${esc(D.premierRapport || "fin mars 2027")}</text>`;
  }
  svg.innerHTML = g;
};
const chart = $("chart");
if (chart) {
  const roChart = new ResizeObserver(() => drawChart(chart)); roChart.observe(chart);
  $("chart-legend").innerHTML = PHASES.map(p => `<span><i style="display:inline-block;width:12px;height:12px;border-radius:2px;background:${p.c};margin-right:6px;vertical-align:-1px"></i>${p.n}</span>`).join("") + `<span>● Réalisé (moyenne de l’équipe)</span>`;
}

const fmt = v => v == null ? "—" : Number(v).toLocaleString("fr-FR");
const team = $("team-kpis");
if (team) {
  const A = Object.values(D.associes || {});
  const sum = k => A.some(a => a[k] != null) ? A.reduce((s, a) => s + (+a[k] || 0), 0) : null;
  const tiles = [["km", "km", "courus par l’équipe depuis le début du plan"], ["dplus", "m", "de dénivelé positif cumulé"], ["nuit", "", "sorties de nuit, à quatre"], ["douleur", "j", "de douleur au-delà de 3 jours (objectif : 0)"]];
  const published = A.some(a => Object.values(a).some(v => v != null));
  const budget = WEEKS.filter(w => !w.race).reduce((s, w) => s + w.v, 0), peak = Math.max(...WEEKS.filter(w => !w.race).map(w => w.v));
  const light = WEEKS.filter((w, i) => i >= 3 && i < 49 && w.w % 4 === 0).length;
  const plan = [[budget, "km", "prévus par associé sur la préparation, hors course"], [peak, "km", "au pic de la semaine la plus chargée"], [light, "sem.", "allégées pour absorber la charge"], [0, "j", "de douleur au-delà de 3 jours : l’objectif"]];
  team.innerHTML = published
    ? tiles.map(([k, u, l], i) => { const v = sum(k); return `<div${i === 3 ? ' class="hot"' : ""}><span class="num">${fmt(v)}${v != null && u ? `<em>${u}</em>` : ""}</span><span>${l}</span></div>`; }).join("")
    : plan.map(([v, u, l], i) => `<div${i === 3 ? ' class="hot"' : ""}><span class="num">${fmt(v)}<em>${u}</em></span><span>${l}</span></div>`).join("");
  $("rep-period").textContent = `Rapport de performance · ${D.periode || ""}`;
  if (!published) $("rep-lede").textContent = `Le plan a démarré le 30 novembre 2026. Les premiers chiffres réels seront publiés ${D.premierRapport || "bientôt"} : en attendant, voici le prévisionnel complet. Chaque trimestre, les quatre associés y confronteront leurs chiffres.`;
  const cols = [["km","Km"],["dplus","D+ (m)"],["longue","Plus longue (km)"],["nuit","Sorties de nuit"],["renfo","Séances renfo"],["douleur","Jours de douleur"]];
  $("by-member").innerHTML = `<thead><tr><th>Associé</th>${cols.map(c => `<th class="r">${c[1]}</th>`).join("")}</tr></thead><tbody>` +
    Object.keys(NAMES).map(s => { const a = (D.associes || {})[s] || {}; return `<tr id="${s}"><td><a href="${s}.html"><strong>${esc(NAMES[s])}</strong></a></td>${cols.map(c => `<td class="r">${fmt(a[c[0]])}</td>`).join("")}</tr>`; }).join("") + "</tbody>";
  $("rep-note").textContent = D.maj ? `Rapport publié le ${new Date(D.maj + "T12:00").toLocaleDateString("fr-FR", {day: "numeric", month: "long", year: "numeric"})}.` : "Les tirets indiquent des chiffres pas encore publiés.";
}
}
