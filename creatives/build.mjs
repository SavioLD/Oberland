/* =====================================================================
   CREATIVE-GENERATOR · Oberland M & V GmbH
   ---------------------------------------------------------------------
   Rendert alle Meta-Ads-Creatives, die Facebook-Bilder und das
   Instagram-Set (Profilbild, Highlight-Cover, 6 Start-Posts) aus HTML/CSS –
   im CI der Karriereseite (Farbcodex Grün/Silber/Weiß/Schwarz, Maven Pro
   + Arial, Ecken 0/R/0/R).

     node creatives/build.mjs

   Bildmaterial: AUSSCHLIESSLICH Dateien aus bilder/ (vom Kunden geliefert
   bzw. Original-Logo). Logos werden unverändert eingesetzt – nicht
   nachgebaut, nicht eingefärbt, Seitenverhältnis bleibt erhalten.
   ===================================================================== */

import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync, unlinkSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const TMP  = join(HERE, '.render.html');

/* ---------- CI (identisch mit dem :root-Block in index.html) ---------- */
const CI = {
  gruen:      '#225d39',   // Pantone 7483
  gruenTief:  '#0d371f',
  silber:     '#898c8e',   // Pantone 877
  silberHell: '#c9cbcc',
  schwarz:    '#1d1d1b',
  weiss:      '#ffffff',
  /* Exakte Flächenfarben aus den gelieferten Motiven – damit Foto und
     Fläche nahtlos ineinanderlaufen */
  bannerSilber: '#86898c',
  bannerGruen:  '#235d37',
  waldTop:      '#024a27',
  waldMitte:    '#003f20',
  waldUnten:    '#03361c'
};

/* ---------- Bildmaterial (nur aus bilder/) ---------- */
const BILD = {
  waldhaus:  'bilder/Waldhaus_OMV-1793888067.jpg',            // 1913 × 2684
  banner:    'bilder/Header-V2-OberlandMV-1793888067.jpg',     // 2940 × 600
  produkt:   'bilder/Produktbeispiel-2-1793888068.jpg',        // 2560 × 1040
  siegel:    'bilder/web/dvp-siegel.png',                      // Ausschnitt aus Auszeichnung_DV
  logoWeiss: 'bilder/oberlandmv-logo-weiss.svg',               // Original von oberlandmv.com
  logoFarbe: 'bilder/oberlandmv-logo-farbig.png',              // Original (Grün + Silber), 2000 × 2000 mit Weißraum
  logoFarbeEng: 'bilder/web/logo-farbig.png',                  // dasselbe Logo, nur Weißraum beschnitten
  auszeichnung: 'bilder/Auszeichnung_DV-1793888068.jpg',       // 2637 × 1758
  kastenFrei: 'bilder/web/waldhaus-kasten-frei.png'            // freigestellt aus dem Waldhaus-Plakat (creatives/kasten-freistellen.py)
};
for (const [k, p] of Object.entries(BILD)) {
  if (!existsSync(join(ROOT, p))) { console.error(`Bild fehlt: ${p} (${k})`); process.exit(1); }
}
const url = p => '../' + p.split('/').map(encodeURIComponent).join('/');

/* ---------- Schrift lokal eingebettet (offline identisch) ---------- */
const MAVEN = readFileSync(join(HERE, 'fonts', 'maven-pro-latin-var.woff2')).toString('base64');
const BASE_CSS = `
@font-face{font-family:"Maven Pro";font-style:normal;font-weight:400 900;font-display:block;src:url(data:font/woff2;base64,${MAVEN}) format('woff2')}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:"Maven Pro",Arial,sans-serif;-webkit-font-smoothing:antialiased;position:relative;overflow:hidden;color:#fff}
.arial{font-family:Arial,"Liberation Sans",Helvetica,sans-serif}
.check{display:inline-grid;place-items:center;flex:0 0 auto;border-radius:50%;background:${CI.gruen}}
.check svg{stroke:#fff}
`;
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const PFEIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

/* Waldhaus-Kasten aus dem Plakat: nur Kasten + Spiegelung, eingebrannter
   Claim (oben) und Logo (unten rechts) liegen außerhalb des Ausschnitts.
   Ausschnitt im Original: x 0–1913, y 640–2150. Ränder weich maskiert. */
function waldhausKasten({ left, top, width, fadeBottom = 72 }) {
  const k = width / 1913, h = Math.round(1510 * k);
  return `<div style="position:absolute;left:${left}px;top:${top}px;width:${width}px;height:${h}px;
    background:url('${url(BILD.waldhaus)}') no-repeat;background-size:${Math.round(1913 * k)}px auto;background-position:0 ${-Math.round(640 * k)}px;
    -webkit-mask-image:linear-gradient(90deg,transparent 0,#000 8%,#000 92%,transparent 100%),linear-gradient(180deg,transparent 0,#000 12%,#000 ${fadeBottom}%,transparent 100%);
    -webkit-mask-composite:source-in;mask-composite:intersect"></div>`;
}

/* Kasten aus dem Kampagnen-Banner (Mitte, ohne eingebrannte Schrift):
   Ausschnitt im Original x 930–2010, y 0–600 – die Silber/Grün-Kante liegt
   exakt in der Mitte. Oben/unten weich maskiert. */
function bannerKasten({ top, height = 600 }) {
  const k = height / 600;
  return `<div style="position:absolute;left:50%;top:${top}px;width:${Math.round(1080 * k)}px;height:${height}px;transform:translateX(-50%);
    background:url('${url(BILD.banner)}') no-repeat;background-size:${Math.round(2940 * k)}px auto;background-position:${-Math.round(930 * k)}px 0;
    -webkit-mask-image:linear-gradient(180deg,transparent 0,#000 13%,#000 87%,transparent 100%)"></div>`;
}

const FORMATE = {
  '4x5':  { w: 1080, h: 1350 },
  '9x16': { w: 1080, h: 1920 }   // Safe Zones Stories/Reels: oben ~14 %, unten ~20 % frei
};

/* =====================================================================
   MOTIVE – drei Ansätze, alle mit der Qualifikationshürde im Bild
   (filtert auf Qualität statt Masse)
   ===================================================================== */
const MOTIVE = {

  /* 1 · STELLE – Berufsbild direkt ansprechen, Waldhaus-Kasten auf Grün */
  stelle(f, o = {}) {
    const v = f.h > 1500;                       // 9:16
    const T = v ? 250 : 64;                     // oberer Rand
    const crateTop = v ? 745 : 505, crateW = v ? 1080 : 1000, crateL = v ? 0 : 40;
    const ctaTop = v ? 1405 : 1088;
    return `<style>
      body{width:${f.w}px;height:${f.h}px;background:linear-gradient(180deg,${CI.waldTop} 0%,${CI.waldMitte} 55%,${CI.waldUnten} 100%)}
      .kopf{position:absolute;left:72px;right:72px;top:${T}px;display:flex;align-items:center;justify-content:space-between}
      .kopf img{height:${v ? 112 : 96}px;width:auto}
      .pill{font-weight:700;font-size:25px;letter-spacing:.06em;text-transform:uppercase;color:#fff;border:2px solid rgba(255,255,255,.7);border-radius:999px;padding:11px 24px}
      .text{position:absolute;left:72px;right:60px;top:${T + (v ? 170 : 140)}px}
      .eyebrow{display:flex;align-items:center;gap:14px;font-weight:800;font-size:30px;letter-spacing:.08em;text-transform:uppercase;color:${CI.silberHell}}
      .eyebrow i{width:14px;height:14px;border-radius:50%;background:${CI.silberHell};box-shadow:0 0 0 6px rgba(201,203,204,.25)}
      h1{margin-top:20px;font-weight:800;font-size:${v ? 62 : 56}px;line-height:1.06;letter-spacing:-.01em}
      .badge{display:inline-block;margin-top:20px;background:#fff;color:${CI.gruen};font-weight:800;font-size:27px;letter-spacing:.07em;text-transform:uppercase;padding:10px 20px;border-radius:0 16px 0 16px}
      .schleier{position:absolute;left:0;right:0;bottom:0;height:${v ? 760 : 470}px;background:linear-gradient(180deg,rgba(3,54,28,0) 0%,rgba(3,54,28,.82) 38%,rgba(3,45,23,.96) 100%)}
      .unten{position:absolute;left:72px;right:72px;top:${ctaTop}px}
      .chips{display:flex;flex-wrap:wrap;gap:12px}
      .chip{font-weight:700;font-size:27px;padding:11px 22px;border-radius:999px;background:rgba(255,255,255,.12);border:2px solid rgba(201,203,204,.6)}
      .cta{margin-top:26px;display:inline-flex;align-items:center;gap:16px;background:#fff;color:${CI.gruen};font-weight:800;font-size:36px;padding:24px 42px;border-radius:999px;box-shadow:0 14px 40px rgba(0,0,0,.35)}
      .cta svg{width:34px;height:34px}
      .fein{margin-top:20px;font-size:23px;color:${CI.silberHell}}
    </style>
    ${waldhausKasten({ left: crateL, top: crateTop, width: crateW })}
    <div class="schleier"></div>
    <div class="kopf"><img src="${url(BILD.logoWeiss)}" alt=""><span class="pill">Wir stellen ein</span></div>
    <div class="text">
      <div class="eyebrow"><i></i>Hast du was auf dem Kasten?</div>
      <h1>Verfahrensmechaniker (m/w/d) für Kunststoff- und Kautschuktechnologie Fachrichtung Formteile</h1>
    </div>
    <div class="unten">
      <div class="chips"><span class="chip">30 Tage Urlaub</span><span class="chip">Sicherer Arbeitsplatz</span><span class="chip">Bad Wurzach</span></div>
      <div class="cta">${o.cta || 'In 60 Sekunden bewerben'} ${PFEIL}</div>
      <div class="fein arial">Abgeschlossene Ausbildung vorausgesetzt · Ohne Lebenslauf bewerben</div>
    </div>`;
  },

  /* 2 · CHECK – Qualifizierer im Kampagnen-Look (Silber | Kasten | Grün) */
  check(f, o = {}) {
    const v = f.h > 1500;
    const T = v ? 250 : 60;
    const bandTop = v ? 590 : 330, bandH = v ? 640 : 600;
    const cardTop = v ? 1160 : 870;
    return `<style>
      body{width:${f.w}px;height:${f.h}px;background:linear-gradient(90deg,${CI.bannerSilber} 0 50%,${CI.bannerGruen} 50% 100%)}
      .kopf{position:absolute;left:64px;right:64px;top:${T}px;display:flex;align-items:center;justify-content:space-between}
      .kopf span{font-weight:800;font-size:25px;letter-spacing:.1em;text-transform:uppercase}
      .kopf img{height:84px;width:auto}
      h1{position:absolute;left:0;right:0;top:${T + (v ? 120 : 96)}px;text-align:center;font-weight:800;font-size:${v ? 90 : 82}px;line-height:1.02;text-transform:uppercase;letter-spacing:.005em;text-shadow:0 3px 24px rgba(0,0,0,.18)}
      .karte{position:absolute;left:56px;right:56px;top:${cardTop}px;background:#fff;color:${CI.schwarz};border-radius:0 44px 0 44px;padding:36px 46px 36px;box-shadow:0 24px 60px rgba(0,0,0,.28)}
      .karte h2{font-weight:800;font-size:31px;line-height:1.15;color:${CI.gruen}}
      .liste{list-style:none;margin-top:24px;display:grid;gap:16px}
      .liste li{display:flex;align-items:center;gap:18px;font-size:29px;font-weight:700;line-height:1.25}
      .liste .check{width:44px;height:44px}.liste .check svg{width:24px;height:24px}
      .zeile{margin-top:28px;display:flex;align-items:center;justify-content:space-between;gap:20px}
      .zeile b{font-weight:800;font-size:34px;color:${CI.gruen}}
      .cta{display:inline-flex;align-items:center;gap:14px;background:${CI.gruen};color:#fff;font-weight:800;font-size:31px;padding:20px 32px;border-radius:999px}
      .cta svg{width:30px;height:30px}
    </style>
    ${bannerKasten({ top: bandTop, height: bandH })}
    <div class="kopf"><span>Wir stellen ein</span><img src="${url(BILD.logoWeiss)}" alt=""></div>
    <h1>Hast du was<br>auf dem Kasten?</h1>
    <div class="karte">
      <h2>Verfahrensmechaniker (m/w/d) für Kunststoff- und Kautschuktechnologie Fachrichtung Formteile</h2>
      <ul class="liste arial">
        <li><span class="check">${CHECK}</span>Abgeschlossene Ausbildung in diesem Beruf</li>
        <li><span class="check">${CHECK}</span>Spritzguss, Robotik, IML und GID</li>
        <li><span class="check">${CHECK}</span>Bereit für 3-Schicht</li>
      </ul>
      <div class="zeile"><b>Dann sollten wir reden.</b><span class="cta">${o.cta || 'Jetzt bewerben'} ${PFEIL}</span></div>
    </div>`;
  },

  /* 3 · ARBEITGEBER – Benefit voran, Produktbild + Auszeichnung, weiß mit farbigem Logo */
  arbeitgeber(f, o = {}) {
    const v = f.h > 1500;
    const T = v ? 240 : 56;
    const imgTop = v ? 650 : 452;
    const listTop = v ? 1070 : 862;
    const barTop = v ? 1340 : 1102;
    return `<style>
      body{width:${f.w}px;height:${f.h}px;background:#fefefe;color:${CI.schwarz}}   /* = Hintergrund der Logo-Datei */
      .kopf{position:absolute;left:66px;right:66px;top:${T}px;display:flex;align-items:flex-start;justify-content:space-between}
      .logo{height:${v ? 132 : 120}px;width:auto}
      .siegel{height:${v ? 140 : 128}px;width:auto;border-radius:0 16px 0 16px}
      .text{position:absolute;left:66px;right:66px;top:${T + (v ? 200 : 182)}px}
      .kicker{font-weight:800;font-size:25px;letter-spacing:.14em;text-transform:uppercase;color:${CI.silber}}
      h1{margin-top:10px;font-weight:800;font-size:${v ? 80 : 72}px;line-height:1.03;color:${CI.gruen};letter-spacing:-.01em}
      .bild{position:absolute;left:66px;right:66px;top:${imgTop}px;height:${v ? 384 : 382}px;border-radius:0 40px 0 40px;overflow:hidden;
        background:url('${url(BILD.produkt)}') center/cover no-repeat}
      .bild span{position:absolute;left:0;bottom:0;background:rgba(13,55,31,.92);color:#fff;font-weight:700;font-size:24px;padding:12px 22px;border-radius:0 24px 0 0}
      .liste{position:absolute;left:66px;right:66px;top:${listTop}px;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:${v ? 22 : 18}px 26px}
      .liste li{display:flex;align-items:center;gap:14px;font-size:${v ? 31 : 29}px;font-weight:700}
      .liste .check{width:40px;height:40px}.liste .check svg{width:22px;height:22px}
      .bar{position:absolute;left:0;right:0;top:${barTop}px;bottom:0;background:${CI.gruen};color:#fff;padding:${v ? 46 : 38}px 66px}
      .bar .row{display:flex;align-items:center;justify-content:space-between;gap:24px}
      .bar b{display:block;font-weight:800;font-size:30px;line-height:1.15}
      .bar small{display:block;margin-top:6px;font-weight:600;font-size:25px;color:${CI.silberHell}}
      .cta{display:inline-flex;align-items:center;gap:14px;background:#fff;color:${CI.gruen};font-weight:800;font-size:31px;padding:20px 32px;border-radius:999px;white-space:nowrap}
      .cta svg{width:30px;height:30px}
      .claim{margin-top:${v ? 34 : 22}px;font-weight:500;font-size:24px;color:${CI.silberHell};letter-spacing:.04em}
    </style>
    <div class="kopf"><img class="logo" src="${url(BILD.logoFarbeEng)}" alt=""><img class="siegel" src="${url(BILD.siegel)}" alt=""></div>
    <div class="text">
      <div class="kicker">Ausgezeichnet in Form und Design</div>
      <h1>Der Mehrweg für<br>deine Karriere.</h1>
    </div>
    <div class="bild"><span>Das entsteht an deinen Anlagen</span></div>
    <ul class="liste arial">
      <li><span class="check">${CHECK}</span>30 Tage Urlaub</li>
      <li><span class="check">${CHECK}</span>VWL &amp; bAV</li>
      <li><span class="check">${CHECK}</span>Sicherer Arbeitsplatz</li>
      <li><span class="check">${CHECK}</span>Dienstrad-Leasing</li>
      <li><span class="check">${CHECK}</span>Weiterbildung</li>
      <li><span class="check">${CHECK}</span>Mitarbeiterevents</li>
    </ul>
    <div class="bar">
      <div class="row">
        <div><b>Verfahrensmechaniker (m/w/d) für Kunststoff- und Kautschuktechnologie Fachrichtung Formteile</b><small>Bad Wurzach</small></div>
        <span class="cta">${o.cta || 'Jetzt bewerben'} ${PFEIL}</span>
      </div>
      <div class="claim">Oberland MV – Natürlich geht’s!</div>
    </div>`;
  }
};

/* =====================================================================
   FACEBOOK
   ===================================================================== */
const FACEBOOK = {
  /* Profilbild 1080 × 1080, farbiges Original-Logo auf Weiß.
     Logo-Breite 830 px: die Ecken der Logo-Fläche liegen 470 px vom
     Mittelpunkt – Facebook schneidet bei 540 px rund. */
  'facebook-profilbild': { w: 1080, h: 1080, html: () => `<style>
      body{width:1080px;height:1080px;background:#fefefe}   /* = Hintergrund der Logo-Datei, nahtlos */
      /* Original-PNG (2000 × 2000, Logo-Fläche x 80–1914 / y 417–1391) so
         skalieren, dass die Logo-Fläche 830 px breit ist und mittig sitzt */
      img{position:absolute;width:${Math.round(2000 * 830 / 1834)}px;height:auto;
        left:${Math.round(540 - 997 * 830 / 1834)}px;top:${Math.round(540 - 904 * 830 / 1834)}px}
    </style><img src="${url(BILD.logoFarbe)}" alt="">` },

  /* Variante: weißes Original-Logo auf Hausgrün (gleiche Größe) */
  'facebook-profilbild-gruen': { w: 1080, h: 1080, html: () => `<style>
      body{width:1080px;height:1080px;background:${CI.gruen}}
      img{position:absolute;left:50%;top:50%;width:830px;height:auto;transform:translate(-50%,-50%)}
    </style><img src="${url(BILD.logoWeiss)}" alt="">` },

  /* Titelbild 1640 × 856. Sicherheitszone 1092 × 616 mittig
     (x 274–1366, y 120–736). Unten rechts bleibt frei (Button). */
  'facebook-titelbild': { w: 1640, h: 856, html: () => {
    /* Symmetrisch: Sicherheitszone (x 274–1366) in zwei gleiche Hälften à 546 px.
       Links Logo + Slogan zentriert, rechts der Kasten mittig – beide auf der
       horizontalen Mittellinie y = 428. */
    const W = 560, H = Math.round(1510 * W / 1913);          // Kasten-Ausschnitt
    const left = Math.round(274 + 546 * 1.5 - W / 2);        // Mitte rechte Hälfte = 1093
    const top  = Math.round(428 - 0.368 * H);                // Kastenkörper (5,6–68 % der Höhe) mittig auf 428
    return `<style>
      body{width:1640px;height:856px;background:linear-gradient(180deg,${CI.waldTop} 0%,${CI.waldMitte} 55%,${CI.waldUnten} 100%)}
      .links{position:absolute;left:274px;width:546px;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
      .links img{height:170px;width:auto}
      .slogan{margin-top:26px;font-weight:700;font-size:60px;line-height:1;white-space:nowrap}
    </style>
    ${waldhausKasten({ left, top, width: W, fadeBottom: 62 })}
    <div class="links">
      <img src="${url(BILD.logoWeiss)}" alt="">
      <div class="slogan">Natürlich geht’s!</div>
    </div>`; } }
};



/* =====================================================================
   KNALLER – vier laute Motive (riesige Typo, harte Kontraste, Wortspiele)
   Jedes Motiv: ein Aufhänger + unten die volle Stellenbezeichnung (Beruf
   und Fachrichtung in einem Stück), Qualifikationshinweis und CTA.
   ===================================================================== */
const TITEL = 'Verfahrensmechaniker (m/w/d) für Kunststoff- und Kautschuktechnologie Fachrichtung Formteile';
const KN_CSS = `
  .gross{font-weight:900;text-transform:uppercase;letter-spacing:-.025em;line-height:.86}
  .karte{position:absolute;left:48px;right:48px;border-radius:0 40px 0 40px;padding:32px 40px;display:flex;align-items:center;gap:26px;box-shadow:0 24px 60px rgba(0,0,0,.28)}
  .karte .t{flex:1}
  .karte .t b{display:block;font-weight:800;font-size:30px;line-height:1.2}
  .karte .t span{display:block;margin-top:10px;font-size:23px}
  .karte .cta{flex:0 0 auto;display:inline-flex;align-items:center;gap:12px;font-weight:800;font-size:29px;padding:22px 28px;border-radius:999px;white-space:nowrap}
  .karte .cta svg{width:28px;height:28px}
  .karte.hell{background:#fff;color:${CI.schwarz}} .karte.hell b{color:${CI.gruen}} .karte.hell span{color:#65686a} .karte.hell .cta{background:${CI.gruen};color:#fff}
  .karte.gruen{background:${CI.gruen};color:#fff} .karte.gruen span{color:${CI.silberHell}} .karte.gruen .cta{background:#fff;color:${CI.gruen}}
  .kasten{position:absolute;filter:drop-shadow(0 34px 38px rgba(0,0,0,.5))}
`;
const jobKarte = (top, art = 'hell', cta = 'Jetzt bewerben') => `
  <div class="karte ${art}" style="top:${top}px">
    <div class="t"><b>${TITEL}</b><span class="arial">Bad Wurzach · Abgeschlossene Ausbildung vorausgesetzt</span></div>
    <span class="cta">${cta} ${PFEIL}</span>
  </div>`;

const KNALLER = {
  /* A · Riesige Frage, der Kasten bricht vorne durch die Schrift.
     Der Kasten überdeckt nur das untere Drittel von "KASTEN?" – lesbar bleibt es. */
  kasten(f) {
    const v = f.h > 1500;
    const T = v ? 250 : 70;
    const fs = v ? 206 : 192, lh = fs * .86;
    const z4 = T + 3 * lh;                       // Oberkante Zeile 4
    const kW = v ? 840 : 900;
    const kTop = Math.round(z4 + fs * .62);      // Kasten beginnt im unteren Drittel der Buchstaben
    const karte = v ? 1330 : 1112;
    return `<style>${KN_CSS}
      body{width:${f.w}px;height:${f.h}px;background:radial-gradient(120% 80% at 30% 35%,#2b7246 0%,${CI.gruen} 38%,${CI.gruenTief} 100%)}
      .logo{position:absolute;right:60px;top:${T + 6}px;height:${v ? 104 : 92}px;width:auto}
      .h{position:absolute;left:56px;top:${T}px;font-size:${fs}px;color:#fff}
      .h span{display:block}
      .h .s{color:${CI.silberHell}}
    </style>
    <img class="logo" src="${url(BILD.logoWeiss)}" alt="">
    <div class="h gross"><span>Hast</span><span>du was</span><span class="s">auf dem</span><span>Kasten?</span></div>
    <img class="kasten" src="${url(BILD.kastenFrei)}" style="left:${Math.round((f.w - kW) / 2)}px;top:${kTop}px;width:${kW}px" alt="">
    ${jobKarte(karte)}`;
  },

  /* B · Wortspiel Mehrweg: "Kein Einweg-Job." im Kampagnen-Split Silber | Grün */
  einweg(f) {
    const v = f.h > 1500;
    const T = v ? 250 : 64;
    const fs = v ? 200 : 180, lh = fs * .86;
    const hTop = T + 120;
    const subTop = Math.round(hTop + 3 * lh + 22);
    const bandTop = subTop + (v ? 76 : 66), bandH = v ? 470 : 420;
    const karte = v ? 1330 : 1112;
    return `<style>${KN_CSS}
      body{width:${f.w}px;height:${f.h}px;background:linear-gradient(90deg,${CI.bannerSilber} 0 50%,${CI.bannerGruen} 50% 100%)}
      .kopf{position:absolute;left:56px;right:56px;top:${T}px;display:flex;justify-content:space-between;align-items:center}
      .kopf span{font-weight:800;font-size:25px;letter-spacing:.12em;text-transform:uppercase}
      .kopf img{height:84px;width:auto}
      .h{position:absolute;left:0;right:0;top:${hTop}px;text-align:center;font-size:${fs}px;color:#fff;text-shadow:0 6px 30px rgba(0,0,0,.18)}
      .h span{display:block}
      .sub{position:absolute;left:0;right:0;top:${subTop}px;text-align:center;font-weight:700;font-size:${v ? 46 : 42}px;color:#fff}
      .sub i{font-style:normal;background:#fff;color:${CI.gruen};padding:4px 18px;border-radius:0 14px 0 14px}
    </style>
    ${bannerKasten({ top: bandTop, height: bandH })}
    <div class="kopf"><span>Wir stellen ein</span><img src="${url(BILD.logoWeiss)}" alt=""></div>
    <div class="h gross"><span>Kein</span><span>Einweg-</span><span>Job.</span></div>
    <div class="sub">Sondern <i>Mehrweg.</i></div>
    ${jobKarte(karte)}`;
  },

  /* C · Benefit als riesige Zahl auf Weiß */
  dreissig(f) {
    const v = f.h > 1500;
    const T = v ? 240 : 52;
    const zTop = T + (v ? 30 : 20), zFs = v ? 640 : 600;
    const wTop = zTop + Math.round(zFs * .78) - 20, wFs = v ? 150 : 138;
    const pTop = wTop + Math.round(2 * wFs * .86) + 30;
    const karte = v ? 1330 : 1112;
    const kW = 600, kH = Math.round(kW * 763 / 1338);
    return `<style>${KN_CSS}
      body{width:${f.w}px;height:${f.h}px;background:#fefefe;color:${CI.schwarz}}
      .logo{position:absolute;right:56px;top:${T}px;height:${v ? 130 : 118}px;width:auto}
      .zahl{position:absolute;left:34px;top:${zTop}px;font-size:${zFs}px;color:${CI.gruen};line-height:.78;letter-spacing:-.06em}
      .wort{position:absolute;left:56px;top:${wTop}px;font-size:${wFs}px;color:${CI.schwarz}}
      .wort span{display:block}
      .wort .s{color:${CI.silber}}
      .plus{position:absolute;left:56px;top:${pTop}px;font-size:${v ? 34 : 31}px;line-height:1.35;color:#3e403f;max-width:440px}
      .plus b{color:${CI.gruen}}
    </style>
    <img class="logo" src="${url(BILD.logoFarbeEng)}" alt="">
    <div class="zahl gross">30</div>
    <div class="wort gross"><span>Tage</span><span class="s">Urlaub.</span></div>
    <div class="plus arial">Plus <b>sicherer Arbeitsplatz</b>, attraktive Vergütung und <b>VWL &amp; bAV</b>.</div>
    <img class="kasten" src="${url(BILD.kastenFrei)}" style="left:${f.w + 70 - kW}px;top:${karte - kH + 54}px;width:${kW}px" alt="">
    ${jobKarte(karte, 'gruen')}`;
  },

  /* D · Produktstolz: "Du fertigst sie. Europa füllt sie." */
  europa(f) {
    const v = f.h > 1500;
    const T = v ? 250 : 56;
    const fs = v ? 136 : 120, lh = fs * .86;
    const h1Top = T + (v ? 130 : 116);
    const imgTop = Math.round(h1Top + 2 * lh + (v ? 44 : 34));
    const imgH = v ? 400 : 370;
    const h2Top = imgTop + imgH + (v ? 40 : 34);
    const karte = v ? 1350 : 1112;
    return `<style>${KN_CSS}
      body{width:${f.w}px;height:${f.h}px;background:linear-gradient(180deg,${CI.gruenTief} 0%,${CI.gruen} 100%)}
      .kopf{position:absolute;left:56px;right:56px;top:${T}px;display:flex;justify-content:space-between;align-items:center}
      .kopf span{font-weight:800;font-size:25px;letter-spacing:.12em;text-transform:uppercase;color:${CI.silberHell}}
      .kopf img{height:${v ? 96 : 84}px;width:auto}
      .h{position:absolute;left:56px;font-size:${fs}px;color:#fff}
      .h span{display:block}
      .h .s{color:${CI.silberHell}}
      .bild{position:absolute;left:0;right:0;top:${imgTop}px;height:${imgH}px;background:url('${url(BILD.produkt)}') center/cover no-repeat;box-shadow:0 20px 50px rgba(0,0,0,.35)}
    </style>
    <div class="kopf"><span>Wir stellen ein</span><img src="${url(BILD.logoWeiss)}" alt=""></div>
    <div class="h gross" style="top:${h1Top}px"><span>Du fertigst</span><span class="s">sie.</span></div>
    <div class="bild"></div>
    <div class="h gross" style="top:${h2Top}px"><span>Europa</span><span class="s">füllt sie.</span></div>
    ${jobKarte(karte)}`;
  }
};


/* =====================================================================
   FOKUS – Stelle + Benefits im Vordergrund, Bewerbung als ein Klick
   Volle Stellenbezeichnung als große Headline (eine Größe, Fachrichtung
   direkt hinter dem Beruf), Benefits groß mit Icons, fetter CTA.
   ===================================================================== */
const TITEL_HTML = 'Verfahrens&shy;mechaniker (m/w/d) für Kunststoff- und Kautschuk&shy;technologie Fachrichtung Formteile';
const BI = {
  urlaub:   '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  sicher:   '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
  geld:     '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  vorsorge: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"/>',
  rad:      '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"/>',
  bildung:  '<path d="m3 17 6-6 4 4 8-8"/><path d="M17 7h4v4"/>'
};
const BENEFITS = [
  ['urlaub', '30 Tage Urlaub'], ['sicher', 'Sicherer Arbeitsplatz'], ['geld', 'Attraktive Vergütung'],
  ['vorsorge', 'VWL &amp; bAV'], ['rad', 'Dienstrad-Leasing'], ['bildung', 'Weiterbildung']
];
const ic = (k, sw = 1.9) => `<svg viewBox="0 0 24 24" fill="none" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${BI[k]}</svg>`;
const FK_CSS = `
  .titel{font-weight:800;line-height:1.04;letter-spacing:-.012em;hyphens:manual}
  .hook{font-weight:900;text-transform:uppercase;letter-spacing:.1em}
  .chips{display:flex;gap:12px;flex-wrap:wrap}
  .chip{font-weight:700;font-size:26px;padding:10px 20px;border-radius:999px}
  .bigcta{position:absolute;left:56px;right:56px;display:flex;align-items:center;justify-content:center;gap:18px;font-weight:900;border-radius:999px;box-shadow:0 18px 44px rgba(0,0,0,.32)}
  .bigcta svg{stroke:currentColor}
  .ohne{position:absolute;left:0;right:0;text-align:center;font-weight:700}
  .kasten{position:absolute;filter:drop-shadow(0 34px 38px rgba(0,0,0,.5))}
`;

const FOKUS = {
  /* 1 · LISTE – "Du bist …?" auf Grün, Benefits als große Checkliste, Kasten ragt unten herein */
  liste(f) {
    const v = f.h > 1500;
    const T = v ? 250 : 56;
    const tFs = v ? 72 : 68;
    const hookTop = T + (v ? 132 : 112);
    const titelTop = hookTop + (v ? 56 : 52);
    const chipsTop = titelTop + Math.round(4 * tFs * 1.04) + (v ? 28 : 22);
    const cardTop = chipsTop + (v ? 84 : 76);
    const row = v ? 86 : 78, cardH = (v ? 100 : 92) + 3 * row;
    const ctaTop = cardTop + cardH + (v ? 40 : 32), ctaH = v ? 126 : 116;
    const kW = v ? 860 : 760, kTop = ctaTop + ctaH + (v ? 80 : 70);
    return `<style>${FK_CSS}
      body{width:${f.w}px;height:${f.h}px;background:radial-gradient(110% 70% at 20% 20%,#2b7246 0%,${CI.gruen} 45%,${CI.gruenTief} 100%)}
      .kopf{position:absolute;left:56px;right:56px;top:${T}px;display:flex;justify-content:space-between;align-items:center}
      .kopf img{height:${v ? 100 : 90}px;width:auto}
      .stamp{font-weight:900;font-size:26px;letter-spacing:.1em;text-transform:uppercase;background:#fff;color:${CI.gruen};padding:12px 22px;border-radius:0 16px 0 16px}
      .hook{position:absolute;left:56px;top:${hookTop}px;font-size:${v ? 42 : 38}px;color:${CI.silberHell}}
      .titel{position:absolute;left:56px;right:36px;top:${titelTop}px;font-size:${tFs}px;color:#fff}
      .chips{position:absolute;left:56px;top:${chipsTop}px}
      .chip{color:#fff;border:2px solid rgba(255,255,255,.55)}
      .card{position:absolute;left:56px;right:56px;top:${cardTop}px;height:${cardH}px;background:#fff;border-radius:0 40px 0 40px;padding:${v ? 34 : 30}px 38px;box-shadow:0 20px 50px rgba(0,0,0,.25)}
      .card h3{font-weight:900;font-size:${v ? 30 : 28}px;letter-spacing:.08em;text-transform:uppercase;color:${CI.silber}}
      .card ul{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:0 22px;margin-top:${v ? 14 : 10}px}
      .card li{height:${row}px;display:flex;align-items:center;gap:16px;font-weight:800;font-size:${v ? 35 : 33}px;color:${CI.schwarz};line-height:1.08}
      .card li i{flex:0 0 auto;width:${v ? 58 : 54}px;height:${v ? 58 : 54}px;border-radius:50%;background:${CI.gruen};display:grid;place-items:center}
      .card li i svg{width:${v ? 31 : 29}px;height:${v ? 31 : 29}px;stroke:#fff}
      .bigcta{top:${ctaTop}px;height:${ctaH}px;background:#fff;color:${CI.gruen};font-size:${v ? 52 : 48}px}
      .bigcta svg{width:${v ? 48 : 44}px;height:${v ? 48 : 44}px}
      .ohne{top:${ctaTop + ctaH + (v ? 22 : 16)}px;font-size:${v ? 30 : 28}px;color:${CI.silberHell}}
    </style>
    <img class="kasten" src="${url(BILD.kastenFrei)}" style="left:${Math.round((f.w - kW) / 2)}px;top:${kTop}px;width:${kW}px" alt="">
    <div class="kopf"><img src="${url(BILD.logoWeiss)}" alt=""><span class="stamp">Wir stellen ein</span></div>
    <div class="hook">Du bist</div>
    <div class="titel">${TITEL_HTML}?</div>
    <div class="chips"><span class="chip">Vollzeit</span><span class="chip">3-Schicht</span><span class="chip">Bad Wurzach</span></div>
    <div class="card"><h3>Das bekommst du bei uns</h3><ul>${BENEFITS.map(([k, t]) => `<li><i>${ic(k)}</i>${t}</li>`).join('')}</ul></div>
    <div class="bigcta">In 60 Sekunden bewerben ${PFEIL}</div>
    <div class="ohne arial">Ohne Lebenslauf · Ohne Anschreiben</div>`;
  },

  /* 2 · KACHELN – Stelle groß auf Grün, darunter 6 große Benefit-Kacheln */
  kacheln(f) {
    const v = f.h > 1500;
    const T = v ? 250 : 56;
    const tFs = v ? 70 : 64;
    const titelTop = T + (v ? 180 : 160);
    const greenH = titelTop + Math.round(4 * tFs * 1.04) + (v ? 70 : 56);
    const tileTop = greenH + (v ? 44 : 34), tileH = v ? 222 : 212, gap = v ? 20 : 18;
    const ctaTop = tileTop + 2 * tileH + gap + (v ? 46 : 34), ctaH = v ? 126 : 116;
    return `<style>${FK_CSS}
      body{width:${f.w}px;height:${f.h}px;background:#fefefe;color:${CI.schwarz}}
      .top{position:absolute;left:0;right:0;top:0;height:${greenH}px;background:linear-gradient(160deg,${CI.gruenTief} 0%,${CI.gruen} 100%);border-radius:0 0 0 70px}
      .kopf{position:absolute;left:56px;right:56px;top:${T}px;display:flex;justify-content:space-between;align-items:center}
      .kopf img{height:${v ? 100 : 90}px;width:auto}
      .kopf span{font-weight:900;font-size:26px;letter-spacing:.1em;text-transform:uppercase;color:${CI.silberHell}}
      .hook{position:absolute;left:56px;top:${titelTop - (v ? 58 : 52)}px;font-size:${v ? 38 : 34}px;color:#fff}
      .titel{position:absolute;left:56px;right:36px;top:${titelTop}px;font-size:${tFs}px;color:#fff}
      .tiles{position:absolute;left:56px;right:56px;top:${tileTop}px;display:grid;grid-template-columns:repeat(3,1fr);gap:${gap}px}
      .tile{height:${tileH}px;background:#eef3ef;border:2px solid rgba(34,93,57,.16);border-radius:0 30px 0 30px;padding:24px 22px;display:flex;flex-direction:column;justify-content:space-between}
      .tile i{width:${v ? 70 : 66}px;height:${v ? 70 : 66}px;border-radius:50%;background:${CI.gruen};display:grid;place-items:center}
      .tile i svg{width:${v ? 36 : 34}px;height:${v ? 36 : 34}px;stroke:#fff}
      .tile b{font-weight:900;font-size:${v ? 35 : 33}px;line-height:1.08;color:${CI.gruen}}
      .bigcta{top:${ctaTop}px;height:${ctaH}px;background:${CI.gruen};color:#fff;font-size:${v ? 52 : 48}px}
      .bigcta svg{width:${v ? 48 : 44}px;height:${v ? 48 : 44}px}
      .ohne{top:${ctaTop + ctaH + (v ? 22 : 16)}px;font-size:${v ? 30 : 28}px;color:#65686a}
    </style>
    <div class="top"></div>
    <div class="kopf"><img src="${url(BILD.logoWeiss)}" alt=""><span>Bad Wurzach · Vollzeit</span></div>
    <div class="hook hook">Wir suchen dich als</div>
    <div class="titel">${TITEL_HTML}</div>
    <div class="tiles">${BENEFITS.map(([k, t]) => `<div class="tile"><i>${ic(k)}</i><b>${t}</b></div>`).join('')}</div>
    <div class="bigcta">In 60 Sekunden bewerben ${PFEIL}</div>
    <div class="ohne arial">Ohne Lebenslauf · Ohne Anschreiben</div>`;
  },

  /* 3 · STICKER – Kampagnen-Split, Stelle groß, drei Benefit-Sticker auf dem Kasten */
  sticker(f) {
    const v = f.h > 1500;
    const T = v ? 250 : 56;
    const tFs = v ? 70 : 64;
    const titelTop = T + (v ? 180 : 158);
    const stTop = titelTop + Math.round(4 * tFs * 1.04) + (v ? 46 : 34), st = v ? 270 : 240;
    const kW = v ? 840 : 720, kTop = stTop + st - (v ? 110 : 110);
    const ctaTop = v ? 1350 : 1110, ctaH = v ? 126 : 112;
    return `<style>${FK_CSS}
      body{width:${f.w}px;height:${f.h}px;background:linear-gradient(90deg,${CI.bannerSilber} 0 50%,${CI.bannerGruen} 50% 100%)}
      .kopf{position:absolute;left:56px;right:56px;top:${T}px;display:flex;justify-content:space-between;align-items:center}
      .kopf img{height:${v ? 96 : 86}px;width:auto}
      .kopf span{font-weight:900;font-size:26px;letter-spacing:.1em;text-transform:uppercase}
      .hook{position:absolute;left:0;right:0;text-align:center;top:${titelTop - (v ? 58 : 52)}px;font-size:${v ? 36 : 32}px;color:#fff}
      .titel{position:absolute;left:46px;right:46px;top:${titelTop}px;font-size:${tFs}px;color:#fff;text-align:center;text-shadow:0 4px 24px rgba(0,0,0,.2)}
      .stk{position:absolute;top:${stTop}px;width:${st}px;height:${st}px;border-radius:50%;display:grid;place-items:center;text-align:center;font-weight:900;line-height:1.02;box-shadow:0 18px 40px rgba(0,0,0,.3)}
      .stk b{display:block;font-size:${v ? 92 : 82}px;letter-spacing:-.03em}
      .stk span{display:block;font-size:${v ? 31 : 28}px;text-transform:uppercase;letter-spacing:.04em;margin-top:6px}
      .s1{left:${v ? 46 : 50}px;background:#fff;color:${CI.gruen};transform:rotate(-8deg)}
      .s2{left:50%;margin-left:${-st / 2}px;top:${stTop + (v ? 64 : 54)}px;background:${CI.gruenTief};color:#fff;border:6px solid #fff;transform:rotate(5deg)}
      .s3{right:${v ? 46 : 50}px;background:#fff;color:${CI.gruen};transform:rotate(-4deg)}
      .bigcta{top:${ctaTop}px;height:${ctaH}px;background:#fff;color:${CI.gruen};font-size:${v ? 52 : 46}px}
      .bigcta svg{width:${v ? 48 : 42}px;height:${v ? 48 : 42}px}
      .ohne{top:${ctaTop + ctaH + (v ? 22 : 16)}px;font-size:${v ? 30 : 27}px;color:#fff}
    </style>
    <img class="kasten" src="${url(BILD.kastenFrei)}" style="left:${Math.round((f.w - kW) / 2)}px;top:${kTop}px;width:${kW}px" alt="">
    <div class="kopf"><span>Wir stellen ein</span><img src="${url(BILD.logoWeiss)}" alt=""></div>
    <div class="hook hook">Bad Wurzach · Vollzeit · 3-Schicht</div>
    <div class="titel">${TITEL_HTML}</div>
    <div class="stk s1"><div><b>30</b><span>Tage<br>Urlaub</span></div></div>
    <div class="stk s2"><div><span style="margin:0 0 4px">Sicherer</span><b style="font-size:${v ? 92 : 82}px">Job</b></div></div>
    <div class="stk s3"><div><b style="font-size:${v ? 70 : 62}px">VWL</b><span>&amp; Alters&shy;vorsorge</span></div></div>
    <div class="bigcta">In 60 Sekunden bewerben ${PFEIL}</div>
    <div class="ohne arial">Ohne Lebenslauf · Ohne Anschreiben</div>`;
  }
};


/* =====================================================================
   MAX – maximal laut: Schwarz/Grün/Weiß-Kontrast, Absperrband, schräger
   XXL-Kasten, Strahlen-Explosion, Stempel-Sticker, Marker-Balken.
   Stelle als ein Block (Beruf + Fachrichtung), Benefits mit großen Haken,
   riesiger CTA.
   ===================================================================== */
const MX_CSS = `
  .xx{font-weight:900;text-transform:uppercase;letter-spacing:-.02em;line-height:.88}
  .band{position:absolute;left:-60px;right:-60px;height:78px;display:flex;align-items:center;white-space:nowrap;overflow:hidden;font-weight:900;font-size:32px;letter-spacing:.14em;text-transform:uppercase}
  .titelblock{position:absolute;font-weight:800;line-height:1.08;letter-spacing:-.01em;hyphens:manual}
  .haken{position:absolute;list-style:none;display:grid}
  .haken li{display:flex;align-items:center;gap:20px;font-weight:900;text-transform:uppercase;letter-spacing:-.005em;line-height:1}
  .haken li i{flex:0 0 auto;display:grid;place-items:center;border-radius:0 14px 0 14px}
  .haken li i svg{stroke:#fff}
  .mega{position:absolute;left:56px;right:56px;display:flex;align-items:center;justify-content:center;gap:20px;font-weight:900;text-transform:uppercase;letter-spacing:.01em;border-radius:999px;box-shadow:0 22px 50px rgba(0,0,0,.45)}
  .mega svg{stroke:currentColor}
  .stempel{position:absolute;border-radius:50%;display:grid;place-items:center;text-align:center;font-weight:900;text-transform:uppercase;line-height:.95;box-shadow:0 14px 34px rgba(0,0,0,.4)}
  .stempel::after{content:"";position:absolute;inset:10px;border-radius:50%;border:3px dashed currentColor;opacity:.55}
  .unter{position:absolute;left:0;right:0;text-align:center;font-weight:700}
  .kasten{position:absolute;filter:drop-shadow(0 40px 44px rgba(0,0,0,.6))}
`;
const HAKEN = '<svg viewBox="0 0 24 24" fill="none" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const bandText = t => Array(8).fill(t).join('&nbsp;&nbsp;•&nbsp;&nbsp;');
const TITEL_GROSS = 'Verfahrens&shy;mechaniker (m/w/d) für Kunststoff- und Kautschuk&shy;technologie Fachrichtung Formteile';

const MAX = {
  /* 1 · SCHWARZ – maximaler Kontrast, Absperrband, schräger Kasten ragt aus dem Bild */
  schwarz(f) {
    const v = f.h > 1500;
    const T = v ? 240 : 40;
    const bandTop = T + (v ? 104 : 96);
    const hookTop = bandTop + (v ? 130 : 118), hFs = v ? 140 : 136;
    const tTop = hookTop + Math.round(2 * hFs * .88) + (v ? 34 : 26), tFs = v ? 50 : 46;
    const tH = Math.round(3 * tFs * 1.08) + 56;     // Titel läuft in 3 Zeilen
    const lTop = tTop + tH + (v ? 50 : 40), lFs = v ? 42 : 38, lGap = v ? 20 : 18;
    const ctaTop = v ? 1350 : 1110, ctaH = v ? 132 : 122;
    const kW = v ? 700 : 640;
    return `<style>${MX_CSS}
      body{width:${f.w}px;height:${f.h}px;background:radial-gradient(70% 45% at 85% ${v ? 62 : 66}%,rgba(34,93,57,.55) 0%,rgba(34,93,57,0) 70%),${CI.schwarz}}
      .logo{position:absolute;left:56px;top:${T}px;height:${v ? 84 : 76}px;width:auto}
      .band{top:${bandTop}px;background:${CI.gruen};color:#fff;transform:rotate(-3deg);box-shadow:0 10px 30px rgba(0,0,0,.4)}
      .hook{position:absolute;left:56px;top:${hookTop}px;font-size:${hFs}px;color:#fff}
      .hook span{display:block}.hook .g{color:#3fae6a}
      .titelblock{left:56px;right:56px;top:${tTop}px;font-size:${tFs}px;background:#fff;color:${CI.schwarz};padding:28px 32px;border-radius:0 34px 0 34px;transform:rotate(-1.2deg);box-shadow:0 18px 40px rgba(0,0,0,.45)}
      .titelblock b{color:${CI.gruen}}
      .haken{left:56px;top:${lTop}px;gap:${lGap}px}
      .haken li{font-size:${lFs}px;color:#fff}
      .haken li i{width:${lFs + 18}px;height:${lFs + 18}px;background:${CI.gruen}}
      .haken li i svg{width:${lFs - 6}px;height:${lFs - 6}px}
      .mega{top:${ctaTop}px;height:${ctaH}px;background:${CI.gruen};color:#fff;font-size:${v ? 60 : 56}px;border:4px solid #fff}
      .mega svg{width:${v ? 56 : 52}px;height:${v ? 56 : 52}px}
      .stempel{width:${v ? 200 : 184}px;height:${v ? 200 : 184}px;right:${v ? 40 : 36}px;top:${ctaTop - (v ? 150 : 140)}px;background:#fff;color:${CI.gruen};transform:rotate(12deg)}
      .stempel b{display:block;font-size:${v ? 70 : 64}px;letter-spacing:-.03em}
      .stempel span{display:block;font-size:${v ? 26 : 24}px;letter-spacing:.06em}
      .unter{top:${ctaTop + ctaH + (v ? 24 : 18)}px;font-size:${v ? 31 : 28}px;color:${CI.silberHell}}
    </style>
    <img class="kasten" src="${url(BILD.kastenFrei)}" style="left:${f.w - kW + (v ? 330 : 270)}px;top:${lTop - (v ? 30 : 40)}px;width:${kW}px;transform:rotate(-9deg)" alt="">
    <img class="logo" src="${url(BILD.logoWeiss)}" alt="">
    <div class="band">${bandText('Wir stellen ein')}</div>
    <div class="hook xx"><span>Wir suchen</span><span class="g">dich!</span></div>
    <div class="titelblock"><b>${TITEL_GROSS}</b></div>
    <ul class="haken">
      <li><i>${HAKEN}</i>30 Tage Urlaub</li>
      <li><i>${HAKEN}</i>Sicherer Job</li>
      <li><i>${HAKEN}</i>Attraktive Vergütung</li>
      <li><i>${HAKEN}</i>VWL &amp; bAV</li>
    </ul>
    <div class="stempel"><div><b>60</b><span>Sekunden</span></div></div>
    <div class="mega">Jetzt bewerben ${PFEIL}</div>
    <div class="unter arial">Ohne Lebenslauf · Ohne Anschreiben</div>`;
  },

  /* 2 · BURST – Strahlen-Explosion hinter dem XXL-Kasten, harte Schatten */
  burst(f) {
    const v = f.h > 1500;
    const T = v ? 240 : 46;
    const hTop = T + (v ? 110 : 100), hFs = v ? 156 : 142;
    const kW = v ? 900 : 820, kTop = hTop + Math.round(2 * hFs * .88) + (v ? 10 : 0);
    const kH = Math.round(kW * 763 / 1338);
    const tTop = kTop + kH - (v ? 40 : 50), tFs = v ? 46 : 42;
    const ctaTop = v ? 1350 : 1122, ctaH = v ? 130 : 118;
    return `<style>${MX_CSS}
      body{width:${f.w}px;height:${f.h}px;background:
        repeating-conic-gradient(from 0deg at 50% ${v ? 46 : 50}%,rgba(255,255,255,.085) 0deg 7deg,rgba(255,255,255,0) 7deg 14deg),
        radial-gradient(60% 45% at 50% ${v ? 46 : 50}%,#3a8a58 0%,${CI.gruen} 55%,${CI.gruenTief} 100%)}
      .kopf{position:absolute;left:56px;right:56px;top:${T}px;display:flex;justify-content:space-between;align-items:center}
      .kopf img{height:${v ? 88 : 80}px;width:auto}
      .kopf span{font-weight:900;font-size:26px;letter-spacing:.12em;text-transform:uppercase;background:${CI.schwarz};color:#fff;padding:12px 22px;border-radius:0 16px 0 16px}
      .hook{position:absolute;left:0;right:0;top:${hTop}px;text-align:center;font-size:${hFs}px;color:#fff;text-shadow:0 9px 0 ${CI.schwarz}}
      .hook span{display:block}
      .titelblock{left:0;right:0;top:${tTop}px;font-size:${tFs}px;background:${CI.schwarz};color:#fff;padding:30px 56px;text-align:center;transform:rotate(-2deg);box-shadow:0 16px 40px rgba(0,0,0,.45)}
      .tag{position:absolute;font-weight:900;text-transform:uppercase;background:#fff;color:${CI.gruen};padding:14px 22px;border-radius:0 18px 0 18px;box-shadow:0 12px 30px rgba(0,0,0,.35);line-height:1;text-align:center}
      .tag b{display:block;font-size:${v ? 60 : 54}px;letter-spacing:-.02em}
      .tag span{display:block;font-size:${v ? 24 : 22}px;letter-spacing:.06em;margin-top:4px}
      .t1{left:${v ? 40 : 36}px;top:${kTop + (v ? 40 : 30)}px;transform:rotate(-10deg)}
      .t2{right:${v ? 40 : 36}px;top:${kTop + (v ? 10 : 0)}px;transform:rotate(8deg)}
      .t3{right:${v ? 70 : 60}px;top:${kTop + kH - (v ? 190 : 170)}px;transform:rotate(-6deg)}
      .mega{top:${ctaTop}px;height:${ctaH}px;background:#fff;color:${CI.gruen};font-size:${v ? 60 : 54}px;border:4px solid ${CI.schwarz}}
      .mega svg{width:${v ? 56 : 50}px;height:${v ? 56 : 50}px}
      .unter{top:${ctaTop + ctaH + (v ? 24 : 16)}px;font-size:${v ? 31 : 28}px;color:#fff}
    </style>
    <div class="kopf"><img src="${url(BILD.logoWeiss)}" alt=""><span>Bad Wurzach</span></div>
    <div class="hook xx"><span>Wir suchen</span><span>dich!</span></div>
    <img class="kasten" src="${url(BILD.kastenFrei)}" style="left:${Math.round((f.w - kW) / 2)}px;top:${kTop}px;width:${kW}px;transform:rotate(-4deg)" alt="">
    <div class="tag t1"><b>30</b><span>Tage Urlaub</span></div>
    <div class="tag t2"><b>VWL</b><span>&amp; Altersvorsorge</span></div>
    <div class="tag t3"><b>Sicher</b><span>Zukunftsbranche</span></div>
    <div class="titelblock">${TITEL_GROSS}</div>
    <div class="mega">Jetzt in 60 Sek. bewerben ${PFEIL}</div>
    <div class="unter arial">Ohne Lebenslauf · Ohne Anschreiben</div>`;
  },

  /* 3 · MARKER – Weiß, schwarze XXL-Typo mit grünen Marker-Balken */
  marker(f) {
    const v = f.h > 1500;
    const T = v ? 240 : 50;
    const sTop = T + (v ? 120 : 108), sFs = v ? 124 : 114, sLh = Math.round(sFs * .98);
    const kickTop = sTop + 4 * sLh + (v ? 30 : 22);
    const tTop = kickTop + (v ? 54 : 48), tFs = v ? 46 : 42;
    const ctaTop = v ? 1350 : 1118, ctaH = v ? 130 : 118;
    const kW = v ? 560 : 500;
    return `<style>${MX_CSS}
      body{width:${f.w}px;height:${f.h}px;background:#fefefe;color:${CI.schwarz}}
      .kopf{position:absolute;left:56px;right:56px;top:${T}px;display:flex;justify-content:space-between;align-items:center}
      .kopf img{height:${v ? 108 : 98}px;width:auto}
      .kopf span{font-weight:900;font-size:26px;letter-spacing:.12em;text-transform:uppercase;color:${CI.silber}}
      .stack{position:absolute;left:56px;top:${sTop}px;font-size:${sFs}px}
      .stack div{height:${sLh}px;display:flex;align-items:center}
      .stack .m{display:inline-block;background:${CI.gruen};color:#fff;padding:6px 20px 0;margin-left:-10px;transform:rotate(-1.5deg);border-radius:0 18px 0 18px}
      .kick{position:absolute;left:56px;top:${kickTop}px;font-weight:900;font-size:${v ? 32 : 29}px;letter-spacing:.12em;text-transform:uppercase;color:${CI.gruen}}
      .titelblock{left:56px;right:56px;top:${tTop}px;font-size:${tFs}px;background:${CI.schwarz};color:#fff;padding:28px 32px;border-radius:0 34px 0 34px}
      .mega{top:${ctaTop}px;height:${ctaH}px;background:${CI.gruen};color:#fff;font-size:${v ? 60 : 54}px}
      .mega svg{width:${v ? 56 : 50}px;height:${v ? 56 : 50}px}
      .stempel{width:${v ? 196 : 178}px;height:${v ? 196 : 178}px;right:${v ? 44 : 40}px;top:${sTop + (v ? 10 : 6)}px;background:${CI.schwarz};color:#fff;transform:rotate(10deg)}
      .stempel b{display:block;font-size:${v ? 38 : 34}px;letter-spacing:.01em}
      .stempel span{display:block;font-size:${v ? 22 : 20}px;letter-spacing:.06em;margin-top:6px}
      .unter{top:${ctaTop + ctaH + (v ? 24 : 16)}px;font-size:${v ? 31 : 28}px;color:#65686a}
      .plus{position:absolute;left:56px;right:56px;top:${tTop + Math.round(3 * tFs * 1.08) + 56 + (v ? 40 : 30)}px;display:grid;gap:${v ? 18 : 14}px}
      .plus div{display:flex;align-items:center;gap:18px;font-weight:900;text-transform:uppercase;font-size:${v ? 40 : 36}px;line-height:1}
      .plus i{flex:0 0 auto;width:${v ? 56 : 52}px;height:${v ? 56 : 52}px;background:${CI.gruen};border-radius:0 14px 0 14px;display:grid;place-items:center}
      .plus i svg{width:${v ? 34 : 32}px;height:${v ? 34 : 32}px;stroke:#fff}
    </style>
    <div class="kopf"><img src="${url(BILD.logoFarbeEng)}" alt=""><span>Wir stellen ein</span></div>
    <div class="stack xx">
      <div><span class="m">30 Tage</span></div>
      <div>Urlaub.</div>
      <div><span class="m">Sicherer</span></div>
      <div>Job.</div>
    </div>
    <div class="stempel"><div><b>Ohne</b><span>Lebens&shy;lauf</span></div></div>
    <img class="kasten" src="${url(BILD.kastenFrei)}" style="left:${f.w - kW + (v ? 190 : 150)}px;top:${sTop + 2 * sLh + (v ? 80 : 10)}px;width:${kW}px;transform:rotate(-8deg)" alt="">
    <div class="kick">Wir suchen dich als</div>
    <div class="titelblock">${TITEL_GROSS}</div>
    <div class="plus"><div><i>${HAKEN}</i>Attraktive Vergütung</div><div><i>${HAKEN}</i>VWL &amp; bAV · Dienstrad</div></div>
    <div class="mega">Jetzt in 60 Sek. bewerben ${PFEIL}</div>
    <div class="unter arial">Ohne Lebenslauf · Ohne Anschreiben</div>`;
  }
};


/* =====================================================================
   PREMIUM – hochwertig, farbig, mit klarem Grund zur Bewerbung.
   Farben aus der Oberland-Produktserie (oberlandmv.com, bilder/oberland-website/):
   jeder Kasten auf seiner Markenfarbe. Rahmen im CI (Grün/Weiß/Schwarz),
   Stelle als ein Block, Benefits mit Icons, CTA "ohne Lebenslauf".
   ===================================================================== */
const MOTIV = n => url(`bilder/oberland-website/motiv-${n}.jpg`);
const PR_CSS = `
  .tile{position:absolute;background-size:cover;background-position:center 58%}
  .kick{font-weight:900;font-size:26px;letter-spacing:.14em;text-transform:uppercase}
  .titel{font-weight:800;line-height:1.1;letter-spacing:-.01em;hyphens:manual}
  .bens{position:absolute;display:grid;grid-template-columns:1fr 1fr}
  .bens div{display:flex;align-items:center;gap:16px;font-weight:800;line-height:1.1}
  .bens i{flex:0 0 auto;border-radius:50%;display:grid;place-items:center}
  .cta{position:absolute;left:56px;right:56px;display:flex;align-items:center;justify-content:center;gap:16px;font-weight:900;border-radius:999px;box-shadow:0 18px 44px rgba(0,0,0,.3)}
  .cta svg{stroke:currentColor}
  .unter{position:absolute;left:0;right:0;text-align:center;font-weight:700}
`;
const BEN4 = [['urlaub', '30 Tage Urlaub'], ['sicher', 'Sicherer Arbeitsplatz'], ['vorsorge', 'VWL &amp; bAV'], ['rad', 'Dienstrad-Leasing']];

const PREMIUM = {
  /* 1 · MOSAIK – reduziert: Kastenwand + eine Botschaft + Stelle + 3 Benefits + CTA */
  mosaik(f) {
    const v = f.h > 1500;
    const tw = 360, th = v ? 300 : 330, rows = v ? 3 : 2;
    const mH = rows * th;
    const cardTop = mH - 80, cardH = v ? 160 : 150;
    const panelTop = mH - 30;
    const kickTop = cardTop + cardH + (v ? 40 : 38);
    const tTop = kickTop + 44, tFs = v ? 46 : 43;
    const bTop = tTop + Math.round(3 * tFs * 1.1) + (v ? 34 : 30);
    const ctaTop = bTop + (v ? 84 : 78), ctaH = v ? 116 : 106;
    const tiles = ['stiegl', 'ottakringer', 'puntigamer', 'hacker-pschorr', 'waldhaus', 'schoefferhofer', 'paulaner', 'hofbraeu', 'freistaedter'].slice(0, rows * 3);
    return `<style>${PR_CSS}
      body{width:${f.w}px;height:${f.h}px;background:linear-gradient(180deg,${CI.gruen} 0%,${CI.gruenTief} 100%)}
      .panel{position:absolute;left:0;right:0;top:${panelTop}px;bottom:0;background:linear-gradient(180deg,${CI.gruen} 0%,${CI.gruenTief} 100%);clip-path:polygon(0 46px,100% 0,100% 100%,0 100%)}
      .card{position:absolute;left:56px;right:56px;top:${cardTop}px;height:${cardH}px;background:#fff;border-radius:0 36px 0 36px;padding:0 30px 0 36px;box-shadow:0 22px 50px rgba(0,0,0,.35);display:flex;align-items:center;gap:24px}
      .card b{flex:1;font-weight:900;font-size:${v ? 50 : 47}px;line-height:1.04;color:${CI.gruen};letter-spacing:-.01em}
      .card img{flex:0 0 auto;height:${v ? 100 : 94}px;width:auto}
      .kick{position:absolute;left:56px;top:${kickTop}px;color:${CI.silberHell}}
      .titel{position:absolute;left:56px;right:56px;top:${tTop}px;font-size:${tFs}px;color:#fff}
      .drei{position:absolute;left:56px;right:56px;top:${bTop}px;display:flex;gap:34px;font-weight:800;font-size:${v ? 31 : 29}px;color:#fff}
      .drei span{display:flex;align-items:center;gap:12px}
      .drei svg{width:${v ? 32 : 30}px;height:${v ? 32 : 30}px;stroke:#fff}
      .cta{top:${ctaTop}px;height:${ctaH}px;background:#fff;color:${CI.gruen};font-size:${v ? 46 : 42}px}
      .cta svg{width:${v ? 42 : 38}px;height:${v ? 42 : 38}px}
      .unter{top:${ctaTop + ctaH + (v ? 22 : 16)}px;font-size:${v ? 29 : 26}px;color:${CI.silberHell}}
    </style>
    ${tiles.map((n, i) => `<div class="tile" style="left:${(i % 3) * tw}px;top:${Math.floor(i / 3) * th}px;width:${tw}px;height:${th}px;background-image:url('${MOTIV(n)}')"></div>`).join('')}
    <div class="panel"></div>
    <div class="card"><b>Kästen für ganz Europa.<br>Gefertigt von dir.</b><img src="${url(BILD.logoFarbeEng)}" alt=""></div>
    <div class="kick">Wir suchen dich als</div>
    <div class="titel">${TITEL_GROSS}</div>
    <div class="drei"><span>${HAKEN}30 Tage Urlaub</span><span>${HAKEN}Sicherer Job</span><span>${HAKEN}VWL &amp; bAV</span></div>
    <div class="cta">In 60 Sekunden bewerben ${PFEIL}</div>
    <div class="unter arial">Ohne Lebenslauf · Ohne Anschreiben</div>`;
  },

  /* 2 · 3 GRÜNDE – farbiges Produktfoto + drei nummerierte Gründe */
  gruende(f) {
    const v = f.h > 1500;
    const phH = v ? 640 : 460;
    const hTop = phH + (v ? 50 : 38);
    const rTop = hTop + (v ? 92 : 76), rH = v ? 128 : 100;
    const bandTop = rTop + 3 * rH + (v ? 30 : 20);
    const tTop = bandTop + (v ? 92 : 80), tFs = v ? 40 : 37;
    const ctaTop = tTop + Math.round(2 * tFs * 1.1) + (v ? 30 : 24), ctaH = v ? 112 : 100;
    return `<style>${PR_CSS}
      body{width:${f.w}px;height:${f.h}px;background:#fefefe;color:${CI.schwarz}}
      .foto{position:absolute;left:0;right:0;top:0;height:${phH}px;background:url('${MOTIV('puntigamer')}') center 62%/cover no-repeat}
      .logo{position:absolute;left:56px;top:${v ? 260 : 46}px;height:${v ? 92 : 82}px;width:auto;filter:drop-shadow(0 4px 14px rgba(0,0,0,.35))}
      .h{position:absolute;left:56px;right:56px;top:${hTop}px;font-weight:900;font-size:${v ? 54 : 48}px;line-height:1.02;color:${CI.gruen};letter-spacing:-.015em}
      .r{position:absolute;left:56px;right:56px;height:${rH}px;display:flex;align-items:center;gap:24px;border-top:2px solid rgba(34,93,57,.12)}
      .r .n{flex:0 0 auto;width:${v ? 84 : 70}px;height:${v ? 84 : 70}px;border-radius:0 22px 0 22px;background:${CI.gruen};color:#fff;display:grid;place-items:center;font-weight:900;font-size:${v ? 48 : 40}px}
      .r b{display:block;font-weight:900;font-size:${v ? 38 : 34}px;line-height:1.05;color:${CI.schwarz}}
      .r span{display:block;margin-top:6px;font-size:${v ? 27 : 24}px;color:#3e403f}
      .band{position:absolute;left:0;right:0;top:${bandTop}px;bottom:0;background:linear-gradient(180deg,${CI.gruen} 0%,${CI.gruenTief} 100%)}
      .kick{position:absolute;left:56px;top:${bandTop + (v ? 46 : 38)}px;color:${CI.silberHell}}
      .titel{position:absolute;left:56px;right:56px;top:${tTop}px;font-size:${tFs}px;color:#fff}
      .cta{top:${ctaTop}px;height:${ctaH}px;background:#fff;color:${CI.gruen};font-size:${v ? 44 : 40}px}
      .cta svg{width:${v ? 40 : 36}px;height:${v ? 40 : 36}px}
      .unter{top:${ctaTop + ctaH + (v ? 20 : 14)}px;font-size:${v ? 28 : 25}px;color:${CI.silberHell}}
    </style>
    <div class="foto"></div>
    <img class="logo" src="${url(BILD.logoWeiss)}" alt="">
    <div class="h">3 Gründe, dich jetzt zu bewerben</div>
    <div class="r" style="top:${rTop}px"><span class="n">1</span><div><b>Sicher seit fast 60 Jahren</b><span class="arial">Führend im Mehrweg für Europas Getränkebranche</span></div></div>
    <div class="r" style="top:${rTop + rH}px"><span class="n">2</span><div><b>Hightech an deiner Anlage</b><span class="arial">Spritzguss, Robotik, IML und GID</span></div></div>
    <div class="r" style="top:${rTop + 2 * rH}px"><span class="n">3</span><div><b>Mehr für dich</b><span class="arial">30 Tage Urlaub, VWL &amp; bAV, Dienstrad-Leasing</span></div></div>
    <div class="band"></div>
    <div class="kick">Wir suchen dich als</div>
    <div class="titel">${TITEL_GROSS}</div>
    <div class="cta">In 60 Sekunden bewerben ${PFEIL}</div>
    <div class="unter arial">Ohne Lebenslauf · Ohne Anschreiben</div>`;
  },

  /* 3 · PREISGEKRÖNT – Award-Motiv (Rot) als Qualitätsbeweis */
  preis(f) {
    const v = f.h > 1500;
    const phTop = v ? 120 : 0, phH = v ? 700 : 560;
    const cardTop = phTop + phH - (v ? 60 : 60), cardH = v ? 196 : 186;
    const kickTop = cardTop + cardH + (v ? 32 : 28);
    const tTop = kickTop + 44, tFs = v ? 44 : 41;
    const bTop = tTop + Math.round(3 * tFs * 1.1) + (v ? 30 : 24), bFs = v ? 31 : 29, bRow = v ? 62 : 56;
    const ctaTop = bTop + 2 * bRow + (v ? 30 : 22), ctaH = v ? 112 : 104;
    return `<style>${PR_CSS}
      body{width:${f.w}px;height:${f.h}px;background:#fefefe;color:${CI.schwarz}}
      .foto{position:absolute;left:0;right:0;top:${phTop}px;height:${phH}px;background:url('${url(BILD.auszeichnung)}') center ${v ? '40%' : 'top'}/cover no-repeat}
      .card{position:absolute;left:56px;right:56px;top:${cardTop}px;height:${cardH}px;background:${CI.gruen};color:#fff;border-radius:0 36px 0 36px;padding:24px 30px 24px 34px;box-shadow:0 22px 50px rgba(0,0,0,.3);display:flex;align-items:center;gap:24px}
      .card .tx{flex:1}
      .card b{display:block;font-weight:900;font-size:${v ? 48 : 45}px;line-height:1.03;letter-spacing:-.01em}
      .card span{display:block;margin-top:10px;font-size:${v ? 25 : 23}px;color:${CI.silberHell}}
      .card img{flex:0 0 auto;height:${v ? 96 : 88}px;width:auto}
      .toplogo{position:absolute;left:56px;top:28px;height:64px;width:auto}
      .kick{position:absolute;left:56px;top:${kickTop}px;color:${CI.silber}}
      .titel{position:absolute;left:56px;right:56px;top:${tTop}px;font-size:${tFs}px;color:${CI.gruen}}
      .bens{left:56px;right:56px;top:${bTop}px;gap:0 24px}
      .bens div{height:${bRow}px;font-size:${bFs}px;color:${CI.schwarz}}
      .bens i{width:${bFs + 22}px;height:${bFs + 22}px;background:${CI.gruen}}
      .bens i svg{width:${bFs - 2}px;height:${bFs - 2}px;stroke:#fff}
      .cta{top:${ctaTop}px;height:${ctaH}px;background:${CI.gruen};color:#fff;font-size:${v ? 44 : 40}px}
      .cta svg{width:${v ? 40 : 36}px;height:${v ? 40 : 36}px}
      .unter{top:${ctaTop + ctaH + (v ? 20 : 14)}px;font-size:${v ? 28 : 25}px;color:#65686a}
    </style>
    <div class="foto"></div>
    <div class="card"><div class="tx"><b>Preisgekrönte Kästen.<br>Gemacht von Profis wie dir.</b><span class="arial">Deutscher Verpackungspreis &amp; World Star Packaging Award</span></div><img src="${url(BILD.logoWeiss)}" alt=""></div>
    <div class="kick">Wir suchen dich als</div>
    <div class="titel">${TITEL_GROSS}</div>
    <div class="bens">${BEN4.map(([k, t]) => `<div><i>${ic(k, 2.1)}</i>${t}</div>`).join('')}</div>
    <div class="cta">In 60 Sekunden bewerben ${PFEIL}</div>
    <div class="unter arial">Ohne Lebenslauf · Ohne Anschreiben</div>`;
  }
};


/* Mosaik im Querformat 1,91 : 1 (Meta Link-Anzeige / Feed quer), 1920 × 1005 */
function mosaikQuer() {
  const W = 1920, H = 1005, t = 335;                 // 3 × 3 Kacheln = 1005 × 1005 links
  const tiles = ['stiegl', 'ottakringer', 'puntigamer', 'hacker-pschorr', 'waldhaus', 'schoefferhofer', 'paulaner', 'hofbraeu', 'freistaedter'];
  const L = 1040, R = 70;                           // Textspalte rechts
  return `<style>${PR_CSS}
    body{width:${W}px;height:${H}px;background:${CI.gruenTief}}
    .panel{position:absolute;left:960px;right:0;top:0;bottom:0;background:linear-gradient(180deg,${CI.gruen} 0%,${CI.gruenTief} 100%);clip-path:polygon(70px 0,100% 0,100% 100%,0 100%)}
    .card{position:absolute;left:900px;right:${R}px;top:128px;height:176px;background:#fff;border-radius:0 40px 0 40px;padding:0 34px 0 42px;box-shadow:0 22px 50px rgba(0,0,0,.35);display:flex;align-items:center;gap:26px}
    .card b{flex:1;font-weight:900;font-size:56px;line-height:1.04;color:${CI.gruen};letter-spacing:-.01em}
    .card img{flex:0 0 auto;height:110px;width:auto}
    .kick{position:absolute;left:${L}px;top:354px;color:${CI.silberHell}}
    .titel{position:absolute;left:${L}px;right:${R}px;top:398px;font-size:46px;color:#fff}
    .drei{position:absolute;left:${L}px;right:${R}px;top:606px;display:flex;gap:30px;font-weight:800;font-size:31px;color:#fff;white-space:nowrap}
    .drei span{display:flex;align-items:center;gap:12px}
    .drei svg{width:32px;height:32px;stroke:#fff;flex:0 0 auto}
    .cta{left:${L}px;right:${R}px;top:688px;height:116px;background:#fff;color:${CI.gruen};font-size:46px}
    .cta svg{width:42px;height:42px}
    .unter{left:${L}px;right:${R}px;top:826px;font-size:28px;color:${CI.silberHell}}
  </style>
  ${tiles.map((n, i) => `<div class="tile" style="left:${(i % 3) * t}px;top:${Math.floor(i / 3) * t}px;width:${t}px;height:${t}px;background-image:url('${MOTIV(n)}')"></div>`).join('')}
  <div class="panel"></div>
  <div class="card"><b>Kästen für ganz Europa.<br>Gefertigt von dir.</b><img src="${url(BILD.logoFarbeEng)}" alt=""></div>
  <div class="kick">Wir suchen dich als</div>
  <div class="titel">${TITEL_GROSS}</div>
  <div class="drei"><span>${HAKEN}30 Tage Urlaub</span><span>${HAKEN}Sicherer Job</span><span>${HAKEN}VWL &amp; bAV</span></div>
  <div class="cta">In 60 Sekunden bewerben ${PFEIL}</div>
  <div class="unter arial">Ohne Lebenslauf · Ohne Anschreiben</div>`;
}

/* =====================================================================
   INSTAGRAM – Profilbild, Story-Highlight-Cover, 6 Start-Posts
   Posts 1080 × 1350 (4:5). Das Profilraster zeigt 3:4 – dabei fallen
   links/rechts je ~34 px weg; alle Inhalte halten mindestens 56 px Rand.
   Raster nach dem Posten (neuester Post oben links):
       6 Stelle (Grün)   5 Check (Silber|Grün)   4 Arbeitgeber (Weiß)
       3 Zahlen (Silber) 2 Auszeichnung (Weiß)   1 Hallo (Grün)
   ===================================================================== */
const ICON = {
  jobs:     '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  benefits: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  ueberuns: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  mehrweg:  '<path d="M21 12a9 9 0 0 1-15.5 6.2"/><path d="M3 12a9 9 0 0 1 15.5-6.2"/><path d="M18.5 2.5v3.7h-3.7"/><path d="M5.5 21.5v-3.7h3.7"/>'
};
const highlight = icon => `<style>
    body{width:1080px;height:1920px;background:${CI.gruen}}
    .ring{position:absolute;left:50%;top:50%;width:620px;height:620px;transform:translate(-50%,-50%);border-radius:50%;border:6px solid rgba(255,255,255,.35);display:grid;place-items:center}
    .ring svg{width:330px;height:330px;stroke:#fff}
  </style><div class="ring"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icon}</svg></div>`;

const P45 = FORMATE['4x5'];
const INSTAGRAM = {
  /* Profilbild – wie Facebook (Kreis-sicher); Grün sticht im Feed/Story-Ring besser heraus */
  'instagram/instagram-profilbild':       { ...FACEBOOK['facebook-profilbild-gruen'] },
  'instagram/instagram-profilbild-weiss': { ...FACEBOOK['facebook-profilbild'] },

  'instagram/highlight-jobs':     { w: 1080, h: 1920, html: () => highlight(ICON.jobs) },
  'instagram/highlight-benefits': { w: 1080, h: 1920, html: () => highlight(ICON.benefits) },
  'instagram/highlight-ueber-uns':{ w: 1080, h: 1920, html: () => highlight(ICON.ueberuns) },
  'instagram/highlight-mehrweg':  { w: 1080, h: 1920, html: () => highlight(ICON.mehrweg) },

  /* POST 1 · Hallo – Vorstellung, Waldhaus-Kasten auf Grün */
  'instagram/post-1-hallo': { w: 1080, h: 1350, html: () => `<style>
      body{width:1080px;height:1350px;background:linear-gradient(180deg,${CI.waldTop} 0%,${CI.waldMitte} 55%,${CI.waldUnten} 100%)}
      .logo{position:absolute;left:72px;top:68px;height:110px;width:auto}
      .text{position:absolute;left:72px;right:72px;top:236px}
      .eyebrow{display:flex;align-items:center;gap:14px;font-weight:800;font-size:30px;letter-spacing:.08em;text-transform:uppercase;color:${CI.silberHell}}
      .eyebrow i{width:14px;height:14px;border-radius:50%;background:${CI.silberHell};box-shadow:0 0 0 6px rgba(201,203,204,.25)}
      h1{margin-top:18px;font-weight:800;font-size:76px;line-height:1.04}
      .sub{margin-top:20px;font-size:31px;line-height:1.4;color:#e3ece6;max-width:900px}
      .schleier{position:absolute;left:0;right:0;bottom:0;height:330px;background:linear-gradient(180deg,rgba(3,54,28,0) 0%,rgba(3,45,23,.94) 60%)}
      .fuss{position:absolute;left:72px;right:72px;bottom:70px;display:flex;align-items:flex-end;justify-content:space-between}
      .fuss b{font-weight:700;font-size:58px;line-height:1}
      .fuss span{font-size:26px;color:${CI.silberHell}}
    </style>
    ${waldhausKasten({ left: 40, top: 560, width: 1000, fadeBottom: 66 })}
    <div class="schleier"></div>
    <img class="logo" src="${url(BILD.logoWeiss)}" alt="">
    <div class="text">
      <div class="eyebrow"><i></i>Hallo Instagram!</div>
      <h1>Wir sind Oberland MV.</h1>
      <div class="sub arial">Seit fast 60 Jahren entwickeln wir langlebige Mehrweglösungen für Europas Getränkebranche.</div>
    </div>
    <div class="fuss"><b>Natürlich geht’s!</b><span class="arial">Bad Wurzach</span></div>` },

  /* POST 2 · Auszeichnung – weiß, Motiv Deutscher Verpackungspreis */
  'instagram/post-2-auszeichnung': { w: 1080, h: 1350, html: () => `<style>
      body{width:1080px;height:1350px;background:#fefefe;color:${CI.schwarz}}
      .logo{position:absolute;left:66px;top:56px;height:120px;width:auto}
      .text{position:absolute;left:66px;right:66px;top:226px}
      .kicker{font-weight:800;font-size:25px;letter-spacing:.14em;text-transform:uppercase;color:${CI.silber}}
      h1{margin-top:10px;font-weight:800;font-size:76px;line-height:1.03;color:${CI.gruen}}
      .bild{position:absolute;left:66px;right:66px;top:410px;height:632px;border-radius:0 40px 0 40px;overflow:hidden;background:url('${url(BILD.auszeichnung)}') center/cover no-repeat;box-shadow:0 20px 50px rgba(13,55,31,.18)}
      .bar{position:absolute;left:0;right:0;top:1102px;bottom:0;background:${CI.gruen};color:#fff;padding:42px 66px}
      .bar b{display:block;font-weight:800;font-size:36px;line-height:1.15}
      .bar span{display:block;margin-top:10px;font-size:26px;color:${CI.silberHell}}
    </style>
    <img class="logo" src="${url(BILD.logoFarbeEng)}" alt="">
    <div class="text"><div class="kicker">Ausgezeichnet</div><h1>Preisgekrönt.</h1></div>
    <div class="bild"></div>
    <div class="bar"><b>Deutscher Verpackungspreis &amp; World Star Packaging Award</b><span class="arial">Unser Qualitätsanspruch – seit fast 60 Jahren.</span></div>` },

  /* POST 3 · Zahlen & Fakten – Silber (zweite CI-Farbe) */
  'instagram/post-3-zahlen': { w: 1080, h: 1350, html: () => `<style>
      body{width:1080px;height:1350px;background:${CI.silber}}
      .logo{position:absolute;left:66px;top:62px;height:104px;width:auto}
      h1{position:absolute;left:66px;right:66px;top:214px;font-weight:800;font-size:74px;line-height:1.04}
      .grid{position:absolute;left:66px;right:66px;top:400px;display:grid;grid-template-columns:1fr 1fr;gap:26px}
      .k{background:#fff;border-radius:0 34px 0 34px;padding:38px 34px;height:330px;display:flex;flex-direction:column;justify-content:flex-end}
      .k i{width:76px;height:76px;border-radius:50%;background:#e6efe9;display:grid;place-items:center;margin-bottom:auto}
      .k i svg{width:38px;height:38px;stroke:${CI.gruen}}
      .k b{font-weight:800;font-size:58px;line-height:1.02;color:${CI.gruen}}
      .k span{margin-top:12px;font-size:27px;line-height:1.35;color:${CI.schwarz}}
      .fuss{position:absolute;left:66px;right:66px;bottom:66px;display:flex;justify-content:space-between;align-items:flex-end}
      .fuss b{font-weight:700;font-size:50px}
      .fuss span{font-size:25px}
    </style>
    <img class="logo" src="${url(BILD.logoWeiss)}" alt="">
    <h1>Das ist Oberland MV.</h1>
    <div class="grid">
      <div class="k"><i><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></i><b>Fast 60</b><span class="arial">Jahre Qualitätsanspruch</span></div>
      <div class="k">${'<i><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICON.mehrweg + '</svg></i>'}<b>Führend</b><span class="arial">im Mehrweg für Europas Getränkebranche</span></div>
      <div class="k"><i><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.5 13.2 17 22l-5-3-5 3 1.5-8.8"/></svg></i><b>Preis&shy;gekrönt</b><span class="arial">Deutscher Verpackungspreis &amp; World Star</span></div>
      <div class="k"><i><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg></i><b>A bis Z</b><span class="arial">Entwicklung, Fertigung und Recycling</span></div>
    </div>
    <div class="fuss"><b>Natürlich geht’s!</b><span class="arial">Bad Wurzach</span></div>` },

  /* POSTS 4–6 · die Anzeigenmotive, CTA auf "Link in der Bio" umgestellt */
  'instagram/post-4-arbeitgeber': { ...P45, html: () => MOTIVE.arbeitgeber(P45, { cta: 'Link in der Bio' }) },
  'instagram/post-5-check':       { ...P45, html: () => MOTIVE.check(P45,       { cta: 'Link in der Bio' }) },
  'instagram/post-6-stelle':      { ...P45, html: () => MOTIVE.stelle(P45,      { cta: 'Bewerbung: Link in der Bio' }) }
};

/* =====================================================================
   RENDERN
   ===================================================================== */
const page = (w, h, body) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>${BASE_CSS} html,body{width:${w}px;height:${h}px}</style></head><body>${body}</body></html>`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ deviceScaleFactor: 1 });
const p = await ctx.newPage();
const fertig = [];

async function render(name, w, h, body) {
  writeFileSync(TMP, page(w, h, body));
  await p.setViewportSize({ width: w, height: h });
  await p.goto(pathToFileURL(TMP).href, { waitUntil: 'load' });
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; })));
  });
  await p.waitForTimeout(250);
  const out = join(HERE, name + '.png');
  await p.screenshot({ path: out, clip: { x: 0, y: 0, width: w, height: h } });
  fertig.push(`${name}.png (${w} × ${h})`);
}

for (const [motiv, fn] of Object.entries(MOTIVE))
  for (const [fmtName, f] of Object.entries(FORMATE))
    await render(`oberland-${motiv}-${fmtName}`, f.w, f.h, fn(f));
for (const [motiv, fn] of Object.entries(PREMIUM))
  for (const [fmtName, f] of Object.entries(FORMATE))
    await render(`oberland-premium-${motiv}-${fmtName}`, f.w, f.h, fn(f));
await render('oberland-premium-mosaik-quer', 1920, 1005, mosaikQuer());
for (const [motiv, fn] of Object.entries(MAX))
  for (const [fmtName, f] of Object.entries(FORMATE))
    await render(`oberland-max-${motiv}-${fmtName}`, f.w, f.h, fn(f));
for (const [motiv, fn] of Object.entries(FOKUS))
  for (const [fmtName, f] of Object.entries(FORMATE))
    await render(`oberland-fokus-${motiv}-${fmtName}`, f.w, f.h, fn(f));
for (const [motiv, fn] of Object.entries(KNALLER))
  for (const [fmtName, f] of Object.entries(FORMATE))
    await render(`oberland-knaller-${motiv}-${fmtName}`, f.w, f.h, fn(f));
for (const [name, fb] of Object.entries(FACEBOOK))
  await render(name, fb.w, fb.h, fb.html());
mkdirSync(join(HERE, 'instagram'), { recursive: true });
for (const [name, ig] of Object.entries(INSTAGRAM))
  await render(name, ig.w, ig.h, ig.html());

await browser.close();
if (existsSync(TMP)) unlinkSync(TMP);
console.log('Gerendert:\n  ' + fertig.join('\n  '));
