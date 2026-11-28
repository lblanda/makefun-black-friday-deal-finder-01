// The deal finder itself: hash routing, the filter controls, and the summary line.
// The list lives at #/ (a hash query carries the filter state, so a filtered view has
// its own address), one deal at #/deal/<id>. No network request is made at run time:
// the deals are in data.js, and every link out goes to a store.
//
// window.__shotReady is false while a page renders and true once it is on screen, so
// a screenshot script knows when to capture.

import { deals, compareAirpods } from "./data.js";
import { applyFilters, applySort, stateFromHash, hashFromState, discountOf, savingOf } from "./filters.js";
import { listPage, dealPage, missingPage, rows } from "./views.js";

const app = document.getElementById("app");
const stats = document.getElementById("stats");

function renderStats() {
  const stores = [...new Set(deals.map((d) => d.store))];
  const best = Math.max(...deals.map(discountOf));
  const total = deals.reduce((sum, d) => sum + savingOf(d), 0);
  const lows = deals.filter((d) => d.verdict === "new-low").length;
  stats.innerHTML =
    `<strong>${deals.length} deals</strong> · <strong>${stores.length} stores</strong> · ` +
    `up to <strong>${best}% off</strong> · <strong>${lows} new lows</strong> · ` +
    `<strong>$${total.toLocaleString("en-US", { maximumFractionDigits: 0 })}</strong> total savings if you bought them all`;
}

// Read the filter state from the form, update the address, and refresh only the deal
// grid and the count — the form itself stays put, so typing in the search box never
// loses focus.
function refreshFromForm(form) {
  const data = new FormData(form);
  const state = {
    q: String(data.get("q") ?? ""),
    category: String(data.get("category") ?? ""),
    store: String(data.get("store") ?? ""),
    minDiscount: Number(data.get("minDiscount") ?? 0),
    sort: String(data.get("sort") ?? "discount"),
  };
  const nextHash = hashFromState(state);
  if (nextHash !== location.hash) history.replaceState(null, "", nextHash);
  const shown = applySort(applyFilters(deals, state), state.sort);
  const grid = app.querySelector(".grid");
  const empty = app.querySelector(".empty");
  const holder = grid ?? empty;
  if (holder) {
    const fresh = document.createElement("div");
    fresh.innerHTML = rows(shown);
    holder.replaceWith(fresh.firstElementChild);
  }
  const count = app.querySelector(".count");
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | The Friday Ledger`;
    app.innerHTML = found
      ? dealPage(found, found.id === "airpods-pro-3" ? compareAirpods : null)
      : missingPage();
  } else {
    const state = stateFromHash(location.hash);
    const shown = applySort(applyFilters(deals, state), state.sort);
    document.title = "The Friday Ledger — Black Friday deals, checked today";
    app.innerHTML = listPage(deals, state, shown);
    const form = app.querySelector("#controls");
    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("input", () => refreshFromForm(form));
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

renderStats();
window.addEventListener("hashchange", render);
render();
