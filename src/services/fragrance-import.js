    // =========================================================================
    // 3. PARFUMO & FRAGRANTICA DIRECT EXTRACTION ENGINE
    // =========================================================================

    function detectSourcePlatform(url) {
      try {
        const hostname = new URL(url.trim()).hostname.toLowerCase();
        if (hostname === "parfumo.com" || hostname.endsWith(".parfumo.com") ||
          hostname === "parfumo.net" || hostname.endsWith(".parfumo.net")) return "Parfumo";
        if (hostname === "fragrantica.com" || hostname.endsWith(".fragrantica.com")) return "Fragrantica";
      } catch {
        return null;
      }
      return null;
    }

    function parseMetadataFromUrlSlug(url, source) {
      try {
        const u = new URL(url.trim());
        const segments = u.pathname.split("/").filter(Boolean);
        let brand = "";
        let name = "";
        let canonicalImage = "";

        if (source === "Fragrantica") {
          // Example: /perfume/House-Name/Fragrance-Name-12345.html
          const pIdx = segments.findIndex(s => s.toLowerCase() === "perfume");
          if (pIdx !== -1 && segments.length > pIdx + 2) {
            brand = decodeURIComponent(segments[pIdx + 1]).replace(/-/g, " ").trim();
            const rawSlug = decodeURIComponent(segments[pIdx + 2]).replace(/\.html?$/i, "");
            const idMatch = rawSlug.match(/-(\d+)$/);
            if (idMatch) {
              const fragId = idMatch[1];
              // Canonical Fragrantica bottle image directly from fimgs.net CDN
              canonicalImage = `https://fimgs.net/mdimg/perfume/375x500.${fragId}.jpg`;
              name = rawSlug.slice(0, -idMatch[0].length).replace(/-/g, " ").trim();
            } else {
              name = rawSlug.replace(/-/g, " ").trim();
            }
          }
        } else if (source === "Parfumo") {
          // Example: /Perfumes/House_Name/Fragrance_Name
          const pIdx = segments.findIndex(s => s.toLowerCase() === "perfumes");
          if (pIdx !== -1 && segments.length > pIdx + 2) {
            brand = decodeURIComponent(segments[pIdx + 1]).replace(/_/g, " ").replace(/-/g, " ").trim();
            name = decodeURIComponent(segments[pIdx + 2]).replace(/_/g, " ").replace(/-/g, " ").trim();
          } else if (segments.length >= 2) {
            brand = decodeURIComponent(segments[segments.length - 2]).replace(/_/g, " ").trim();
            name = decodeURIComponent(segments[segments.length - 1]).replace(/_/g, " ").trim();
          }
        }

        return {
          name: name || "Untitled Reference",
          brand: brand || "",
          canonicalImage
        };
      } catch {
        return { name: "Untitled Reference", brand: "", canonicalImage: "" };
      }
    }

    function extractFragranceDataFromHtml(html, url, source) {
      const slugFallback = parseMetadataFromUrlSlug(url, source);
      let name = slugFallback.name;
      let brand = slugFallback.brand;
      let imageUrl = slugFallback.canonicalImage || "";
      const notes = { top: [], heart: [], base: [], all: [] };

      try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, "text/html");

        // 1. Extract Title & Brand
        const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute("content") || "";
        const pageTitle = doc.querySelector("title")?.textContent || "";
        const h1Text = doc.querySelector("h1")?.textContent?.trim() || "";

        if (source === "Parfumo") {
          // Parfumo og:title is typically "Fragrance Name by House » Reviews & Perfume Facts"
          const cleanTitle = (ogTitle || pageTitle).split("»")[0].trim();
          const byMatch = cleanTitle.match(/^(.+?)\s+by\s+(.+)$/i);
          if (byMatch) {
            name = byMatch[1].trim();
            brand = byMatch[2].trim();
          } else if (h1Text) {
            name = h1Text.split("\n")[0].trim();
          }
        } else if (source === "Fragrantica") {
          // Fragrantica og:title is typically "Fragrance Name House Name perfume - a fragrance for women and men YYYY"
          const cleanTitle = (ogTitle || pageTitle)
            .replace(/\s*perfume\s*-\s*a\s*(new\s*)?fragrance.*$/i, "")
            .replace(/\s*cologne\s*-\s*a\s*(new\s*)?fragrance.*$/i, "")
            .trim();
          if (cleanTitle && brand && cleanTitle.toLowerCase().endsWith(brand.toLowerCase())) {
            name = cleanTitle.slice(0, cleanTitle.length - brand.length).trim();
          } else if (cleanTitle && !name) {
            name = cleanTitle;
          }
        }

        // 2. Extract Direct Bottle Image from Linked Site
        const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute("content") ||
          doc.querySelector('meta[name="twitter:image"]')?.getAttribute("content") || "";

        if (source === "Parfumo") {
          // Look specifically for Parfumo bottle image on images.parfumo.de or media.parfumo.com
          const bottleImg =
            doc.querySelector('img[src*="images.parfumo.de/perfume_bottle"]') ||
            doc.querySelector('img[src*="media.parfumo."]') ||
            doc.querySelector('.p_img img') ||
            doc.querySelector('[itemprop="image"]');
          const candidate = bottleImg?.getAttribute("src") || bottleImg?.getAttribute("content") || ogImage;
          if (candidate && candidate.startsWith("http")) {
            imageUrl = candidate;
          }
        } else if (source === "Fragrantica") {
          // Look for fimgs.net bottle image or og:image
          const bottleImg =
            doc.querySelector('img[src*="fimgs.net/mdimg/perfume/375x500"]') ||
            doc.querySelector('img[src*="fimgs.net/mdimg/perfume"]') ||
            doc.querySelector('[itemprop="image"]');
          const candidate = bottleImg?.getAttribute("src") || bottleImg?.getAttribute("content") || ogImage;
          if (candidate && candidate.startsWith("http")) {
            imageUrl = candidate;
          }
        }

        // 3. Extract Notes Pyramid
        const dedupe = arr => [...new Set(arr.map(s => s.replace(/\s+/g, " ").trim()).filter(s => s.length > 1 && s.length < 48))];

        if (source === "Parfumo") {
          // Parfumo uses .nb_t (Top), .nb_m (Heart/Middle), .nb_b (Base), and .notes_list / [data-nt]
          const grabParfumoTier = selector => {
            const container = doc.querySelector(selector);
            if (!container) return [];
            const items = Array.from(container.querySelectorAll(".nowrap, a, span[data-nt], .note_name"))
              .map(el => el.textContent.trim())
              .filter(t => t && !/^(Top|Heart|Middle|Base)\s*Notes?$/i.test(t));
            return dedupe(items);
          };

          notes.top = grabParfumoTier(".nb_t");
          notes.heart = grabParfumoTier(".nb_m");
          notes.base = grabParfumoTier(".nb_b");

          if (!notes.top.length && !notes.heart.length && !notes.base.length) {
            // Flat notes fallback on Parfumo
            const flatNodes = Array.from(doc.querySelectorAll('.pyramid_block .nowrap, [itemprop="description"] .nowrap, .notes_list a'))
              .map(el => el.textContent.trim());
            notes.all = dedupe(flatNodes);
          }
        } else if (source === "Fragrantica") {
          // Fragrantica pyramid headers: h4 containing Top Notes / Middle Notes / Base Notes
          const headings = Array.from(doc.querySelectorAll("h4, h3"));
          for (const h of headings) {
            const label = h.textContent.trim().toLowerCase();
            let tierKey = null;
            if (label.includes("top note")) tierKey = "top";
            else if (label.includes("middle note") || label.includes("heart note")) tierKey = "heart";
            else if (label.includes("base note")) tierKey = "base";

            if (tierKey) {
              const box = h.nextElementSibling || h.parentElement;
              if (box) {
                const links = Array.from(box.querySelectorAll('a[href*="/notes/"]'))
                  .map(a => a.parentElement?.textContent?.trim() || a.textContent.trim());
                notes[tierKey] = dedupe(links);
              }
            }
          }

          if (!notes.top.length && !notes.heart.length && !notes.base.length) {
            const allNoteLinks = Array.from(doc.querySelectorAll('a[href*="/notes/"]'))
              .map(a => a.parentElement?.textContent?.trim() || a.textContent.trim());
            notes.all = dedupe(allNoteLinks).slice(0, 24);
          }
        }

        const combined = dedupe([...notes.top, ...notes.heart, ...notes.base, ...notes.all]);
        notes.all = combined;
      } catch (err) {
        console.warn("HTML parse fallback used:", err);
      }

      return { name, brand, imageUrl, notes };
    }

    async function fetchAndParseFragranceUrl(rawUrl) {
      const trimmed = rawUrl.trim();
      const source = detectSourcePlatform(trimmed);
      if (!source) {
        throw new Error("Please enter a valid Parfumo (parfumo.com / parfumo.net) or Fragrantica (fragrantica.com) fragrance URL.");
      }

      const encoded = encodeURIComponent(trimmed);
      const proxies = [
        async () => {
          const res = await fetch(`https://api.allorigins.win/get?url=${encoded}`);
          if (!res.ok) throw new Error("allorigins failed");
          const data = await res.json();
          if (!data || !data.contents || data.contents.length < 400) throw new Error("empty contents");
          return data.contents;
        },
        async () => {
          const res = await fetch(`https://corsproxy.io/?${encoded}`);
          if (!res.ok) throw new Error("corsproxy failed");
          const text = await res.text();
          if (!text || text.length < 400) throw new Error("empty text");
          return text;
        },
        async () => {
          const res = await fetch(`https://api.codetabs.com/v1/proxy?quest=${encoded}`);
          if (!res.ok) throw new Error("codetabs failed");
          const text = await res.text();
          if (!text || text.length < 400) throw new Error("empty text");
          return text;
        }
      ];

      let html = null;
      for (const tryProxy of proxies) {
        try {
          html = await tryProxy();
          if (html && (html.includes("<title") || html.includes("og:image"))) {
            break;
          }
        } catch {
          // Continue to next proxy
        }
      }

      if (html) {
        const parsed = extractFragranceDataFromHtml(html, trimmed, source);
        const blockedByBot = /just a moment|attention required|cloudflare|captcha/i.test(html) && parsed.notes.all.length === 0;
        return {
          ...parsed,
          url: trimmed,
          source,
          partialFallback: blockedByBot
        };
      }

      // Graceful URL slug & canonical CDN fallback if all proxies are blocked by Cloudflare
      const slugFallback = parseMetadataFromUrlSlug(trimmed, source);
      return {
        name: slugFallback.name,
        brand: slugFallback.brand,
        imageUrl: slugFallback.canonicalImage,
        notes: { top: [], heart: [], base: [], all: [] },
        url: trimmed,
        source,
        partialFallback: true
      };
    }
