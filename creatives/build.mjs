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
