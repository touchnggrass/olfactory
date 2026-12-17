    // =========================================================================
    // 4. SVG RADIAL WHEEL COMPONENT (OPACITY-ONLY SELECTION, NO BORDERS)
    // =========================================================================

    function CurvedLabel({ angle, r, lines, fontSize, fill, weight = 400, letterSpacing = 0, opacity = 1 }) {
      const flip = normalizeAngle(angle) > 180;
      const pt = polarToCartesian(r, angle);
      const x = pt.x.toFixed(2);
      const y = pt.y.toFixed(2);
      const rot = (flip ? normalizeAngle(angle) + 90 : normalizeAngle(angle) - 90).toFixed(2);
      const lineHeight = 1.15 * fontSize;

      return (
        <text
          x={x}
          y={y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontWeight={weight}
          letterSpacing={letterSpacing}
          fill={fill}
          transform={`rotate(${rot}, ${x}, ${y})`}
          style={{ pointerEvents: "none", userSelect: "none", opacity }}
        >
          {lines.map((line, i) => (
            <tspan
              key={line + i}
              x={x}
              dy={i === 0 ? -((lines.length - 1) * lineHeight) / 2 : lineHeight}
              fontSize={i === 0 ? fontSize : 0.86 * fontSize}
              opacity={i === 0 ? 1 : 0.85}
            >
              {line}
            </tspan>
          ))}
        </text>
      );
    }

    function FacetLabel({ angle, r, text, fontSize, fill, weight = 400, opacity = 1, countLabel = null }) {
      const flip = normalizeAngle(angle) > 180;
      const pt = polarToCartesian(r, angle);
      const x = pt.x.toFixed(2);
      const y = pt.y.toFixed(2);
      const rot = (flip ? normalizeAngle(angle) + 90 : normalizeAngle(angle) - 90).toFixed(2);
      const countPt = polarToCartesian(r + 106, angle);
      const countX = countPt.x.toFixed(2);
      const countY = countPt.y.toFixed(2);

      return (
        <>
          <text
            x={x}
            y={y}
            textAnchor={flip ? "end" : "start"}
            dominantBaseline="middle"
            fontSize={fontSize}
            fontWeight={weight}
            fill={fill}
            transform={`rotate(${rot}, ${x}, ${y})`}
            style={{ pointerEvents: "none", userSelect: "none", opacity }}
          >
            {text}
          </text>
          {countLabel !== null && (
            <text
              x={countX}
              y={countY}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="6"
              fontWeight="600"
              fill={fill}
              transform={`rotate(${rot}, ${countX}, ${countY})`}
              style={{ pointerEvents: "none", userSelect: "none", opacity: 0.72 }}
            >
              {countLabel}
            </text>
          )}
        </>
      );
    }

    function FragranceWheelSVG({
      colorMode,
      darkMode,
      focus,
      selectedRef,
      hoverRef,
      hoverFamilyId,
      descriptorHighlight,
      bridgeRefs,
      referencesByTarget,
      hideEmpty,
      hideEmptyFacets,
      onHoverSub,
      onHoverFamily,
      onSelectSub,
      onSelectFamily,
      onResetFocus
    }) {
      const getMobileWholeMapViewBox = () =>
        window.matchMedia("(max-width: 767px)").matches
          ? MOBILE_DEFAULT_VIEWBOX
          : DEFAULT_VIEWBOX;
      const [viewBox, setViewBox] = useState(getMobileWholeMapViewBox);
      const currentBoxRef = useRef(getMobileWholeMapViewBox());
      const animRef = useRef(null);
      const reduceMotionRef = useRef(false);
      const [viewportWidth, setViewportWidth] = useState(window.innerWidth);

      useEffect(() => {
        reduceMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let resizeFrame = null;
        const handleResize = () => {
          if (resizeFrame !== null) cancelAnimationFrame(resizeFrame);
          resizeFrame = requestAnimationFrame(() => setViewportWidth(window.innerWidth));
        };
        window.addEventListener("resize", handleResize, { passive: true });
        return () => {
          window.removeEventListener("resize", handleResize);
          if (resizeFrame !== null) cancelAnimationFrame(resizeFrame);
          if (animRef.current) cancelAnimationFrame(animRef.current);
        };
      }, []);

      const { wheelFamilies, wheelFamilyMap, wheelSubMap } = useMemo(() => {
        const familyEntries = FAMILIES
          .filter(family => !hideEmpty || hasFamilyReferences(family, referencesByTarget))
          .map(family => ({
            family,
            subs: hideEmptyFacets
              ? family.subs.filter(sub => (referencesByTarget[sub.ref] || []).length > 0)
              : family.subs
          }));
        const families = buildWheelFamilies(familyEntries);
        const subs = families.flatMap(wf => wf.subs);
        return {
          wheelFamilies: families,
          wheelFamilyMap: Object.fromEntries(families.map(wf => [wf.family.id, wf])),
          wheelSubMap: Object.fromEntries(subs.map(ws => [ws.ref, ws]))
        };
      }, [hideEmpty, hideEmptyFacets, referencesByTarget]);

      const animateToBox = useCallback(target => {
        if (animRef.current !== null) cancelAnimationFrame(animRef.current);
        const start = { ...currentBoxRef.current };
        if (
          Math.abs(start.x - target.x) < 0.05 &&
          Math.abs(start.y - target.y) < 0.05 &&
          Math.abs(start.w - target.w) < 0.05 &&
          Math.abs(start.h - target.h) < 0.05
        ) {
          return;
        }
        if (reduceMotionRef.current) {
          currentBoxRef.current = target;
          setViewBox(target);
          return;
        }
        const startCx = start.x + start.w / 2;
        const startCy = start.y + start.h / 2;
        const endCx = target.x + target.w / 2;
        const endCy = target.y + target.h / 2;
        const duration = Math.min(
          850,
          380 + 150 * Math.abs(Math.log2(target.w / start.w)) + 0.3 * Math.hypot(endCx - startCx, endCy - startCy)
        );
        const t0 = performance.now();

        const step = now => {
          const p = Math.min((now - t0) / duration, 1);
          const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          const w = start.w * Math.pow(target.w / start.w, ease);
          const h = start.h * Math.pow(target.h / start.h, ease);
          const next = {
            x: startCx + (endCx - startCx) * ease - w / 2,
            y: startCy + (endCy - startCy) * ease - h / 2,
            w,
            h
          };
          currentBoxRef.current = next;
          setViewBox(next);
          animRef.current = p < 1 ? requestAnimationFrame(step) : null;
        };
        animRef.current = requestAnimationFrame(step);
      }, []);

      useEffect(() => {
        if (focus.kind === "all") {
          animateToBox(
            window.matchMedia("(max-width: 767px)").matches
              ? MOBILE_DEFAULT_VIEWBOX
              : DEFAULT_VIEWBOX
          );
        } else {
          const wf = wheelFamilyMap[focus.id];
          if (!wf) {
            animateToBox(
              window.matchMedia("(max-width: 767px)").matches
                ? MOBILE_DEFAULT_VIEWBOX
                : DEFAULT_VIEWBOX
            );
            return;
          }
          const pad = 26;
          const s = normalizeAngle(wf.start);
          const span = angleSpan(wf.start, wf.end);
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          for (let i = 0; i <= 32; i++) {
            const ang = s + (span * i) / 32;
            for (const r of [86, 350]) {
              const pt = polarToCartesian(r, ang);
              if (pt.x < minX) minX = pt.x;
              if (pt.x > maxX) maxX = pt.x;
              if (pt.y < minY) minY = pt.y;
              if (pt.y > maxY) maxY = pt.y;
            }
          }
          minX -= pad;
          minY -= pad;
          maxX += pad;
          maxY += pad;
          const side = Math.max(maxX - minX, maxY - minY);
          animateToBox({
            x: (minX + maxX) / 2 - side / 2,
            y: (minY + maxY) / 2 - side / 2,
            w: side,
            h: side
          });
        }
      }, [focus, wheelFamilyMap, animateToBox, viewportWidth]);

      const hoveredSubObj = hoverRef ? wheelSubMap[hoverRef] : null;
      const selectedSubObj = selectedRef ? wheelSubMap[selectedRef] : null;
      const bridgeSet = useMemo(() => new Set(bridgeRefs), [bridgeRefs]);
      const hasDescriptorFilter = descriptorHighlight !== null;

      // Compute Facet Color & Opacity
      // Rule: Lower base transparency; increase opacity when reference fragrances exist;
      // NO border on highlighted/clicked wedges — just increase transparency/opacity when clicked!
      const getSubStyle = useCallback(
        (ws, isSelected, isHovered, isBridged) => {
          const pal = SUB_PALETTE[ws.ref];
          const refCount = (referencesByTarget[ws.ref] || []).length;
          const hasRef = refCount > 0;

          let fill = pal.base;
          if (colorMode === "coverage") {
            fill = hasRef ? pal.hover : "#e4e2dc";
          } else if (colorMode !== "family") {
            fill = AXIS_STEP_COLORS[axisScoreIndex(ws.sub.scores[AXIS_INDEX[colorMode]])];
          }

          // Reference Coverage keeps a clear populated/empty contrast.
          // Exact reference counts are shown as wedge labels instead of rank gradients.
          let fillOpacity = hasRef ? 0.78 : 0.28;
          if (colorMode === "coverage") {
            fillOpacity = hasRef ? 0.78 : 0.28;
          }
          if (isBridged) fillOpacity = Math.max(fillOpacity, 0.68);
          if (isHovered) fillOpacity = 0.9;
          if (isSelected) fillOpacity = 1.0;

          if (hasDescriptorFilter && !descriptorHighlight.has(ws.ref) && !isSelected) {
            fillOpacity = 0.12;
          }

          const ink = fillOpacity >= 0.72 && colorMode === "coverage" && hasRef
            ? pal.hoverInk
            : colorMode !== "family" && colorMode !== "coverage"
              ? darkMode && fillOpacity < 0.72 ? "#f7f5f0" : getContrastInk(fill)
              : fillOpacity < 0.72 && darkMode ? "#f7f5f0" : "#1a1f1d";

          return { fill, fillOpacity, ink, hasRef, refCount };
        },
        [colorMode, referencesByTarget, hasDescriptorFilter, descriptorHighlight, darkMode]
      );

      // Compute Family Wedge Color & Opacity
      const getFamilyStyle = useCallback(
        (wf, isFocusedFamily, isHoveredFamily) => {
          const pal = FAMILY_PALETTE[wf.family.id];
          const directRefs = (referencesByTarget[`family:${wf.family.id}`] || []).length;
          const childRefs = wf.subs.reduce((acc, s) => acc + (referencesByTarget[s.ref] || []).length, 0);
          const hasAnyRef = directRefs > 0 || childRefs > 0;

          // Opacity rules for inner family wedges:
          // - Base empty: 0.30
          // - Has reference fragrance(s) in family or child facets: 0.76
          // - Hovered: 0.88
          // - Focused/Clicked family: 1.0
          let fillOpacity = hasAnyRef ? 0.76 : 0.30;
          if (isHoveredFamily) fillOpacity = 0.88;
          if (isFocusedFamily) fillOpacity = 1.0;

          const ink = fillOpacity >= 0.7 ? pal.ink : darkMode ? "#f7f5f0" : "#1a1f1d";
          return {
            fill: pal.base,
            fillOpacity,
            ink,
            hasAnyRef
          };
        },
        [referencesByTarget, darkMode]
      );

      const bridgeArcs = selectedSubObj
        ? bridgeRefs
          .map(ref => wheelSubMap[ref])
          .filter(Boolean)
          .map(partner => {
            const p1 = polarToCartesian(114, selectedSubObj.mid);
            const p2 = polarToCartesian(114, partner.mid);
            const pull = 0.12 + 0.5 * (1 - Math.min(angleSpan(selectedSubObj.mid, partner.mid), angleSpan(partner.mid, selectedSubObj.mid)) / 180);
            const cx = 400 + (p1.x + p2.x - 800) * pull * 0.5;
            const cy = 400 + (p1.y + p2.y - 800) * pull * 0.5;
            return {
              partner,
              d: `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
            };
          })
        : [];

      return (
        <svg
          viewBox={`${viewBox.x.toFixed(1)} ${viewBox.y.toFixed(1)} ${viewBox.w.toFixed(1)} ${viewBox.h.toFixed(1)}`}
          className={`wheel-svg w-full select-none ${focus.kind === "all" ? "wheel-mobile-family-view" : ""}`}
          role="img"
          aria-label={`Olfactive Map — ${wheelFamilies.length} families, ${Object.keys(wheelSubMap).length} facets`}
          onClick={onResetFocus}
          style={{ touchAction: "manipulation" }}
          onMouseLeave={() => {
            onHoverSub(null);
            onHoverFamily(null);
          }}
        >
          {wheelFamilies.map(wf => {
            const isFocusedFamily = focus.kind === "family" && focus.id === wf.family.id;
            const isActiveFamily =
              isFocusedFamily ||
              hoverFamilyId === wf.family.id ||
              hoveredSubObj?.family.id === wf.family.id ||
              selectedSubObj?.family.id === wf.family.id;
            const isDimmedByZoom = focus.kind === "family" && !isFocusedFamily;
            const famStyle = getFamilyStyle(wf, isFocusedFamily, isActiveFamily);

            return (
              <g
                key={wf.family.id}
                style={{
                  opacity: isDimmedByZoom ? 0.1 : 1,
                  transition: "opacity 450ms ease",
                  pointerEvents: isDimmedByZoom ? "none" : "auto"
                }}
              >
                {wf.subs.map(ws => {
                  const isSelected = selectedRef === ws.ref;
                  const isHovered = hoverRef === ws.ref;
                  const isBridged = bridgeSet.has(ws.ref);
                  const subStyle = getSubStyle(ws, isSelected, isHovered, isBridged);

                  return (
                    <g key={ws.ref} className="wheel-facet-layer">
                      {/* Outer Facet Wedge: NO highlight border when clicked/selected — pure fillOpacity change */}
                      <path
                        d={describeAnnularSector(212, 336, ws.start, ws.end)}
                        fill={subStyle.fill}
                        fillOpacity={subStyle.fillOpacity}
                        stroke="var(--wheel-divider)"
                        strokeWidth={0.5}
                        onPointerEnter={event => {
                          if (event.pointerType !== "touch") {
                            onHoverSub(ws.ref);
                            onHoverFamily(ws.family.id);
                          }
                        }}
                        onClick={event => {
                          event.stopPropagation();
                          onSelectSub(ws.ref);
                        }}
                        style={{
                          cursor: "pointer",
                          touchAction: "manipulation",
                          transition: "fill-opacity 200ms ease, fill 200ms ease"
                        }}
                      >
                        <title>{`${ws.sub.name} — ${ws.family.name} (${(referencesByTarget[ws.ref] || []).length} reference${(referencesByTarget[ws.ref] || []).length === 1 ? "" : "s"})`}</title>
                      </path>

                      <FacetLabel
                        angle={ws.mid}
                        r={220}
                        text={ws.sub.name.replace(" / ", "/")}
                        fontSize={8.2}
                        weight={isSelected ? 700 : subStyle.hasRef ? 600 : 500}
                        fill={subStyle.ink}
                        opacity={subStyle.fillOpacity}
                        countLabel={colorMode === "coverage"
                          ? subStyle.refCount > 0 ? `${subStyle.refCount}` : null
                          : null}
                      />
                    </g>
                  );
                })}

                {/* Inner Family Wedge: NO highlight border when clicked/selected — pure fillOpacity change */}
                <path
                  d={describeAnnularSector(116, 212, wf.start, wf.end)}
                  fill={famStyle.fill}
                  fillOpacity={famStyle.fillOpacity}
                  stroke="var(--wheel-divider)"
                  strokeWidth={1.2}
                  onPointerEnter={event => {
                    if (event.pointerType !== "touch") {
                      onHoverFamily(wf.family.id);
                      onHoverSub(null);
                    }
                  }}
                  onClick={event => {
                    event.stopPropagation();
                    onSelectFamily(wf.family.id);
                  }}
                  style={{
                    cursor: "pointer",
                    touchAction: "manipulation",
                    transition: "fill-opacity 200ms ease, fill 200ms ease"
                  }}
                >
                  <title>{`${wf.family.name} — ${wf.family.subs.length} facets`}</title>
                </path>

                <CurvedLabel
                  angle={wf.mid}
                  r={164}
                  lines={wf.family.name.toUpperCase().split(" / ")}
                  fontSize={Math.max(4.8, Math.min(7.4, (82.56 / Math.max(...wf.family.name.split(" / ").map(s => s.length)) - 0.9) / 0.62))}
                  weight={600}
                  letterSpacing={0.9}
                  fill={famStyle.ink}
                  opacity={famStyle.fillOpacity}
                />
              </g>
            );
          })}

          {/* Center Hub */}
          <circle
            cx={400}
            cy={400}
            r={116}
            fill="var(--wheel-hub)"
            stroke="var(--wheel-hub-border)"
            strokeWidth={1}
            onClick={onResetFocus}
            style={{ cursor: focus.kind === "all" ? "default" : "pointer" }}
          />

          {/* Bridge Arcs */}
          {bridgeArcs.map(({ partner, d }) => (
            <g key={partner.ref}>
              <path
                d={d}
                fill="none"
                stroke={SUB_PALETTE[partner.ref].hover}
                strokeWidth={1.2}
                strokeDasharray="4 3"
                opacity={0.9}
                style={{ pointerEvents: "none" }}
              />
              <circle
                cx={polarToCartesian(114, partner.mid).x.toFixed(2)}
                cy={polarToCartesian(114, partner.mid).y.toFixed(2)}
                r={2.5}
                fill={SUB_PALETTE[partner.ref].hover}
                style={{ pointerEvents: "none" }}
              />
            </g>
          ))}

          {/* Hub Center Stats */}
          <g
            style={{
              pointerEvents: "none",
              opacity: bridgeArcs.length ? 0.16 : 1,
              transition: "opacity 280ms ease"
            }}
            fill="var(--wheel-label)"
            textAnchor="middle"
          >
            {/*
            <text x={400} y={374} fontSize={7} letterSpacing={1.6}>
              {TAXONOMY_META.materialCount} MATERIALS
            </text>
            */}
            <text x={400} y={391} fontSize={7} letterSpacing={1.6}>
              {Object.keys(wheelSubMap).length} FACETS
            </text>
            <text x={400} y={408} fontSize={7} letterSpacing={1.6}>
              {wheelFamilies.length} FAMILIES
            </text>
            {/*
            <text x={400} y={425} fontSize={7} letterSpacing={1.6}>
              {TAXONOMY_META.axisCount} AXES <i className="fa-solid fa-xmark" aria-hidden="true" /> 7 STEPS
            </text>
            */}
          </g>
        </svg>
      );
    }
