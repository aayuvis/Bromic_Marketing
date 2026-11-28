// Generated from config.json by tools/build-config.mjs — edit config.json, not this file.
export default {
  "_readme": "Every assumption the A03 sizing calculator uses. An assumption is any object with a `value`: it must carry unit, source, verified and owner, and a [[VERIFY]] note while verified is false. Edit this file, then run `node tools/build-config.mjs` to regenerate config.js and re-inline it into index.html. Bromic product values mirror data/product-facts.json and stay verified:false until Product team signs off.",
  "tool": {
    "asset_id": "A03",
    "matrix_cell": "RES-CO",
    "title": "How many heaters?",
    "version": "0.1.0-draft"
  },
  "cta": {
    "label": "Book a design consult",
    "asset": "A07",
    "href": {
      "value": "https://www.bromic.com/design-your-space/",
      "unit": "url",
      "source": "Lookbook 2026 p.43 (design service)",
      "verified": false,
      "verify": "[[VERIFY: final A07 Design Your Space 2.0 landing URL — 454 Creative]]",
      "owner": "454 Creative"
    }
  },
  "limits": {
    "min_side_ft": {
      "value": 4,
      "unit": "ft",
      "source": "Tool guard rail, not a product fact",
      "verified": false,
      "verify": "[[VERIFY: smallest space the tool should size — Digital marketing]]",
      "owner": "Digital marketing"
    },
    "max_side_ft": {
      "value": 200,
      "unit": "ft",
      "source": "Tool guard rail, not a product fact",
      "verified": false,
      "verify": "[[VERIFY: largest side the tool should accept — Digital marketing]]",
      "owner": "Digital marketing"
    },
    "large_space_ft2": {
      "value": 1500,
      "unit": "ft²",
      "source": "Tool guard rail: above this the result tells the visitor to use the design service",
      "verified": false,
      "verify": "[[VERIFY: area above which we route to the design team — Specification and compliance]]",
      "owner": "Specification and compliance"
    }
  },
  "outdoor_rule": {
    "_readme": "The openness rule applies to gas only (owner, 28 Nov 2026). Gas heaters go only in outdoor areas as the gas manual defines them; electric radiant has no openness rule (principles.electric-enclosed-spaces). The walls question decides nothing about the count: the enclosure, climate and height factors still size the space.",
    "principles": [
      "data/product-facts.json principles.outdoor-definition-gas",
      "data/product-facts.json principles.electric-enclosed-spaces"
    ],
    "gas_max_walls_under_roof": {
      "value": 2,
      "unit": "walls under a roof with no opening requirement",
      "source": "Platinum Gas installation manual, Appendix A (definition of outdoors); Tungsten Smart-Heat Gas 300/500 installation manual v1.5 USA-Canada, p.18; data/product-facts.json principles.outdoor-definition-gas (owner, 28 Nov 2026: the openness rule is a gas rule)",
      "verified": false,
      "verify": "[[VERIFY: definition of outdoors for every Bromic gas model, US and Canada — Product team]]",
      "owner": "Product team"
    },
    "gas_min_open_wall_pct": {
      "value": 25,
      "unit": "% of the total wall area fully open (roof and more than two walls)",
      "source": "Platinum Gas installation manual, Appendix A (definition of outdoors); Tungsten Smart-Heat Gas 300/500 installation manual v1.5 USA-Canada, p.18; data/product-facts.json principles.outdoor-definition-gas (owner, 28 Nov 2026: the openness rule is a gas rule)",
      "verified": false,
      "verify": "[[VERIFY: 25% of the total wall area fully open, for every gas model — Product team]]",
      "owner": "Product team"
    },
    "gas_rest_open_pct": {
      "value": 30,
      "unit": "% of the rest of the wall area also open",
      "source": "Platinum Gas installation manual, Appendix A (definition of outdoors); Tungsten Smart-Heat Gas 300/500 installation manual v1.5 USA-Canada, p.18; data/product-facts.json principles.outdoor-definition-gas (owner, 28 Nov 2026: the openness rule is a gas rule)",
      "verified": false,
      "verify": "[[VERIFY: how the further 30% of the rest is measured — Product team]]",
      "owner": "Product team"
    },
    "walls": {
      "two": {
        "label": "Two walls or fewer",
        "hint": "The roof has no more than two walls around it."
      },
      "open": {
        "label": "More walls, well open",
        "hint": "At least 25% of the total wall area fully open, plus 30% of the rest."
      },
      "closed": {
        "label": "More walls, mostly closed",
        "hint": "Less open than that, such as a sunroom, garage, workshop or barn."
      }
    },
    "gas_note": "Gas heaters are for outdoor areas only. Screens, blinds and closed louvres count as walls when they are down.",
    "electric_note": "Electric radiant heat has no openness rule: sunrooms, garages and workshops are fine within the heater's manual and the electrical code. The indoor listing for each model is being confirmed by Bromic."
  },
  "enclosure": {
    "open": {
      "label": "Open",
      "hint": "No roof over the heated area.",
      "factor": {
        "value": 0.85,
        "unit": "× nominal coverage",
        "source": "Assumption: no overhead cover, so no 'heat cloud' and more wind exposure (Planning Guide v1.2 Step 01, qualitative only)",
        "verified": false,
        "verify": "[[VERIFY: coverage derate for fully open spaces — Product team]]",
        "owner": "Product team"
      }
    },
    "partial": {
      "label": "Partially covered",
      "hint": "A pergola, umbrella or part roof over some of the area.",
      "factor": {
        "value": 1,
        "unit": "× nominal coverage",
        "source": "Assumption: Lookbook coverage treated as the partially covered reference case",
        "verified": false,
        "verify": "[[VERIFY: which setting the Lookbook coverage figures assume — Product team]]",
        "owner": "Product team"
      }
    },
    "covered": {
      "label": "Covered",
      "hint": "A solid roof, with walls on some sides.",
      "factor": {
        "value": 1.1,
        "unit": "× nominal coverage",
        "source": "Assumption: a cover traps a 'heat cloud' that adds a convective boost (Planning Guide v1.2 Step 01, qualitative only)",
        "verified": false,
        "verify": "[[VERIFY: coverage uplift for covered spaces — Product team]]",
        "owner": "Product team"
      }
    }
  },
  "climate": {
    "mild": {
      "label": "Mild",
      "hint": "Evenings you heat are usually above about 50°F.",
      "factor": {
        "value": 1,
        "unit": "× coverage",
        "source": "Assumption. Planning Guide v1.2 Step 05 says colder states may need more heaters for the same space (its example: 2 heaters in California, 3 in Massachusetts for 20 × 10 ft)",
        "verified": false,
        "verify": "[[VERIFY: climate derate factors and the temperature bands that define them — Product team]]",
        "owner": "Product team"
      }
    },
    "cool": {
      "label": "Cool",
      "hint": "Evenings you heat are usually about 40–50°F.",
      "factor": {
        "value": 0.85,
        "unit": "× coverage",
        "source": "Assumption (see mild)",
        "verified": false,
        "verify": "[[VERIFY: climate derate factors — Product team]]",
        "owner": "Product team"
      }
    },
    "cold": {
      "label": "Cold",
      "hint": "Evenings you heat are often below about 40°F.",
      "factor": {
        "value": 0.7,
        "unit": "× coverage",
        "source": "Assumption (see mild). Note: the Planning Guide's example (2 gas heaters for 200 ft² in California) implies a layout or overlap allowance this tool does not model",
        "verified": false,
        "verify": "[[VERIFY: climate derate factors — Product team]]",
        "owner": "Product team"
      }
    }
  },
  "mounting": {
    "min_wall_mount_in": {
      "value": 72,
      "unit": "in above floor",
      "source": "Planning Guide v1.2 (2021) Step 06; data/product-facts.json principles.codes-electric",
      "verified": false,
      "verify": "[[VERIFY: 2026 minimum wall-mount height per model — Product team]]",
      "owner": "Product team"
    },
    "min_ceiling_mount_in": {
      "value": 96,
      "unit": "in above floor",
      "source": "Planning Guide v1.2 (2021) Step 06 (varies with output)",
      "verified": false,
      "verify": "[[VERIFY: 2026 minimum ceiling-mount height per model — Product team]]",
      "owner": "Product team"
    },
    "default_height_ft": {
      "value": 9,
      "unit": "ft",
      "source": "Form default only",
      "verified": false,
      "verify": "[[VERIFY: default mount height shown in the form — Digital marketing]]",
      "owner": "Digital marketing"
    },
    "height_bands": {
      "value": [
        {
          "up_to_ft": 10,
          "factor": 1
        },
        {
          "up_to_ft": 12,
          "factor": 0.9
        },
        {
          "up_to_ft": 99,
          "factor": 0.8
        }
      ],
      "unit": "× coverage by mount height (built-in heaters only)",
      "source": "Assumption. Lookbook 2026 notes coverage varies with mounting height but publishes no curve",
      "verified": false,
      "verify": "[[VERIFY: coverage by mount height per model — Product team]]",
      "owner": "Product team"
    },
    "max_recommended_ft": {
      "value": 14,
      "unit": "ft",
      "source": "Assumption: above this the result suggests a suspension pole (Planning Guide v1.2 Step 07 lists suspension poles to bring units down in high ceilings)",
      "verified": false,
      "verify": "[[VERIFY: height above which to suggest a suspension pole — Product team]]",
      "owner": "Product team"
    }
  },
  "layout": {
    "overlap_factor": {
      "value": 1,
      "unit": "× effective coverage (1.0 = no allowance for overlap or awkward shapes)",
      "source": "Assumption. The Planning Guide v1.2 Step 05 example recommends 2 gas heaters for a 20 × 10 ft patio in California although one heater's nominal coverage exceeds 200 ft², which suggests an overlap or layout allowance",
      "verified": false,
      "verify": "[[VERIFY: overlap / layout allowance to apply to nominal coverage — Product team]]",
      "owner": "Product team"
    }
  },
  "products": [
    {
      "id": "platinum-electric-2300",
      "family": "platinum-electric",
      "name": "Platinum Smart-Heat Electric 2300W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 65,
        "unit": "ft²",
        "source": "Lookbook 2026 p.21: range 65–143 ft² across 2300/3400/4500W; lowest wattage mapped to the low end",
        "verified": false,
        "verify": "[[VERIFY: coverage of the 2300W model — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 2300,
        "unit": "W",
        "source": "Lookbook 2026 p.21",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "platinum-electric-3400",
      "family": "platinum-electric",
      "name": "Platinum Smart-Heat Electric 3400W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 108,
        "unit": "ft²",
        "source": "bromic.com product page https://www.bromic.com/product/platinum-smart-heat-electric/ (read 29 Oct 2026) spec table: 3400W, 108 ft²; replaces the 104 ft² interpolation",
        "verified": false,
        "verify": "[[VERIFY: coverage of the 3400W model — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 3400,
        "unit": "W",
        "source": "Lookbook 2026 p.21",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "platinum-electric-4500",
      "family": "platinum-electric",
      "name": "Platinum Smart-Heat Electric 4500W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 143,
        "unit": "ft²",
        "source": "Lookbook 2026 p.21: highest wattage mapped to the high end of 65–143 ft²",
        "verified": false,
        "verify": "[[VERIFY: coverage of the 4500W model — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 4500,
        "unit": "W",
        "source": "Lookbook 2026 p.21",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "eclipse-electric",
      "family": "eclipse-electric",
      "name": "Eclipse Smart-Heat Electric (pole mount)",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "eclipse",
      "coverage_ft2": {
        "value": 121,
        "unit": "ft²",
        "source": "Lookbook 2026 p.27",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": null,
        "unit": "W",
        "source": "Not published in Lookbook 2026",
        "verified": false,
        "verify": "[[VERIFY: Eclipse Electric wattage — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "pole"
      ]
    },
    {
      "id": "eclipse-freestanding",
      "family": "eclipse-freestanding",
      "name": "Eclipse Smart-Heat Freestanding Electric",
      "fuel": "electric",
      "style": "freestanding",
      "status": "current",
      "controls": "eclipse",
      "coverage_ft2": {
        "value": 121,
        "unit": "ft²",
        "source": "Lookbook 2026 p.33",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": null,
        "unit": "W",
        "source": "Not published in Lookbook 2026",
        "verified": false,
        "verify": "[[VERIFY: Eclipse Freestanding wattage and plug type — Product team]]",
        "owner": "Product team"
      }
    },
    {
      "id": "tungsten-freestanding-gas",
      "family": "tungsten-freestanding-gas",
      "name": "Tungsten Smart-Heat Freestanding Gas",
      "fuel": "gas",
      "style": "freestanding",
      "status": "current",
      "controls": "gas-freestanding",
      "coverage_ft2": {
        "value": 215,
        "unit": "ft²",
        "source": "Lookbook 2026 p.39",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "btu": {
        "value": 38000,
        "unit": "BTU/hr",
        "source": "Lookbook 2026 p.39 (freestanding only)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      }
    },
    {
      "id": "tungsten-electric-coastal",
      "family": "tungsten-electric",
      "name": "Tungsten Smart-Heat Electric — Coastal collection",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": [
          64,
          144
        ],
        "unit": "ft² (range by model and size)",
        "source": "Lookbook 2026 pp.7, 15",
        "verified": false,
        "verify": "[[VERIFY: launch date and per-model coverage — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "tungsten-electric-select",
      "family": "tungsten-electric",
      "name": "Tungsten Smart-Heat Electric — Select collection",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": [
          64,
          144
        ],
        "unit": "ft² (range by model and size)",
        "source": "Lookbook 2026 pp.11, 15",
        "verified": false,
        "verify": "[[VERIFY: launch date and per-model coverage — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "platinum-gas-s",
      "family": "platinum-gas",
      "name": "Platinum Smart-Heat Gas, smaller model",
      "fuel": "gas",
      "style": "built-in",
      "status": "current",
      "controls": "gas-builtin",
      "coverage_ft2": {
        "value": 160,
        "unit": "ft²",
        "source": "bromic.com product page https://www.bromic.com/product/platinum-smart-heat-gas/ (read 29 Oct 2026) spec table: 160 ft²",
        "verified": false,
        "verify": "[[VERIFY: Platinum Gas coverage per model — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "platinum-gas-l",
      "family": "platinum-gas",
      "name": "Platinum Smart-Heat Gas, larger model",
      "fuel": "gas",
      "style": "built-in",
      "status": "current",
      "controls": "gas-builtin",
      "coverage_ft2": {
        "value": 215,
        "unit": "ft²",
        "source": "bromic.com product page https://www.bromic.com/product/platinum-smart-heat-gas/ (read 29 Oct 2026) spec table: 215 ft²",
        "verified": false,
        "verify": "[[VERIFY: Platinum Gas coverage per model — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "tungsten-gas-builtin-s",
      "family": "tungsten-gas-builtin",
      "name": "Tungsten Smart-Heat Gas (built-in), smaller model",
      "fuel": "gas",
      "style": "built-in",
      "status": "current",
      "controls": "gas-builtin",
      "coverage_ft2": {
        "value": 160,
        "unit": "ft²",
        "source": "bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-gas/ (read 29 Oct 2026) spec table: 160 ft². Output is not shown: Tungsten gas BTU stays unpublished until verified",
        "verified": false,
        "verify": "[[VERIFY: Tungsten Gas built-in coverage and BTU — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "tungsten-gas-builtin-l",
      "family": "tungsten-gas-builtin",
      "name": "Tungsten Smart-Heat Gas (built-in), larger model",
      "fuel": "gas",
      "style": "built-in",
      "status": "current",
      "controls": "gas-builtin",
      "coverage_ft2": {
        "value": 215,
        "unit": "ft²",
        "source": "bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-gas/ (read 29 Oct 2026) spec table: 215 ft². Output is not shown: Tungsten gas BTU stays unpublished until verified",
        "verified": false,
        "verify": "[[VERIFY: Tungsten Gas built-in coverage and BTU — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "tungsten-electric-2000",
      "family": "tungsten-electric",
      "name": "Tungsten Smart-Heat Electric 2000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 65,
        "unit": "ft²",
        "source": "bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) spec table: 2000 W, 65 ft²",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Smart-Heat Electric 2000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 2000,
        "unit": "W",
        "source": "bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "tungsten-electric-3000",
      "family": "tungsten-electric",
      "name": "Tungsten Smart-Heat Electric 3000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 100,
        "unit": "ft²",
        "source": "bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) spec table: 3000 W, 100 ft²",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Smart-Heat Electric 3000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 3000,
        "unit": "W",
        "source": "bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "tungsten-electric-4000",
      "family": "tungsten-electric",
      "name": "Tungsten Smart-Heat Electric 4000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 130,
        "unit": "ft²",
        "source": "bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) spec table: 4000 W, 130 ft²",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Smart-Heat Electric 4000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 4000,
        "unit": "W",
        "source": "bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "tungsten-electric-6000",
      "family": "tungsten-electric",
      "name": "Tungsten Smart-Heat Electric 6000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 160,
        "unit": "ft²",
        "source": "bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026) spec table: 6000 W, 160 ft²",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Smart-Heat Electric 6000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 6000,
        "unit": "W",
        "source": "bromic.com product page https://www.bromic.com/product/tungsten-smart-heat-electric/ (read 29 Oct 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "cobalt-4000",
      "family": "cobalt",
      "name": "Cobalt Smart-Heat Electric 4000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 130,
        "unit": "ft²",
        "source": "bromic.com product page https://www.bromic.com/product/cobalt-smart-heat-electric/ (read 29 Oct 2026) spec table: 4000 W, 130 ft²",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Cobalt Smart-Heat Electric 4000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 4000,
        "unit": "W",
        "source": "bromic.com product page https://www.bromic.com/product/cobalt-smart-heat-electric/ (read 29 Oct 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "ceiling",
        "wall"
      ]
    },
    {
      "id": "cobalt-6000",
      "family": "cobalt",
      "name": "Cobalt Smart-Heat Electric 6000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 160,
        "unit": "ft²",
        "source": "bromic.com product page https://www.bromic.com/product/cobalt-smart-heat-electric/ (read 29 Oct 2026) spec table: 6000 W, 160 ft²",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Cobalt Smart-Heat Electric 6000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 6000,
        "unit": "W",
        "source": "bromic.com product page https://www.bromic.com/product/cobalt-smart-heat-electric/ (read 29 Oct 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "ceiling",
        "wall"
      ]
    }
  ],
  "controls": {
    "affinity": {
      "items": [
        {
          "name": "Affinity Smart-Heat Dimmer controller channel (controllers come in 1, 2 or 5 channels; an On/Off controller is available where dimming is not wanted)",
          "per": "zone"
        },
        {
          "name": "Manual wall switch",
          "per": "zone"
        },
        {
          "name": "Bromic Smart-Heat app (zones, schedules, timers)",
          "per": "system"
        }
      ],
      "max_heaters_per_controller": {
        "value": null,
        "unit": "heaters (or kW) per controller",
        "source": "Worked out per model from max_kw_per_channel and the heater wattage (one channel per zone)",
        "verified": false,
        "verify": "[[VERIFY: maximum heaters or load per Affinity channel — Product team]]",
        "owner": "Product team"
      },
      "max_kw_per_channel": {
        "value": 6,
        "unit": "kW per controller channel at 208–277 V",
        "source": "bromic.com product page https://www.bromic.com/product/affinity-smart-heat-dimmer-controllers/ (read 29 Oct 2026); same on the On/Off page",
        "verified": false,
        "verify": "[[VERIFY: Affinity capacity per channel at 208 V and 240 V — Product team]]",
        "owner": "Product team"
      },
      "default_controller": "Affinity Smart-Heat Dimmer (owner, 16 Nov 2026: the default for every electric heater; gas runs on On/Off)"
    },
    "eclipse": {
      "items": [
        {
          "name": "Affinity Smart-Heat Eclipse Dimmer Controller channel (1 or 5 channels; heat and rim lighting dimmed together)",
          "per": "zone"
        },
        {
          "name": "Manual wall switch",
          "per": "zone"
        },
        {
          "name": "Bromic Smart-Heat app (zones, schedules, timers)",
          "per": "system"
        }
      ],
      "max_heaters_per_controller": {
        "value": 1,
        "unit": "Eclipse heaters per controller channel",
        "source": "bromic.com product page https://www.bromic.com/product/affinity-smart-heat-eclipse-controllers/ (read 29 Oct 2026): one Eclipse heater per channel",
        "verified": false,
        "verify": "[[VERIFY: heaters per Eclipse controller; whether Eclipse Freestanding uses the same controller — Product team]]",
        "owner": "Product team"
      }
    },
    "gas-freestanding": {
      "items": [
        {
          "name": "Controls for Tungsten Smart-Heat Freestanding Gas — confirmed by the Bromic design team [[VERIFY: control options and Affinity compatibility for Tungsten Freestanding Gas — Product team]]",
          "per": "heater"
        }
      ],
      "max_heaters_per_controller": {
        "value": null,
        "unit": "heaters per controller",
        "source": "Not published",
        "verified": false,
        "verify": "[[VERIFY: control options for Tungsten Freestanding Gas — Product team]]",
        "owner": "Product team"
      }
    },
    "gas-builtin": {
      "items": [
        {
          "name": "Affinity Smart-Heat On/Off controller channel (dimming is not available on gas)",
          "per": "zone"
        },
        {
          "name": "Manual wall switch",
          "per": "zone"
        },
        {
          "name": "Bromic Smart-Heat app (zones, schedules, timers)",
          "per": "system"
        }
      ],
      "max_heaters_per_controller": {
        "value": 10,
        "unit": "gas heaters per On/Off channel",
        "source": "bromic.com product page https://www.bromic.com/product/affinity-smart-heat-on-off-controllers/ (read 29 Oct 2026): up to 10 gas heaters (or 6,000 W) per channel; Platinum Gas FAQ: on/off only",
        "verified": false,
        "verify": "[[VERIFY: On/Off control of Platinum Gas and Tungsten Gas built-in (the On/Off spec table lists only electric) — Product team]]",
        "owner": "Product team"
      }
    },
    "app_note": "Wi-Fi and app features require compatible Affinity Smart-Heat controls, sold separately.",
    "integration_note": "Works with Amazon Alexa, Google Assistant, Control4, Crestron and Lutron. Compatibility varies by system and may need additional integration hardware or configuration."
  },
  "disclaimers": {
    "coverage": "Coverage is approximate and varies by heater model, mounting height, environment and installation conditions (Lookbook 2026). This is a first estimate, not a design.",
    "code": "Electric heaters in the US follow ANSI/NFPA 70 (NEC) and gas heaters ANSI Z223.1/NFPA 54. Confirm every installation with your local building authority and a licensed electrician or gas fitter.",
    "code_source_url": "https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70"
  },
  "families": [
    {
      "id": "any",
      "name": "Help me choose",
      "tagline": "Show the best fit across the range",
      "fuel": "any",
      "style": "any",
      "image": ""
    },
    {
      "id": "platinum-electric",
      "name": "Platinum Electric",
      "tagline": "Slim linear heat for walls, ceilings and flush recesses",
      "fuel": "electric",
      "style": "built-in",
      "image": "w-platinum-black"
    },
    {
      "id": "tungsten-electric",
      "name": "Tungsten Electric",
      "tagline": "Linear heat in black or white, 2 to 6 kW",
      "fuel": "electric",
      "style": "built-in",
      "image": "w-tungelec-stacked"
    },
    {
      "id": "eclipse-electric",
      "name": "Eclipse",
      "tagline": "Round heat and light on a pole or pendant",
      "fuel": "electric",
      "style": "built-in",
      "image": "w-eclipse-electric"
    },
    {
      "id": "eclipse-freestanding",
      "name": "Eclipse Freestanding",
      "tagline": "Heat and light that moves with you",
      "fuel": "electric",
      "style": "freestanding",
      "image": "w-eclipse-portable"
    },
    {
      "id": "cobalt",
      "name": "Cobalt Electric",
      "tagline": "Silver linear heat for walls and ceilings",
      "fuel": "electric",
      "style": "built-in",
      "image": "w-cobalt-electric-product"
    },
    {
      "id": "platinum-gas",
      "name": "Platinum Gas",
      "tagline": "Built-in gas heat for larger terraces",
      "fuel": "gas",
      "style": "built-in",
      "image": "w-platinum-gas-300"
    },
    {
      "id": "tungsten-gas-builtin",
      "name": "Tungsten Gas",
      "tagline": "Built-in gas heat in matte black",
      "fuel": "gas",
      "style": "built-in",
      "image": "w-tungsten-gas-500"
    },
    {
      "id": "tungsten-freestanding-gas",
      "name": "Tungsten Portable",
      "tagline": "Freestanding gas heat, no wiring",
      "fuel": "gas",
      "style": "freestanding",
      "image": "w-tung-port"
    }
  ],
  "controls_images": {
    "controller": "w-affinity-dimmer-1ch-2",
    "switch": "w-manual-1ch-indoor-switch-image"
  },
  "shapes": [
    {
      "id": "rect",
      "name": "Rectangle"
    },
    {
      "id": "l",
      "name": "L-shape"
    },
    {
      "id": "u",
      "name": "U-shape or courtyard"
    },
    {
      "id": "narrow",
      "name": "Long and narrow"
    },
    {
      "id": "round",
      "name": "Round"
    }
  ],
  "seating": {
    "ft2_per_seat": {
      "value": 20,
      "unit": "ft² of heated patio a seat, aisles and breathing room included",
      "source": "NAFEM space-planning chart as published in the Restaurant Furniture seating capacity guide (https://www.restaurant-furniture.com/resources/guides/restaurant-seating-capacity-guide): full-service dining 12–15 ft² a seat, fine dining 18–20. The top of the range is used so tables are not crammed (owner, 30 Oct 2026)",
      "verified": false,
      "verify": "[[VERIFY: open the NAFEM chart itself and confirm the 18–20 ft² fine-dining figure — Digital marketing]]",
      "owner": "Digital marketing"
    },
    "freestanding_max_seats": {
      "value": 4,
      "unit": "seats a freestanding heater can warm",
      "source": "Owner rule (Leadership, 30 Oct 2026): guests block the radiant heat of a freestanding heater (templates/calculation-model.md)",
      "verified": true,
      "owner": "Leadership"
    }
  },
  "mounts": {
    "_readme": "How a built-in heater is mounted (owner, 16 Nov 2026: recessed by default unless wall or ceiling is chosen). Which models recess: data/product-facts.json (Platinum Electric: recessed, ceiling, wall; Tungsten Coastal and Select: recessed low-clearance). A model that cannot recess is shown on the ceiling.",
    "recessed": {
      "label": "Recessed",
      "note": "Flush in the ceiling with the Bromic recess kit, sold separately."
    },
    "ceiling": {
      "label": "Ceiling mount",
      "note": "On the ceiling or a beam, on its bracket or a suspension pole."
    },
    "wall": {
      "label": "Wall mount",
      "note": "In matched pairs on facing walls, angled towards the seating."
    },
    "pole": {
      "label": "Pendant on a pole",
      "note": "Hung from the ceiling on a straight, double or curved pole."
    },
    "freestanding": {
      "label": "Freestanding",
      "note": "Placed among the seating; moves with the furniture."
    },
    "verify": "[[VERIFY: which Tungsten Electric and Cobalt models recess, and the recess kit per model — Product team]]"
  }
};
