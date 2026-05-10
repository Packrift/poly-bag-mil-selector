const RESOURCE_LINKS = Object.freeze({
  selector: "https://packrift.com/pages/poly-bag-thickness-selector",
  guide: "https://packrift.com/pages/poly-bags-guide"
});

const PRODUCT_TYPE_ALIASES = Object.freeze({
  apparel: "apparel",
  "soft-goods": "apparel",
  "soft goods": "apparel",
  clothing: "apparel",
  documents: "documents",
  paper: "documents",
  hardware: "hardware",
  parts: "hardware",
  "hardware-parts": "hardware",
  "food-service": "food-service",
  food: "food-service",
  electronics: "electronics",
  "heavy-abrasive": "heavy-abrasive",
  abrasive: "heavy-abrasive",
  heavy: "heavy-abrasive",
  miscellaneous: "miscellaneous",
  misc: "miscellaneous"
});

const WEIGHT_ALIASES = Object.freeze({
  "under-1-lb": "under-1-lb",
  under1: "under-1-lb",
  light: "under-1-lb",
  "1-5-lb": "1-5-lb",
  "1-to-5-lb": "1-5-lb",
  medium: "1-5-lb",
  "5-10-lb": "5-10-lb",
  "5-to-10-lb": "5-10-lb",
  "10-plus-lb": "10-plus-lb",
  "10+-lb": "10-plus-lb",
  "10+": "10-plus-lb",
  heavy: "10-plus-lb"
});

const EDGE_ALIASES = Object.freeze({
  soft: "soft",
  smooth: "soft",
  "some-edges": "some-edges",
  "some edges": "some-edges",
  edged: "some-edges",
  "sharp-abrasive": "sharp-abrasive",
  "sharp / abrasive": "sharp-abrasive",
  sharp: "sharp-abrasive",
  abrasive: "sharp-abrasive"
});

const CLOSURE_ALIASES = Object.freeze({
  "open-top": "open-top",
  "open top": "open-top",
  open: "open-top",
  reclosable: "reclosable",
  zipper: "reclosable",
  zip: "reclosable",
  "self-seal": "self-seal",
  selfseal: "self-seal",
  adhesive: "self-seal",
  "tie-heat-seal": "tie-heat-seal",
  "tie or heat seal": "tie-heat-seal",
  "heat-seal": "tie-heat-seal",
  tie: "tie-heat-seal"
});

const REQUIREMENT_ALIASES = Object.freeze({
  none: "none",
  "": "none",
  "suffocation-warning": "suffocation-warning",
  suffocation: "suffocation-warning",
  warning: "suffocation-warning",
  "anti-static": "anti-static",
  antistatic: "anti-static",
  static: "anti-static",
  "clear-visibility": "clear-visibility",
  clear: "clear-visibility",
  visibility: "clear-visibility",
  "heavy-duty-storage": "heavy-duty-storage",
  storage: "heavy-duty-storage",
  "heavy-duty": "heavy-duty-storage"
});

const WEIGHT_SCORES = Object.freeze({
  "under-1-lb": 0,
  "1-5-lb": 1,
  "5-10-lb": 2,
  "10-plus-lb": 3
});

const EDGE_SCORES = Object.freeze({
  soft: 0,
  "some-edges": 1,
  "sharp-abrasive": 3
});

const PRODUCT_SCORES = Object.freeze({
  apparel: 0,
  documents: 0,
  "food-service": 1,
  electronics: 1,
  hardware: 2,
  "heavy-abrasive": 3,
  miscellaneous: 0
});

const CLOSURE_LABELS = Object.freeze({
  "open-top": "open-top poly bag",
  reclosable: "reclosable poly bag",
  "self-seal": "self-seal poly bag",
  "tie-heat-seal": "tie or heat-seal poly bag"
});

const FIELD_ALIASES = Object.freeze({
  productType: PRODUCT_TYPE_ALIASES,
  itemWeight: WEIGHT_ALIASES,
  edgeProfile: EDGE_ALIASES,
  closure: CLOSURE_ALIASES,
  specialRequirement: REQUIREMENT_ALIASES
});

const DEFAULT_INPUT = Object.freeze({
  productType: "miscellaneous",
  itemWeight: "under-1-lb",
  edgeProfile: "soft",
  closure: "open-top",
  specialRequirement: "none"
});

function normalizeToken(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/_/g, "-");
}

function normalizeField(field, value) {
  const aliases = FIELD_ALIASES[field];
  const token = normalizeToken(value);
  const normalized = aliases[token];

  if (!normalized) {
    const allowed = [...new Set(Object.values(aliases))].join(", ");
    throw new RangeError(`${field} must be one of: ${allowed}`);
  }

  return normalized;
}

function unique(values) {
  return [...new Set(values)];
}

export function normalizeSelectorInput(input = {}) {
  return {
    productType: normalizeField("productType", input.productType ?? DEFAULT_INPUT.productType),
    itemWeight: normalizeField("itemWeight", input.itemWeight ?? DEFAULT_INPUT.itemWeight),
    edgeProfile: normalizeField("edgeProfile", input.edgeProfile ?? DEFAULT_INPUT.edgeProfile),
    closure: normalizeField("closure", input.closure ?? DEFAULT_INPUT.closure),
    specialRequirement: normalizeField(
      "specialRequirement",
      input.specialRequirement ?? DEFAULT_INPUT.specialRequirement
    )
  };
}

export function scorePolyBagNeed(input = {}) {
  const normalized = normalizeSelectorInput(input);
  let score =
    WEIGHT_SCORES[normalized.itemWeight] +
    EDGE_SCORES[normalized.edgeProfile] +
    PRODUCT_SCORES[normalized.productType];

  if (normalized.closure === "tie-heat-seal") {
    score += 1;
  }

  if (normalized.specialRequirement === "heavy-duty-storage") {
    score += 2;
  }

  if (normalized.specialRequirement === "clear-visibility") {
    score = Math.max(0, score - 1);
  }

  return {
    score,
    normalized
  };
}

export function chooseMil(score) {
  if (typeof score !== "number" || Number.isNaN(score)) {
    throw new TypeError("score must be a number");
  }

  if (score >= 5) {
    return 6;
  }

  if (score >= 2) {
    return 4;
  }

  return 2;
}

export function recommendBagFormat(input = {}) {
  const normalized = normalizeSelectorInput(input);

  if (normalized.specialRequirement === "anti-static") {
    return "anti-static poly bag";
  }

  if (normalized.specialRequirement === "suffocation-warning") {
    return "suffocation-warning poly bag";
  }

  if (normalized.specialRequirement === "heavy-duty-storage") {
    return "heavy-duty storage poly bag";
  }

  return CLOSURE_LABELS[normalized.closure];
}

function buildReasons(normalized, mil) {
  const reasons = [];

  if (mil === 2) {
    reasons.push("Light contents with soft edges usually do not need extra plastic thickness.");
  }

  if (mil === 4) {
    reasons.push("Moderate weight, parts, or some edges need more puncture resistance than light bags.");
  }

  if (mil === 6) {
    reasons.push("Heavy, sharp, abrasive, or storage-heavy contents justify stepping into heavy-duty bags.");
  }

  if (normalized.productType === "electronics") {
    reasons.push("Electronics may need anti-static material even when the base thickness is lower.");
  }

  if (normalized.specialRequirement === "suffocation-warning") {
    reasons.push("Outbound ecommerce use may require a printed suffocation warning.");
  }

  if (normalized.closure === "reclosable") {
    reasons.push("Reclosable bags fit workflows where items are opened, inspected, returned, or reused.");
  }

  return reasons;
}

function buildSizeUpGuidance(normalized, mil) {
  const guidance = [
    "Size up if corners, seams, or hardware create pressure points.",
    "Size up if the bag will be handled many times before the item reaches the customer."
  ];

  if (mil < 6) {
    guidance.push("Size up for 10+ lb items, abrasive contents, or long-term storage.");
  }

  if (normalized.productType === "food-service") {
    guidance.push("Confirm material compliance for direct food-contact use before ordering.");
  }

  return unique(guidance);
}

export function compareMilOptions() {
  return [
    {
      mil: 2,
      label: "2 mil",
      bestFor: "Apparel, documents, light inner packaging, and general dust or moisture protection.",
      tradeoff: "Lowest material use, but not ideal for sharp parts or rough handling."
    },
    {
      mil: 4,
      label: "4 mil",
      bestFor: "Parts, kits, medium handling, and products with some edges.",
      tradeoff: "Stronger than light bags while still practical for routine fulfillment."
    },
    {
      mil: 6,
      label: "6 mil+",
      bestFor: "Heavy, abrasive, sharp, or storage-heavy contents.",
      tradeoff: "Highest durability, but often unnecessary for light products."
    }
  ];
}

export function recommendPolyBagMil(input = {}) {
  const { score, normalized } = scorePolyBagNeed(input);
  const mil = chooseMil(score);
  const label = mil === 6 ? "6 mil+" : `${mil} mil`;
  const format = recommendBagFormat(normalized);

  return {
    mil,
    label,
    format,
    score,
    normalizedInput: normalized,
    reasons: buildReasons(normalized, mil),
    sizeUpWhen: buildSizeUpGuidance(normalized, mil),
    resourceLinks: RESOURCE_LINKS
  };
}

export { RESOURCE_LINKS };
