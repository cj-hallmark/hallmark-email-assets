/*!
 * Hallmark CIW Front-End Widget — Adaptive ratings version
 * Front-end-only interim widget for Care Inspectorate Wales data.
 *
 * Designed to sit inside an existing CMS element/card.
 * This script does NOT apply border, background, radius, padding or shadow to the outer widget.
 *
 * Usage:
 * <div data-hm-ciw-widget data-ciw-widget-url="https://digital.careinspectorate.wales/widget/SIN-00009721-XMPC"></div>
 * <script src="/path/to/hm-ciw-card.js" defer></script>
 */

(function () {
  "use strict";

  const CIW_HOST = "digital.careinspectorate.wales";
  const CACHE_TTL_MS = 12 * 60 * 60 * 1000;
  const VERSION = "1.3.0-adaptive-ratings";

  const RATING_WORDS = [
    "excellent",
    "good",
    "requires improvement",
    "requires significant improvement",
    "adequate",
    "poor",
    "unsatisfactory"
  ];

  const EXPECTED_AREAS = [
    "well-being",
    "wellbeing",
    "care and support",
    "environment",
    "leadership and management",
    "leadership",
    "management"
  ];

  const CSS = `
    .hm-ciw-card {
      --hm-ciw-ink: #17343a;
      --hm-ciw-muted: #5b6d70;
      --hm-ciw-teal: #007f8f;
      --hm-ciw-teal-dark: #00606c;
      --hm-ciw-soft-teal: rgba(0, 127, 143, .10);
      --hm-ciw-sans: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

      max-width: 420px;
      color: var(--hm-ciw-ink);
      font-family: var(--hm-ciw-sans);
    }

    .hm-ciw-card,
    .hm-ciw-card * {
      box-sizing: border-box;
    }

    .hm-ciw-card__source {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
    }

    .hm-ciw-card__badge {
      display: grid;
      place-items: center;
      flex: 0 0 auto;
      width: 44px;
      height: 44px;
      border-radius: 13px;
      background: var(--hm-ciw-teal);
      color: #fff;
      font-size: .9rem;
      font-weight: 850;
      letter-spacing: -.02em;
    }

    .hm-ciw-card__source-text {
      min-width: 0;
      line-height: 1.2;
    }

    .hm-ciw-card__source-kicker {
      display: block;
      margin-bottom: 3px;
      color: var(--hm-ciw-teal-dark);
      font-size: .7rem;
      font-weight: 850;
      letter-spacing: .08em;
      text-transform: uppercase;
    }

    .hm-ciw-card__source-name {
      display: block;
      color: var(--hm-ciw-ink);
      font-size: .98rem;
      font-weight: 750;
    }

    .hm-ciw-card__heading {
      margin: 0;
      color: var(--hm-ciw-ink);
      font-size: 1.35rem;
      font-weight: 750;
      line-height: 1.18;
      letter-spacing: -.02em;
      text-wrap: balance;
    }

    .hm-ciw-card__summary {
      margin: 9px 0 0;
      color: var(--hm-ciw-muted);
      font-size: .96rem;
      line-height: 1.55;
    }

    .hm-ciw-card__summary strong {
      color: var(--hm-ciw-ink);
      font-weight: 750;
    }

    .hm-ciw-ratings {
      display: grid;
      gap: 13px;
      margin: 22px 0 0;
      padding: 0;
      list-style: none;
    }

    .hm-ciw-rating {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 14px;
      align-items: center;
    }

    .hm-ciw-rating__area {
      color: var(--hm-ciw-ink);
      font-size: .98rem;
      font-weight: 700;
      line-height: 1.35;
    }

    .hm-ciw-rating__value {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 104px;
      padding: 7px 12px;
      border-radius: 999px;
      background: var(--hm-ciw-soft-teal);
      color: var(--hm-ciw-teal-dark);
      font-size: .82rem;
      font-weight: 800;
      line-height: 1.2;
      text-align: center;
      white-space: nowrap;
    }

    .hm-ciw-rating__value--excellent,
    .hm-ciw-rating__value--good {
      background: rgba(0, 127, 143, .10);
      color: var(--hm-ciw-teal-dark);
    }

    .hm-ciw-rating__value--requires-improvement,
    .hm-ciw-rating__value--requires-significant-improvement,
    .hm-ciw-rating__value--adequate {
      background: rgba(194, 147, 68, .14);
      color: #79551d;
    }

    .hm-ciw-rating__value--poor,
    .hm-ciw-rating__value--unsatisfactory {
      background: rgba(145, 45, 36, .11);
      color: #7b2c25;
    }

    .hm-ciw-card__date {
      margin: 22px 0 0;
      color: var(--hm-ciw-muted);
      font-size: .92rem;
      line-height: 1.5;
    }

    .hm-ciw-card__button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      min-height: 46px;
      margin-top: 22px;
      padding: 12px 18px;
      border-radius: 999px;
      background: var(--hm-ciw-teal);
      color: #fff;
      font-size: .94rem;
      font-weight: 800;
      text-align: center;
      text-decoration: none;
      transition: background .18s ease, transform .18s ease;
    }

    .hm-ciw-card__button::after {
      content: "→";
      font-weight: 850;
    }

    .hm-ciw-card__button:hover,
    .hm-ciw-card__button:focus-visible {
      background: var(--hm-ciw-teal-dark);
      transform: translateY(-1px);
    }

    .hm-ciw-card__footnote {
      margin: 13px 0 0;
      color: var(--hm-ciw-muted);
      font-size: .75rem;
      line-height: 1.45;
    }

    .hm-ciw-card--simple .hm-ciw-card__heading,
    .hm-ciw-card--loading .hm-ciw-card__heading,
    .hm-ciw-card--error .hm-ciw-card__heading {
      font-size: 1.25rem;
      line-height: 1.25;
    }

    @media (max-width: 480px) {
      .hm-ciw-card {
        max-width: none;
      }

      .hm-ciw-card__source {
        margin-bottom: 18px;
      }

      .hm-ciw-card__heading {
        font-size: 1.2rem;
      }

      .hm-ciw-rating {
        grid-template-columns: 1fr;
        gap: 7px;
      }

      .hm-ciw-rating__value {
        width: fit-content;
        min-width: 0;
      }
    }
  `;

  function injectStyles() {
    if (document.getElementById("hm-ciw-card-styles")) return;

    const style = document.createElement("style");
    style.id = "hm-ciw-card-styles";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function stripHtml(value) {
    const div = document.createElement("div");
    div.innerHTML = String(value ?? "");
    return div.textContent || div.innerText || "";
  }

  function normaliseWhitespace(value) {
    return stripHtml(value)
      .replace(/\s+/g, " ")
      .trim();
  }

  function sentenceCaseKnownArea(value) {
    const text = normaliseWhitespace(value);

    const map = {
      "well-being": "Well-being",
      "wellbeing": "Well-being",
      "care and support": "Care and Support",
      "environment": "Environment",
      "leadership and management": "Leadership and Management",
      "leadership": "Leadership and Management",
      "management": "Leadership and Management"
    };

    const key = text.toLowerCase();
    return map[key] || text;
  }

  function ratingClass(value) {
    return normaliseWhitespace(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function looksLikeRating(value) {
    const text = normaliseWhitespace(value).toLowerCase();
    return RATING_WORDS.includes(text);
  }

  function looksLikeArea(value) {
    const text = normaliseWhitespace(value).toLowerCase();
    return EXPECTED_AREAS.includes(text);
  }

  function formatDate(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return normaliseWhitespace(value);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function getByPath(obj, path) {
    return path.split(".").reduce((acc, key) => {
      if (acc && Object.prototype.hasOwnProperty.call(acc, key)) return acc[key];
      return undefined;
    }, obj);
  }

  function firstValue(obj, paths) {
    for (const path of paths) {
      const value = getByPath(obj, path);
      if (value !== undefined && value !== null && value !== "") return value;
    }
    return "";
  }

  function allValuesForKeys(obj, keys) {
    if (!obj || typeof obj !== "object") return [];
    return keys
      .map(key => obj[key])
      .filter(value => value !== undefined && value !== null && value !== "")
      .map(normaliseWhitespace)
      .filter(Boolean);
  }

  function findFirstUrl(obj) {
    const seen = new WeakSet();

    function walk(value) {
      if (!value) return "";
      if (typeof value === "string" && /^https?:\/\//i.test(value)) return value;
      if (typeof value !== "object") return "";
      if (seen.has(value)) return "";
      seen.add(value);

      if (Array.isArray(value)) {
        for (const item of value) {
          const result = walk(item);
          if (result) return result;
        }
        return "";
      }

      const priority = [
        "serviceUrl",
        "directoryUrl",
        "profileUrl",
        "url",
        "link",
        "href",
        "reportUrl"
      ];

      for (const key of priority) {
        const result = walk(value[key]);
        if (result) return result;
      }

      for (const key of Object.keys(value)) {
        const result = walk(value[key]);
        if (result) return result;
      }

      return "";
    }

    return walk(obj);
  }

  function mapRatingItem(item) {
    if (!item || typeof item !== "object") return null;

    const areaKeys = [
      "label",
      "name",
      "title",
      "category",
      "area",
      "domain",
      "theme",
      "qualityArea",
      "qualityAreaName",
      "inspectionArea",
      "inspectionAreaName",
      "inspectionTheme",
      "inspectionThemeName",
      "ratingArea",
      "ratingAreaName",
      "serviceArea",
      "serviceAreaName",
      "dimension",
      "question",
      "standard",
      "heading"
    ];

    const ratingKeys = [
      "value",
      "rating",
      "ratingValue",
      "ratingText",
      "ratingName",
      "grade",
      "status",
      "score",
      "result",
      "outcome",
      "judgement",
      "judgment",
      "judgementText",
      "judgmentText",
      "assessment",
      "assessmentText",
      "classification",
      "answer"
    ];

    const areaCandidates = allValuesForKeys(item, areaKeys);
    const ratingCandidates = allValuesForKeys(item, ratingKeys);

    let area = areaCandidates.find(looksLikeArea) || areaCandidates[0] || "";
    let rating = ratingCandidates.find(looksLikeRating) || ratingCandidates[0] || "";

    /*
      Some APIs use generic key names that can make the area/rating appear swapped.
      Correct that when we can confidently detect it.
    */
    if (looksLikeRating(area) && looksLikeArea(rating)) {
      const oldArea = area;
      area = rating;
      rating = oldArea;
    }

    /*
      Fallback: scan every primitive value in the object for known CIW area/rating text.
    */
    if (!area || !rating) {
      const primitiveValues = [];

      Object.keys(item).forEach(key => {
        const value = item[key];
        if (typeof value === "string" || typeof value === "number") {
          primitiveValues.push(normaliseWhitespace(value));
        }
      });

      if (!area) area = primitiveValues.find(looksLikeArea) || "";
      if (!rating) rating = primitiveValues.find(looksLikeRating) || "";
    }

    area = sentenceCaseKnownArea(area);
    rating = normaliseWhitespace(rating);

    if (!area || !rating) return null;
    if (area.length > 90 || rating.length > 55) return null;

    return { area, rating };
  }

  function dedupeRatings(ratings) {
    const seen = new Set();

    return ratings.filter(item => {
      const key = `${item.area.toLowerCase()}|${item.rating.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function sortRatings(ratings) {
    const order = [
      "well-being",
      "care and support",
      "environment",
      "leadership and management"
    ];

    return ratings.slice().sort((a, b) => {
      const ai = order.indexOf(a.area.toLowerCase());
      const bi = order.indexOf(b.area.toLowerCase());

      if (ai === -1 && bi === -1) return 0;
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
  }

  function findRatings(raw) {
    const preferredPaths = [
      "ratings",
      "data.ratings",
      "service.ratings",
      "inspection.ratings",
      "inspectionRatings",
      "qualityRatings",
      "ratingResults",
      "data.ratingResults",
      "service.ratingResults",
      "inspection.ratingResults",
      "domains",
      "data.domains",
      "service.domains",
      "inspection.domains",
      "judgements",
      "judgments",
      "inspection.judgements",
      "inspection.judgments"
    ];

    for (const path of preferredPaths) {
      const value = getByPath(raw, path);

      if (Array.isArray(value)) {
        const mapped = dedupeRatings(value.map(mapRatingItem).filter(Boolean));
        if (mapped.length) return sortRatings(mapped);
      }
    }

    const seen = new WeakSet();

    function walk(value) {
      if (!value || typeof value !== "object") return [];
      if (seen.has(value)) return [];
      seen.add(value);

      if (Array.isArray(value)) {
        const mapped = dedupeRatings(value.map(mapRatingItem).filter(Boolean));

        const hasKnownAreas = mapped.filter(item => looksLikeArea(item.area)).length >= 2;
        const hasKnownRatings = mapped.filter(item => looksLikeRating(item.rating)).length >= 2;

        if (mapped.length >= 2 && mapped.length <= 8 && (hasKnownAreas || hasKnownRatings)) {
          return sortRatings(mapped);
        }

        for (const item of value) {
          const result = walk(item);
          if (result.length) return result;
        }

        return [];
      }

      for (const key of Object.keys(value)) {
        const result = walk(value[key]);
        if (result.length) return result;
      }

      return [];
    }

    return walk(raw);
  }

  function normaliseInspectionText(raw) {
    const explicitText = firstValue(raw, [
      "lastInspectionText",
      "inspectionText",
      "latestInspectionText",
      "data.lastInspectionText",
      "service.lastInspectionText",
      "inspection.lastInspectionText"
    ]);

    if (explicitText) return normaliseWhitespace(explicitText);

    const startDate = firstValue(raw, [
      "lastInspectionStartDate",
      "latestInspectionStartDate",
      "inspectionStartDate",
      "firstInspectionDate",
      "data.lastInspectionStartDate",
      "service.lastInspectionStartDate",
      "inspection.lastInspectionStartDate"
    ]);

    const endDate = firstValue(raw, [
      "lastInspectionEndDate",
      "latestInspectionEndDate",
      "inspectionEndDate",
      "secondInspectionDate",
      "data.lastInspectionEndDate",
      "service.lastInspectionEndDate",
      "inspection.lastInspectionEndDate"
    ]);

    const singleDate = firstValue(raw, [
      "lastInspectionDate",
      "latestInspectionDate",
      "inspectionDate",
      "dateOfLastInspection",
      "data.lastInspectionDate",
      "service.lastInspectionDate",
      "inspection.lastInspectionDate"
    ]);

    if (startDate && endDate && String(startDate) !== String(endDate)) {
      return `The last inspection visits took place between ${formatDate(startDate)} and ${formatDate(endDate)}.`;
    }

    if (startDate) return `The last inspection visit took place on ${formatDate(startDate)}.`;
    if (singleDate) return `The last inspection visit took place on ${formatDate(singleDate)}.`;

    return "";
  }

  function extractServiceId(widgetUrl) {
    if (!widgetUrl) return "";

    try {
      const parsed = new URL(widgetUrl, window.location.href);
      if (parsed.hostname !== CIW_HOST) return "";
      const parts = parsed.pathname.replace(/\/+$/, "").split("/");
      return parts[parts.length - 1] || "";
    } catch (error) {
      return "";
    }
  }

  function parseContext(el, scriptEl) {
    const widgetUrl =
      el?.dataset?.ciwWidgetUrl ||
      el?.dataset?.widgetUrl ||
      scriptEl?.dataset?.ciwWidgetUrl ||
      scriptEl?.dataset?.widgetUrl ||
      "";

    const serviceId =
      el?.dataset?.serviceId ||
      el?.dataset?.ciwServiceId ||
      scriptEl?.dataset?.serviceId ||
      scriptEl?.dataset?.ciwServiceId ||
      extractServiceId(widgetUrl);

    if (!serviceId) {
      throw new Error("Missing CIW service ID. Add data-service-id or data-ciw-widget-url.");
    }

    return {
      serviceId,
      widgetUrl: widgetUrl || `https://${CIW_HOST}/widget/${serviceId}`,
      apiUrl: `https://${CIW_HOST}/api/widget/data/${encodeURIComponent(serviceId)}`
    };
  }

  function validateServiceId(serviceId) {
    return /^SIN-[A-Z0-9-]+$/i.test(serviceId);
  }

  function getCacheKey(serviceId) {
    return `hm-ciw-widget:${VERSION}:${serviceId}`;
  }

  function readCache(serviceId) {
    try {
      const raw = localStorage.getItem(getCacheKey(serviceId));
      if (!raw) return null;

      const cached = JSON.parse(raw);
      if (!cached || !cached.savedAt || !cached.data) return null;
      if (Date.now() - cached.savedAt > CACHE_TTL_MS) return null;

      return cached.data;
    } catch (error) {
      return null;
    }
  }

  function writeCache(serviceId, data) {
    try {
      localStorage.setItem(getCacheKey(serviceId), JSON.stringify({
        savedAt: Date.now(),
        data
      }));
    } catch (error) {
      // Ignore localStorage quota/privacy errors.
    }
  }

  async function fetchCiwData(context) {
    const cached = readCache(context.serviceId);
    if (cached) return cached;

    const response = await fetch(context.apiUrl, {
      method: "GET",
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      headers: { "Accept": "application/json" }
    });

    if (!response.ok) {
      throw new Error(`CIW API returned ${response.status}`);
    }

    const data = await response.json();
    writeCache(context.serviceId, data);
    return data;
  }

  function normaliseData(raw, context) {
    const serviceName = firstValue(raw, [
      "serviceName",
      "name",
      "title",
      "data.serviceName",
      "data.name",
      "service.name",
      "service.title",
      "service.serviceName",
      "registration.serviceName",
      "registeredService.name"
    ]);

    return {
      serviceId: context.serviceId,
      widgetUrl: context.widgetUrl,
      serviceName: normaliseWhitespace(serviceName) || "This care home",
      ratings: findRatings(raw),
      inspectionText: normaliseInspectionText(raw),
      ciwUrl: findFirstUrl(raw) || context.widgetUrl || `https://${CIW_HOST}/widget/${context.serviceId}`
    };
  }

  function renderRatings(ratings) {
    if (!ratings || !ratings.length) return "";

    return `
      <ul class="hm-ciw-ratings" aria-label="CIW inspection ratings">
        ${ratings.map(item => `
          <li class="hm-ciw-rating">
            <span class="hm-ciw-rating__area">${escapeHtml(item.area)}</span>
            <strong class="hm-ciw-rating__value hm-ciw-rating__value--${escapeHtml(ratingClass(item.rating))}">
              ${escapeHtml(item.rating)}
            </strong>
          </li>
        `).join("")}
      </ul>
    `;
  }

  function renderCard(data) {
    const hasRatings = Array.isArray(data.ratings) && data.ratings.length > 0;

    const heading = hasRatings
      ? "Care Inspectorate Wales ratings"
      : "Regulated by Care Inspectorate Wales";

    const summary = hasRatings
      ? `<strong>${escapeHtml(data.serviceName)}</strong> is regulated and inspected by Care Inspectorate Wales and has received the following ratings.`
      : `<strong>${escapeHtml(data.serviceName)}</strong> is regulated and inspected by Care Inspectorate Wales. View the official CIW service page for the latest inspection information.`;

    return `
      <section class="hm-ciw-card${hasRatings ? "" : " hm-ciw-card--simple"}" aria-label="Care Inspectorate Wales information">
        <div class="hm-ciw-card__source">
          <span class="hm-ciw-card__badge" aria-hidden="true">CIW</span>
          <div class="hm-ciw-card__source-text">
            <span class="hm-ciw-card__source-kicker">Independent regulator</span>
            <span class="hm-ciw-card__source-name">Care Inspectorate Wales</span>
          </div>
        </div>

        <h2 class="hm-ciw-card__heading">${escapeHtml(heading)}</h2>
        <p class="hm-ciw-card__summary">${summary}</p>

        ${renderRatings(data.ratings)}

        ${data.inspectionText ? `<p class="hm-ciw-card__date">${escapeHtml(data.inspectionText)}</p>` : ""}

        <a class="hm-ciw-card__button" href="${escapeHtml(data.ciwUrl)}" target="_blank" rel="noopener noreferrer">
          View this service on CIW
        </a>

        <p class="hm-ciw-card__footnote">Source: Care Inspectorate Wales.</p>
      </section>
    `;
  }

  function renderError(el, context, error) {
    console.warn("[Hallmark CIW Widget]", error);

    el.innerHTML = `
      <section class="hm-ciw-card hm-ciw-card--error" aria-label="Care Inspectorate Wales information">
        <div class="hm-ciw-card__source">
          <span class="hm-ciw-card__badge" aria-hidden="true">CIW</span>
          <div class="hm-ciw-card__source-text">
            <span class="hm-ciw-card__source-kicker">Independent regulator</span>
            <span class="hm-ciw-card__source-name">Care Inspectorate Wales</span>
          </div>
        </div>

        <h2 class="hm-ciw-card__heading">CIW information could not be loaded</h2>
        <p class="hm-ciw-card__summary">Please use the link below to view the latest information directly on Care Inspectorate Wales.</p>

        <a class="hm-ciw-card__button" href="${escapeHtml(context.widgetUrl || `https://${CIW_HOST}/widget/${context.serviceId}`)}" target="_blank" rel="noopener noreferrer">
          View this service on CIW
        </a>
      </section>
    `;
  }

  async function renderInto(el, scriptEl) {
    injectStyles();

    let context;

    try {
      context = parseContext(el, scriptEl);

      if (!validateServiceId(context.serviceId)) {
        throw new Error(`Invalid CIW service ID: ${context.serviceId}`);
      }

      el.innerHTML = `
        <section class="hm-ciw-card hm-ciw-card--loading" aria-label="Loading Care Inspectorate Wales information">
          <div class="hm-ciw-card__source">
            <span class="hm-ciw-card__badge" aria-hidden="true">CIW</span>
            <div class="hm-ciw-card__source-text">
              <span class="hm-ciw-card__source-kicker">Independent regulator</span>
              <span class="hm-ciw-card__source-name">Care Inspectorate Wales</span>
            </div>
          </div>
          <h2 class="hm-ciw-card__heading">Loading CIW information…</h2>
        </section>
      `;

      const raw = await fetchCiwData(context);
      const data = normaliseData(raw, context);

      console.debug("[Hallmark CIW Widget] Raw CIW response:", raw);
      console.debug("[Hallmark CIW Widget] Normalised CIW response:", data);

      el.innerHTML = renderCard(data);
    } catch (error) {
      if (!context) {
        context = {
          serviceId: "unknown",
          widgetUrl: "https://www.careinspectorate.wales/"
        };
      }
      renderError(el, context, error);
    }
  }

  function boot() {
    injectStyles();

    const scriptEl = document.currentScript || document.querySelector("script[data-ciw-widget-url], script[data-service-id]");
    const placeholders = Array.from(document.querySelectorAll("[data-hm-ciw-widget]"));

    if (placeholders.length) {
      placeholders.forEach(el => renderInto(el, scriptEl));
      return;
    }

    if (scriptEl && (scriptEl.dataset.ciwWidgetUrl || scriptEl.dataset.serviceId)) {
      const container = document.createElement("div");
      container.setAttribute("data-hm-ciw-widget", "");
      scriptEl.insertAdjacentElement("afterend", container);
      renderInto(container, scriptEl);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
