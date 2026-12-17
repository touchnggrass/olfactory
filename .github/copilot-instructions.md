# Olfactive Map — Repository Context & Taxonomy Reference

* **Repository:** [github.com/touchnggrass/olfactory](https://github.com/touchnggrass/olfactory)
* **Taxonomy Base:** The Osmo Scent Taxonomy v1.2 (20 families, 159 subfamilies, 291 materials, 10 bipolar perception axes); this repository extends the base to 21 families, 162 subfamilies, and 294 materials.
* **Design Origin:** Inspired by the Purefumez Fragrance Wheel and The Osmo Scent Taxonomy (ODC-ODbL 1.0)

---

## Source of Truth

* `src/data/taxonomy.js` is the canonical source for taxonomy entries, counts, vocabularies, and relationships. Read it before describing or changing taxonomy data; keep this reference aligned when taxonomy structure, terminology, or behavior changes.
* `index.html` defines the app's runtime script order and external UI dependencies. Application behavior is implemented across `src/components/`, `src/services/`, `src/utils/`, and `src/styles/`.
* This document is the repository-wide project context and terminology reference. When it conflicts with implementation, verify against the canonical source files above and update this document rather than relying on stale descriptions.

---

## 1. Overview & Core Functionality

**Olfactive Map** is a standalone, multi-file single-page interactive fragrance taxonomy and reference-mapping web application. It organizes the olfactory space so every adjacent boundary on the wheel represents a real sensory transition, while allowing users to filter facets by perceptual vocabulary and build a personal reference library of real-world fragrances.

* **Interactive Radial Wheel (`FragranceWheelSVG`):** Renders 21 scent families in an inner ring and 162 subfamilies (facets) in an outer ring around a central hub showing summary counts (`294 MATERIALS`, `162 SUBFAMILIES`, `21 FAMILIES`, `10 AXES × 7 STEPS`). Wedges use `fillOpacity` (rather than heavy borders) to communicate state—low opacity for empty facets, elevated opacity when reference fragrances are attached, higher opacity on hover, full opacity when selected, and dimming when excluded by active descriptor filters.
* **Color Modes, Filtering & Search:** Supports re-coloring the wheel by **Family**, **Reference Coverage**, or any of the **10 bipolar perception axes**, toggling empty families/facets (`Hide empty`), and searching across families, facets, isolated materials, object smells, and saved reference fragrances.
* **Family & Subfamily Inspectors:** Clicking a family zooms the SVG `viewBox` into that sector to display its description, seam transition (`seamIn`), and subfamilies. Clicking a subfamily displays its 10-axis perception scores, sensory tags, synesthetic color associations, raw materials, object smells, cross-wheel molecular bridges, classical accords, and attached reference fragrances.
* **Descriptor Explorer:** A multi-tab filter drawer (**Axis words**, **Qualia & taste**, **Effect**, **State & scene**) that ranks facets by distance along axis scales or filters directly by descriptive tags.
* **Reference Library & LLM Classification Workflow:** Enables adding, editing, filtering (by gender, family, facet, secondary facet, or text), and browsing reference fragrances (via Parfumo/Fragrantica URLs or JSON), copying a built-in taxonomy classification prompt for external LLMs, persisting data in browser `localStorage`, and importing/exporting portable JSON.

---

## 2. Tech Stack & Architecture

### Tech Stack
* **Runtime & UI:** Single-page application bootstrapped by `index.html`, with application code split across `src/`; React 18 (UMD) and JSX compiled in-browser via `@babel/standalone`.
* **Styling & Typography:** Tailwind CSS (CDN) with CSS custom properties (`--color-page`, `--color-surface`, `--color-ink`, `--color-muted`, `--color-border`) for light and dark themes, `Figtree` typography, and Font Awesome icons.
* **Graphics & Color Science:** Hand-authored inline SVG annular sector geometry paired with an OKLCH-to-sRGB gamut-clamped color engine that generates perceptually balanced family palettes, subfamily palettes (modulated by weight, luminosity, diffusion, and temperature), and 7-step axis color scales.
* **Persistence & Scraping:** Browser `localStorage` (`olfactive_map_reference_fragrances_v1` and `olfactive_map_theme_v1`), JSON file/clipboard import and export, and CORS proxy fallbacks (`allorigins.win`, `corsproxy.io`, `codetabs.com`) with `DOMParser` HTML extraction for Parfumo and Fragrantica links.

### Wheel Mechanics
* **Angular Layout:** Each family's angular span in the inner ring is proportional to the number of subfamilies it contains, while each of the 159 subfamilies in the outer ring occupies an equal angular arc (`2.26°`).
* **Zoom & Navigation:** Clicking a family smoothly interpolates the SVG `viewBox` to frame that sector; clicking **Whole map** or the central hub resets the view.
* **Cross-Wheel Bridges:** Selecting a subfamily draws dashed quadratic-bezier arcs across the inner hub to connect non-adjacent facets that share key molecules or olfactory impressions.

### State & Data Model Hygiene
* **Canonical Reference Shape:** Reference entries map to a primary target (`targetKey` / `primaryFamily` + `primaryFacet`) and optional secondary targets (`secondaryTargetKeys` / additional families or facets), with normalizers supporting legacy v1 fields (`targetKeys`, `familyIds`, `facetRefs`) as well as JSON output from the **Reference Classification Prompt**.
* **Local Persistence:** All reference entries and theme preferences persist locally in `localStorage` and can be backed up or shared via structured JSON export/import.

---

## 3. Key Terms — Taxonomy & App Structure

### Taxonomy Structure
* **Family (Scent Family):** One of 20 top-level olfactory categories in the inner wheel ring (*Floral*, *Lactonic / Creamy*, *Sweet / Gourmand*, *Fermented*, *Alcoholic / Vinous*, *Roasted / Burnt*, *Animalic*, *Resinous / Balsamic*, *Spicy*, *Woody*, *Earthy / Fungal*, *Mineral / Metallic*, *Industrial / Chemical*, *Marine / Aquatic*, *Atmospheric / Aldehydic*, *Domestic / Human*, *Herbal / Aromatic*, *Green*, *Citrus*, *Fruity*).
* **Subfamily / Facet:** One of 159 granular scent divisions in the outer ring belonging to a parent family (e.g., *Muguet*, *Oud*, *Petrichor*, *Brine / Sea Salt*).
* **Seam (`seamIn`):** The transition note describing how one family hands off into the next along the wheel (e.g., *charred oak → roasted bean*, *tar → hide*, *aldehydic → muguet*).
* **Bridge:** A cross-wheel molecular or olfactory link connecting two non-adjacent subfamilies (e.g., *indole* linking *Jasmine / Indolic* and *Fecal / Indolic*, or *birch tar* linking *Tar / Phenolic* and *Leathery*), rendered as dashed arcs inside the hub.
* **Classical Accord:** A canonical perfumery structure (*Eau de Cologne*, *Fougère*, *Chypre*, *Ambreine / Amber*, *Cuir / Leather*, *Gourmand*, *Modern Fresh / Aquatic*, *Rose–Oud*, *Chanel-type Aldehydic Floral*, *Natural Wine*) mapped to its constituent subfamilies.
* **Material & Object Smell:** Isolated aroma chemicals or natural extracts (`materials`, e.g., *Iso E Super*, *geosmin*, *calone*) alongside everyday reference benchmarks (`objectSmells`, e.g., *petrichor accord*, *old book accord*) tied to a facet.

### Sensory Scoring & Vocabulary
* **Bipolar Perception Axis:** One of 10 seven-step sensory scales (`-3` to `+3`) used to score every subfamily:
  1. **Weight:** *aerial* → *massive* (perceived mass)
  2. **Temperature:** *icy* → *burning* (thermal/trigeminal impression)
  3. **Moisture:** *parched* → *saturated* (implied water content)
  4. **Sweetness:** *bitter* → *candied* (sugar-signal)
  5. **Edge:** *blurred* → *cutting* (attack profile)
  6. **Grain:** *creamy* → *rasping* (surface texture)
  7. **Diffusion:** *skin-close* → *enveloping* (spatial occupation)
  8. **Luminosity:** *opaque* → *blinding* (perceived light level)
  9. **Persistence:** *fleeting* → *tenacious* (substantivity on skin or paper)
  10. **Cleanliness:** *sterile* → *rancid* (hygienic register)
* **Axis Lexicon:** The 7 descriptive words along each perception axis from negative pole to positive pole.
* **Qualia:** Tactile, physical, or chemical impression tags (*metallic*, *waxy*, *oily*, *milky*, *chalky*, *sticky*, *sooty*, *inky*, *indolic*, *camphorous*, *terpenic*, *phenolic*, *saline*, *gauzy*, *fizzy*, *iodic*, *sulfurous*, *aldehydic*, *green-sap*, *smoky*, *animalic*, *dusty*).
* **Taste:** Borrowed gustatory tags (*sour*, *salty*, *umami*, *pungent*, *astringent*, *effervescent*).
* **Effect:** Psychological or mood registers (*refreshing*, *animating*, *modern*, *austere*, *clinical*, *meditative*, *wild*, *melancholic*, *nostalgic*, *mysterious*, *comforting*, *sacred*, *luxurious*, *seductive*).
* **State & Scene:** Contextual qualifiers for the condition of a smell (**State**: *raw*, *fresh*, *dried*, *cured*, *aged*, *oxidized*, *fermented*, *distilled*, *cooked*, *roasted*, *burnt*, *refined*, *synthetic*, *mineral*, *living*) and its setting (**Scene**: *forest*, *garden*, *orchard*, *meadow*, *cellar*, *bakery*, *kitchen*, *dairy*, *bar*, *bedroom*, *bathroom*, *library*, *church*, *laboratory*, *workshop*, *garage*, *harbour*, *ocean*, *beach*, *mountain*, *desert*, *rain*, *storm*, *snow*, *summer*, *winter*, *autumn*, *spring*, *night*, *dawn*, *dusk*, *market*, *attic*, *tannery*, *farmyard*, *road*).
* **Color Association (`colorAssociation`):** Synesthetic color swatches and weights attached to a facet, distinct from the wheel's **Colour by** modes (**Family**, **Reference Coverage**, and the **10 Axes**).

### App & Reference Data Terms
* **Reference Fragrance:** A saved fragrance entry (name, brand, gender, notes, URL, bottle image) mapped to a primary family or facet and optional secondary families or facets.
* **Reference Coverage:** A wheel coloring mode that highlights populated families and facets with higher opacity versus unpopulated ones.
* **Reference Classification Prompt:** A footer button that copies a structured LLM prompt containing the taxonomy summary so external AI tools can classify fragrances into valid JSON (`families` / `facets` or `primaryFamily` / `primaryFacet`) ready to paste directly into the app.