import { useId } from 'react';
import type { GarmentColorway, GarmentSilhouette, LookbookFrame } from '../data/products';

/**
 * Hand-inked, color-reactive Manga Comic Streetwear Garment Illustrations.
 * Every silhouette dynamically adopts the selected GarmentColorway (body, trim,
 * sunburst/vermilion accents, and Ben-Day halftone screentone shading).
 */
export function GarmentArt({
  silhouette,
  colorway,
  size = 'card',
}: {
  silhouette: GarmentSilhouette;
  colorway: GarmentColorway;
  size?: 'thumb' | 'card' | 'hero' | 'pdp';
}) {
  const uid = useId().replace(/:/g, '');
  const dotId = `dots-${uid}`;
  const speedId = `spd-${uid}`;
  const inkStroke = colorway.body === '#faf6ec' ? '#000000' : '#000000';
  const stitchStroke = colorway.body === '#faf6ec' ? '#3f3f46' : 'rgba(255,255,255,0.22)';
  const labelText = colorway.accent === '#000000' ? '#ffffff' : '#000000';
  const maxW = size === 'thumb' ? 68 : size === 'hero' ? 350 : size === 'pdp' ? 360 : 240;

  return (
    <svg
      viewBox="0 0 300 340"
      role="img"
      aria-label={`${silhouette} in ${colorway.name}`}
      style={{
        width: '100%',
        maxWidth: maxW,
        height: 'auto',
        display: 'block',
        margin: '0 auto',
        filter: 'drop-shadow(7px 8px 0 rgba(0,0,0,0.22))',
      }}
    >
      <defs>
        <pattern id={dotId} width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.45" fill={colorway.ink} opacity="0.28" />
        </pattern>
        <pattern id={speedId} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <line x1="0" y1="0" x2="0" y2="10" stroke={colorway.accent} strokeWidth="2.4" opacity="0.55" />
        </pattern>
      </defs>

      {/* Graphic Manga Action Starburst behind silhouette */}
      <polygon
        points="150,24 166,70 214,48 194,94 248,96 206,130 250,164 198,170 218,220 172,196 164,254 136,204 92,236 106,184 54,182 94,144 48,110 102,104 86,54 134,76"
        fill={colorway.accent}
        opacity="0.18"
      />

      {silhouette === 'hoodie' && (
        <g stroke={inkStroke} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round">
          {/* Hood */}
          <path d="M104 72 C104 30, 196 30, 196 72 L182 92 L118 92 Z" fill={colorway.body} />
          <path d="M116 74 C122 46, 178 46, 184 74" fill={colorway.trim} strokeWidth="3.2" />
          {/* Drop-Shoulder Sleeves */}
          <path d="M96 82 L36 132 L26 248 L64 252 L82 162 L92 148 Z" fill={colorway.body} />
          <path d="M204 82 L264 132 L274 248 L236 252 L218 162 L208 148 Z" fill={colorway.body} />
          {/* Heavy Rib Cuffs */}
          <path d="M26 248 L64 252 L60 272 L24 268 Z" fill={colorway.trim} />
          <path d="M274 248 L236 252 L240 272 L276 268 Z" fill={colorway.trim} />
          {/* Boxy Torso */}
          <path d="M96 82 L204 82 L216 286 L84 286 Z" fill={colorway.body} />
          {/* Screentone Left Side Shading */}
          <path d="M96 82 L126 82 L120 286 L84 286 Z" fill={`url(#${dotId})`} stroke="none" />
          {/* Rib Hem */}
          <rect x="84" y="276" width="132" height="24" rx="2" fill={colorway.trim} />
          {/* Kangaroo Pocket */}
          <path d="M106 218 L194 218 L202 268 L98 268 Z" fill={colorway.body} strokeWidth="3.2" />
          <path d="M106 218 L118 238 M194 218 L182 238" stroke={stitchStroke} strokeWidth="2.2" />
          {/* Chest Manga Impact Graphic Panel */}
          <rect x="108" y="114" width="84" height="82" fill={colorway.accent} strokeWidth="3.5" />
          <rect x="114" y="120" width="72" height="52" fill={colorway.ink} strokeWidth="2.6" />
          <polygon points="150,124 157,140 175,136 161,149 174,164 154,158 146,170 142,155 123,157 137,145 127,132 144,139" fill={colorway.accent} stroke={inkStroke} strokeWidth="2" />
          <text x="150" y="188" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="12.5" letterSpacing="1" fill={labelText} stroke="none">
            KURO // 01
          </text>
          {/* Woven Neck Seal */}
          <rect x="132" y="79" width="36" height="12" fill={colorway.accent} strokeWidth="2" />
          <line x1="140" y1="85" x2="160" y2="85" stroke={labelText} strokeWidth="2.2" />
        </g>
      )}

      {silhouette === 'tee' && (
        <g stroke={inkStroke} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round">
          {/* Oversized Elbow Sleeves */}
          <path d="M98 70 L32 108 L46 184 L92 164 Z" fill={colorway.body} />
          <path d="M202 70 L268 108 L254 184 L208 164 Z" fill={colorway.body} />
          {/* Boxy Torso */}
          <path d="M98 70 L202 70 L212 292 L88 292 Z" fill={colorway.body} />
          {/* Thick Mock Collar */}
          <path d="M118 68 C128 94, 172 94, 182 68" fill="none" strokeWidth="9" stroke={colorway.trim} />
          <path d="M118 68 C128 94, 172 94, 182 68" fill="none" strokeWidth="3.2" stroke={inkStroke} />
          {/* Back Speedlines Graphic Print */}
          <rect x="104" y="110" width="92" height="126" fill={colorway.ink} strokeWidth="3.5" />
          <rect x="104" y="110" width="92" height="126" fill={`url(#${speedId})`} stroke="none" />
          <polygon points="104,174 196,138 196,178 104,214" fill={colorway.accent} strokeWidth="3" />
          <text x="150" y="182" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="26" letterSpacing="2" fill="#ffffff" stroke="#000000" strokeWidth="1.4" transform="rotate(-12 150 176)">
            SHIBUYA
          </text>
          <text x="150" y="226" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="800" fontSize="10" fill={colorway.body === '#faf6ec' ? '#000000' : '#000000'} stroke="none">
            310GSM // ISSUE 01
          </text>
          {/* Contrast Hem Stitching & Yellow Vent Bar-Tack */}
          <line x1="90" y1="278" x2="210" y2="278" stroke={stitchStroke} strokeWidth="2.2" strokeDasharray="5 4" />
          <rect x="201" y="274" width="9" height="14" fill="#F2C230" strokeWidth="2" />
        </g>
      )}

      {silhouette === 'varsity' && (
        <g stroke={inkStroke} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round">
          {/* Matte Leather Sleeves */}
          <path d="M94 82 L34 128 L24 252 L64 256 L82 158 L92 146 Z" fill="#18181c" />
          <path d="M206 82 L266 128 L276 252 L236 256 L218 158 L208 146 Z" fill="#18181c" />
          {/* Striped Rib Cuffs */}
          <path d="M24 252 L64 256 L61 278 L22 274 Z" fill={colorway.trim} />
          <line x1="25" y1="264" x2="62" y2="268" stroke="#000000" strokeWidth="3.5" />
          <path d="M276 252 L236 256 L239 278 L278 274 Z" fill={colorway.trim} />
          <line x1="275" y1="264" x2="238" y2="268" stroke="#000000" strokeWidth="3.5" />
          {/* Melton Wool Torso */}
          <path d="M94 82 L206 82 L214 274 L86 274 Z" fill={colorway.body} />
          {/* Striped Rib Collar */}
          <path d="M114 76 C126 106, 174 106, 186 76 L198 82 C180 118, 120 118, 102 82 Z" fill={colorway.trim} />
          {/* Center Snap Placket */}
          <line x1="150" y1="106" x2="150" y2="274" strokeWidth="3.5" />
          {[126, 158, 190, 222, 254].map((cy) => (
            <circle key={cy} cx="150" cy={cy} r="4.2" fill={colorway.trim} strokeWidth="2.2" />
          ))}
          {/* Chenille Chest Crest Patch */}
          <rect x="164" y="124" width="34" height="36" rx="4" fill={colorway.accent} strokeWidth="3" />
          <text x="181" y="149" textAnchor="middle" fontFamily="Bangers, sans-serif" fontSize="22" fill={colorway.trim} stroke="#000000" strokeWidth="1.2">
            K
          </text>
          {/* Slanted Welt Pockets */}
          <line x1="102" y1="210" x2="124" y2="246" stroke={colorway.trim} strokeWidth="6" />
          <line x1="198" y1="210" x2="176" y2="246" stroke={colorway.trim} strokeWidth="6" />
          {/* Striped Rib Hem */}
          <rect x="86" y="272" width="128" height="26" rx="2" fill={colorway.trim} />
          <line x1="88" y1="285" x2="212" y2="285" stroke="#000000" strokeWidth="4" />
        </g>
      )}

      {silhouette === 'cargo' && (
        <g stroke={inkStroke} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round">
          {/* Waistband */}
          <rect x="92" y="46" width="116" height="26" fill={colorway.body} />
          {/* Sunburst Drawcord */}
          <path d="M144 58 C132 82, 134 94, 128 110" fill="none" stroke={colorway.trim} strokeWidth="3.6" />
          <path d="M156 58 C168 82, 166 94, 172 110" fill="none" stroke={colorway.trim} strokeWidth="3.6" />
          {/* Wide Parachute Legs */}
          <path d="M92 72 L208 72 L230 302 L164 302 L150 156 L136 302 L70 302 Z" fill={colorway.body} />
          {/* Oversized Bellow Cargo Pockets */}
          <rect x="74" y="140" width="38" height="58" rx="2" fill={colorway.body} strokeWidth="3.5" />
          <path d="M74 156 L112 156" strokeWidth="3.2" />
          <rect x="188" y="140" width="38" height="58" rx="2" fill={colorway.body} strokeWidth="3.5" />
          <path d="M188 156 L226 156" strokeWidth="3.2" />
          {/* Vermilion Woven Issue Tag */}
          <rect x="194" y="164" width="20" height="10" fill={colorway.accent} strokeWidth="2" />
          {/* Articulated Knee Pleats */}
          <path d="M84 214 L124 214 M82 228 L126 228" stroke={stitchStroke} strokeWidth="2.8" />
          <path d="M174 214 L216 214 M172 228 L218 228" stroke={stitchStroke} strokeWidth="2.8" />
          {/* Sunburst Hem Cinch Toggles */}
          <line x1="70" y1="290" x2="136" y2="290" stroke={colorway.trim} strokeWidth="4" />
          <circle cx="70" cy="290" r="5" fill={colorway.trim} strokeWidth="2.4" />
          <line x1="164" y1="290" x2="230" y2="290" stroke={colorway.trim} strokeWidth="4" />
          <circle cx="230" cy="290" r="5" fill={colorway.trim} strokeWidth="2.4" />
        </g>
      )}

      {silhouette === 'bomber' && (
        <g stroke={inkStroke} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round">
          {/* Puffed Technical Sleeves */}
          <path d="M94 84 L30 124 L26 244 L68 248 L84 156 Z" fill={colorway.trim} />
          <path d="M206 84 L270 124 L274 244 L232 248 L216 156 Z" fill={colorway.body} />
          {/* Sleeve Utility Pocket & Industrial Stencil */}
          <rect x="38" y="148" width="24" height="36" fill={colorway.body} strokeWidth="3" />
          <line x1="42" y1="158" x2="58" y2="158" stroke={colorway.accent} strokeWidth="3" />
          {/* Cropped Colorblocked Body */}
          <path d="M94 84 L206 84 L214 268 L86 268 Z" fill={colorway.body} />
          {/* Asymmetric Tech Shoulder Yoke */}
          <path d="M94 84 L206 84 L206 140 L94 166 Z" fill={colorway.trim} />
          {/* Bomber Collar */}
          <path d="M116 74 L184 74 L180 96 L120 96 Z" fill="#121215" />
          {/* Taped Storm Zip + Yellow Pull */}
          <line x1="150" y1="96" x2="150" y2="268" stroke="#000000" strokeWidth="6" />
          <rect x="144" y="112" width="12" height="22" rx="2" fill={colorway.accent} strokeWidth="2.4" />
          {/* Storm Flap Pockets */}
          <path d="M100 198 L134 214" stroke={colorway.accent} strokeWidth="5.5" />
          <path d="M200 198 L166 214" stroke={colorway.accent} strokeWidth="5.5" />
          {/* Heavy Rib Hem & Cuffs */}
          <rect x="86" y="266" width="128" height="22" fill="#121215" />
          <path d="M26 244 L68 248 L64 268 L24 264 Z" fill="#121215" />
          <path d="M274 244 L232 248 L236 268 L276 264 Z" fill="#121215" />
        </g>
      )}

      {silhouette === 'cardigan' && (
        <g stroke={inkStroke} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round">
          {/* Slouchy Knit Sleeves */}
          <path d="M94 80 L30 128 L24 254 L64 258 L82 158 Z" fill={colorway.body} />
          <path d="M206 80 L270 128 L276 254 L236 258 L218 158 Z" fill={colorway.body} />
          {/* Body */}
          <path d="M94 80 L206 80 L216 290 L84 290 Z" fill={colorway.body} />
          {/* Woven Optical Ben-Day Halftone Gradient Across Knit */}
          {[0, 1, 2, 3, 4, 5].map((row) =>
            [0, 1, 2, 3, 4, 5, 6].map((col) => (
              <circle
                key={`${row}-${col}`}
                cx={102 + col * 16}
                cy={150 + row * 19}
                r={1.8 + row * 0.85}
                fill={colorway.trim}
                stroke="none"
                opacity="0.92"
              />
            )),
          )}
          {/* V-Neck Collar & Two-Way Metal Zip */}
          <path d="M114 80 L150 136 L186 80" fill="#f5f2e9" strokeWidth="4.2" />
          <line x1="150" y1="136" x2="150" y2="290" stroke={colorway.trim} strokeWidth="5" />
          <line x1="150" y1="136" x2="150" y2="290" stroke="#000000" strokeWidth="2.2" strokeDasharray="4 4" />
          {/* Tangerine Woven Tag */}
          <rect x="196" y="254" width="16" height="12" fill={colorway.accent} strokeWidth="2.2" />
        </g>
      )}

      {silhouette === 'denim' && (
        <g stroke={inkStroke} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round">
          {/* Baggy Selvedge Legs */}
          <path d="M96 48 L204 48 L222 304 L162 304 L150 144 L138 304 L78 304 Z" fill={colorway.body} />
          {/* Waistband & Tack Button */}
          <line x1="96" y1="72" x2="204" y2="72" strokeWidth="3.5" />
          <circle cx="150" cy="60" r="5" fill={colorway.trim} strokeWidth="2.4" />
          {/* Fly & Scoop Pockets */}
          <path d="M150 72 L150 124 C150 132, 142 134, 138 134" fill="none" stroke={colorway.trim} strokeWidth="2.6" />
          <path d="M98 102 C116 102, 126 90, 128 72" fill="none" stroke={colorway.trim} strokeWidth="2.6" />
          <path d="M202 102 C184 102, 174 90, 172 72" fill="none" stroke={colorway.trim} strokeWidth="2.6" />
          {/* Laser-Etched Manga Panel on Left Thigh */}
          <rect x="164" y="156" width="44" height="58" fill={`url(#${dotId})`} stroke={colorway.trim} strokeWidth="2.4" />
          <path d="M168 188 L204 166" stroke={colorway.accent} strokeWidth="3.2" />
          {/* Contrast Sunburst Yellow Bar-Tacks */}
          <line x1="122" y1="76" x2="122" y2="86" stroke={colorway.trim} strokeWidth="4.5" />
          <line x1="178" y1="76" x2="178" y2="86" stroke={colorway.trim} strokeWidth="4.5" />
          {/* Cuffed Selvedge Red-Line Hem */}
          <rect x="78" y="284" width="60" height="20" fill="#1f1f24" />
          <rect x="162" y="284" width="60" height="20" fill="#1f1f24" />
          <line x1="80" y1="294" x2="136" y2="294" stroke={colorway.accent} strokeWidth="2.6" />
          <line x1="164" y1="294" x2="220" y2="294" stroke={colorway.accent} strokeWidth="2.6" />
        </g>
      )}

      {silhouette === 'accessories' && (
        <g stroke={inkStroke} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round">
          {/* 1000D Cordura Tactical Crossbody Sling */}
          <path d="M56 116 C64 50, 166 50, 174 116" fill="none" stroke="#18181c" strokeWidth="14" />
          <path d="M56 116 C64 50, 166 50, 174 116" fill="none" stroke={colorway.trim} strokeWidth="3" strokeDasharray="8 6" />
          {/* Matte Metal Quick-Release Buckle */}
          <rect x="102" y="56" width="26" height="20" rx="2" fill={colorway.trim} strokeWidth="3" />
          <rect x="44" y="114" width="142" height="106" rx="8" fill={colorway.body} />
          <rect x="58" y="138" width="114" height="58" rx="4" fill="#1e1e24" strokeWidth="3" />
          {/* Yellow Pull Tab & Vermilion Patch */}
          <line x1="58" y1="154" x2="172" y2="154" stroke={colorway.trim} strokeWidth="4" />
          <rect x="136" y="168" width="26" height="16" fill={colorway.accent} strokeWidth="2.2" />

          {/* Ribbed Fisherman Beanie */}
          <path d="M174 252 C174 186, 266 186, 266 252 Z" fill={colorway.body} />
          {[190, 206, 220, 234, 250].map((rx) => (
            <line key={rx} x1={rx} y1="204" x2={rx} y2="250" stroke={stitchStroke} strokeWidth="2.4" />
          ))}
          <rect x="168" y="248" width="104" height="32" rx="6" fill={colorway.body} />
          <rect x="206" y="255" width="32" height="17" fill={colorway.trim} strokeWidth="2.4" />
          <line x1="212" y1="263" x2="232" y2="263" stroke={colorway.accent} strokeWidth="3.5" />
        </g>
      )}
    </svg>
  );
}

/**
 * Editorial Japanese Manga Comic-Strip Lookbook Illustrations for the Lookbook Spread.
 */
export function LookbookSceneArt({ scene }: { scene: LookbookFrame['sceneStyle'] }) {
  const uid = useId().replace(/:/g, '');
  const htId = `lb-ht-${uid}`;

  return (
    <svg
      viewBox="0 0 460 360"
      preserveAspectRatio="xMidYMid slice"
      style={{ width: '100%', height: '100%', display: 'block' }}
      aria-hidden="true"
    >
      <defs>
        <pattern id={htId} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.6" fill="#000000" opacity="0.22" />
        </pattern>
      </defs>

      {scene === 'shibuya-duo' && (
        <g>
          <rect width="460" height="360" fill="#F2C230" />
          <rect width="460" height="360" fill={`url(#${htId})`} />
          {/* Perspective Shibuya Concrete Skyline */}
          <polygon points="0,360 0,90 120,150 120,360" fill="#121215" stroke="#000" strokeWidth="4" />
          <polygon points="340,360 340,120 460,60 460,360" fill="#121215" stroke="#000" strokeWidth="4" />
          {/* Vertical Japanese Neon Signboard (Yellow + Vermilion) */}
          <rect x="24" y="130" width="44" height="145" fill="#F24F13" stroke="#000" strokeWidth="3.5" />
          <text x="46" y="168" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontWeight="800" fontSize="22" fill="#F2C230">ク</text>
          <text x="46" y="200" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontWeight="800" fontSize="22" fill="#F2C230">ロ</text>
          <text x="46" y="232" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontWeight="800" fontSize="22" fill="#ffffff">服</text>
          {/* Radial Sunburst Action Lines */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <line
              key={i}
              x1="230"
              y1="170"
              x2={230 + Math.cos((i * Math.PI) / 5) * 320}
              y2={170 + Math.sin((i * Math.PI) / 5) * 320}
              stroke="#000000"
              strokeWidth="2.5"
              opacity="0.22"
            />
          ))}
          {/* Center Stylized Streetwear Figure in Boxy 520GSM Hoodie */}
          <circle cx="230" cy="108" r="28" fill="#faf6ec" stroke="#000" strokeWidth="4.5" />
          <path d="M196 106 C198 66, 262 66, 264 106" fill="#0d0d10" stroke="#000" strokeWidth="4" />
          <path d="M150 156 L202 134 L258 134 L310 156 L326 286 L278 292 L268 208 L272 360 L188 360 L192 208 L182 292 L134 286 Z" fill="#0d0d10" stroke="#000" strokeWidth="5" strokeLinejoin="round" />
          <rect x="196" y="176" width="68" height="62" fill="#F24F13" stroke="#000" strokeWidth="3.5" />
          <polygon points="230,184 238,202 256,200 242,212 248,230 230,220 212,230 218,212 204,200 222,202" fill="#F2C230" stroke="#000" strokeWidth="2.5" />
        </g>
      )}

      {scene === 'varsity-flash' && (
        <g>
          <rect width="460" height="360" fill="#faf6ec" />
          <polygon points="230,180 460,0 460,120" fill="#F2C230" opacity="0.65" />
          <polygon points="230,180 0,240 0,360" fill="#F24F13" opacity="0.25" />
          <rect width="460" height="360" fill={`url(#${htId})`} />
          {/* Varsity Silhouette */}
          <circle cx="230" cy="96" r="26" fill="#0d0d10" stroke="#000" strokeWidth="4" />
          <path d="M142 146 L198 124 L262 124 L318 146 L332 294 L276 298 L266 206 L274 360 L186 360 L194 206 L184 298 L128 294 Z" fill="#111114" stroke="#000" strokeWidth="5" />
          <path d="M196 124 C210 156, 250 156, 264 124" fill="none" stroke="#F2C230" strokeWidth="10" />
          <rect x="242" y="168" width="32" height="34" rx="4" fill="#F24F13" stroke="#000" strokeWidth="3" />
          <text x="258" y="193" textAnchor="middle" fontFamily="Bangers, sans-serif" fontSize="22" fill="#F2C230">K</text>
          <rect x="186" y="316" width="88" height="22" fill="#F2C230" stroke="#000" strokeWidth="3" />
        </g>
      )}

      {scene === 'back-print' && (
        <g>
          <rect width="460" height="360" fill="#121215" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((r) =>
            [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => (
              <circle
                key={`${r}-${c}`}
                cx={24 + c * 46}
                cy={24 + r * 46}
                r={3 + r * 1.4}
                fill="#F2C230"
                opacity="0.22"
              />
            )),
          )}
          {/* Oversized Knit Back Panel */}
          <path d="M110 72 L350 72 L370 340 L90 340 Z" fill="#faf6ec" stroke="#000" strokeWidth="5" />
          <rect x="132" y="106" width="196" height="176" fill="#0d0d10" stroke="#000" strokeWidth="4" />
          <polygon points="132,204 328,136 328,194 132,262" fill="#F2921D" stroke="#000" strokeWidth="3.5" />
          <text x="230" y="210" textAnchor="middle" fontFamily="Bangers, sans-serif" fontSize="42" letterSpacing="3" fill="#000000" transform="rotate(-14 230 202)">
            HALFTONE
          </text>
        </g>
      )}

      {scene === 'crosswalk-stride' && (
        <g>
          <rect width="460" height="360" fill="#F24F13" />
          {/* Diagonal Crosswalk Stripes */}
          <polygon points="-20,250 110,250 50,360 -80,360" fill="#faf6ec" stroke="#000" strokeWidth="4" />
          <polygon points="150,250 280,250 220,360 90,360" fill="#faf6ec" stroke="#000" strokeWidth="4" />
          <polygon points="320,250 450,250 390,360 260,360" fill="#faf6ec" stroke="#000" strokeWidth="4" />
          <rect width="460" height="360" fill={`url(#${htId})`} />
          {/* Kinetic Speedlines */}
          {[60, 95, 130, 175, 210].map((y) => (
            <line key={y} x1="0" y1={y} x2="460" y2={y - 18} stroke="#000000" strokeWidth="3.2" opacity="0.28" />
          ))}
          {/* Mid-Stride Tech Bomber Figure */}
          <circle cx="242" cy="84" r="24" fill="#faf6ec" stroke="#000" strokeWidth="4.5" />
          <path d="M168 134 L216 112 L274 114 L322 146 L296 226 L266 218 L278 242 L188 242 L202 184 L152 198 Z" fill="#111114" stroke="#000" strokeWidth="5" strokeLinejoin="round" />
          <path d="M216 112 L274 114 L274 176 L206 196 Z" fill="#F2C230" stroke="#000" strokeWidth="3.5" />
          {/* Wide Striding Cargo Legs */}
          <path d="M194 242 L240 242 L212 356 L154 356 Z" fill="#0d0d10" stroke="#000" strokeWidth="5" />
          <path d="M240 242 L284 242 L336 356 L278 356 Z" fill="#0d0d10" stroke="#000" strokeWidth="5" />
          {/* Yellow Shock-Cord Accents */}
          <line x1="160" y1="336" x2="210" y2="336" stroke="#F2C230" strokeWidth="5" />
          <line x1="274" y1="336" x2="328" y2="336" stroke="#F2C230" strokeWidth="5" />
        </g>
      )}
    </svg>
  );
}
