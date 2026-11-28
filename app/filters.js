// Filtering and sorting for the deal list. Pure functions: given the deals and a
// state object they return a new array, so the list view and the screenshot states
// (a hash URL carries the same state) always agree.

export const CATEGORIES = ["Tech", "Gaming", "Audio", "Home", "Toys"];
export const STORES = ["Amazon", "Best Buy", "Walmart", "Target", "Kohl's"];

// One deal's discount as a whole percent, from its two prices.
export function discountOf(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

// Dollars saved on one deal, to the cent.
export function savingOf(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

// Does one deal pass the current filters? The search matches the product, the store
// and the category; the discount filter is a minimum percent off.
export function passes(deal, state) {
  const q = (state.q ?? "").trim().toLowerCase();
  if (q && !`${deal.title} ${deal.store} ${deal.category}`.toLowerCase().includes(q)) return false;
  if (state.category && deal.category !== state.category) return false;
  if (state.store && deal.store !== state.store) return false;
  if (state.minDiscount && discountOf(deal) < state.minDiscount) return false;
  return true;
}

export function applyFilters(deals, state) {
  return deals.filter((deal) => passes(deal, state));
}

// Sort orders: biggest percent off first (the default — best deals first), biggest
// dollar saving, lowest sale price, and new lows first, then by percent off.
export const SORTS = {
  discount: { label: "Biggest discount", run: (a, b) => discountOf(b) - discountOf(a) || savingOf(b) - savingOf(a) },
  saving: { label: "Biggest saving ($)", run: (a, b) => savingOf(b) - savingOf(a) || discountOf(b) - discountOf(a) },
  price: { label: "Lowest price", run: (a, b) => a.price - b.price || discountOf(b) - discountOf(a) },
  newlow: {
    label: "New lows first",
    run: (a, b) => {
      const rank = (d) => (d.verdict === "new-low" ? 0 : d.verdict === "strong" ? 1 : 2);
      return rank(a) - rank(b) || discountOf(b) - discountOf(a);
    },
  },
};

export function applySort(deals, sortKey) {
  const sort = SORTS[sortKey] ?? SORTS.discount;
  return [...deals].sort(sort.run);
}

// Read the list state out of a hash like "#/?q=lego&category=Toys&store=&min=50&sort=discount".
// A hash with no query (plain "#/" or a deal page) reads as the defaults.
export function stateFromHash(hash) {
  const query = hash.includes("?") ? hash.split("?")[1] : "";
  const params = new URLSearchParams(query);
  const min = Number(params.get("min") ?? 0);
  return {
    q: params.get("q") ?? "",
    category: CATEGORIES.includes(params.get("category") ?? "") ? params.get("category") : "",
    store: STORES.includes(params.get("store") ?? "") ? params.get("store") : "",
    minDiscount: Number.isFinite(min) && min > 0 ? min : 0,
    sort: params.get("sort") in SORTS ? params.get("sort") : "discount",
  };
}

// Write the list state back into a hash, leaving out anything at its default so the
// plain "#/" address stays short.
export function hashFromState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category) params.set("category", state.category);
  if (state.store) params.set("store", state.store);
  if (state.minDiscount) params.set("min", String(state.minDiscount));
  if (state.sort && state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  return query ? `#/?${query}` : "#/";
}
