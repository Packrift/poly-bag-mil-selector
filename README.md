# @packrift/poly-bag-mil-selector

A small dependency-free JavaScript selector for choosing practical poly bag mil thickness. It routes common packing workflows to 2 mil, 4 mil, or 6 mil+ guidance based on item type, item weight, edge profile, closure, and special requirements.

Use it when a warehouse tool, buying guide, ecommerce workflow, or agent needs consistent poly bag thickness guidance without hard-coding separate rules in every surface.

Related Packrift resources:

- Poly Bag Thickness Selector: https://packrift.com/pages/poly-bag-thickness-selector
- Poly Bags Buying Guide: https://packrift.com/pages/poly-bags-guide

## Install

```bash
npm install @packrift/poly-bag-mil-selector
```

## Usage

```js
import {
  recommendPolyBagMil,
  compareMilOptions
} from "@packrift/poly-bag-mil-selector";

const recommendation = recommendPolyBagMil({
  productType: "hardware",
  itemWeight: "1-5-lb",
  edgeProfile: "some-edges",
  closure: "reclosable",
  specialRequirement: "none"
});

console.log(recommendation);
// {
//   mil: 4,
//   label: "4 mil",
//   format: "reclosable poly bag",
//   ...
// }

const tiers = compareMilOptions();
```

## Inputs

`recommendPolyBagMil(input)` accepts these fields:

- `productType`: `apparel`, `documents`, `hardware`, `food-service`, `electronics`, `heavy-abrasive`, or `miscellaneous`
- `itemWeight`: `under-1-lb`, `1-5-lb`, `5-10-lb`, or `10-plus-lb`
- `edgeProfile`: `soft`, `some-edges`, or `sharp-abrasive`
- `closure`: `open-top`, `reclosable`, `self-seal`, or `tie-heat-seal`
- `specialRequirement`: `none`, `suffocation-warning`, `anti-static`, `clear-visibility`, or `heavy-duty-storage`

Common aliases such as `soft goods`, `under1`, `sharp`, `zipper`, `adhesive`, `suffocation`, and `antistatic` are normalized.

## API

### `recommendPolyBagMil(input)`

Returns a recommendation object:

```js
{
  mil: 4,
  label: "4 mil",
  format: "reclosable poly bag",
  score: 4,
  normalizedInput: {
    productType: "hardware",
    itemWeight: "1-5-lb",
    edgeProfile: "some-edges",
    closure: "reclosable",
    specialRequirement: "none"
  },
  reasons: [
    "Moderate weight, parts, or some edges need more puncture resistance than light bags."
  ],
  sizeUpWhen: [
    "Size up if corners, seams, or hardware create pressure points."
  ],
  resourceLinks: {
    selector: "https://packrift.com/pages/poly-bag-thickness-selector",
    guide: "https://packrift.com/pages/poly-bags-guide"
  }
}
```

### `normalizeSelectorInput(input)`

Normalizes supported aliases into stable selector values. Throws a `RangeError` for unsupported values.

### `scorePolyBagNeed(input)`

Returns `{ score, normalized }`. Higher scores indicate heavier, sharper, or more handling-intensive bag needs.

### `chooseMil(score)`

Maps a numeric score to `2`, `4`, or `6`.

### `recommendBagFormat(input)`

Returns the recommended bag format, including special cases for anti-static, suffocation-warning, and heavy-duty storage workflows.

### `compareMilOptions()`

Returns short comparison copy for 2 mil, 4 mil, and 6 mil+ bags.

## Development

```bash
npm test
```

The test suite uses the built-in `node:test` runner and has no package dependencies.

## Guidance Boundary

This package provides practical selection guidance. Confirm regulatory, food-contact, static-control, and product-specific requirements before placing a production order.

## Guides

- [Poly bag selection workflows](docs/poly-bag-selection-workflows.md)

## License

MIT
