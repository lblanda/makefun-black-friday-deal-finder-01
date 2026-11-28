// HTML for the pages, built from the deal data. Every value is escaped before it goes
// into the page, and every price, discount and saving is computed from the deal's two
// prices, so what the page shows can never disagree with the data.

import { discountOf, savingOf, CATEGORIES, STORES, SORTS } from "./filters.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const checkedLine = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

const VERDICTS = {
  "new-low": { label: "New low", hint: "The lowest price we have seen for this product." },
  strong: { label: "Strong price", hint: "A genuine cut, near the best price we have seen." },
  routine: { label: "Routine sale", hint: "On sale, but a small cut or a price that comes around often." },
};

function verdictBadge(deal) {
  const v = VERDICTS[deal.verdict] ?? VERDICTS.routine;
  return `<span class="verdict verdict-${escape(deal.verdict)}" title="${escape(v.hint)}">${escape(v.label)}</span>`;
}

function option(value, current, label) {
  return `<option value="${escape(value)}"${value === current ? " selected" : ""}>${escape(label)}</option>`;
}

// One deal card: product, store, sale price, usual price, discount, saving, verdict
// with its evidence note, when and where the price was checked, and the store link.
export function card(deal) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(deal.store)}</span><span class="category">${escape(deal.category)}</span></div>
  <h2><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h2>
  <p class="prices"><span class="sale">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s> <span class="off">${discountOf(deal)}% off</span></p>
  <p class="saving">You save ${usd(savingOf(deal))}</p>
  <p>${verdictBadge(deal)}</p>
  <p class="note">${escape(deal.note)}</p>
  <p class="checked">Checked ${checkedLine(deal.checked)} · ${escape(deal.source)}</p>
  <p><a class="store-link" href="${escape(deal.url)}" rel="noopener" target="_blank">View at ${escape(deal.store)} &rarr;</a></p>
</article>`;
}

export function rows(deals) {
  if (deals.length === 0)
    return '<p class="empty">No deal matches those filters. <a href="#/">Show all deals</a> or lower the discount.</p>';
  return `<div class="grid">${deals.map(card).join("")}</div>`;
}

// The filter bar: search box, category, store and minimum-discount selects, and the
// sort select. Each control carries its current value, so a filtered view renders
// with the filters visibly applied.
export function controls(state, total, shown) {
  return `<form class="controls" id="controls">
  <label class="search">Search <input type="search" name="q" value="${escape(state.q)}" placeholder="Try &ldquo;lego&rdquo; or &ldquo;headphones&rdquo;" aria-label="Search deals"></label>
  <label>Category <select name="category">
    ${option("", state.category, "All categories")}${CATEGORIES.map((c) => option(c, state.category, c)).join("")}
  </select></label>
  <label>Store <select name="store">
    ${option("", state.store, "All stores")}${STORES.map((s) => option(s, state.store, s)).join("")}
  </select></label>
  <label>Discount <select name="minDiscount">
    ${option("0", String(state.minDiscount), "Any discount")}${[25, 40, 50].map((m) => option(String(m), String(state.minDiscount), `${m}% off or more`)).join("")}
  </select></label>
  <label>Sort <select name="sort">
    ${Object.entries(SORTS).map(([key, s]) => option(key, state.sort, s.label)).join("")}
  </select></label>
  <p class="count" aria-live="polite">Showing ${shown} of ${total} deals</p>
</form>`;
}

export function listPage(deals, state, shown) {
  return `<h1>Black Friday deals, checked today</h1>
<p class="lede">Every price below was read on Saturday 28 November 2026 from a deals source that names the store. The badge on each deal says honestly whether it is really a deal — a new low, a strong price, or a routine sale.</p>
${controls(state, deals.length, shown.length)}
${rows(shown)}`;
}

// One deal on its own page, with the full evidence and, for the AirPods, the price
// at every store that sells them.
export function dealPage(deal, compareRows) {
  const v = VERDICTS[deal.verdict] ?? VERDICTS.routine;
  const compare =
    compareRows && compareRows.length
      ? `<section class="compare"><h2>Same product, other stores</h2>
<p>We checked this product at four stores. The list price is the same everywhere; the sale price is not.</p>
<table><thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Discount</th></tr></thead>
<tbody>${compareRows
        .map(
          (r) =>
            `<tr${r.store === deal.store ? ' class="here"' : ""}><td>${escape(r.store)}</td><td>${usd(r.price)}</td><td>${usd(r.was)}</td><td>${Math.round((1 - r.price / r.was) * 100)}% off</td></tr>`,
        )
        .join("")}</tbody></table>
<p class="compare-note">Prices read 28 Nov 2026 from The Shortcut's Black Friday page.</p></section>`
      : "";
  return `<p><a href="#/">&larr; All deals</a></p>
<h1>${escape(deal.title)}</h1>
<p>${verdictBadge(deal)} <span class="verdict-why">${escape(v.hint)}</span></p>
<dl class="facts">
  <dt>Store</dt><dd>${escape(deal.store)}</dd>
  <dt>Category</dt><dd>${escape(deal.category)}</dd>
  <dt>Sale price</dt><dd><strong>${usd(deal.price)}</strong></dd>
  <dt>Usual price</dt><dd><s>${usd(deal.was)}</s></dd>
  <dt>Discount</dt><dd>${discountOf(deal)}% off — you save ${usd(savingOf(deal))}</dd>
  <dt>Why this verdict</dt><dd>${escape(deal.note)}</dd>
  <dt>Price checked</dt><dd>${checkedLine(deal.checked)}</dd>
  <dt>Read in</dt><dd>${escape(deal.source)}</dd>
</dl>
<p><a class="store-link big" href="${escape(deal.url)}" rel="noopener" target="_blank">Find it at ${escape(deal.store)} &rarr;</a></p>
${compare}`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
