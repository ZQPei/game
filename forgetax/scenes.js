/* ForgeTax 2D · Animated Storybook Illustrations (SVG) & Cutscene Scripts */

const STORY_SCENES = {
  intro_1: `
    <svg class="scene-svg" viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="sky1" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#4a151b"/>
          <stop offset="55%" stop-color="#1e1019"/>
          <stop offset="100%" stop-color="#0b080e"/>
        </radialGradient>
        <radialGradient id="moon1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff8a3d" stop-opacity="0.9"/>
          <stop offset="50%" stop-color="#dc2626" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
        </radialGradient>
        <filter id="glow1"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="960" height="540" fill="url(#sky1)"/>
      <!-- Blood Moon / Volcanic Glow -->
      <circle cx="480" cy="185" r="165" fill="url(#moon1)"/>
      <circle cx="480" cy="185" r="68" fill="#ea580c" opacity="0.28"/>
      <!-- Distant Volcanic Mountains -->
      <path d="M0 430 L140 290 L260 365 L420 245 L560 350 L720 265 L860 340 L960 280 L960 540 L0 540 Z" fill="#140d14"/>
      <!-- Village Silhouette -->
      <path d="M90 450 L90 415 L115 395 L140 415 L140 450 Z M160 450 L160 405 L190 385 L220 405 L220 450 Z M720 450 L720 410 L750 388 L780 410 L780 450 Z M800 450 L800 420 L825 402 L850 420 L850 450 Z" fill="#09060a"/>
      <rect x="0" y="445" width="960" height="95" fill="#09060a"/>
      <!-- Tiny Village Firelights -->
      <rect x="110" y="426" width="8" height="10" fill="#fb923c" opacity="0.8"/>
      <rect x="184" y="420" width="10" height="12" fill="#facc15" opacity="0.85"/>
      <rect x="745" y="424" width="9" height="11" fill="#fb923c" opacity="0.8"/>
      <!-- Giant Dragon Silhouette Swooping -->
      <g class="anim-float-slow">
        <!-- Left Wing -->
        <path d="M470 195 C380 120, 260 95, 130 140 C215 165, 255 205, 285 255 C340 220, 400 220, 460 235 Z" fill="#0d070c" stroke="#7f1d1d" stroke-width="2"/>
        <!-- Right Wing -->
        <path d="M495 195 C585 115, 710 90, 845 145 C755 170, 715 210, 680 260 C625 225, 560 220, 505 235 Z" fill="#0d070c" stroke="#7f1d1d" stroke-width="2"/>
        <!-- Body & Neck & Horns -->
        <path d="M445 215 L480 150 L515 215 L502 295 L480 340 L458 295 Z" fill="#0c060a" stroke="#991b1b" stroke-width="2"/>
        <path d="M460 172 L435 128 L468 158 Z M500 172 L525 128 L492 158 Z" fill="#1c0a0e"/>
        <!-- Glowing Dragon Eyes -->
        <g filter="url(#glow1)" class="anim-pulse">
          <polygon points="464,188 475,193 466,196" fill="#fde047"/>
          <polygon points="496,188 485,193 494,196" fill="#fde047"/>
        </g>
      </g>
      <!-- Drifting Embers -->
      <g class="anim-embers">
        <circle cx="210" cy="360" r="3" fill="#fb923c"/>
        <circle cx="340" cy="410" r="2.5" fill="#fde047"/>
        <circle cx="520" cy="390" r="3.5" fill="#f97316"/>
        <circle cx="670" cy="340" r="2.5" fill="#fde047"/>
        <circle cx="790" cy="400" r="3" fill="#fb923c"/>
        <circle cx="430" cy="310" r="2" fill="#facc15"/>
      </g>
    </svg>
  `,

  intro_2: `
    <svg class="scene-svg" viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cavernBg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#140d16"/>
          <stop offset="100%" stop-color="#221317"/>
        </linearGradient>
        <radialGradient id="furnaceGlow" cx="50%" cy="60%" r="55%">
          <stop offset="0%" stop-color="#fde047" stop-opacity="0.95"/>
          <stop offset="40%" stop-color="#f97316" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#7c2d12" stop-opacity="0"/>
        </radialGradient>
        <filter id="glow2"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="960" height="540" fill="url(#cavernBg)"/>
      <!-- Cavern Arch & Iron Bars -->
      <path d="M0 0 L960 0 L960 150 Q780 90 480 110 Q180 90 0 150 Z" fill="#0b080d"/>
      <!-- Peering Giant Dragon Eye Behind Bars -->
      <g transform="translate(590, 145)">
        <ellipse cx="120" cy="65" rx="110" ry="52" fill="#1c090d" stroke="#7f1d1d" stroke-width="3"/>
        <ellipse cx="120" cy="65" rx="76" ry="38" fill="#ea580c" opacity="0.85" filter="url(#glow2)" class="anim-pulse"/>
        <ellipse cx="120" cy="65" rx="52" ry="30" fill="#facc15"/>
        <ellipse cx="120" cy="65" rx="11" ry="34" fill="#09050a"/>
      </g>
      <!-- Iron Prison Bars -->
      <g stroke="#2a2230" stroke-width="10">
        <line x1="560" y1="60" x2="560" y2="370"/>
        <line x1="630" y1="60" x2="630" y2="370"/>
        <line x1="700" y1="60" x2="700" y2="370"/>
        <line x1="770" y1="60" x2="770" y2="370"/>
        <line x1="840" y1="60" x2="840" y2="370"/>
      </g>
      <!-- Stone Furnace on Left -->
      <rect x="65" y="185" width="210" height="235" rx="14" fill="#231c26" stroke="#3f3347" stroke-width="3"/>
      <path d="M110 420 L110 280 Q170 225 230 280 L230 420 Z" fill="#12090c"/>
      <ellipse cx="170" cy="355" rx="85" ry="75" fill="url(#furnaceGlow)" class="anim-flicker"/>
      <path d="M135 415 Q150 325 170 300 Q190 330 205 415 Z" fill="#fb923c" class="anim-flicker"/>
      <path d="M150 415 Q165 350 172 332 Q184 358 192 415 Z" fill="#fef08a" class="anim-flicker"/>
      <!-- Floor -->
      <rect x="0" y="415" width="960" height="125" fill="#120e14"/>
      <!-- Tribute Altar & Bell on Right -->
      <rect x="570" y="340" width="270" height="80" rx="6" fill="#29212e" stroke="#4c3e54" stroke-width="3"/>
      <!-- Swords on Altar -->
      <line x1="600" y1="336" x2="745" y2="336" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>
      <rect x="625" y="324" width="6" height="24" fill="#f59e0b"/>
      <!-- Brass Bell -->
      <path d="M770 338 L782 302 Q795 292 808 302 L820 338 Z" fill="#f5b942" stroke="#fef08a" stroke-width="2"/>
      <circle cx="795" cy="340" r="6" fill="#b45309"/>
      <!-- Blacksmith Silhouette -->
      <g transform="translate(335, 255)">
        <circle cx="55" cy="36" r="24" fill="#120d15" stroke="#4c3d57" stroke-width="2"/>
        <path d="M20 170 L32 68 L78 68 L92 170 Z" fill="#17111b" stroke="#4c3d57" stroke-width="2"/>
        <!-- Hammer in hand -->
        <line x1="82" y1="100" x2="128" y2="140" stroke="#78350f" stroke-width="7" stroke-linecap="round"/>
        <rect x="115" y="128" width="28" height="18" rx="3" transform="rotate(35 129 137)" fill="#64748b"/>
      </g>
    </svg>
  `,

  intro_3: `
    <svg class="scene-svg" viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="strikeBurst" cx="50%" cy="56%" r="55%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.95"/>
          <stop offset="35%" stop-color="#fb923c" stop-opacity="0.6"/>
          <stop offset="70%" stop-color="#9a3412" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="#0d0910" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="hotBlade" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#dc2626"/>
          <stop offset="45%" stop-color="#fb923c"/>
          <stop offset="80%" stop-color="#fef08a"/>
          <stop offset="100%" stop-color="#ffffff"/>
        </linearGradient>
        <filter id="glow3"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="960" height="540" fill="#120c14"/>
      <circle cx="480" cy="300" r="320" fill="url(#strikeBurst)" class="anim-pulse"/>
      <!-- Heavy Anvil -->
      <path d="M250 340 L710 340 L670 390 L595 390 L625 465 L335 465 L365 390 L290 390 Z" fill="#1f1b24" stroke="#473c52" stroke-width="4"/>
      <rect x="270" y="465" width="420" height="55" rx="6" fill="#130f17"/>
      <!-- White-Hot Sword on Anvil -->
      <g filter="url(#glow3)">
        <rect x="200" y="316" width="85" height="18" rx="4" fill="#451a03" stroke="#b45309" stroke-width="2"/>
        <rect x="282" y="294" width="16" height="62" rx="5" fill="#f59e0b" stroke="#fef08a" stroke-width="2"/>
        <path d="M298 310 L715 310 L760 325 L715 340 L298 340 Z" fill="url(#hotBlade)" stroke="#fef08a" stroke-width="2"/>
      </g>
      <!-- Raised Heavy Hammer -->
      <g class="anim-hammer-hover" transform="translate(505, 130) rotate(-22)">
        <rect x="18" y="38" width="18" height="165" rx="6" fill="#78350f" stroke="#b45309" stroke-width="2"/>
        <rect x="-42" y="0" width="138" height="56" rx="10" fill="#334155" stroke="#fb923c" stroke-width="3"/>
        <rect x="-32" y="10" width="118" height="10" rx="4" fill="#64748b" opacity="0.6"/>
      </g>
      <!-- Flying Sparks -->
      <g class="anim-embers" filter="url(#glow3)">
        <line x1="480" y1="300" x2="360" y2="210" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
        <line x1="490" y1="295" x2="630" y2="200" stroke="#fb923c" stroke-width="4" stroke-linecap="round"/>
        <line x1="470" y1="305" x2="320" y2="275" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
        <line x1="500" y1="305" x2="670" y2="268" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>
        <circle cx="390" cy="180" r="4" fill="#fef08a"/>
        <circle cx="590" cy="165" r="4.5" fill="#fb923c"/>
        <circle cx="440" cy="145" r="3" fill="#fde047"/>
        <circle cx="655" cy="220" r="3.5" fill="#facc15"/>
      </g>
    </svg>
  `,

  lose_1: `
    <svg class="scene-svg" viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="rageBg" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stop-color="#991b1b"/>
          <stop offset="55%" stop-color="#3b0a0e"/>
          <stop offset="100%" stop-color="#090407"/>
        </radialGradient>
        <filter id="glowL1"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="960" height="540" fill="url(#rageBg)"/>
      <!-- Looming Enraged Dragon Head -->
      <g class="anim-float-slow">
        <path d="M220 90 L370 165 L480 120 L590 165 L740 90 L670 250 L560 320 L480 365 L400 320 L290 250 Z" fill="#120508" stroke="#dc2626" stroke-width="3"/>
        <!-- Blazing Angry Eyes -->
        <g filter="url(#glowL1)" class="anim-pulse">
          <polygon points="345,200 435,230 375,245" fill="#facc15"/>
          <polygon points="615,200 525,230 585,245" fill="#facc15"/>
        </g>
        <!-- Roaring Molten Maw -->
        <path d="M405 295 Q480 260 555 295 Q480 380 405 295 Z" fill="#f97316" filter="url(#glowL1)" class="anim-flicker"/>
        <path d="M430 305 Q480 280 530 305 Q480 355 430 305 Z" fill="#fef08a"/>
      </g>
      <!-- Cracked Red Contract Seal -->
      <g transform="translate(480, 445)" opacity="0.85">
        <circle cx="0" cy="0" r="46" fill="none" stroke="#ef4444" stroke-width="4" stroke-dasharray="14 6"/>
        <path d="M-24 -28 L4 -4 L-12 10 L22 30" stroke="#fca5a5" stroke-width="4" fill="none"/>
      </g>
    </svg>
  `,

  lose_2: `
    <svg class="scene-svg" viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ashBg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1c090c"/>
          <stop offset="65%" stop-color="#3a100c"/>
          <stop offset="100%" stop-color="#0b0709"/>
        </linearGradient>
        <filter id="glowL2"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="960" height="540" fill="url(#ashBg)"/>
      <!-- Background Flames -->
      <path d="M0 540 L0 360 Q90 250 180 350 Q290 210 410 340 Q520 190 650 330 Q790 220 960 350 L960 540 Z" fill="#991b1b" opacity="0.55" class="anim-flicker"/>
      <path d="M0 540 L0 410 Q140 310 260 400 Q420 270 570 390 Q730 290 960 410 L960 540 Z" fill="#ea580c" opacity="0.45" class="anim-flicker"/>
      <!-- Scorched Floor -->
      <rect x="0" y="425" width="960" height="115" fill="#0d090c"/>
      <!-- Scorched Anvil -->
      <path d="M320 385 L580 385 L555 415 L515 415 L535 465 L365 465 L385 415 L345 415 Z" fill="#17131a" stroke="#451a03" stroke-width="3"/>
      <!-- Shattered Sword Pieces -->
      <g stroke="#94a3b8" stroke-width="2">
        <path d="M205 450 L290 422 L300 436 L215 464 Z" fill="#475569"/>
        <path d="M620 425 L705 455 L692 468 L612 438 Z" fill="#64748b"/>
        <path d="M510 455 L568 446 L575 460 L515 468 Z" fill="#475569"/>
      </g>
      <!-- Falling Ashes & Embers -->
      <g class="anim-embers" filter="url(#glowL2)">
        <circle cx="180" cy="240" r="3" fill="#f97316"/>
        <circle cx="310" cy="180" r="2.5" fill="#fca5a5"/>
        <circle cx="480" cy="220" r="3.5" fill="#fb923c"/>
        <circle cx="640" cy="170" r="3" fill="#fde047"/>
        <circle cx="790" cy="250" r="2.5" fill="#ef4444"/>
      </g>
    </svg>
  `,

  win_1: `
    <svg class="scene-svg" viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="winBurst" cx="50%" cy="48%" r="60%">
          <stop offset="0%" stop-color="#fef9c3"/>
          <stop offset="28%" stop-color="#f59e0b" stop-opacity="0.75"/>
          <stop offset="65%" stop-color="#4c1d95" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#0b0812"/>
        </radialGradient>
        <filter id="glowW1"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="960" height="540" fill="url(#winBurst)"/>
      <!-- Slashing Light Beam -->
      <polygon points="100,490 880,45 920,85 140,530" fill="#fef08a" opacity="0.28" filter="url(#glowW1)" class="anim-pulse"/>
      <!-- Radiant Dragonslayer Sword Held Upright -->
      <g transform="translate(480, 270)" filter="url(#glowW1)">
        <path d="M-24 65 L-18 -190 L0 -235 L18 -190 L24 65 Z" fill="#fef9c3" stroke="#f59e0b" stroke-width="3"/>
        <line x1="0" y1="-215" x2="0" y2="60" stroke="#f59e0b" stroke-width="4"/>
        <path d="M-76 62 L76 62 L58 84 L-58 84 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="3"/>
        <rect x="-12" y="84" width="24" height="72" rx="5" fill="#78350f" stroke="#f59e0b" stroke-width="2"/>
        <circle cx="0" cy="168" r="18" fill="#facc15" stroke="#fef9c3" stroke-width="3"/>
      </g>
      <!-- Shattering Dark Dragon Aura -->
      <g class="anim-embers">
        <circle cx="240" cy="180" r="5" fill="#fde047"/>
        <circle cx="720" cy="160" r="5" fill="#fef08a"/>
        <circle cx="310" cy="360" r="4" fill="#fb923c"/>
        <circle cx="660" cy="340" r="4" fill="#facc15"/>
      </g>
    </svg>
  `,

  win_2: `
    <svg class="scene-svg" viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="dawnSky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1e1b4b"/>
          <stop offset="48%" stop-color="#9a3412"/>
          <stop offset="80%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#fef08a"/>
        </linearGradient>
        <radialGradient id="sunGlow" cx="50%" cy="74%" r="45%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="40%" stop-color="#fde047" stop-opacity="0.6"/>
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
        </radialGradient>
        <filter id="glowW2"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="960" height="540" fill="url(#dawnSky)"/>
      <circle cx="480" cy="395" r="240" fill="url(#sunGlow)" class="anim-pulse"/>
      <!-- Sun Disc -->
      <circle cx="480" cy="395" r="68" fill="#fef9c3"/>
      <!-- Distant Mountain Ridge -->
      <path d="M0 440 L180 355 L340 415 L480 380 L640 420 L810 345 L960 410 L960 540 L0 540 Z" fill="#1e1526"/>
      <!-- Foreground Cliff -->
      <path d="M230 540 L365 405 L595 405 L730 540 Z" fill="#110c16"/>
      <!-- Victorious Blacksmith Silhouette + Legendary Sword -->
      <g transform="translate(480, 315)">
        <circle cx="-22" cy="18" r="16" fill="#0d0912"/>
        <path d="M-44 92 L-34 36 L-10 36 L0 92 Z" fill="#0d0912"/>
        <!-- Cape billowing -->
        <path d="M-34 40 Q-75 55 -95 85 Q-62 85 -40 76 Z" fill="#7c2d12"/>
        <!-- Sword planted in cliff -->
        <g transform="translate(26, -24)" filter="url(#glowW2)">
          <path d="M-6 115 L-5 10 L0 -8 L5 10 L6 115 Z" fill="#fef08a"/>
          <rect x="-20" y="18" width="40" height="7" rx="3" fill="#f59e0b"/>
          <rect x="-4" y="0" width="8" height="20" rx="2" fill="#b45309"/>
        </g>
      </g>
      <!-- Drifting Golden Dragon Embers -->
      <g class="anim-embers" filter="url(#glowW2)">
        <circle cx="220" cy="210" r="4" fill="#fef08a"/>
        <circle cx="340" cy="150" r="3" fill="#fde047"/>
        <circle cx="620" cy="165" r="4.5" fill="#fef9c3"/>
        <circle cx="760" cy="220" r="3.5" fill="#fde047"/>
        <circle cx="510" cy="120" r="3" fill="#fef08a"/>
      </g>
    </svg>
  `,
};

const CUTSCENES = {
  intro: [
    {
      scene: 'intro_1',
      tag: '序章 · 1 / 3',
      title: '暗夜龙影',
      text: '黑铁纪元，贪婪的赤龙「焚金」降临了你的小镇。它没有烧毁一切，而是掳走了镇上最出色的铁匠——也就是你。',
      tone: 'ominous',
    },
    {
      scene: 'intro_2',
      tag: '序章 · 2 / 3',
      title: '生死纳贡',
      text: '巨龙把你囚禁在火山深处的龙巢铁匠铺，并在铁门上刻下契约：每隔一轮，你必须交出价值达标的长剑作为「生死税」。一旦耐心耗尽，这里便会化为焦土。',
      tone: 'ominous',
    },
    {
      scene: 'intro_3',
      tag: '序章 · 3 / 3',
      title: '一锤定乾坤',
      text: '每一次挥锤都是豪赌——价值暴涨，还是当场碎成废铁？是乖乖交税，还是拿好剑投入遗物机换取改命神力……撑过七轮契约，锻出足以斩龙的神兵吧！',
      tone: 'heroic',
      finalBtn: '🔥 燃起炉火，开始铸剑',
    },
  ],
  lose: [
    {
      scene: 'lose_1',
      tag: '结局 · 1 / 2',
      title: '龙怒降临',
      text: '贡台上的铁器远远无法填满巨龙的贪欲。铁门轰然震颤，赤红的龙瞳彻底失去了耐心……',
      tone: 'danger',
    },
    {
      scene: 'lose_2',
      tag: '结局 · 2 / 2',
      title: '炉火熄灭',
      text: '炽焰吞没了熔炉与铁砧，只留下一地碎裂的剑刃与未竟的执念。传说中，下一位铁匠仍会推开这扇门……',
      tone: 'danger',
      showSummary: true,
    },
  ],
  win: [
    {
      scene: 'win_1',
      tag: '通关结局 · 1 / 2',
      title: '弑龙之刃',
      text: '最后一剑撕裂了赤龙的鳞甲！伴随震彻山谷的龙吟，统治铁匠铺的暴君终于倒在了你的铁砧与炉火之前！',
      tone: 'heroic',
    },
    {
      scene: 'win_2',
      tag: '通关结局 · 2 / 2',
      title: '破晓自由',
      text: '剑光斩断了锁链与贪婪，赤龙在黎明中化作漫天金色余烬。铁匠铺重获自由，而你锻造神兵的传说才刚刚开始……',
      tone: 'victory',
      showSummary: true,
    },
  ],
  boss_intro: [
    {
      scene: 'lose_1',
      tag: '最终决战',
      title: '焚金赤龙现身！',
      text: '七轮契约全部完成，但贪婪的赤龙不愿放你离开——它撞碎铁门扑向熔炉！立刻用你手中的神兵与铁砧发动反击，斩杀巨龙（100,000 HP）夺回自由！',
      tone: 'danger',
      finalBtn: '⚔️ 举锤迎战巨龙！',
    },
  ],
};
