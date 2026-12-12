// Original SVG art for Jamu Senja, drawn in code: the jamu seller, the
// creatures of the crater path, and a small icon for every card family.
// Flat shapes in the warm senja palette (milk-brown, terracotta, cream).

const S = (inner) => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`;

export const CREATURE_ART = {
  player: S(`
    <ellipse cx="100" cy="186" rx="46" ry="8" fill="#000" opacity="0.25"/>
    <path d="M70 120 L130 120 L138 182 L62 182 Z" fill="#7a3b2e"/>
    <path d="M70 120 L130 120 L133 140 L67 140 Z" fill="#a85b3f"/>
    <circle cx="82" cy="155" r="4" fill="#e8c98a"/><circle cx="100" cy="162" r="4" fill="#e8c98a"/><circle cx="118" cy="155" r="4" fill="#e8c98a"/>
    <path d="M74 78 Q100 66 126 78 L132 122 L68 122 Z" fill="#c96f4a"/>
    <path d="M92 74 L100 96 L108 74 L104 70 L96 70 Z" fill="#f3e2c2"/>
    <rect x="118" y="86" width="30" height="38" rx="6" fill="#8a5a33"/>
    <rect x="124" y="78" width="7" height="14" rx="3" fill="#5f7d4f"/><rect x="135" y="80" width="7" height="12" rx="3" fill="#b3543f"/>
    <path d="M76 84 Q58 100 62 118" stroke="#e8b08a" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M124 84 Q140 96 138 112" stroke="#e8b08a" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="52" r="24" fill="#f0bd93"/>
    <path d="M76 52 Q76 24 100 24 Q124 24 124 52 Q124 38 112 34 Q100 30 88 34 Q76 38 76 52Z" fill="#2e1a12"/>
    <circle cx="100" cy="22" r="9" fill="#2e1a12"/>
    <circle cx="100" cy="22" r="3.5" fill="#e8c98a"/>
    <circle cx="91" cy="52" r="2.6" fill="#2e1a12"/><circle cx="109" cy="52" r="2.6" fill="#2e1a12"/>
    <path d="M94 62 Q100 66 106 62" stroke="#a85b3f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="84" cy="59" r="3.4" fill="#e58a6b" opacity="0.7"/><circle cx="116" cy="59" r="3.4" fill="#e58a6b" opacity="0.7"/>`),

  tikus: S(`
    <ellipse cx="104" cy="176" rx="58" ry="9" fill="#000" opacity="0.25"/>
    <path d="M150 150 Q196 138 188 104" stroke="#c98a7a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="104" cy="138" rx="56" ry="34" fill="#8d7d74"/>
    <ellipse cx="104" cy="148" rx="42" ry="22" fill="#a08d81"/>
    <circle cx="52" cy="118" r="26" fill="#8d7d74"/>
    <circle cx="44" cy="94" r="13" fill="#8d7d74"/><circle cx="44" cy="94" r="7" fill="#e3a48f"/>
    <circle cx="66" cy="92" r="11" fill="#7d6d64"/><circle cx="66" cy="92" r="6" fill="#e3a48f"/>
    <ellipse cx="32" cy="128" rx="10" ry="7" fill="#e3a48f"/>
    <circle cx="52" cy="114" r="3.4" fill="#241a14"/>
    <path d="M28 122 L8 118 M28 130 L9 132" stroke="#d8c9bd" stroke-width="2"/>
    <rect x="34" y="134" width="7" height="9" fill="#f5efe4"/>
    <ellipse cx="76" cy="170" rx="12" ry="6" fill="#7d6d64"/><ellipse cx="130" cy="170" rx="12" ry="6" fill="#7d6d64"/>`),

  ular: S(`
    <ellipse cx="100" cy="178" rx="62" ry="9" fill="#000" opacity="0.25"/>
    <ellipse cx="100" cy="162" rx="58" ry="20" fill="#4f7d3a"/>
    <ellipse cx="100" cy="146" rx="44" ry="16" fill="#5d8f45"/>
    <path d="M96 148 Q84 100 96 66" stroke="#5d8f45" stroke-width="26" fill="none" stroke-linecap="round"/>
    <path d="M96 148 Q84 100 96 66" stroke="#6fa352" stroke-width="10" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="52" rx="22" ry="16" fill="#5d8f45"/>
    <path d="M118 56 L138 60 M138 60 L132 52 M138 60 L132 68" stroke="#c94f4f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="106" cy="47" r="3.6" fill="#1d1408"/><circle cx="90" cy="47" r="3.6" fill="#1d1408"/>
    <circle cx="70" cy="150" r="5" fill="#3c612c"/><circle cx="112" cy="156" r="5" fill="#3c612c"/><circle cx="92" cy="110" r="4" fill="#3c612c"/><circle cx="88" cy="84" r="4" fill="#3c612c"/>
    <path d="M148 158 Q176 150 172 128" stroke="#4f7d3a" stroke-width="9" fill="none" stroke-linecap="round"/>`),

  tuyul: S(`
    <ellipse cx="100" cy="182" rx="34" ry="7" fill="#000" opacity="0.25"/>
    <path d="M84 118 L116 118 L120 146 L80 146 Z" fill="#3f5a6b"/>
    <path d="M86 146 L84 176 M114 146 L116 176" stroke="#f0bd93" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="100" cy="100" rx="24" ry="24" fill="#f0bd93"/>
    <path d="M78 92 Q58 104 64 122 M122 92 Q142 104 136 122" stroke="#f0bd93" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="54" r="30" fill="#f6c79b"/>
    <circle cx="88" cy="52" r="4" fill="#241a14"/><circle cx="112" cy="52" r="4" fill="#241a14"/>
    <path d="M86 68 Q100 78 114 68" stroke="#a85b3f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M94 72 L96 78 L100 72 L104 78 L106 72" fill="#fff"/>
    <circle cx="76" cy="62" r="4" fill="#e58a6b" opacity="0.7"/><circle cx="124" cy="62" r="4" fill="#e58a6b" opacity="0.7"/>
    <circle cx="100" cy="30" r="5" fill="#2e1a12"/>`),

  kuntilanak: S(`
    <ellipse cx="100" cy="184" rx="42" ry="8" fill="#000" opacity="0.3"/>
    <path d="M100 30 Q64 60 66 110 Q58 156 70 182 L130 182 Q142 156 134 110 Q136 60 100 30Z" fill="#f2ead8"/>
    <path d="M100 30 Q64 60 66 110 Q58 156 70 182 L86 182 Q76 120 82 66 Q86 40 100 30Z" fill="#e2d6bd"/>
    <path d="M74 44 Q64 96 72 140 M126 44 Q136 96 128 140" stroke="#1d140f" stroke-width="10" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="58" rx="20" ry="24" fill="#f6efe0"/>
    <path d="M80 50 Q100 30 120 50 Q120 36 100 34 Q80 36 80 50Z" fill="#1d140f"/>
    <ellipse cx="92" cy="58" rx="3" ry="4.4" fill="#140d08"/><ellipse cx="108" cy="58" rx="3" ry="4.4" fill="#140d08"/>
    <ellipse cx="100" cy="72" rx="3.4" ry="5" fill="#7a2e2e"/>
    <path d="M70 118 Q50 128 44 146 M130 118 Q150 128 156 146" stroke="#f2ead8" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M44 146 L36 158 M156 146 L164 158" stroke="#e8dcc2" stroke-width="4" stroke-linecap="round"/>`),

  genderuwo: S(`
    <ellipse cx="100" cy="184" rx="56" ry="9" fill="#000" opacity="0.3"/>
    <path d="M52 90 Q100 58 148 90 Q160 140 146 180 L54 180 Q40 140 52 90Z" fill="#3a2417"/>
    <path d="M60 96 Q100 74 140 96 Q146 134 138 168 L62 168 Q54 134 60 96Z" fill="#4a2f1d"/>
    <path d="M52 104 Q26 122 30 152 M148 104 Q174 122 170 152" stroke="#3a2417" stroke-width="20" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="76" rx="30" ry="26" fill="#5a3a24"/>
    <path d="M74 62 Q100 46 126 62 L122 52 Q100 40 78 52Z" fill="#2c1a0e"/>
    <circle cx="89" cy="74" r="4.4" fill="#e04a3a"/><circle cx="111" cy="74" r="4.4" fill="#e04a3a"/>
    <path d="M84 90 Q100 98 116 90 L112 100 L106 92 L100 100 L94 92 L88 100Z" fill="#e8ddc8"/>
    <path d="M70 120 L76 132 L82 120 M118 120 L124 132 L130 120" stroke="#2c1a0e" stroke-width="4" fill="none"/>`),

  naga: S(`
    <ellipse cx="104" cy="182" rx="66" ry="9" fill="#000" opacity="0.3"/>
    <path d="M40 168 Q70 120 52 92 Q40 70 66 52" stroke="#a83a2a" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M66 52 Q110 26 150 48 Q178 64 168 96" stroke="#b8452f" stroke-width="26" fill="none" stroke-linecap="round"/>
    <path d="M168 96 Q176 128 152 146" stroke="#a83a2a" stroke-width="18" fill="none" stroke-linecap="round"/>
    <path d="M52 92 L40 78 L62 80 M70 52 L62 34 L80 42 M150 48 L158 30 L168 46" fill="#e8a33d"/>
    <ellipse cx="158" cy="62" rx="26" ry="18" fill="#c14a30"/>
    <path d="M172 48 L186 32 M186 32 L178 34 M186 32 L184 42 M150 44 L142 28" stroke="#e8c98a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="162" cy="58" r="4.4" fill="#ffd75e"/><circle cx="162" cy="58" r="2" fill="#241a14"/>
    <path d="M176 70 Q186 74 182 82 M182 82 L176 76 M182 82 L174 84" stroke="#f0a08a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M146 74 L150 84 L156 74 L160 84 L166 74" fill="#f5efe4"/>
    <path d="M84 108 Q100 100 116 108 M70 140 Q88 132 104 140" stroke="#e8c98a" stroke-width="4" fill="none"/>
    <path d="M118 128 L132 142 M132 142 L124 142 M132 142 L130 134" stroke="#e8c98a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M96 34 Q104 20 96 10 Q112 16 110 30 Q118 22 116 12 Q128 24 118 38 Q106 46 96 34Z" fill="#e8763d"/>`),
};

const I = (inner) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`;

export const CARD_ICON = {
  keris: I(`<path d="M32 4 Q38 14 32 22 Q38 30 32 38 Q36 44 32 50 L32 54 L28 50 Q24 44 28 38 Q22 30 28 22 Q22 14 28 4Z" fill="#d8dde2"/><rect x="24" y="50" width="16" height="5" rx="2" fill="#8a5a33"/><rect x="29" y="55" width="6" height="6" fill="#5a3a24"/>`),
  perisai: I(`<path d="M32 4 L54 10 L54 30 Q54 50 32 60 Q10 50 10 30 L10 10Z" fill="#a85b3f"/><path d="M32 10 L48 14 L48 30 Q48 45 32 53 Q16 45 16 30 L16 14Z" fill="#c96f4a"/><circle cx="32" cy="28" r="5" fill="#e8c98a"/><circle cx="22" cy="20" r="2.4" fill="#f3e2c2"/><circle cx="42" cy="20" r="2.4" fill="#f3e2c2"/><circle cx="32" cy="42" r="2.4" fill="#f3e2c2"/>`),
  jamu: I(`<path d="M26 10 L38 10 L38 18 Q46 24 46 36 Q46 54 32 54 Q18 54 18 36 Q18 24 26 18Z" fill="#5f7d4f"/><rect x="24" y="6" width="16" height="6" rx="2" fill="#8a5a33"/><path d="M24 34 Q32 28 40 34 Q40 46 32 48 Q24 46 24 34Z" fill="#7fa35f"/>`),
  cabai: I(`<path d="M40 14 Q54 26 50 42 Q46 56 30 58 Q44 48 42 34 Q40 22 32 16Z" fill="#c93a2a"/><path d="M32 16 Q30 8 38 5 Q36 12 40 14" stroke="#4f7d3a" stroke-width="4" fill="none"/><path d="M22 22 Q34 30 32 44 Q30 54 20 56 Q28 46 26 34 Q24 26 16 22Z" fill="#e04a3a"/>`),
  sate: I(`<path d="M14 58 L44 10 M26 58 L54 14" stroke="#d8b98a" stroke-width="3"/><rect x="30" y="22" width="11" height="9" rx="3" transform="rotate(38 35 26)" fill="#a85b3f"/><rect x="24" y="32" width="11" height="9" rx="3" transform="rotate(38 29 36)" fill="#c96f4a"/><rect x="40" y="26" width="10" height="8" rx="3" transform="rotate(38 45 30)" fill="#a85b3f"/>`),
  rempah: I(`<path d="M12 34 L52 34 Q50 54 32 54 Q14 54 12 34Z" fill="#6b4a33"/><ellipse cx="32" cy="34" rx="20" ry="5" fill="#8a5a33"/><path d="M40 30 L52 12" stroke="#d8b98a" stroke-width="5" stroke-linecap="round"/><circle cx="26" cy="30" r="4" fill="#e8763d"/><circle cx="36" cy="29" r="3.4" fill="#c93a2a"/>`),
  kopi: I(`<path d="M14 24 L44 24 L42 48 Q41 54 35 54 L23 54 Q17 54 16 48Z" fill="#f3e2c2"/><path d="M44 28 Q56 30 54 38 Q52 45 43 44" stroke="#f3e2c2" stroke-width="4" fill="none"/><ellipse cx="29" cy="24" rx="15" ry="3.4" fill="#4a2c1a"/><path d="M24 16 Q22 10 26 6 M34 16 Q32 10 36 6" stroke="#d8c9bd" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  gamelan: I(`<circle cx="32" cy="30" r="20" fill="#c9973f"/><circle cx="32" cy="30" r="13" fill="#e0aa4e"/><circle cx="32" cy="30" r="6" fill="#8a5a33"/><path d="M14 52 L50 52" stroke="#6b4a33" stroke-width="5" stroke-linecap="round"/>`),
  wayang: I(`<path d="M32 6 Q40 14 38 22 L44 34 L38 36 L40 52 L24 52 L26 36 L20 34 L26 22 Q24 14 32 6Z" fill="#3a2417"/><circle cx="32" cy="16" r="2.4" fill="#e8c98a"/><path d="M26 40 L38 40 M28 46 L36 46" stroke="#e8c98a" stroke-width="2"/>`),
  silat: I(`<circle cx="36" cy="12" r="6" fill="#e8b08a"/><path d="M34 20 L26 34 L14 40 M34 20 L44 28 L54 26 M26 34 L30 48 L24 58 M26 34 L40 44 L48 56" stroke="#a85b3f" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  api: I(`<path d="M32 4 Q40 18 46 26 Q54 36 48 48 Q42 58 32 58 Q22 58 16 48 Q10 36 18 26 Q22 20 26 14 Q27 22 32 26 Q30 14 32 4Z" fill="#e8763d"/><path d="M32 30 Q38 38 36 46 Q34 52 32 52 Q28 52 27 46 Q26 38 32 30Z" fill="#ffd75e"/>`),
  tombak: I(`<path d="M32 2 L40 16 L34 22 L34 58 L30 58 L30 22 L24 16Z" fill="#d8dde2"/><rect x="30" y="22" width="4" height="36" fill="#8a5a33"/><path d="M24 24 Q32 28 40 24 L38 32 Q32 35 26 32Z" fill="#c93a2a"/>`),
  selendang: I(`<path d="M6 22 Q20 10 32 22 Q44 34 58 22 L58 36 Q44 48 32 36 Q20 24 6 36Z" fill="#c96f8a"/><path d="M6 30 Q20 18 32 30 Q44 42 58 30" stroke="#e8a3b8" stroke-width="3" fill="none"/>`),
  bunga: I(`<circle cx="32" cy="18" r="8" fill="#e8a3b8"/><circle cx="18" cy="30" r="8" fill="#e8a3b8"/><circle cx="46" cy="30" r="8" fill="#e8a3b8"/><circle cx="24" cy="44" r="8" fill="#e8a3b8"/><circle cx="40" cy="44" r="8" fill="#e8a3b8"/><circle cx="32" cy="32" r="7" fill="#ffd75e"/>`),
  tungku: I(`<path d="M14 34 L50 34 L46 56 L18 56Z" fill="#6b4a33"/><path d="M20 34 Q24 20 32 24 Q30 14 36 8 Q44 16 40 26 Q46 28 44 34Z" fill="#e8763d"/><path d="M18 44 L46 44" stroke="#4a2c1a" stroke-width="4"/>`),
  doa: I(`<circle cx="32" cy="20" r="9" fill="#ffd75e"/><path d="M32 4 L32 8 M14 20 L18 20 M46 20 L50 20 M19 7 L22 11 M45 7 L42 11" stroke="#ffd75e" stroke-width="3" stroke-linecap="round"/><path d="M14 44 Q24 36 32 44 Q40 36 50 44 L50 54 Q40 48 32 54 Q24 48 14 54Z" fill="#f3e2c2"/>`),
};

export function creatureSvg(art) {
  return CREATURE_ART[art] || CREATURE_ART.tikus;
}

export function cardIconSvg(art) {
  return CARD_ICON[art] || CARD_ICON.keris;
}

/** Layered crater-at-dusk backdrop used on the title screen. */
export function backdropSvg() {
  return `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3a1c2e"/><stop offset="0.45" stop-color="#7a2e2a"/>
        <stop offset="0.75" stop-color="#c96f3d"/><stop offset="1" stop-color="#e8a35c"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="700" fill="url(#sky)"/>
    <circle cx="600" cy="315" r="105" fill="#f7c873" opacity="0.92"/>
    <circle cx="600" cy="315" r="140" fill="#f7c873" opacity="0.18"/>
    <ellipse cx="240" cy="250" rx="120" ry="20" fill="#f3e2c2" opacity="0.14"/>
    <ellipse cx="960" cy="205" rx="140" ry="22" fill="#f3e2c2" opacity="0.12"/>
    <path d="M0 470 L180 380 L340 440 L520 360 L700 430 L880 370 L1040 440 L1200 390 L1200 700 L0 700Z" fill="#5a2a26"/>
    <path d="M240 700 L420 430 L540 470 L600 380 L660 470 L790 430 L970 700Z" fill="#3a1c1c"/>
    <path d="M540 470 L600 380 L660 470 L632 470 L600 420 L568 470Z" fill="#e8763d"/>
    <path d="M0 560 L200 510 L420 560 L640 520 L860 560 L1200 515 L1200 700 L0 700Z" fill="#2a1414"/>
    <circle cx="180" cy="120" r="2.4" fill="#f3e2c2"/><circle cx="330" cy="80" r="1.8" fill="#f3e2c2"/>
    <circle cx="880" cy="100" r="2.2" fill="#f3e2c2"/><circle cx="1030" cy="160" r="1.8" fill="#f3e2c2"/>
    <circle cx="720" cy="60" r="1.6" fill="#f3e2c2"/><circle cx="90" cy="210" r="1.6" fill="#f3e2c2"/>
  </svg>`;
}
