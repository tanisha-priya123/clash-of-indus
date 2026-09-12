import { useCallback, useState } from "react";

const TIPS = {
  fire: "CAMPFIRE • warmth, light and the first communal hearth",
  river: "RIVER • water that bound early settlements to the valley",
  banana: "BANANA GROVE • fruit, fibre and shade for gatherers",
  cave: "CAVE SHELTER • rock walls that framed the first camps",
  tools: "STONE TOOLS • flakes and hand-axes of the Early Age",
};

export function EarlyAgeWorld({ children, kind = "", mood = "" }) {
  const [tip, setTip] = useState("");

  const move = useCallback((e) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const x = e.clientX / innerWidth - 0.5;
    const y = e.clientY / innerHeight - 0.5;
    e.currentTarget.style.setProperty("--px", String(x));
    e.currentTarget.style.setProperty("--py", String(y));
  }, []);

  const enter = (key) => () => setTip(TIPS[key]);
  const leave = () => setTip("");

  return (
    <main className={`world prehistoric ${kind} ${mood}`} onMouseMove={move}>
      <div className="ea-scene" aria-hidden="true">
        <div className="ea-sky">
          <span className="ea-sun" />
          <span className="ea-haze" />
          <span className="ea-cloud c1" />
          <span className="ea-cloud c2" />
          <span className="ea-cloud c3" />
        </div>

        <svg className="ea-art" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7a6b62" />
              <stop offset="100%" stopColor="#4d5348" />
            </linearGradient>
            <linearGradient id="mtnMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5c5348" />
              <stop offset="100%" stopColor="#3a3f34" />
            </linearGradient>
            <linearGradient id="cliff" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6b5340" />
              <stop offset="55%" stopColor="#3e3228" />
              <stop offset="100%" stopColor="#241c16" />
            </linearGradient>
            <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cfe8d8" />
              <stop offset="40%" stopColor="#7aa9a0" />
              <stop offset="100%" stopColor="#3d6a62" />
            </linearGradient>
            <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f6a38" />
              <stop offset="100%" stopColor="#2c3d22" />
            </linearGradient>
            <linearGradient id="hide" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c49a62" />
              <stop offset="100%" stopColor="#6b4428" />
            </linearGradient>
          </defs>

          <path className="ea-d-far" fill="url(#mtnFar)" d="M0 430 L120 300 L210 360 L320 220 L430 340 L540 250 L680 330 L790 200 L930 310 L1080 180 L1220 300 L1360 210 L1600 360 L1600 900 L0 900 Z" />
          <path fill="#4a5850" opacity=".55" d="M0 470 L180 340 L300 410 L460 290 L620 400 L800 270 L980 390 L1180 260 L1380 380 L1600 300 L1600 900 L0 900 Z" />
          <path fill="url(#mtnMid)" d="M0 520 L140 410 L260 490 L400 360 L560 470 L720 350 L880 460 L1040 330 L1240 450 L1460 340 L1600 430 L1600 900 L0 900 Z" />

          <g className="ea-waterfall">
            <path fill="#2c261f" d="M1180 180 L1320 170 L1388 900 L1120 900 Z" />
            <path fill="url(#cliff)" d="M1168 210 L1340 198 L1400 900 L1110 900 Z" />
            <path className="ea-fall" fill="url(#water)" d="M1248 210 L1298 208 L1322 900 L1226 900 Z" opacity=".72" />
            <ellipse cx="1276" cy="790" rx="90" ry="18" fill="#9fd4c8" opacity=".35" />
          </g>

          <path fill="#3e4c32" d="M0 560 C180 500 260 540 380 520 C520 494 620 560 760 530 C900 500 1040 560 1600 500 L1600 900 L0 900 Z" />
          <path fill="url(#grass)" d="M0 620 C220 580 340 640 520 600 C720 554 860 640 1080 590 C1260 550 1400 610 1600 580 L1600 900 L0 900 Z" />

          <path className="ea-river" fill="#6ea8a0" d="M-20 760 C220 700 380 780 560 730 C760 670 900 760 1120 710 C1280 670 1460 730 1620 700 L1620 820 C1400 850 1180 780 980 820 C760 862 560 790 340 840 C180 870 40 820 -20 840 Z" opacity=".85" />
          <path className="ea-river-shine" d="M80 755 C260 720 420 775 580 742 C780 700 940 770 1120 728" stroke="#d7f3ea" strokeWidth="3" fill="none" opacity=".45" />

          <g className="ea-trees">
            <g transform="translate(980 470)">
              <rect x="18" y="70" width="10" height="90" fill="#4a321c" />
              <ellipse cx="8" cy="70" rx="28" ry="54" fill="#2f5a2a" />
              <ellipse cx="40" cy="62" rx="30" ry="50" fill="#3d6d32" />
              <ellipse cx="24" cy="40" rx="22" ry="36" fill="#4f7f38" />
            </g>
            <g transform="translate(1088 500)">
              <rect x="16" y="60" width="8" height="80" fill="#3d2916" />
              <ellipse cx="6" cy="58" rx="24" ry="46" fill="#2a5226" />
              <ellipse cx="34" cy="52" rx="26" ry="44" fill="#3a682e" />
            </g>
            <g className="ea-banana" transform="translate(1320 520)">
              <rect x="28" y="40" width="9" height="110" fill="#5a3a1c" />
              <path fill="#3f6d2c" d="M32 50 C-10 20 -20 90 32 78 Z" />
              <path fill="#4e8234" d="M32 48 C80 10 96 86 32 76 Z" />
              <path fill="#6a9a3e" d="M32 44 C50 -20 90 30 32 58 Z" />
              <path fill="#e3c25a" d="M20 70 q12 18 4 28 q-16 -8 -4 -28" />
            </g>
            <g className="ea-banana" transform="translate(1420 540) scale(.86)">
              <rect x="28" y="40" width="9" height="110" fill="#4a3018" />
              <path fill="#355c28" d="M32 50 C-8 24 -16 92 32 80 Z" />
              <path fill="#487832" d="M32 48 C78 16 90 88 32 76 Z" />
            </g>
            <g transform="translate(70 500)">
              <rect x="20" y="80" width="11" height="100" fill="#3f2a16" />
              <ellipse cx="10" cy="78" rx="32" ry="58" fill="#2c5428" />
              <ellipse cx="44" cy="70" rx="30" ry="54" fill="#3c6c30" />
            </g>
          </g>

          <g className="ea-settlement">
            <ellipse cx="430" cy="690" rx="210" ry="28" fill="#2a2218" opacity=".35" />
            <g transform="translate(300 560)">
              <path fill="#6b4a2c" d="M20 90 L90 90 L80 40 L30 40 Z" />
              <path fill="#8a6238" d="M8 44 L55 8 L102 44 Z" />
              <path fill="#2b2016" d="M52 90 V58 H68 V90" />
            </g>
            <g transform="translate(400 575)">
              <path fill="#5c3f26" d="M16 80 L78 80 L70 38 L24 38 Z" />
              <path fill="#7a5530" d="M6 40 L47 10 L88 40 Z" />
            </g>
            <g transform="translate(500 568)">
              <path fill="#634226" d="M18 84 L86 84 L78 36 L26 36 Z" />
              <path fill="#8d6436" d="M8 38 L52 4 L96 38 Z" />
            </g>
          </g>

          <g className="ea-fire">
            <ellipse cx="248" cy="708" rx="28" ry="10" fill="#1a140e" opacity=".55" />
            <rect x="232" y="698" width="10" height="8" fill="#3a2a18" transform="rotate(-20 237 702)" />
            <rect x="252" y="698" width="12" height="8" fill="#4a321c" transform="rotate(18 258 702)" />
            <path className="ea-flame" fill="#e36a20" d="M248 702 C238 686 244 672 248 660 C256 674 262 686 248 702 Z" />
            <path className="ea-flame inner" fill="#f3c15a" d="M248 698 C242 688 246 678 248 670 C252 680 256 688 248 698 Z" />
            <path className="ea-smoke s1" d="M246 650 q8 -28 2 -52" fill="none" stroke="#d8cbb8" strokeWidth="6" opacity=".28" />
            <path className="ea-smoke s2" d="M254 648 q-10 -32 4 -60" fill="none" stroke="#cfc3b0" strokeWidth="5" opacity=".2" />
          </g>

          <g className="ea-npc">
            <g className="ea-human firekeeper" transform="translate(200 650)">
              <ellipse cx="18" cy="58" rx="10" ry="5" fill="#1a140f" opacity=".4" />
              <circle cx="18" cy="18" r="7" fill="#c4a07a" />
              <path fill="url(#hide)" d="M8 26 L28 26 L30 52 L6 52 Z" />
              <path fill="#5a3a22" d="M10 52 L14 70 L20 70 L16 52" />
              <path fill="#5a3a22" d="M20 52 L22 70 L28 70 L26 52" />
            </g>
            <g className="ea-human gatherer" transform="translate(620 640)">
              <circle cx="16" cy="16" r="6.5" fill="#b8926c" />
              <path fill="#8a5a32" d="M6 24 L26 24 L28 48 L4 48 Z" />
              <path fill="#4a3018" d="M8 48 L12 68 L16 68 L14 48" />
              <path fill="#4a3018" d="M18 48 L20 68 L26 66 L24 48" />
            </g>
            <g transform="translate(760 650)">
              <g className="ea-human walker">
                <circle cx="14" cy="14" r="6" fill="#c09a74" />
                <path fill="#6e4a2c" d="M5 22 L24 22 L25 46 L4 46 Z" />
                <path fill="#3d2816" d="M7 46 L10 66 L15 66 L12 46" />
                <path fill="#3d2816" d="M16 46 L18 64 L24 62 L22 46" />
              </g>
            </g>
            <g className="ea-human riverfolk" transform="translate(900 700)">
              <circle cx="12" cy="12" r="5.5" fill="#b38864" />
              <path fill="#7a5230" d="M4 20 L22 20 L22 40 L4 40 Z" />
            </g>
            <g className="ea-human maker" transform="translate(340 650)">
              <circle cx="16" cy="16" r="6" fill="#c8a680" />
              <path fill="#5c3c24" d="M6 24 L26 22 L28 48 L5 50 Z" />
              <rect x="28" y="40" width="16" height="4" fill="#8a8a7a" />
            </g>
          </g>

          <g className="ea-rocks">
            <ellipse cx="160" cy="760" rx="46" ry="18" fill="#4a4036" />
            <ellipse cx="148" cy="748" rx="28" ry="16" fill="#6a5a4a" />
            <ellipse cx="1480" cy="770" rx="54" ry="20" fill="#3f3830" />
            <ellipse cx="1466" cy="756" rx="30" ry="16" fill="#5a4e42" />
            <path fill="#6b5a44" d="M70 780 L110 748 L150 786 Z" />
          </g>

          <g className="ea-tools">
            <path fill="#c2b48a" d="M178 772 L198 748 L204 752 L184 778 Z" />
            <path fill="#5a3a1c" d="M196 750 L214 738 L216 742 L198 754 Z" />
          </g>

          <path fill="#2a3a22" d="M0 820 C200 790 400 850 700 810 C1000 770 1300 840 1600 800 L1600 900 L0 900 Z" />
          <g className="ea-grass-tufts" fill="#3d5a2c">
            <path d="M40 830 q8 -28 4 -2 q8 -24 6 2" />
            <path d="M90 840 q6 -22 3 0 q7 -18 5 1" />
            <path d="M1500 836 q8 -26 3 0 q9 -20 6 2" />
            <path d="M1548 844 q6 -18 2 0" />
          </g>
        </svg>

        <div className="ea-cave">
          <span className="ea-cave-left" />
          <span className="ea-cave-right" />
          <span className="ea-cave-top" />
        </div>
        <div className="ea-fore">
          <span className="ea-leaf l1" />
          <span className="ea-leaf l2" />
          <span className="ea-branch" />
        </div>
        <div className="ea-dust">
          {Array.from({ length: 10 }, (_, i) => (
            <b key={i} />
          ))}
        </div>
      </div>

      <button type="button" className="hotspot fire" aria-label={TIPS.fire} onMouseEnter={enter("fire")} onFocus={enter("fire")} onMouseLeave={leave} onBlur={leave} />
      <button type="button" className="hotspot river" aria-label={TIPS.river} onMouseEnter={enter("river")} onFocus={enter("river")} onMouseLeave={leave} onBlur={leave} />
      <button type="button" className="hotspot banana" aria-label={TIPS.banana} onMouseEnter={enter("banana")} onFocus={enter("banana")} onMouseLeave={leave} onBlur={leave} />
      <button type="button" className="hotspot cave" aria-label={TIPS.cave} onMouseEnter={enter("cave")} onFocus={enter("cave")} onMouseLeave={leave} onBlur={leave} />
      <button type="button" className="hotspot tools" aria-label={TIPS.tools} onMouseEnter={enter("tools")} onFocus={enter("tools")} onMouseLeave={leave} onBlur={leave} />
      {tip && <span className="worldTip">{tip}</span>}
      <div className="ea-stage">{children}</div>
    </main>
  );
}
