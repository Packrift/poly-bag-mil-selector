# Poly bag selection workflows

Poly bag thickness is usually selected from product handling risk, not from one universal rule. This package gives developers a small, auditable selector for routing common ecommerce and warehouse cases into 2 mil, 4 mil, or 6 mil+ guidance.

Related Packrift resources:

- [Poly Bag Thickness Selector](https://packrift.com/pages/poly-bag-thickness-selector)
- [Poly Bags Buying Guide](https://packrift.com/pages/poly-bags-guide)

## Example: catalog enrichment

```js
import { recommendPolyBagMil } from "@packrift/poly-bag-mil-selector";

const recommendation = recommendPolyBagMil({
  productType: "hardware",
  itemWeight: "1-5-lb",
  edgeProfile: "some-edges",
  closure: "reclosable",
  specialRequirement: "none"
});

console.log({
  mil: recommendation.label,
  format: recommendation.format,
  reasons: recommendation.reasons
});
```

This works well when a catalog, PIM, or agent needs a suggested bag spec before a human buyer reviews the final packaging choice.

## Common routing patterns

| Workflow | Typical inputs | Expected output |
|---|---|---|
| Apparel fulfillment | `apparel`, `under-1-lb`, `soft`, `self-seal` | 2 mil self-seal poly bag |
| Hardware kits | `hardware`, `1-5-lb`, `some-edges`, `reclosable` | 4 mil reclosable poly bag |
| Long-term parts storage | `heavy-abrasive`, `10-plus-lb`, `sharp-abrasive`, `heavy-duty-storage` | 6 mil+ heavy-duty storage poly bag |
| Electronics handling | `electronics`, `under-1-lb`, `soft`, `anti-static` | anti-static poly bag format |

## Guardrails

- Treat the recommendation as a starting point for buying or quoting, not a regulatory certification.
- Confirm food-contact, suffocation-warning, anti-static, and product-specific requirements before ordering.
- Size up when corners, seams, or loose hardware create pressure points.
- Use Packrift's [Poly Bag Thickness Selector](https://packrift.com/pages/poly-bag-thickness-selector) when operations or purchasing teams need to check the same logic without code.
