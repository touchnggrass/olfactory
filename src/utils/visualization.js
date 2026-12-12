    // =========================================================================
    // 2. OKLCH COLOR ENGINE & RADIAL GEOMETRY HELPERS
    // =========================================================================

    const FLAT_SUBS = FAMILIES.flatMap(f => f.subs.map(sub => ({ family: f, sub })));
    const SUB_LOOKUP = Object.fromEntries(FLAT_SUBS.map(item => [item.sub.ref, item]));
    const FAMILY_LOOKUP = Object.fromEntries(FAMILIES.map(family => [family.id, family]));
    const FAMILY_REF_LOOKUP = Object.fromEntries(FAMILIES.map(family => [`family:${family.id}`, family]));
    const FAMILY_INDEX = Object.fromEntries(FAMILIES.map((family, index) => [family.id, index]));
    const AXIS_INDEX = Object.fromEntries(AXIS_IDS.map((id, idx) => [id, idx]));

    function polarToCartesian(r, angleDeg) {
      const rad = ((angleDeg - 90) * Math.PI) / 180;
      return {
        x: 400 + r * Math.cos(rad),
        y: 400 + r * Math.sin(rad)
      };
    }

    function normalizeAngle(deg) {
      return ((deg % 360) + 360) % 360;
    }

    function angleSpan(startDeg, endDeg) {
      const diff = normalizeAngle(endDeg) - normalizeAngle(startDeg);
      return diff < 0 ? diff + 360 : diff === 0 ? 360 : diff;
    }

    function describeAnnularSector(innerR, outerR, startDeg, endDeg) {
      const s = normalizeAngle(startDeg);
      const span = angleSpan(startDeg, endDeg);
      const fmt = n => n.toFixed(2);
      if (span >= 359.999) {
        const m = s + 180;
        const po1 = polarToCartesian(outerR, s);
        const po2 = polarToCartesian(outerR, m);
        const pi1 = polarToCartesian(innerR, s);
        const pi2 = polarToCartesian(innerR, m);
        return [
          `M ${fmt(po1.x)} ${fmt(po1.y)}`,
          `A ${outerR} ${outerR} 0 1 1 ${fmt(po2.x)} ${fmt(po2.y)}`,
          `A ${outerR} ${outerR} 0 1 1 ${fmt(po1.x)} ${fmt(po1.y)}`,
          "Z",
          `M ${fmt(pi1.x)} ${fmt(pi1.y)}`,
          `A ${innerR} ${innerR} 0 1 0 ${fmt(pi2.x)} ${fmt(pi2.y)}`,
          `A ${innerR} ${innerR} 0 1 0 ${fmt(pi1.x)} ${fmt(pi1.y)}`,
          "Z"
        ].join(" ");
      }
      const e = s + span;
      const largeArc = span > 180 ? 1 : 0;
      const p1 = polarToCartesian(outerR, s);
      const p2 = polarToCartesian(outerR, e);
      const p3 = polarToCartesian(innerR, s);
      const p4 = polarToCartesian(innerR, e);
      return [
        `M ${fmt(p1.x)} ${fmt(p1.y)}`,
        `A ${outerR} ${outerR} 0 ${largeArc} 1 ${fmt(p2.x)} ${fmt(p2.y)}`,
        `L ${fmt(p4.x)} ${fmt(p4.y)}`,
        `A ${innerR} ${innerR} 0 ${largeArc} 0 ${fmt(p3.x)} ${fmt(p3.y)}`,
        "Z"
      ].join(" ");
    }

    function hasFamilyReferences(family, referencesByTarget) {
      if ((referencesByTarget[`family:${family.id}`] || []).length > 0) return true;
      return family.subs.some(sub => (referencesByTarget[sub.ref] || []).length > 0);
    }

    // Build Wheel Angular Layout
    function buildWheelFamilies(familyEntries) {
      const totalUnits = familyEntries.reduce(
        (acc, entry) => acc + Math.max(1, entry.subs.length),
        0
      );
      if (totalUnits === 0) return [];
      const unitAngle = 360 / totalUnits;
      const firstUnits = Math.max(1, familyEntries[0].subs.length);
      let cursor = -(firstUnits * unitAngle) / 2;
      return familyEntries.map((entry, fIdx) => {
        const units = Math.max(1, entry.subs.length);
        const span = units * unitAngle;
        const start = cursor;
        const subs = entry.subs.map((sub, sIdx) => {
          const subStart = start + sIdx * unitAngle;
          return {
            ref: sub.ref,
            sub,
            family: entry.family,
            familyIndex: fIdx,
            index: sIdx,
            start: normalizeAngle(subStart),
            end: normalizeAngle(subStart + unitAngle),
            mid: normalizeAngle(subStart + unitAngle / 2),
            span: unitAngle
          };
        });
        cursor += span;
        return {
          family: entry.family,
          index: fIdx,
          start: normalizeAngle(start),
          end: normalizeAngle(start + span),
          mid: normalizeAngle(start + span / 2),
          span,
          subs
        };
      });
    }

    const WHEEL_FAMILIES = buildWheelFamilies(
      FAMILIES.map(family => ({ family, subs: family.subs }))
    );

    const WHEEL_SUBS = WHEEL_FAMILIES.flatMap(wf => wf.subs);
    const WHEEL_SUB_MAP = Object.fromEntries(WHEEL_SUBS.map(ws => [ws.ref, ws]));
    const WHEEL_FAMILY_MAP = Object.fromEntries(WHEEL_FAMILIES.map(wf => [wf.family.id, wf]));
    const DEFAULT_VIEWBOX = { x: 54, y: 54, w: 692, h: 692 };
    const MOBILE_DEFAULT_VIEWBOX = { x: 175, y: 175, w: 450, h: 450 };

    // OKLCH -> sRGB Gamut Clamping (exact match to original bundle)
    function linearToSrgbChannel(c) {
      const clamped = Math.max(0, Math.min(255, Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055))));
      return clamped;
    }

    function oklchToHex(L, C, H) {
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < 40; i++) {
        const cStep = C * (1 - 0.025 * i);
        const hRad = (H * Math.PI) / 180;
        const a = cStep * Math.cos(hRad);
        const bVal = cStep * Math.sin(hRad);
        const l_ = Math.pow(L + 0.3963377774 * a + 0.2158037573 * bVal, 3);
        const m_ = Math.pow(L - 0.1055613458 * a - 0.0638541728 * bVal, 3);
        const s_ = Math.pow(L - 0.0894841775 * a - 1.291485548 * bVal, 3);
        r = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
        g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
        b = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;
        if (Math.min(r, g, b) >= -0.001 && Math.max(r, g, b) <= 1.001) break;
      }
      return "#" + [linearToSrgbChannel(r), linearToSrgbChannel(g), linearToSrgbChannel(b)]
        .map(v => v.toString(16).padStart(2, "0"))
        .join("");
    }

    function computeGravity(scores) {
      return (scores[AXIS_INDEX.weight] / AXIS_SCORE_MAX) * 0.55 +
        (-scores[AXIS_INDEX.luminosity] / AXIS_SCORE_MAX) * 0.45;
    }

    const FAMILY_PALETTE = Object.fromEntries(
      FAMILIES.map(f => {
        const avgGrav = f.subs.reduce((acc, s) => acc + computeGravity(s.scores), 0) / f.subs.length;
        const L = 0.5 - ((avgGrav + 1) / 2) * 0.1;
        const C = Math.max(0.05, Math.min(0.2, 2.3 * f.chroma));
        return [
          f.id,
          {
            base: oklchToHex(L, C, f.hue),
            hover: oklchToHex(Math.min(0.68, L + 0.14), 0.95 * C, f.hue),
            light: oklchToHex(0.93, 0.4 * C, f.hue),
            ink: oklchToHex(0.98, Math.min(0.2 * C, 0.03), f.hue),
            hoverInk: oklchToHex(0.22, Math.min(0.4 * C, 0.05), f.hue)
          }
        ];
      })
    );

    const SUB_PALETTE = Object.fromEntries(
      FAMILIES.flatMap(f =>
        f.subs.map(s => {
          const grav = computeGravity(s.scores);
          const L = 0.885 - ((grav + 1) / 2) * (0.885 - 0.665);
          const diffusionRange = AXIS_SCORE_MAX - AXIS_SCORE_MIN;
          const diffScale = 0.62 +
            ((s.scores[AXIS_INDEX.diffusion] - AXIS_SCORE_MIN) / diffusionRange) * 0.38;
          const C = Math.max(0.05, Math.min(0.2, 1.9 * f.chroma * diffScale));
          const tempDir = f.hue >= 20 && f.hue <= 260 ? -1 : 1;
          const H = f.hue + 3.5 * tempDir *
            (s.scores[AXIS_INDEX.temperature] / AXIS_SCORE_MAX);
          return [
            s.ref,
            {
              base: oklchToHex(L, C, H),
              hover: oklchToHex(Math.max(0.42, L - 0.26), Math.min(1.15 * C, 0.2), H),
              light: oklchToHex(Math.min(0.955, L + 0.06), 0.6 * C, H),
              ink: oklchToHex(0.26, Math.min(0.5 * C, 0.05), H),
              hoverInk: oklchToHex(0.97, Math.min(0.25 * C, 0.03), H)
            }
          ];
        })
      )
    );

    const AXIS_STEP_COLORS = [
      oklchToHex(0.66, 0.135, 245),
      oklchToHex(0.75, 0.1, 240),
      oklchToHex(0.84, 0.06, 234),
      oklchToHex(0.9, 0.012, 150),
      oklchToHex(0.84, 0.075, 75),
      oklchToHex(0.75, 0.125, 58),
      oklchToHex(0.66, 0.16, 42)
    ];

    if (AXIS_STEP_COLORS.length !== AXIS_SCORE_COUNT) {
      throw new Error(`Axis color scale must contain ${AXIS_SCORE_COUNT} steps.`);
    }

    function getContrastInk(hex) {
      const val = parseInt(hex.slice(1), 16);
      const lin = c => {
        const s = c / 255;
        return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      };
      const lum = 0.2126 * lin((val >> 16) & 255) + 0.7152 * lin((val >> 8) & 255) + 0.0722 * lin(val & 255);
      return lum > 0.19 ? "#1a1f1d" : "#f7f5f0";
    }
