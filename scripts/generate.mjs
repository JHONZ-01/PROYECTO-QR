import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const brandsDir = path.join(root, "brands");
const templatesDir = path.join(root, "src", "templates");
const pagesDir = path.join(root, "pages");

const FONTS = {
  "outfit-poppins": `<link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">`,
  poppins: `<link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">`,
};

const HUB_ICONS = {
  instagram: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width="30" height="30" fill="white"><path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.8 9.9 67.6 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"/></svg>`,
  facebook: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512" width="24" height="24" fill="white"><path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z"/></svg>`,
  layers: `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" /></svg>`,
};

const PAGE_LOGOS = {
  facebook: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512" width="40" height="40" fill="white"><path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z"/></svg>`,
};

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function render(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : `{{${key}}}`
  );
}

function featureItems(features, itemClass, iconClass, infoClass) {
  return (features || [])
    .map(
      (f) => `<li class="${itemClass}">
        <span class="${iconClass}">${escapeHtml(f.icon)}</span>
        <div class="${infoClass}">
          <h3>${escapeHtml(f.title)}</h3>
          <p>${escapeHtml(f.text)}</p>
        </div>
      </li>`
    )
    .join("\n");
}

function bootScript(brandId) {
  return `<script type="module">
  import config from "../brands/${brandId}.json";
  import { bootBrand } from "../src/js/boot-brand.js";
  bootBrand(config);
</script>`;
}

async function loadBrands() {
  const files = (await readdir(brandsDir)).filter((f) => f.endsWith(".json"));
  const brands = [];

  for (const file of files) {
    const raw = await readFile(path.join(brandsDir, file), "utf8");
    brands.push(JSON.parse(raw));
  }

  return brands.sort(
    (a, b) => (a.hub?.order ?? 99) - (b.hub?.order ?? 99)
  );
}

function buildBrandPage(brand, templates) {
  const layout = brand.layout;
  const template = templates[layout];
  if (!template) {
    throw new Error(`Layout desconocido "${layout}" en marca "${brand.id}"`);
  }

  const copy = brand.copy || {};
  const isRocket = layout === "rocket";

  const vars = {
    title: escapeHtml(brand.title),
    fonts: FONTS[brand.fonts] || FONTS["outfit-poppins"],
    css: escapeHtml(brand.css || brand.id),
    name: escapeHtml(brand.name),
    url: escapeHtml(brand.url),
    badge: escapeHtml(copy.badge || ""),
    emoji: escapeHtml(copy.emoji || ""),
    headline: escapeHtml(copy.headline || ""),
    headlineAccent: escapeHtml(copy.headlineAccent || ""),
    description: escapeHtml(copy.description || ""),
    cta: escapeHtml(copy.cta || ""),
    cardNetwork: escapeHtml(copy.cardNetwork || ""),
    cardHolder: escapeHtml(copy.cardHolder || ""),
    scanLabel: escapeHtml(copy.scanLabel || ""),
    scanBadge: escapeHtml(copy.scanBadge || ""),
    footerTitle: escapeHtml(copy.footerTitle || ""),
    footerSubtitle: escapeHtml(copy.footerSubtitle || ""),
    footer: escapeHtml(copy.footer || ""),
    logoSvg: PAGE_LOGOS[brand.id] || "",
    features: isRocket
      ? featureItems(copy.features, "service-item", "service-icon", "service-info")
      : featureItems(copy.features, "feature-item", "feature-icon", "feature-info"),
    bootScript: bootScript(brand.id),
  };

  return render(template, vars);
}

function buildHub(brands, hubTemplate) {
  const cards = brands
    .filter((b) => b.hub)
    .map((b) => {
      const icon = HUB_ICONS[b.hub.icon] || HUB_ICONS.layers;
      return `            <a href="${escapeHtml(b.route)}" class="link-card ${escapeHtml(b.hub.className)}">
                <div class="icon-circle">${icon}</div>
                <h2>${escapeHtml(b.hub.label)}</h2>
                <p>${escapeHtml(b.hub.subtitle)}</p>
            </a>`;
    })
    .join("\n\n");

  return render(hubTemplate, { cards });
}

async function main() {
  const brands = await loadBrands();
  await mkdir(pagesDir, { recursive: true });

  const templates = {
    "credit-card": await readFile(path.join(templatesDir, "credit-card.html"), "utf8"),
    rocket: await readFile(path.join(templatesDir, "rocket.html"), "utf8"),
    "simple-card": await readFile(path.join(templatesDir, "simple-card.html"), "utf8"),
  };
  const hubTemplate = await readFile(path.join(templatesDir, "hub.html"), "utf8");

  for (const brand of brands) {
    const html = buildBrandPage(brand, templates);
    const out = path.join(pagesDir, `${brand.id}.html`);
    await writeFile(out, html, "utf8");
    console.log(`✓ pages/${brand.id}.html`);
  }

  const hubHtml = buildHub(brands, hubTemplate);
  await writeFile(path.join(root, "index.html"), hubHtml, "utf8");
  console.log("✓ index.html");
  console.log(`Generadas ${brands.length} marcas + hub.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
