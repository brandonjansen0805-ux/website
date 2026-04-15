const { siteConfig, priceTiers, translations } = window.siteData;

const page = document.body.dataset.page || "home";
const elements = {
  header: document.querySelector(".topbar"),
  nav: document.querySelector(".main-nav"),
  metaDescription: document.querySelector('meta[name="description"]'),
  langButtons: [...document.querySelectorAll("[data-set-lang]")],
  themeToggles: [...document.querySelectorAll("[data-theme-toggle]")],
  menuToggle: document.querySelector("[data-menu-toggle]"),
  menuLabel: document.querySelector("[data-menu-label]"),
  navLinks: [...document.querySelectorAll(".main-nav a")],
  copyAddressButtons: [...document.querySelectorAll("[data-copy-address]")],
  routeLinks: [...document.querySelectorAll("[data-route-link]")],
  sizeSelect: document.getElementById("sizeSelect"),
  densityModeSelect: document.getElementById("densityModeSelect"),
  densityNote: document.getElementById("densityNote"),
  lengthRange: document.getElementById("lengthRange"),
  lengthValue: document.getElementById("lengthValue"),
  recommendedPlants: document.getElementById("recommendedPlants"),
  estimatedTotal: document.getElementById("estimatedTotal"),
  densityValue: document.getElementById("densityValue"),
  reserveFromEstimator: document.getElementById("reserveFromEstimator"),
  requestTypeSelect: document.getElementById("requestTypeSelect"),
  formSizeSelect: document.getElementById("formSizeSelect"),
  requestForm: document.getElementById("requestForm"),
  formResult: document.getElementById("formResult"),
  highlightsGrid: document.getElementById("highlightsGrid"),
  galleryGrid: document.getElementById("galleryGrid"),
  priceCards: document.getElementById("priceCards"),
  faqPreviewGrid: document.getElementById("faqPreviewGrid"),
  servicesGrid: document.getElementById("servicesGrid"),
  processList: document.getElementById("processList"),
  faqList: document.getElementById("faqList"),
  faqTipsGrid: document.getElementById("faqTipsGrid"),
  faqGalleryGrid: document.getElementById("faqGalleryGrid")
};

let currentLang = "nl";
let currentTheme = "light";
let lastSubmission = null;
let menuOpen = false;

function getContent() {
  return translations[currentLang];
}

function getStoredLanguage() {
  try {
    return window.localStorage.getItem("site-lang");
  } catch {
    return null;
  }
}

function storeLanguage(lang) {
  try {
    window.localStorage.setItem("site-lang", lang);
  } catch {
    // ignore storage errors on local file pages
  }
}

function getStoredTheme() {
  try {
    return window.localStorage.getItem("site-theme");
  } catch {
    return null;
  }
}

function storeTheme(theme) {
  try {
    window.localStorage.setItem("site-theme", theme);
  } catch {
    // ignore storage errors on local file pages
  }
}

function getPreferredLanguage() {
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get("lang");
  if (queryLang === "de" || queryLang === "nl") {
    return queryLang;
  }

  const savedLang = getStoredLanguage();
  if (savedLang === "de" || savedLang === "nl") {
    return savedLang;
  }

  return navigator.language.toLowerCase().startsWith("de") ? "de" : "nl";
}

function getPreferredTheme() {
  const params = new URLSearchParams(window.location.search);
  const queryTheme = params.get("theme");
  if (queryTheme === "dark" || queryTheme === "light") {
    return queryTheme;
  }

  const savedTheme = getStoredTheme();
  if (savedTheme === "dark" || savedTheme === "light") {
    return savedTheme;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function localizedHref(raw) {
  const [path, hash] = raw.split("#");
  const suffix = hash ? `#${hash}` : "";

  if (!path) {
    return `?lang=${currentLang}&theme=${currentTheme}${suffix}`;
  }

  const joiner = path.includes("?") ? "&" : "?";
  return `${path}${joiner}lang=${currentLang}&theme=${currentTheme}${suffix}`;
}

function formatCurrency(value) {
  const locale = currentLang === "nl" ? "nl-NL" : "de-DE";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function resolveAssetUrl(path) {
  try {
    return new URL(encodeURI(path), document.baseURI).href;
  } catch {
    return path;
  }
}

function syncHeaderOffset() {
  if (!elements.header) {
    return;
  }

  const height = Math.ceil(elements.header.offsetHeight);
  document.documentElement.style.setProperty("--header-offset", `${height}px`);
}

function updateLocalizedLinks() {
  document.querySelectorAll("[data-localized-href]").forEach((element) => {
    element.setAttribute("href", localizedHref(element.dataset.localizedHref));
  });
}

function hydrateStaticAssets() {
  document.querySelectorAll("[data-asset-src]").forEach((element) => {
    const assetPath = element.dataset.assetSrc;
    if (assetPath) {
      element.setAttribute("src", resolveAssetUrl(assetPath));
    }
  });
}

function updateLanguageButtons() {
  elements.langButtons.forEach((button) => {
    const isActive = button.dataset.setLang === currentLang;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-current", isActive ? "true" : "false");
  });
}

function updateThemeButton() {
  if (!elements.themeToggles.length) {
    return;
  }

  const content = getContent();
  const label = currentTheme === "dark" ? content.themeSwitchToLight : content.themeSwitchToDark;

  elements.themeToggles.forEach((toggle) => {
    const labelNode = toggle.querySelector("[data-theme-label]");
    if (labelNode) {
      labelNode.textContent = label;
    }

    toggle.setAttribute("aria-label", label);
    toggle.setAttribute("title", label);
    toggle.setAttribute("aria-pressed", currentTheme === "dark" ? "true" : "false");
  });
}

function updateMenuButton() {
  if (!elements.menuToggle || !elements.menuLabel) {
    return;
  }

  const content = getContent();
  const label = menuOpen ? content.menuClose : content.menuOpen;

  elements.menuLabel.textContent = label;
  elements.menuToggle.setAttribute("aria-label", label);
  elements.menuToggle.setAttribute("aria-expanded", menuOpen ? "true" : "false");
}

function setMenuOpen(nextState) {
  menuOpen = nextState;

  elements.header?.classList.toggle("is-open", menuOpen);
  document.body.classList.toggle("menu-open", menuOpen);
  updateMenuButton();
  syncHeaderOffset();
}

function setTheme(theme, persist = true) {
  currentTheme = theme;

  if (persist) {
    storeTheme(theme);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("theme", theme);
      window.history.replaceState({}, "", url);
    } catch {
      // ignore URL update errors on local file pages
    }
  }

  document.documentElement.dataset.theme = theme;
  document.body.dataset.theme = theme;
  updateThemeButton();
  syncHeaderOffset();
}

function populateSelectOptions() {
  const content = getContent();

  if (elements.sizeSelect) {
    const currentValue = elements.sizeSelect.value || priceTiers[0].value;
    elements.sizeSelect.innerHTML = priceTiers
      .map((tier) => `<option value="${tier.value}">${tier.label} · ${formatCurrency(tier.price)}</option>`)
      .join("");
    elements.sizeSelect.value = priceTiers.some((tier) => tier.value === currentValue) ? currentValue : priceTiers[0].value;
  }

  if (elements.formSizeSelect) {
    const currentValue = elements.formSizeSelect.value || priceTiers[0].value;
    elements.formSizeSelect.innerHTML = priceTiers
      .map((tier) => `<option value="${tier.value}">${tier.label} · ${formatCurrency(tier.price)}</option>`)
      .join("");
    elements.formSizeSelect.value = priceTiers.some((tier) => tier.value === currentValue) ? currentValue : priceTiers[0].value;
  }

  if (elements.requestTypeSelect) {
    const currentValue = elements.requestTypeSelect.value || "reserve";
    elements.requestTypeSelect.innerHTML = content.requestTypes
      .map((item) => `<option value="${item.value}">${item.label}</option>`)
      .join("");
    elements.requestTypeSelect.value = content.requestTypes.some((item) => item.value === currentValue) ? currentValue : "reserve";
  }

  if (elements.densityModeSelect) {
    const currentValue = elements.densityModeSelect.value || "standard";
    elements.densityModeSelect.innerHTML = `
      <option value="standard">${content.densityStandard}</option>
      <option value="dense">${content.densityDense}</option>
    `;
    elements.densityModeSelect.value = currentValue === "dense" ? "dense" : "standard";
  }
}

function findTier(value) {
  return priceTiers.find((tier) => tier.value === value) || priceTiers[0];
}

function getSelectedTier() {
  const value = elements.sizeSelect?.value || elements.formSizeSelect?.value || priceTiers[0].value;
  return findTier(value);
}

function getDensityPer2m(tier) {
  const wantsDense = elements.densityModeSelect?.value === "dense";
  return wantsDense && tier.denseAllowed ? tier.densePer2m : tier.basePer2m;
}

function updateDensityModeState() {
  if (!elements.densityModeSelect) {
    return;
  }

  const content = getContent();
  const tier = getSelectedTier();
  const denseOption = elements.densityModeSelect.querySelector('option[value="dense"]');

  if (denseOption) {
    denseOption.disabled = !tier.denseAllowed;
  }

  if (!tier.denseAllowed && elements.densityModeSelect.value === "dense") {
    elements.densityModeSelect.value = "standard";
  }

  if (elements.densityNote) {
    elements.densityNote.textContent = tier.denseAllowed ? content.densityHintEligible : content.densityHintLocked;
  }
}

function updateEstimator() {
  if (!elements.sizeSelect || !elements.lengthRange) {
    return;
  }

  updateDensityModeState();
  const tier = getSelectedTier();
  const length = Number(elements.lengthRange.value);
  const per2m = getDensityPer2m(tier);
  const recommended = Math.ceil(length * (per2m / 2));
  const total = recommended * tier.price;

  elements.lengthValue.textContent = String(length);
  elements.recommendedPlants.textContent = String(recommended);
  elements.estimatedTotal.textContent = formatCurrency(total);
  elements.densityValue.textContent = `${per2m} / 2 m`;
}

function renderHighlights() {
  if (!elements.highlightsGrid) {
    return;
  }

  elements.highlightsGrid.innerHTML = getContent().highlights
    .map((item) => `
      <article class="feature-card reveal is-visible">
        <span class="card-index">${item.step}</span>
        <h3>${item.title}</h3>
        <p>${item.text}</p>
      </article>
    `)
    .join("");
}

function renderGallery(target, items) {
  if (!target) {
    return;
  }

  target.innerHTML = items
    .map((item) => `
      <article class="gallery-card gallery-card-${item.size} reveal is-visible">
        <img src="${resolveAssetUrl(item.src)}" alt="${item.alt}">
        <div class="gallery-copy">
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </div>
      </article>
    `)
    .join("");
}

function renderPriceCards() {
  if (!elements.priceCards) {
    return;
  }

  elements.priceCards.innerHTML = priceTiers
    .map((tier) => `
      <article class="price-card reveal is-visible">
        <span class="price-size">${tier.label}</span>
        <strong>${formatCurrency(tier.price)}</strong>
        <h3>${tier[currentLang].use}</h3>
        <small>${tier[currentLang].note}</small>
      </article>
    `)
    .join("");
}

function renderFaqPreview() {
  if (!elements.faqPreviewGrid) {
    return;
  }

  elements.faqPreviewGrid.innerHTML = getContent().faqItems
    .slice(0, 3)
    .map((item) => `
      <article class="faq-preview-card reveal is-visible">
        <h3>${item.question}</h3>
        <p>${item.teaser}</p>
        <a class="inline-link" href="${localizedHref("faq.html")}">${getContent().faqPreviewButton}</a>
      </article>
    `)
    .join("");
}

function renderServices() {
  if (!elements.servicesGrid) {
    return;
  }

  elements.servicesGrid.innerHTML = getContent().services
    .map((item) => `
      <article class="service-card reveal is-visible">
        <span class="service-index">${item.step}</span>
        <h3>${item.title}</h3>
        <p>${item.text}</p>
        <small>${item.note}</small>
      </article>
    `)
    .join("");
}

function renderProcess() {
  if (!elements.processList) {
    return;
  }

  elements.processList.innerHTML = getContent().process
    .map((item) => `
      <article class="process-item reveal is-visible">
        <span class="process-step">${item.step}</span>
        <div>
          <strong>${item.title}</strong>
          <p>${item.text}</p>
        </div>
      </article>
    `)
    .join("");
}

function renderFaqPage() {
  if (elements.faqList) {
    elements.faqList.innerHTML = getContent().faqItems
      .map((item, index) => `
        <details class="faq-item reveal is-visible" ${index === 0 ? "open" : ""}>
          <summary>${item.question}</summary>
          <div class="faq-answer">
            <p>${item.answer}</p>
          </div>
        </details>
      `)
      .join("");
  }

  if (elements.faqTipsGrid) {
    elements.faqTipsGrid.innerHTML = getContent().faqTips
      .map((item) => `
        <article class="tip-card reveal is-visible">
          <span class="card-index">${item.step}</span>
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </article>
      `)
      .join("");
  }

  if (elements.faqGalleryGrid) {
    renderGallery(elements.faqGalleryGrid, getContent().gallery.slice(1, 4));
  }
}

function buildSummary(formData) {
  const content = getContent();
  const tier = findTier(formData.plantSize);
  const estimated = Number(formData.quantity || 0) * tier.price;
  const requestType = content.requestTypes.find((item) => item.value === formData.requestType)?.label || formData.requestType;

  return [
    `${content.summaryName}: ${formData.name}`,
    `${content.summaryEmail}: ${formData.email}`,
    `${content.summaryPhone}: ${formData.phone || content.missingOptional}`,
    `${content.summaryRequest}: ${requestType}`,
    `${content.summarySize}: ${tier.label}`,
    `${content.summaryLength}: ${formData.hedgeLength || content.missingOptional}`,
    `${content.summaryQuantity}: ${formData.quantity}`,
    `${content.summaryMonth}: ${formData.month || content.missingOptional}`,
    `${content.summaryMarket}: ${formatCurrency(estimated)}`,
    `${content.summaryMessage}: ${formData.message || content.missingOptional}`
  ].join("\n");
}

function updateResultPanel() {
  if (!elements.formResult) {
    return;
  }

  const content = getContent();

  if (!lastSubmission) {
    elements.formResult.classList.add("hidden");
    elements.formResult.innerHTML = "";
    return;
  }

  const summary = buildSummary(lastSubmission);
  const hasEmail = Boolean(siteConfig.contactEmail);
  const mailtoHref = hasEmail
    ? `mailto:${encodeURIComponent(siteConfig.contactEmail)}?subject=${encodeURIComponent(`${siteConfig.brandName} - ${content.requestTypes.find((item) => item.value === lastSubmission.requestType)?.label || ""}`)}&body=${encodeURIComponent(summary)}`
    : "#";

  elements.formResult.classList.remove("hidden");
  elements.formResult.innerHTML = `
    <div class="result-top">
      <strong>${content.successTitle}</strong>
      <span>${content.successLead}</span>
    </div>
    <div class="summary-box"><strong>${content.resultIntro}</strong>\n\n${escapeHtml(summary)}</div>
    <div class="result-actions">
      <button type="button" class="button ghost" id="copySummaryButton">${content.successCopy}</button>
      <a class="button primary" id="mailSummaryButton" href="${mailtoHref}">${content.successMail}</a>
    </div>
    <p class="result-note">${hasEmail ? siteConfig.contactEmail : content.successMissingContact}</p>
  `;

  const copyButton = document.getElementById("copySummaryButton");
  const mailButton = document.getElementById("mailSummaryButton");

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(summary);
      copyButton.textContent = content.successCopied;
      window.setTimeout(() => {
        copyButton.textContent = content.successCopy;
      }, 1600);
    } catch {
      copyButton.textContent = content.successCopied;
    }
  });

  if (!hasEmail) {
    mailButton.addEventListener("click", (event) => event.preventDefault());
    mailButton.style.opacity = "0.65";
  }
}

function serializeForm() {
  return {
    name: elements.requestForm.elements.name.value.trim(),
    email: elements.requestForm.elements.email.value.trim(),
    phone: elements.requestForm.elements.phone.value.trim(),
    requestType: elements.requestForm.elements.requestType.value,
    plantSize: elements.requestForm.elements.plantSize.value,
    hedgeLength: elements.requestForm.elements.hedgeLength.value.trim(),
    quantity: elements.requestForm.elements.quantity.value.trim(),
    month: elements.requestForm.elements.month.value.trim(),
    message: elements.requestForm.elements.message.value.trim()
  };
}

function hydrateFormFromEstimator() {
  if (!elements.requestForm) {
    return;
  }

  const tier = getSelectedTier();
  const per2m = getDensityPer2m(tier);
  const length = Number(elements.lengthRange.value);
  const recommended = Math.ceil(length * (per2m / 2));

  elements.requestTypeSelect.value = "reserve";
  elements.formSizeSelect.value = tier.value;
  elements.requestForm.elements.hedgeLength.value = String(length);
  elements.requestForm.elements.quantity.value = String(recommended);
  document.getElementById("formulier")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function applyTranslations() {
  const content = getContent();
  document.documentElement.lang = currentLang;
  document.body.dataset.lang = currentLang;
  document.title = page === "faq" ? content.pageTitleFaq : content.pageTitleHome;

  if (elements.metaDescription) {
    elements.metaDescription.setAttribute("content", page === "faq" ? content.metaDescriptionFaq : content.metaDescriptionHome);
  }

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (content[key]) {
      element.textContent = content[key];
    }
  });

  document.querySelectorAll("[data-i18n-html]").forEach((element) => {
    const key = element.dataset.i18nHtml;
    if (content[key]) {
      element.innerHTML = content[key];
    }
  });

  document.querySelectorAll("[data-placeholder-key]").forEach((element) => {
    const key = element.dataset.placeholderKey;
    if (content[key]) {
      element.placeholder = content[key];
    }
  });

  document.querySelectorAll("[data-alt-key]").forEach((element) => {
    const key = element.dataset.altKey;
    if (content[key]) {
      element.alt = content[key];
    }
  });

  document.querySelectorAll("[data-aria-label-key]").forEach((element) => {
    const key = element.dataset.ariaLabelKey;
    if (content[key]) {
      element.setAttribute("aria-label", content[key]);
    }
  });

  updateLocalizedLinks();
  updateLanguageButtons();
  updateThemeButton();
  updateMenuButton();
  populateSelectOptions();
  renderHighlights();
  renderGallery(elements.galleryGrid, content.gallery);
  renderPriceCards();
  renderFaqPreview();
  renderServices();
  renderProcess();
  renderFaqPage();
  updateEstimator();
  updateResultPanel();
  setupFooterLinks();
  syncHeaderOffset();
}

function setupFooterLinks() {
  const routeUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.address)}`;

  elements.routeLinks.forEach((link) => {
    link.href = routeUrl;
  });
}

function setLanguage(lang, updateUrl = true) {
  currentLang = lang;
  storeLanguage(lang);

  if (updateUrl) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", lang);
      window.history.replaceState({}, "", url);
    } catch {
      // ignore URL update errors on local file pages
    }
  }

  applyTranslations();
}

function setupRevealObserver() {
  const revealElements = document.querySelectorAll(".reveal:not(.is-visible)");

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });

  revealElements.forEach((element) => observer.observe(element));
}

function setupEvents() {
  elements.langButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      setLanguage(button.dataset.setLang);
    });
  });

  elements.themeToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      setTheme(currentTheme === "dark" ? "light" : "dark");
    });
  });

  elements.menuToggle?.addEventListener("click", () => {
    setMenuOpen(!menuOpen);
  });

  elements.navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 820) {
        setMenuOpen(false);
      }
    });
  });

  elements.copyAddressButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const content = getContent();

      try {
        await navigator.clipboard.writeText(siteConfig.address);
        button.textContent = content.footerCopied;
      } catch {
        button.textContent = content.footerCopied;
      }

      window.setTimeout(() => {
        button.textContent = getContent().footerCopyAddress;
      }, 1600);
    });
  });

  elements.sizeSelect?.addEventListener("change", updateEstimator);
  elements.densityModeSelect?.addEventListener("change", updateEstimator);
  elements.lengthRange?.addEventListener("input", updateEstimator);
  elements.reserveFromEstimator?.addEventListener("click", hydrateFormFromEstimator);
  window.addEventListener("resize", () => {
    if (window.innerWidth > 820 && menuOpen) {
      setMenuOpen(false);
    }
    syncHeaderOffset();
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) {
      setMenuOpen(false);
    }
  });

  elements.requestForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = serializeForm();

    if (!formData.name || !formData.email || !formData.quantity) {
      elements.requestForm.reportValidity();
      return;
    }

    lastSubmission = formData;
    updateResultPanel();
  });
}

setupEvents();
setupRevealObserver();
syncHeaderOffset();
hydrateStaticAssets();
setTheme(getPreferredTheme(), false);
setLanguage(getPreferredLanguage(), false);
