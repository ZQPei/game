// Scenic Tabletop Board Art Renderer for all 8 Toy Battle Terrains
// Uses painted illustration images for Battlefield & Castle Field, and rich multi-layered
// storybook SVG scenery for the remaining 6 terrains!

window.ToyBattleMapArt = {
  renderBackdrop(svg, svgEl, terrain, customMapUrl = null, backdropTransform = '', rotDeg = 0) {
    const id = terrain.id;
    const defs = svgEl('defs');

    // Soft drop-shadow filter for tiles & medals
    const shadow = svgEl('filter', { id: 'tileShadow', x: '-20%', y: '-20%', width: '150%', height: '160%' });
    shadow.appendChild(svgEl('feDropShadow', { dx: 0, dy: 4, stdDeviation: 3, 'flood-color': '#1a110b', 'flood-opacity': 0.45 }));
    defs.appendChild(shadow);

    const medalShadow = svgEl('filter', { id: 'medalShadow', x: '-20%', y: '-20%', width: '150%', height: '160%' });
    medalShadow.appendChild(svgEl('feDropShadow', { dx: 0, dy: 3, stdDeviation: 2, 'flood-color': '#451a03', 'flood-opacity': 0.4 }));
    defs.appendChild(medalShadow);

    // Gold coin gradient for wooden medals
    const goldGrad = svgEl('radialGradient', { id: 'goldMedalGrad', cx: '35%', cy: '30%', r: '70%' });
    goldGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#fef08a' }));
    goldGrad.appendChild(svgEl('stop', { offset: '55%', 'stop-color': '#f59e0b' }));
    goldGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#b45309' }));
    defs.appendChild(goldGrad);

    // Vibrant Red & Blue faction cardboard tile face gradients (behind transparent HD toys!)
    const redTile = svgEl('radialGradient', { id: 'redTileBg', cx: '50%', cy: '42%', r: '68%' });
    redTile.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#fff5f5' }));
    redTile.appendChild(svgEl('stop', { offset: '58%', 'stop-color': '#fecdd3' }));
    redTile.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#fb7185' }));
    defs.appendChild(redTile);

    const blueTile = svgEl('radialGradient', { id: 'blueTileBg', cx: '50%', cy: '42%', r: '68%' });
    blueTile.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#f0f9ff' }));
    blueTile.appendChild(svgEl('stop', { offset: '58%', 'stop-color': '#bae6fd' }));
    blueTile.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#60a5fa' }));
    defs.appendChild(blueTile);

    // Base clipPath for square troop tile art
    const clip = svgEl('clipPath', { id: 'tileArtClip' });
    clip.appendChild(svgEl('rect', { x: -24, y: -24, width: 48, height: 48, rx: 9 }));
    defs.appendChild(clip);

    // Terrain-specific gradients & patterns
    const bgGrad = svgEl('linearGradient', { id: 'bgGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    bgGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': terrain.theme.bg1 }));
    bgGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': terrain.theme.bg2 }));
    defs.appendChild(bgGrad);

    if (id === 'pool') {
      const pat = svgEl('pattern', { id: 'poolTiles', width: 32, height: 32, patternUnits: 'userSpaceOnUse' });
      pat.appendChild(svgEl('rect', { width: 32, height: 32, fill: '#38bdf8' }));
      pat.appendChild(svgEl('rect', { x: 1, y: 1, width: 30, height: 30, rx: 3, fill: '#67e8f9', opacity: 0.45 }));
      pat.appendChild(svgEl('path', { d: 'M0 16 Q8 12 16 16 T32 16', fill: 'none', stroke: 'rgba(255,255,255,0.32)', 'stroke-width': 2 }));
      defs.appendChild(pat);
    } else if (id === 'metal_x') {
      const pat = svgEl('pattern', { id: 'metalDeck', width: 64, height: 64, patternUnits: 'userSpaceOnUse' });
      pat.appendChild(svgEl('rect', { width: 64, height: 64, fill: '#1e293b' }));
      pat.appendChild(svgEl('rect', { x: 2, y: 2, width: 60, height: 60, rx: 4, fill: '#273549', stroke: '#334155', 'stroke-width': 1.5 }));
      pat.appendChild(svgEl('circle', { cx: 8, cy: 8, r: 2, fill: '#475569' }));
      pat.appendChild(svgEl('circle', { cx: 56, cy: 8, r: 2, fill: '#475569' }));
      pat.appendChild(svgEl('circle', { cx: 8, cy: 56, r: 2, fill: '#475569' }));
      pat.appendChild(svgEl('circle', { cx: 56, cy: 56, r: 2, fill: '#475569' }));
      defs.appendChild(pat);
    }

    svg.appendChild(defs);

    // 1. Custom uploaded official board scan OR built-in HD JPG boards (all 8 official terrains!)
    const builtInMap = id === 'metal_x' ? 'assets/maps/metal_x.jpg' : `assets/maps/${id}.jpg?v=2`;
    const mapHref = customMapUrl || builtInMap;
    if (mapHref) {
      const imgWrap = backdropTransform ? svgEl('g', { transform: backdropTransform }) : svg;
      imgWrap.appendChild(
        svgEl('image', {
          href: mapHref,
          x: 0,
          y: 0,
          width: 920,
          height: 580,
          preserveAspectRatio: customMapUrl ? 'xMidYMid slice' : 'none',
        })
      );
      if (backdropTransform) svg.appendChild(imgWrap);
      return;
    }

    // 2. Rich Multi-Layered Illustrated SVG Scenery for the other 6 Terrains
    const bgLayer = svgEl('g', backdropTransform ? { transform: backdropTransform } : {});
    const counterRot = (x, y) => (rotDeg ? { transform: `rotate(${-rotDeg} ${x} ${y})` } : {});

    if (id === 'clouds') {
      bgLayer.appendChild(svgEl('rect', { x: 0, y: 0, width: 920, height: 580, fill: 'url(#bgGrad)' }));
      // Soft rainbow arcs in corners
      const rainbow = ['#f43f5e', '#fb923c', '#facc15', '#4ade80', '#60a5fa', '#c084fc'];
      rainbow.forEach((col, i) => {
        bgLayer.appendChild(
          svgEl('path', {
            d: `M -20 ${120 + i * 7} Q 200 ${-10 + i * 7} 430 ${55 + i * 7}`,
            fill: 'none',
            stroke: col,
            'stroke-width': 6,
            opacity: 0.25,
          })
        );
        bgLayer.appendChild(
          svgEl('path', {
            d: `M 490 ${535 - i * 7} Q 720 ${595 - i * 7} 940 ${460 - i * 7}`,
            fill: 'none',
            stroke: col,
            'stroke-width': 6,
            opacity: 0.25,
          })
        );
      });
      // Fluffy illustrated cloud clusters around borders & softly behind center
      const clouds = [
        [80, 60, 1.2], [240, 35, 0.9], [460, 26, 1.1], [720, 42, 1.05], [860, 75, 1.25],
        [55, 510, 1.3], [220, 548, 1.05], [460, 554, 1.15], [700, 545, 1.1], [865, 515, 1.25],
        [40, 200, 0.85], [880, 200, 0.85], [40, 390, 0.85], [880, 390, 0.85],
      ];
      for (const [cx, cy, s] of clouds) {
        const cg = svgEl('g', { transform: `translate(${cx},${cy}) scale(${s})` });
        cg.appendChild(svgEl('circle', { cx: -28, cy: 8, r: 24, fill: '#dbeafe' }));
        cg.appendChild(svgEl('circle', { cx: 28, cy: 10, r: 22, fill: '#dbeafe' }));
        cg.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 30, fill: '#ffffff', stroke: '#93c5fd', 'stroke-width': 2 }));
        cg.appendChild(svgEl('circle', { cx: -26, cy: 4, r: 21, fill: '#ffffff' }));
        cg.appendChild(svgEl('circle', { cx: 26, cy: 6, r: 19, fill: '#ffffff' }));
        bgLayer.appendChild(cg);
      }
      // Twinkling golden stars
      [[155, 85], [765, 85], [150, 495], [770, 495], [460, 75]].forEach(([x, y]) => {
        const st = svgEl('text', { x, y, 'text-anchor': 'middle', 'font-size': 18, fill: '#facc15', opacity: 0.75 });
        st.textContent = '✦';
        bgLayer.appendChild(st);
      });
    } else if (id === 'metal_x') {
      bgLayer.appendChild(svgEl('rect', { x: 0, y: 0, width: 920, height: 580, fill: 'url(#metalDeck)' }));
      // Deep space corner cutouts with stars & tiny planets
      const corners = [
        'M0,0 L160,0 L0,140 Z',
        'M920,0 L760,0 L920,140 Z',
        'M0,580 L160,580 L0,440 Z',
        'M920,580 L760,580 L920,440 Z',
      ];
      corners.forEach((d) => {
        bgLayer.appendChild(svgEl('path', { d, fill: '#020617', stroke: '#38bdf8', 'stroke-width': 3 }));
      });
      // Glowing cyan floor conduits
      bgLayer.appendChild(svgEl('rect', { x: 40, y: 28, width: 840, height: 524, rx: 28, fill: 'none', stroke: 'rgba(56,189,248,0.28)', 'stroke-width': 3, 'stroke-dasharray': '18,10' }));
      bgLayer.appendChild(svgEl('circle', { cx: 460, cy: 290, r: 175, fill: 'none', stroke: 'rgba(56,189,248,0.16)', 'stroke-width': 4 }));
      // Stars in space corners
      [[28, 30], [72, 22], [44, 68], [882, 34], [840, 24], [870, 72], [35, 540], [82, 552], [878, 540], [835, 555]].forEach(([x, y]) => {
        bgLayer.appendChild(svgEl('circle', { cx: x, cy: y, r: 2.2, fill: '#fde047', opacity: 0.85 }));
      });
      // Tiny ringed toy planet top-right
      bgLayer.appendChild(svgEl('circle', { cx: 885, cy: 48, r: 14, fill: '#fb7185' }));
      bgLayer.appendChild(svgEl('ellipse', { cx: 885, cy: 48, rx: 24, ry: 6, fill: 'none', stroke: '#fde047', 'stroke-width': 2.5, transform: 'rotate(-18 885 48)' }));
    } else if (id === 'cemetery') {
      bgLayer.appendChild(svgEl('rect', { x: 0, y: 0, width: 920, height: 580, fill: 'url(#bgGrad)' }));
      // Spooky mist ellipses
      [[180, 120, 160, 60], [740, 450, 180, 65], [460, 290, 230, 110], [200, 470, 150, 50], [740, 110, 150, 50]].forEach(([cx, cy, rx, ry]) => {
        bgLayer.appendChild(svgEl('ellipse', { cx, cy, rx, ry, fill: 'rgba(192,132,252,0.12)' }));
      });
      // Outer iron fence border
      bgLayer.appendChild(svgEl('rect', { x: 18, y: 18, width: 884, height: 544, rx: 18, fill: 'none', stroke: '#581c87', 'stroke-width': 5, 'stroke-dasharray': '14,8' }));
      // Cute corner tombstones & glowing pumpkins
      const props = [
        { x: 54, y: 58, t: '🎃' }, { x: 866, y: 58, t: '🎃' },
        { x: 54, y: 536, t: '🪦' }, { x: 866, y: 536, t: '🪦' },
        { x: 145, y: 46, t: '🦇' }, { x: 775, y: 46, t: '🦇' },
        { x: 460, y: 44, t: '🌙' },
      ];
      props.forEach((p) => {
        const el = svgEl('text', { x: p.x, y: p.y, 'text-anchor': 'middle', 'font-size': 28, opacity: 0.85, ...counterRot(p.x, p.y) });
        el.textContent = p.t;
        bgLayer.appendChild(el);
      });
    } else if (id === 'pool') {
      // Sunny poolside wooden/tile deck outer frame
      bgLayer.appendChild(svgEl('rect', { x: 0, y: 0, width: 920, height: 580, fill: '#fde68a' }));
      bgLayer.appendChild(svgEl('rect', { x: 24, y: 22, width: 872, height: 536, rx: 24, fill: '#ffffff', stroke: '#0284c7', 'stroke-width': 6 }));
      // Sparkling mosaic swimming pool interior
      bgLayer.appendChild(svgEl('rect', { x: 34, y: 32, width: 852, height: 516, rx: 18, fill: 'url(#poolTiles)' }));
      // Sunlight caustic ripples
      [[190, 90], [720, 100], [460, 290], [210, 490], [730, 485]].forEach(([x, y]) => {
        bgLayer.appendChild(svgEl('ellipse', { cx: x, cy: y, rx: 56, ry: 22, fill: 'rgba(255,255,255,0.22)' }));
      });
      // Poolside beach balls & palm leaves on deck corners
      const decos = [
        { x: 46, y: 52, t: '🌴' }, { x: 874, y: 52, t: '🌴' },
        { x: 46, y: 542, t: '🏖️' }, { x: 874, y: 542, t: '⛱️' },
      ];
      decos.forEach((d) => {
        const el = svgEl('text', { x: d.x, y: d.y, 'text-anchor': 'middle', 'font-size': 30, ...counterRot(d.x, d.y) });
        el.textContent = d.t;
        bgLayer.appendChild(el);
      });
    } else if (id === 'volcano') {
      bgLayer.appendChild(svgEl('rect', { x: 0, y: 0, width: 920, height: 580, fill: '#4d7c0f' }));
      bgLayer.appendChild(svgEl('rect', { x: 20, y: 20, width: 880, height: 540, rx: 24, fill: '#65a30d', opacity: 0.7 }));
      // Glowing molten magma rivers weaving through center
      bgLayer.appendChild(svgEl('path', { d: 'M 460 0 Q 410 150 460 290 T 460 580', fill: 'none', stroke: '#9a3412', 'stroke-width': 44, opacity: 0.75 }));
      bgLayer.appendChild(svgEl('path', { d: 'M 460 0 Q 410 150 460 290 T 460 580', fill: 'none', stroke: '#f97316', 'stroke-width': 26, opacity: 0.85 }));
      bgLayer.appendChild(svgEl('path', { d: 'M 460 0 Q 410 150 460 290 T 460 580', fill: 'none', stroke: '#fde047', 'stroke-width': 9, opacity: 0.9 }));
      // Lush corner jungle fronds
      [[42, 48], [105, 36], [878, 48], [815, 36], [42, 540], [105, 552], [878, 540], [815, 552]].forEach(([x, y]) => {
        bgLayer.appendChild(svgEl('circle', { cx: x, cy: y, r: 34, fill: '#15803d', stroke: '#14532d', 'stroke-width': 3 }));
        bgLayer.appendChild(svgEl('circle', { cx: x + 6, cy: y - 4, r: 20, fill: '#22c55e', opacity: 0.65 }));
      });
    } else if (id === 'caribbean') {
      // Deep to turquoise ocean
      bgLayer.appendChild(svgEl('rect', { x: 0, y: 0, width: 920, height: 580, fill: '#0284c7' }));
      bgLayer.appendChild(svgEl('ellipse', { cx: 460, cy: 290, rx: 410, ry: 250, fill: '#0ea5e9', opacity: 0.65 }));
      // Cartoon wave crests
      for (let y = 55; y < 560; y += 78) {
        for (let x = 70; x < 880; x += 150) {
          const ox = x + (y % 2 === 0 ? 0 : 45);
          bgLayer.appendChild(svgEl('path', { d: `M ${ox} ${y} Q ${ox + 16} ${y - 9} ${ox + 32} ${y} Q ${ox + 48} ${y - 9} ${ox + 64} ${y}`, fill: 'none', stroke: 'rgba(255,255,255,0.28)', 'stroke-width': 3, 'stroke-linecap': 'round' }));
        }
      }
      // Golden sandy islands under HQ areas and center archipelago
      const islands = [
        [90, 290, 68, 95],
        [810, 145, 74, 72],
        [810, 435, 74, 72],
        [458, 290, 165, 195],
      ];
      islands.forEach(([cx, cy, rx, ry]) => {
        bgLayer.appendChild(svgEl('ellipse', { cx, cy, rx: rx + 12, ry: ry + 12, fill: '#67e8f9', opacity: 0.45 }));
        bgLayer.appendChild(svgEl('ellipse', { cx, cy, rx, ry, fill: '#fde68a', stroke: '#d97706', 'stroke-width': 3 }));
        bgLayer.appendChild(svgEl('ellipse', { cx, cy, rx: rx * 0.72, ry: ry * 0.72, fill: '#86efac', opacity: 0.55 }));
      });
      // Nautical compass ornament
      const comp = svgEl('text', { x: 72, y: 66, 'text-anchor': 'middle', 'font-size': 34, opacity: 0.75, ...counterRot(72, 66) });
      comp.textContent = '🧭';
      bgLayer.appendChild(comp);
      const ship = svgEl('text', { x: 70, y: 534, 'text-anchor': 'middle', 'font-size': 32, opacity: 0.8, ...counterRot(70, 534) });
      ship.textContent = '⛵';
      bgLayer.appendChild(ship);
    }

    // Printed board outer frame
    bgLayer.appendChild(
      svgEl('rect', {
        x: 6,
        y: 6,
        width: 908,
        height: 568,
        rx: 12,
        fill: 'none',
        stroke: 'rgba(43, 29, 20, 0.55)',
        'stroke-width': 5,
      })
    );
    svg.appendChild(bgLayer);
  },

  // Render HQ marker (transparent tactical frame on HD art maps; full fortress on Metal-X/custom)
  renderFortressHQ(svgEl, grp, ownerIdx, hdBackdrop = false) {
    const main = ownerIdx === 0 ? '#dc2626' : '#2563eb';
    const dark = ownerIdx === 0 ? '#7f1d1d' : '#1e3a8a';
    const light = ownerIdx === 0 ? '#fecdd3' : '#bfdbfe';

    if (hdBackdrop) {
      grp.appendChild(svgEl('rect', { x: -37, y: -37, width: 74, height: 74, rx: 16, fill: ownerIdx === 0 ? 'rgba(220,38,38,0.12)' : 'rgba(37,99,235,0.12)', stroke: '#1c1917', 'stroke-width': 4.5 }));
      grp.appendChild(svgEl('rect', { x: -35, y: -35, width: 70, height: 70, rx: 14, fill: 'none', stroke: main, 'stroke-width': 3 }));
      grp.appendChild(svgEl('rect', { x: -31, y: 20, width: 62, height: 17, rx: 8.5, fill: dark, stroke: '#fef3c7', 'stroke-width': 1.6 }));
      const lbl = svgEl('text', { y: 32, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 900, fill: '#ffffff' });
      lbl.textContent = ownerIdx === 0 ? '红方总部' : '蓝方总部';
      grp.appendChild(lbl);
      return;
    }

    // Octagonal stone base platform
    grp.appendChild(svgEl('rect', { x: -38, y: -38, width: 76, height: 76, rx: 18, fill: dark, stroke: '#1c1917', 'stroke-width': 3, filter: 'url(#tileShadow)' }));
    grp.appendChild(svgEl('rect', { x: -34, y: -36, width: 68, height: 68, rx: 14, fill: main, stroke: '#fef3c7', 'stroke-width': 2.5 }));
    grp.appendChild(svgEl('rect', { x: -27, y: -28, width: 54, height: 48, rx: 10, fill: light }));

    // Drawn toy castle silhouette inside
    const castle = svgEl('g', { transform: 'translate(0, -4)' });
    // Battlements & towers
    castle.appendChild(svgEl('rect', { x: -20, y: -8, width: 40, height: 22, rx: 2, fill: '#e7e5e4', stroke: '#292524', 'stroke-width': 2 }));
    castle.appendChild(svgEl('rect', { x: -22, y: -15, width: 11, height: 10, fill: '#f5f5f4', stroke: '#292524', 'stroke-width': 2 }));
    castle.appendChild(svgEl('rect', { x: -5.5, y: -18, width: 11, height: 13, fill: '#f5f5f4', stroke: '#292524', 'stroke-width': 2 }));
    castle.appendChild(svgEl('rect', { x: 11, y: -15, width: 11, height: 10, fill: '#f5f5f4', stroke: '#292524', 'stroke-width': 2 }));
    // Wooden castle gate arch
    castle.appendChild(svgEl('path', { d: 'M -6 14 L -6 4 A 6 6 0 0 1 6 4 L 6 14 Z', fill: '#78350f', stroke: '#292524', 'stroke-width': 1.8 }));
    // Flag pole & faction pennant
    castle.appendChild(svgEl('line', { x1: 0, y1: -18, x2: 0, y2: -31, stroke: '#292524', 'stroke-width': 2.2 }));
    castle.appendChild(svgEl('polygon', { points: '0,-31 15,-26 0,-21', fill: main, stroke: '#292524', 'stroke-width': 1.5 }));
    grp.appendChild(castle);

    // Label ribbon at bottom
    grp.appendChild(svgEl('rect', { x: -30, y: 15, width: 60, height: 16, rx: 8, fill: dark, stroke: '#fef3c7', 'stroke-width': 1.5 }));
    const lbl = svgEl('text', { y: 26.5, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 900, fill: '#ffffff' });
    lbl.textContent = ownerIdx === 0 ? '红方总部' : '蓝方总部';
    grp.appendChild(lbl);
  },

  // Render an authentic terrain-styled base pad (translucent tactical ring on HD art maps!)
  renderBasePad(svgEl, grp, base, terrain, hdBackdrop = false) {
    const r = 30;
    const sp = base.special;

    if (hdBackdrop) {
      if (sp === 'watchtower_freeze') {
        grp.appendChild(svgEl('circle', { r: r, fill: 'rgba(20, 83, 45, 0.16)', stroke: '#14532d', 'stroke-width': 4 }));
        grp.appendChild(svgEl('circle', { r: r - 2, fill: 'none', stroke: '#4ade80', 'stroke-width': 2.5, 'stroke-dasharray': '7,4' }));
      } else if (sp && sp.startsWith('buoy_')) {
        grp.appendChild(svgEl('circle', { r: r, fill: 'rgba(234, 88, 12, 0.14)', stroke: '#7c2d12', 'stroke-width': 3.5 }));
        grp.appendChild(svgEl('circle', { r: r - 2, fill: 'none', stroke: '#fb923c', 'stroke-width': 2.5, 'stroke-dasharray': '7,4' }));
      } else if (sp === 'volcano_push') {
        grp.appendChild(svgEl('circle', { r: r, fill: 'rgba(154, 52, 18, 0.18)', stroke: '#431407', 'stroke-width': 4 }));
        grp.appendChild(svgEl('circle', { r: r - 2, fill: 'none', stroke: '#fb923c', 'stroke-width': 2.5, 'stroke-dasharray': '7,4' }));
      } else if (sp === 'castle_recall') {
        grp.appendChild(svgEl('circle', { r: r, fill: 'rgba(180, 83, 9, 0.14)', stroke: '#78350f', 'stroke-width': 3.8 }));
        grp.appendChild(svgEl('circle', { r: r - 2, fill: 'none', stroke: '#facc15', 'stroke-width': 2.5, 'stroke-dasharray': '7,4' }));
      } else if (sp === 'cloud_draw') {
        grp.appendChild(svgEl('circle', { r: r, fill: 'rgba(2, 132, 199, 0.14)', stroke: '#0c4a6e', 'stroke-width': 3.5 }));
        grp.appendChild(svgEl('circle', { r: r - 2, fill: 'none', stroke: '#38bdf8', 'stroke-width': 2.5, 'stroke-dasharray': '7,4' }));
      } else if (sp === 'cemetery_revive') {
        grp.appendChild(svgEl('circle', { r: r, fill: 'rgba(88, 28, 135, 0.18)', stroke: '#3b0764', 'stroke-width': 3.8 }));
        grp.appendChild(svgEl('circle', { r: r - 2, fill: 'none', stroke: '#f97316', 'stroke-width': 2.5, 'stroke-dasharray': '7,4' }));
      } else {
        grp.appendChild(svgEl('circle', { r: r - 1, fill: 'rgba(255, 255, 255, 0.06)', stroke: 'rgba(28, 25, 23, 0.45)', 'stroke-width': 3.2 }));
        grp.appendChild(svgEl('circle', { r: r - 3, fill: 'none', stroke: 'rgba(255, 253, 245, 0.55)', 'stroke-width': 1.5, 'stroke-dasharray': '6,5' }));
      }
      return;
    }

    if (sp === 'watchtower_freeze') {
      // Green military watchtower pad for Battlefield!
      grp.appendChild(svgEl('circle', { r: r + 2, fill: '#14532d', stroke: '#4ade80', 'stroke-width': 3.5, filter: 'url(#medalShadow)' }));
      grp.appendChild(svgEl('circle', { r: r - 5, fill: '#dcfce7', stroke: '#15803d', 'stroke-width': 2, 'stroke-dasharray': '6,3' }));
    } else if (sp === 'buoy_low' || sp === 'buoy_high') {
      // Classic red-and-white lifebuoy ring for Tropical Pool!
      grp.appendChild(svgEl('circle', { r: r + 2, fill: '#ffffff', stroke: '#0c4a6e', 'stroke-width': 3, filter: 'url(#medalShadow)' }));
      grp.appendChild(svgEl('circle', { r: r - 3, fill: 'none', stroke: sp === 'buoy_low' ? '#f97316' : '#ef4444', 'stroke-width': 8, 'stroke-dasharray': '14,14' }));
      grp.appendChild(svgEl('circle', { r: r - 9, fill: '#e0f2fe', stroke: '#0284c7', 'stroke-width': 2 }));
    } else if (sp === 'anti_effect') {
      // Glowing cyan sci-fi shield pad
      grp.appendChild(svgEl('circle', { r: r + 2, fill: '#0f172a', stroke: '#38bdf8', 'stroke-width': 3.5, filter: 'url(#medalShadow)' }));
      grp.appendChild(svgEl('circle', { r: r - 5, fill: 'rgba(56,189,248,0.2)', stroke: '#7dd3fc', 'stroke-width': 2, 'stroke-dasharray': '6,4' }));
    } else if (sp === 'volcano_push') {
      // Glowing lava-rimmed stone crater
      grp.appendChild(svgEl('circle', { r: r + 2, fill: '#431407', stroke: '#f97316', 'stroke-width': 3.5, filter: 'url(#medalShadow)' }));
      grp.appendChild(svgEl('circle', { r: r - 6, fill: '#fed7aa', stroke: '#ea580c', 'stroke-width': 2 }));
    } else if (sp === 'castle_recall') {
      // Golden crenelated castle stone pad
      grp.appendChild(svgEl('circle', { r: r + 2, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 3.5, filter: 'url(#medalShadow)' }));
      grp.appendChild(svgEl('circle', { r: r - 5, fill: '#fffbeb', stroke: '#f59e0b', 'stroke-width': 2, 'stroke-dasharray': '7,4' }));
    } else if (sp === 'cloud_draw') {
      // Golden-rimmed cloud pad
      grp.appendChild(svgEl('circle', { r: r + 2, fill: '#ffffff', stroke: '#0284c7', 'stroke-width': 3, filter: 'url(#medalShadow)' }));
      grp.appendChild(svgEl('circle', { r: r - 5, fill: '#e0f2fe', stroke: '#38bdf8', 'stroke-width': 2 }));
    } else if (sp === 'cemetery_revive') {
      // Purple arcane crypt stone pad
      grp.appendChild(svgEl('circle', { r: r + 2, fill: '#3b0764', stroke: '#c084fc', 'stroke-width': 3.5, filter: 'url(#medalShadow)' }));
      grp.appendChild(svgEl('circle', { r: r - 6, fill: '#581c87', stroke: '#e9d5ff', 'stroke-width': 1.8, 'stroke-dasharray': '5,4' }));
    } else {
      // Classic recessed tabletop board game base pad
      const outer = terrain.theme.dark ? '#1e293b' : '#f5ebd6';
      const inner = terrain.theme.dark ? '#334155' : '#fffdf7';
      const rim = terrain.theme.dark ? '#94a3b8' : '#785a3a';
      grp.appendChild(svgEl('circle', { r: r, fill: outer, stroke: rim, 'stroke-width': 3.2, filter: 'url(#medalShadow)' }));
      grp.appendChild(svgEl('circle', { r: r - 6, fill: inner, stroke: rim, 'stroke-width': 1.4, opacity: 0.85 }));
    }
  },
};
