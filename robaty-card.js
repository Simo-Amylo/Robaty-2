/* ROBATY Dynamic Award Card
 * Canvas 2D | Local assets only | 1080x1920 WebP background
 *
 * API:
 *   const blob = await drawShareCard({
 *     name: { ar: "أمينة العلوي", en: "Amina El Alaoui" },
 *     points: 100000
 *   });
 *   await shareCard(blob);
 */
(() => {
  "use strict";

  const WIDTH = 1080;
  const HEIGHT = 1920;

  // Coordinates supplied and reviewed by Claude for the 1080x1920 master.
  const AREAS = {
    challengeAr: { x: 540, y: 778, maxWidth: 720 },
    challengeEn: { x: 540, y: 848, maxWidth: 720 },
    levelAr:     { x: 540, y: 946, maxWidth: 280 },
    nameAr:      { x: 540, y: 1120, maxWidth: 760 },
    nameEn:      { x: 540, y: 1206, maxWidth: 760 },
    pointsValue: { x: 534, y: 1355, maxWidth: 400 },
    pointsAr:    { x: 809, y: 1323, maxWidth: 150 },
    pointsEn:    { x: 809, y: 1372, maxWidth: 150 },
    qr:          { x: 459, y: 1492, size: 160 },
    website:     { x: 539, y: 1685, maxWidth: 200 }
  };

  // Heading = name of the challenge (same for everyone); ribbon = the player's milestone,
  // using the same titles as the app (i18n cc_ms1..cc_ms5).
  const HEADING_AR = "تحدي سفيرة التراث المغربي";
  const HEADING_EN = "Moroccan Heritage Ambassador Challenge";
  const LEVELS = [
    { min: 1000,   ribbonAr: "مبتدئة" },
    { min: 2000,   ribbonAr: "مكتشفة" },
    { min: 10000,  ribbonAr: "خبيرة" },
    { min: 30000,  ribbonAr: "سفيرة صاعدة" },
    { min: 100000, ribbonAr: "البطاقة الذهبية" }
  ].map(l => Object.assign({ titleAr: HEADING_AR, titleEn: HEADING_EN }, l));

  // Assets are loaded from the same folder as card.js.
  // Keep robaty-card-bg.webp, robaty-card-qr.png and the robaty-card-*.ttf/.woff fonts beside this file (same folder, no subfolders).
  const SCRIPT_URL = document.currentScript && document.currentScript.src
    ? document.currentScript.src
    : new URL("./card.js", document.baseURI).href;
  const ASSET_BASE = new URL("./", SCRIPT_URL);

  let assetsPromise = null;

  function cleanText(value, maxLength = 100) {
    return String(value == null ? "" : value)
      .replace(/<[^>]*>/g, "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLength);
  }

  function parseName(name) {
    if (name && typeof name === "object") {
      return {
        ar: cleanText(name.ar || name.arabic || name.nameAr || "", 100),
        en: cleanText(name.en || name.english || name.nameEn || "", 100)
      };
    }
    return { ar: cleanText(name, 100), en: "" };
  }

  function getLevel(points, customTitle) {
    if (customTitle) {
      if (typeof customTitle === "string") {
        return { titleAr: cleanText(customTitle, 90), titleEn: "", ribbonAr: cleanText(customTitle, 60) };
      }
      return {
        titleAr: cleanText(customTitle.titleAr || customTitle.ar || "", 90),
        titleEn: cleanText(customTitle.titleEn || customTitle.en || "", 90),
        ribbonAr: cleanText(customTitle.ribbonAr || customTitle.ar || customTitle.titleAr || "", 60)
      };
    }

    let selected = {
      titleAr: HEADING_AR,
      titleEn: HEADING_EN,
      ribbonAr: "بداية الرحلة"
    };

    for (const level of LEVELS) {
      if (points >= level.min) selected = level;
    }
    return selected;
  }

  function loadImage(fileName) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("تعذر تحميل الصورة: " + fileName));
      image.src = new URL(fileName, ASSET_BASE).href;
    });
  }

  async function loadFont(fileName, family, weight) {
    const url = new URL(fileName, ASSET_BASE).href;
    const face = new FontFace(family, `url("${url}")`, { weight });
    const loadedFace = await face.load();
    document.fonts.add(loadedFace);
    await document.fonts.load(`${weight} 32px "${family}"`);
  }

  async function loadAssets() {
    if (!assetsPromise) {
      assetsPromise = (async () => {
        const results = await Promise.all([
          loadImage("robaty-card-bg.webp"),
          loadImage("robaty-card-qr.png"),
          loadFont("robaty-card-ar.ttf", "RobatyArabic", "400"),
          loadFont("robaty-card-ar-bold.ttf", "RobatyArabic", "700"),
          loadFont("robaty-card-en.woff", "RobatyLatin", "400"),
          loadFont("robaty-card-en-bold.woff", "RobatyLatin", "700")
        ]);

        await Promise.all([
          document.fonts.load('400 32px "RobatyArabic"'),
          document.fonts.load('700 32px "RobatyArabic"'),
          document.fonts.load('400 32px "RobatyLatin"'),
          document.fonts.load('700 32px "RobatyLatin"')
        ]);

        return { background: results[0], qr: results[1] };
      })().catch(error => {
        assetsPromise = null;
        throw error;
      });
    }
    return assetsPromise;
  }

  function fontFamilyFor(language) {
    // Arabic first, Latin fallback: mixed Arabic/Latin user names render correctly.
    return language === "mixed"
      ? '"RobatyArabic", "RobatyLatin"'
      : language === "latin"
        ? '"RobatyLatin"'
        : '"RobatyArabic"';
  }

  function fitText(ctx, text, maxWidth, startSize, minSize, family, weight) {
    let size = startSize;

    while (size > minSize) {
      ctx.font = `${weight} ${size}px ${family}`;
      if (ctx.measureText(text).width <= maxWidth) {
        return { text, size };
      }
      size -= 1;
    }

    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) {
      return { text, size };
    }

    let shortened = text;
    while (shortened.length > 1 && ctx.measureText(shortened + "…").width > maxWidth) {
      shortened = shortened.slice(0, -1);
    }
    return { text: shortened + "…", size };
  }

  function drawText(ctx, text, area, options = {}) {
    if (!text) return;

    const {
      size = 36,
      minSize = Math.max(18, Math.floor(size * 0.55)),
      family = fontFamilyFor("arabic"),
      weight = "700",
      color = "#F8D77B",
      direction = "rtl",
      shadow = true
    } = options;

    const fitted = fitText(ctx, text, area.maxWidth, size, minSize, family, weight);

    ctx.save();
    ctx.direction = direction;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${weight} ${fitted.size}px ${family}`;
    ctx.fillStyle = color;

    if (shadow) {
      ctx.shadowColor = "rgba(255, 185, 55, 0.45)";
      ctx.shadowBlur = 8;
    }

    ctx.fillText(fitted.text, area.x, area.y, area.maxWidth);
    ctx.restore();
  }

  function formatPoints(value) {
    const numeric = Number(value);
    const safeNumber = Number.isFinite(numeric) ? Math.max(0, Math.floor(numeric)) : 0;
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(safeNumber);
  }

  async function drawShareCard({ name, title, points = 0 } = {}) {
    const { background, qr } = await loadAssets();

    const numericPoints = Number(points);
    const safePoints = Number.isFinite(numericPoints)
      ? Math.max(0, Math.floor(numericPoints))
      : 0;

    const safeName = parseName(name);
    const level = getLevel(safePoints, title);

    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas 2D غير متاح في هذا المتصفح.");

    ctx.drawImage(background, 0, 0, WIDTH, HEIGHT);

    // The heading is level-dependent.
    drawText(ctx, level.titleAr, AREAS.challengeAr, {
      size: 42,
      minSize: 26,
      family: fontFamilyFor("arabic"),
      weight: "700"
    });

    if (level.titleEn) {
      drawText(ctx, level.titleEn, AREAS.challengeEn, {
        size: 27,
        minSize: 17,
        family: fontFamilyFor("latin"),
        weight: "700",
        color: "#F5D27C",
        direction: "ltr"
      });
    }

    // One Arabic line only on the ribbon; no English ribbon line.
    drawText(ctx, level.ribbonAr, AREAS.levelAr, {
      size: 35,
      minSize: 22,
      family: fontFamilyFor("arabic"),
      weight: "700",
      color: "#251600",
      shadow: false
    });

    // If there is an English name, split Arabic and English across two lines.
    // If there is no English name, center the supplied name at y=1160.
    const hasEnglishName = Boolean(safeName.en);

    if (safeName.ar) {
      drawText(
        ctx,
        safeName.ar,
        hasEnglishName
          ? AREAS.nameAr
          : { x: 540, y: 1160, maxWidth: AREAS.nameAr.maxWidth },
        {
          size: 60,
          minSize: 30,
          family: fontFamilyFor("mixed"),
          weight: "700",
          color: "#FFE08A"
        }
      );
    }

    if (safeName.en) {
      drawText(
        ctx,
        safeName.en,
        safeName.ar
          ? AREAS.nameEn
          : { x: 540, y: 1160, maxWidth: 760 },
        {
          size: safeName.ar ? 34 : 48,
          minSize: safeName.ar ? 20 : 26,
          family: fontFamilyFor("latin"),
          weight: safeName.ar ? "400" : "700",
          color: "#F8D77B",
          direction: "ltr"
        }
      );
    }

    // Points.
    drawText(ctx, formatPoints(safePoints), AREAS.pointsValue, {
      size: 78,
      minSize: 38,
      family: fontFamilyFor("latin"),
      weight: "700",
      direction: "ltr",
      color: "#FFD45F"
    });

    drawText(ctx, "نقطة", AREAS.pointsAr, {
      size: 28,
      minSize: 19,
      family: fontFamilyFor("arabic"),
      weight: "700"
    });

    drawText(ctx, "Points", AREAS.pointsEn, {
      size: 23,
      minSize: 17,
      family: fontFamilyFor("latin"),
      weight: "700",
      direction: "ltr"
    });

    // Locally bundled QR; no third-party QR service.
    const q = AREAS.qr;
    ctx.save();
    ctx.fillStyle = "#FFFFFF";
    ctx.shadowColor = "rgba(255, 190, 60, 0.55)";
    ctx.shadowBlur = 12;
    ctx.fillRect(q.x - 7, q.y - 7, q.size + 14, q.size + 14);
    ctx.restore();
    ctx.drawImage(qr, q.x, q.y, q.size, q.size);

    drawText(ctx, "robaty.app", AREAS.website, {
      size: 24,
      minSize: 17,
      family: fontFamilyFor("latin"),
      weight: "700",
      direction: "ltr",
      color: "#F7D27A",
      shadow: false
    });

    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error("تعذر إنشاء صورة البطاقة بصيغة PNG."));
      }, "image/png");
    });
  }

  async function shareCard(blob) {
    if (!(blob instanceof Blob)) {
      throw new TypeError("يجب تمرير Blob صالح إلى shareCard().");
    }

    const file = new File([blob], "robaty-ambassador-card.png", {
      type: "image/png"
    });

    const shareData = {
      files: [file],
      title: "ROBATY - Moroccan Heritage Ambassador"
    };

    if (
      navigator.share &&
      (!navigator.canShare || navigator.canShare({ files: [file] }))
    ) {
      try {
        await navigator.share(shareData);
        return { shared: true, downloaded: false, cancelled: false };
      } catch (error) {
        if (error && error.name === "AbortError") {
          return { shared: false, downloaded: false, cancelled: true };
        }
        // Fall through to a direct download for other share errors.
      }
    }

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = "robaty-ambassador-card.png";
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);

    return { shared: false, downloaded: true, cancelled: false };
  }

  window.drawShareCard = drawShareCard;
  window.shareCard = shareCard;
})();
