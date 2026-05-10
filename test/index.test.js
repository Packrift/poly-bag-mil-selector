import assert from "node:assert/strict";
import test from "node:test";

import {
  chooseMil,
  compareMilOptions,
  normalizeSelectorInput,
  recommendBagFormat,
  recommendPolyBagMil,
  scorePolyBagNeed
} from "../src/index.js";

test("normalizes common selector aliases", () => {
  assert.deepEqual(
    normalizeSelectorInput({
      productType: "soft goods",
      itemWeight: "under1",
      edgeProfile: "smooth",
      closure: "adhesive",
      specialRequirement: ""
    }),
    {
      productType: "apparel",
      itemWeight: "under-1-lb",
      edgeProfile: "soft",
      closure: "self-seal",
      specialRequirement: "none"
    }
  );
});

test("routes light apparel to 2 mil", () => {
  const recommendation = recommendPolyBagMil({
    productType: "apparel",
    itemWeight: "under-1-lb",
    edgeProfile: "soft",
    closure: "self-seal"
  });

  assert.equal(recommendation.mil, 2);
  assert.equal(recommendation.label, "2 mil");
  assert.equal(recommendation.format, "self-seal poly bag");
});

test("routes medium parts with edges to 4 mil", () => {
  const recommendation = recommendPolyBagMil({
    productType: "hardware",
    itemWeight: "1-5-lb",
    edgeProfile: "some-edges",
    closure: "reclosable"
  });

  assert.equal(recommendation.mil, 4);
  assert.equal(recommendation.format, "reclosable poly bag");
  assert.ok(recommendation.reasons.some((reason) => reason.includes("puncture resistance")));
});

test("routes heavy abrasive items to 6 mil or higher", () => {
  const recommendation = recommendPolyBagMil({
    productType: "heavy-abrasive",
    itemWeight: "10-plus-lb",
    edgeProfile: "sharp-abrasive",
    closure: "tie-heat-seal",
    specialRequirement: "heavy-duty-storage"
  });

  assert.equal(recommendation.mil, 6);
  assert.equal(recommendation.label, "6 mil+");
  assert.equal(recommendation.format, "heavy-duty storage poly bag");
});

test("keeps anti-static material as a format requirement", () => {
  const recommendation = recommendPolyBagMil({
    productType: "electronics",
    itemWeight: "under-1-lb",
    edgeProfile: "soft",
    specialRequirement: "anti-static"
  });

  assert.equal(recommendation.format, "anti-static poly bag");
  assert.ok(recommendation.resourceLinks.selector.includes("poly-bag-thickness-selector"));
});

test("exposes score and direct mil helpers", () => {
  assert.equal(chooseMil(0), 2);
  assert.equal(chooseMil(3), 4);
  assert.equal(chooseMil(6), 6);

  assert.equal(
    scorePolyBagNeed({
      productType: "hardware",
      itemWeight: "5-10-lb",
      edgeProfile: "some-edges"
    }).score,
    5
  );
});

test("exposes suffocation warning format and comparison copy", () => {
  assert.equal(
    recommendBagFormat({ specialRequirement: "suffocation" }),
    "suffocation-warning poly bag"
  );

  assert.deepEqual(
    compareMilOptions().map((option) => option.label),
    ["2 mil", "4 mil", "6 mil+"]
  );
});

test("throws for unsupported inputs", () => {
  assert.throws(
    () => recommendPolyBagMil({ edgeProfile: "knife-proof" }),
    /edgeProfile must be one of/
  );
});
