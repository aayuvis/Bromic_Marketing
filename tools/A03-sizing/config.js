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
    "_readme": "The planner asks no cover question (owner, 29 Nov 2026: \"don't give the option of open, partially covered or covered; assume covered and move on\"). Every space is sized as covered, a roof or pergola over the space.",
    "covered": {
      "label": "Covered",
      "hint": "The planner assumes a roof or pergola over the space.",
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
      "source": "Assumption, for heaters without an owner-approved height range (gas): above this the result suggests a suspension pole (Planning Guide v1.2 Step 07 lists suspension poles to bring units down in high ceilings)",
      "verified": false,
      "verify": "[[VERIFY: height above which to suggest a suspension pole — Product team]]",
      "owner": "Product team"
    },
    "max_height_input_ft": {
      "value": 30,
      "unit": "ft",
      "source": "Tool guard rail, not a product fact: the highest ceiling the form accepts",
      "verified": false,
      "verify": "[[VERIFY: highest ceiling the form should accept — Digital marketing]]",
      "owner": "Digital marketing"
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
      "id": "tungsten-classic-2000",
      "family": "tungsten-classic",
      "name": "Tungsten Smart-Heat Electric Classic 2000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "coming-soon",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 65,
        "unit": "ft²",
        "source": "data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage)",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Classic 2000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 2000,
        "unit": "W",
        "source": "data/product-facts.json tungsten-classic wattages_w",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ],
      "heights": "tungsten-s2-2000",
      "poles": "tungsten-classic",
      "size_label": "2 kW",
      "finishes": [
        "Black"
      ],
      "warranty": "2 years",
      "series": "Series II",
      "launch": "January 2027"
    },
    {
      "id": "tungsten-classic-3000",
      "family": "tungsten-classic",
      "name": "Tungsten Smart-Heat Electric Classic 3000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "coming-soon",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 100,
        "unit": "ft²",
        "source": "data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage)",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Classic 3000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 3000,
        "unit": "W",
        "source": "data/product-facts.json tungsten-classic wattages_w",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ],
      "heights": "tungsten-s2-3000",
      "poles": "tungsten-classic",
      "size_label": "3 kW",
      "finishes": [
        "Black"
      ],
      "warranty": "2 years",
      "series": "Series II",
      "launch": "January 2027"
    },
    {
      "id": "tungsten-classic-4000",
      "family": "tungsten-classic",
      "name": "Tungsten Smart-Heat Electric Classic 4000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "coming-soon",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 130,
        "unit": "ft²",
        "source": "data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage)",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Classic 4000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 4000,
        "unit": "W",
        "source": "data/product-facts.json tungsten-classic wattages_w",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ],
      "heights": "tungsten-s2-4000",
      "poles": "tungsten-classic",
      "size_label": "4 kW",
      "finishes": [
        "Black"
      ],
      "warranty": "2 years",
      "series": "Series II",
      "launch": "January 2027"
    },
    {
      "id": "tungsten-classic-6000",
      "family": "tungsten-classic",
      "name": "Tungsten Smart-Heat Electric Classic 6000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "coming-soon",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 160,
        "unit": "ft²",
        "source": "data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage)",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Classic 6000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 6000,
        "unit": "W",
        "source": "data/product-facts.json tungsten-classic wattages_w",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ],
      "heights": "tungsten-s2-6000",
      "poles": "tungsten-classic",
      "size_label": "6 kW",
      "finishes": [
        "Black"
      ],
      "warranty": "2 years",
      "series": "Series II",
      "launch": "January 2027"
    },
    {
      "id": "tungsten-select-2000",
      "family": "tungsten-select",
      "name": "Tungsten Smart-Heat Electric Select 2000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 65,
        "unit": "ft²",
        "source": "data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage)",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Select 2000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 2000,
        "unit": "W",
        "source": "data/product-facts.json tungsten-select wattages_w",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ],
      "heights": "tungsten-s2-2000",
      "poles": "tungsten-select",
      "size_label": "2 kW",
      "finishes": [
        "Black",
        "White",
        "Graphite (4 and 6 kW)"
      ],
      "warranty": "3 years heater, 7 years elements",
      "series": "Series II"
    },
    {
      "id": "tungsten-select-3000",
      "family": "tungsten-select",
      "name": "Tungsten Smart-Heat Electric Select 3000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 100,
        "unit": "ft²",
        "source": "data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage)",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Select 3000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 3000,
        "unit": "W",
        "source": "data/product-facts.json tungsten-select wattages_w",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ],
      "heights": "tungsten-s2-3000",
      "poles": "tungsten-select",
      "size_label": "3 kW",
      "finishes": [
        "Black",
        "White",
        "Graphite (4 and 6 kW)"
      ],
      "warranty": "3 years heater, 7 years elements",
      "series": "Series II"
    },
    {
      "id": "tungsten-select-4000",
      "family": "tungsten-select",
      "name": "Tungsten Smart-Heat Electric Select 4000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 130,
        "unit": "ft²",
        "source": "data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage)",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Select 4000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 4000,
        "unit": "W",
        "source": "data/product-facts.json tungsten-select wattages_w",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ],
      "heights": "tungsten-s2-4000",
      "poles": "tungsten-select",
      "size_label": "4 kW",
      "finishes": [
        "Black",
        "White",
        "Graphite (4 and 6 kW)"
      ],
      "warranty": "3 years heater, 7 years elements",
      "series": "Series II"
    },
    {
      "id": "tungsten-select-6000",
      "family": "tungsten-select",
      "name": "Tungsten Smart-Heat Electric Select 6000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 160,
        "unit": "ft²",
        "source": "data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage)",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Select 6000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 6000,
        "unit": "W",
        "source": "data/product-facts.json tungsten-select wattages_w",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ],
      "heights": "tungsten-s2-6000",
      "poles": "tungsten-select",
      "size_label": "6 kW",
      "finishes": [
        "Black",
        "White",
        "Graphite (4 and 6 kW)"
      ],
      "warranty": "3 years heater, 7 years elements",
      "series": "Series II"
    },
    {
      "id": "tungsten-coastal-4000",
      "family": "tungsten-coastal",
      "name": "Tungsten Smart-Heat Electric Coastal 4000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 130,
        "unit": "ft²",
        "source": "data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage)",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Coastal 4000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 4000,
        "unit": "W",
        "source": "data/product-facts.json tungsten-coastal wattages_w",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ],
      "heights": "tungsten-s2-4000",
      "poles": "tungsten-coastal",
      "size_label": "4 kW",
      "finishes": [
        "Black",
        "White"
      ],
      "warranty": "3 years heater, 7 years elements",
      "series": "Series II"
    },
    {
      "id": "tungsten-coastal-6000",
      "family": "tungsten-coastal",
      "name": "Tungsten Smart-Heat Electric Coastal 6000W",
      "fuel": "electric",
      "style": "built-in",
      "status": "current",
      "controls": "affinity",
      "coverage_ft2": {
        "value": 160,
        "unit": "ft²",
        "source": "data/product-facts.json tungsten-classic / tungsten-select / tungsten-coastal coverage_ft2 (owner, 28 Nov 2026: 65 / 100 / 130 / 160 ft² for 2 / 3 / 4 / 6 kW; Classic and Select give the same heat coverage)",
        "verified": false,
        "verify": "[[VERIFY: coverage of the Tungsten Coastal 6000W — Product team]]",
        "owner": "Product team"
      },
      "watts": {
        "value": 6000,
        "unit": "W",
        "source": "data/product-facts.json tungsten-coastal wattages_w",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "mounts": [
        "recessed",
        "ceiling",
        "wall"
      ],
      "heights": "tungsten-s2-6000",
      "poles": "tungsten-coastal",
      "size_label": "6 kW",
      "finishes": [
        "Black",
        "White"
      ],
      "warranty": "3 years heater, 7 years elements",
      "series": "Series II"
    },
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
      ],
      "heights": "platinum-2300",
      "poles": "platinum-electric",
      "size_label": "2.3 kW",
      "finishes": [
        "Black",
        "White"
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
      ],
      "heights": "platinum-3400",
      "poles": "platinum-electric",
      "size_label": "3.4 kW",
      "finishes": [
        "Black",
        "White"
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
      ],
      "heights": "platinum-4500",
      "poles": "platinum-electric",
      "size_label": "4.5 kW",
      "finishes": [
        "Black",
        "White"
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
      ],
      "heights": "eclipse",
      "poles": "eclipse",
      "finishes": [
        "Black"
      ]
    },
    {
      "id": "eclipse-freestanding",
      "family": "eclipse-freestanding",
      "name": "Eclipse Smart-Heat Freestanding Electric",
      "fuel": "electric",
      "style": "freestanding",
      "status": "current",
      "controls": "eclipse-freestanding",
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
      },
      "finishes": [
        "Black"
      ]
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
      ],
      "size_label": "Smaller model"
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
      ],
      "size_label": "Larger model"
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
      ],
      "size_label": "Smaller model"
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
      ],
      "size_label": "Larger model"
    }
  ],
  "controls": {
    "_readme": "Controllers are counted, not channels (owner, 29 Nov 2026). Each channel carries up to max_kw_per_channel; heaters share a channel up to that load (bromic.com: two 2300 W Platinum on one 6 kW channel; training deck B3: two 3 kW Tungsten share one). The planner picks the fewest controllers from the sizes made, mixing sizes for the remainder; the 5-channel needs three-phase power (owner). No manual wall switch is recommended (owner, 29 Nov 2026: \"never recommend manual switches\"). Each channel runs on its own dedicated circuit (training deck C, Channels).",
    "affinity": {
      "controller": "Affinity Smart-Heat Dimmer controller",
      "controller_note": "An On/Off controller is available where dimming is not wanted.",
      "items": [
        {
          "name": "Bromic Smart-Heat app (zones, schedules, timers)",
          "per": "system"
        }
      ],
      "channel_sizes": {
        "value": [
          1,
          2,
          5
        ],
        "unit": "channels a controller",
        "source": "data/product-facts.json affinity-controls site.facts dimmer.channels and on_off.channels (bromic.com, read 29 Oct 2026)",
        "verified": false,
        "verify": "[[VERIFY: controller capacities and compatibility — Product team]]",
        "owner": "Product team"
      },
      "three_phase_only": {
        "value": [
          5
        ],
        "unit": "channel sizes that need three-phase power",
        "source": "Owner (heat planner review, 29 Nov 2026): the 5-channel needs three-phase power; bromic.com Dimmer and On/Off 5-channel spec: 6 kW a channel on each three-phase supply (3-120/208 V, 3N-277/480 V and others)",
        "verified": false,
        "verify": "[[VERIFY: single-phase supply options for the 5-channel controllers — Product team]]",
        "owner": "Product team"
      },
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
      "controller": "Affinity Smart-Heat Eclipse controller",
      "controller_note": "Heat and rim lighting set from the app; the Eclipse Dimmer Controller with remote is the alternative.",
      "items": [
        {
          "name": "Bromic Smart-Heat app (zones, schedules, timers)",
          "per": "system"
        }
      ],
      "channel_sizes": {
        "value": [
          1,
          5
        ],
        "unit": "channels a controller",
        "source": "data/product-facts.json affinity-controls site.facts eclipse.channels (bromic.com, read 29 Oct 2026)",
        "verified": false,
        "verify": "[[VERIFY: controller capacities and compatibility — Product team]]",
        "owner": "Product team"
      },
      "three_phase_only": {
        "value": [
          5
        ],
        "unit": "channel sizes that need three-phase power",
        "source": "Owner (heat planner review, 29 Nov 2026): the 5-channel needs three-phase power; bromic.com Eclipse 5-channel spec: 6 kW a channel on three-phase supplies only",
        "verified": false,
        "verify": "[[VERIFY: single-phase supply options for the 5-channel Eclipse controller — Product team]]",
        "owner": "Product team"
      },
      "max_heaters_per_controller": {
        "value": 1,
        "unit": "Eclipse heaters per controller channel",
        "source": "bromic.com product page https://www.bromic.com/product/affinity-smart-heat-eclipse-controllers/ (read 29 Oct 2026): one Eclipse heater per channel",
        "verified": false,
        "verify": "[[VERIFY: heaters per Eclipse controller; whether Eclipse Freestanding uses the same controller — Product team]]",
        "owner": "Product team"
      }
    },
    "eclipse-freestanding": {
      "items": [
        {
          "name": "Eclipse Dimmer Controller and remote (included with the heater)",
          "per": "heater"
        },
        {
          "name": "Bromic Smart-Heat app (zones, schedules, timers)",
          "per": "system"
        }
      ],
      "source": "data/product-facts.json eclipse-freestanding site.facts.controls: Eclipse Dimmer Controller and remote included; app via the Bromic Heating app"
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
      "controller": "Affinity Smart-Heat On/Off controller",
      "controller_note": "Gas is on and off only; dimming is not available on gas.",
      "items": [
        {
          "name": "Bromic Smart-Heat app (zones, schedules, timers)",
          "per": "system"
        }
      ],
      "channel_sizes": {
        "value": [
          1,
          2,
          5
        ],
        "unit": "channels a controller",
        "source": "data/product-facts.json affinity-controls site.facts on_off.channels (bromic.com, read 29 Oct 2026)",
        "verified": false,
        "verify": "[[VERIFY: controller capacities and compatibility — Product team]]",
        "owner": "Product team"
      },
      "three_phase_only": {
        "value": [
          5
        ],
        "unit": "channel sizes that need three-phase power",
        "source": "Owner (heat planner review, 29 Nov 2026): the 5-channel needs three-phase power; bromic.com On/Off 5-channel spec: each three-phase setting",
        "verified": false,
        "verify": "[[VERIFY: single-phase supply options for the 5-channel On/Off controller — Product team]]",
        "owner": "Product team"
      },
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
    "integration_note": "Works with Amazon Alexa, Google Assistant, Control4, Crestron and Lutron. Compatibility varies by system and may need additional integration hardware or configuration.",
    "three_phase": {
      "label": "Is three-phase power available?",
      "hint": "Ask your electrician. The 5-channel controller needs it.",
      "choices": {
        "yes": "Yes",
        "no": "No",
        "unsure": "Not sure"
      }
    }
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
      "id": "tungsten-select",
      "name": "Tungsten Select",
      "tagline": "Series II in black, white or graphite, 2 to 6 kW",
      "fuel": "electric",
      "style": "built-in",
      "image": "t2-select-black"
    },
    {
      "id": "tungsten-coastal",
      "name": "Tungsten Coastal",
      "tagline": "Series II, marine-grade, 4 and 6 kW",
      "fuel": "electric",
      "style": "built-in",
      "image": "t2-select-black"
    },
    {
      "id": "tungsten-classic",
      "name": "Tungsten Classic",
      "tagline": "Series II in black, 2 to 6 kW, from January 2027",
      "fuel": "electric",
      "style": "built-in",
      "image": "t2-classic"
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
    "controller5": "w-affinity-dimmer-5ch",
    "onoff": "w-affinity-onoff"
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
    "_readme": "How a built-in heater is mounted (owner, 16 Nov 2026: recessed by default unless wall or ceiling is chosen). Which models recess: data/product-facts.json (Platinum Electric: recessed, ceiling, wall; Tungsten Select and Coastal: low-clearance recess kit; Classic: the existing Tungsten recess kit). A model that cannot recess is shown on the ceiling.",
    "recessed": {
      "label": "Recessed",
      "note": "Recessed in the ceiling with its Bromic recess kit, one kit per heater, sold separately."
    },
    "ceiling": {
      "label": "Ceiling mount",
      "note": "On the ceiling or a beam, on its bracket, or on a pole where the ceiling is high."
    },
    "wall": {
      "label": "Wall mount",
      "note": "In matched pairs on facing walls, angled towards the seating, within the recommended height."
    },
    "pole": {
      "label": "Pendant on a pole",
      "note": "Hung from the ceiling on a pole."
    },
    "freestanding": {
      "label": "Freestanding",
      "note": "Placed among the seating; moves with the furniture."
    },
    "verify": "[[VERIFY: recess kit per model (recess_kits); Classic uses the existing Tungsten recess kit — Product team]]"
  },
  "recess_kits": {
    "_readme": "One recess kit per recessed heater, added to the bill of materials whenever a heater is recessed (owner, 29 Nov 2026: \"No recess kits in BOM when mounting is recessed\"). Names exactly as the product data gives them; no part numbers are published in the product data. The planner asks no cavity depth, so each kit shows the cavity it needs. Eclipse and gas never recess (their `mounts` have no `recessed`). A family with `recessed` in its products' mounts must have a kit here (test.mjs).",
    "tungsten-select": {
      "name": "Low-Clearance Recess Kit",
      "image": "t2-low-clearance-recess",
      "cavity_in": {
        "value": 7.5,
        "unit": "in",
        "source": "data/product-facts.json tungsten-select recess_kit.cavity_min_in; data/product-marketing/tungsten-electric-series-ii.json m2 recess (7.5 in / 190.5 mm)",
        "owner": "Product team",
        "verified": false,
        "verify": "[[VERIFY: low-clearance kit listing and that 7.5 in is the cavity depth — Product team]]"
      },
      "cavity_mm": 190.5,
      "note": "Dual fan-ventilated; recess box supplied, so no site-built fire-rated box. One kit for Select and Coastal.",
      "source": "data/product-marketing/tungsten-electric-series-ii.json accessories lc-recess-kit; data/product-facts.json tungsten-select recess_kit",
      "verify": "[[VERIFY: recess kit part numbers by heater size — Product team]]"
    },
    "tungsten-coastal": {
      "name": "Marine-grade low-clearance recess kit (powder-coated 316 stainless)",
      "image": "t2-low-clearance-recess",
      "cavity_in": {
        "value": 7.5,
        "unit": "in",
        "source": "data/product-facts.json tungsten-coastal recess_kit.cavity_min_in",
        "owner": "Product team",
        "verified": false,
        "verify": "[[VERIFY: low-clearance kit listing and that 7.5 in is the cavity depth — Product team]]"
      },
      "cavity_mm": 190.5,
      "note": "Dual fan-ventilated; recess box supplied, so no site-built fire-rated box.",
      "source": "data/product-facts.json tungsten-coastal recess_kit; data/product-marketing/tungsten-electric-series-ii.json tiers coastal",
      "verify": "[[VERIFY: recess kit part numbers by heater size — Product team]]"
    },
    "tungsten-classic": {
      "name": "Tungsten recess kit",
      "image": "w-tungsten-electric-recess-kit-black",
      "cavity_in": {
        "value": 20,
        "unit": "in",
        "source": "data/product-marketing/tungsten-electric-series-ii.json m2 recess s1: Series I standard recess kit, Bromic guidance at least 20 in with two layers of 5/8 in fireproof insulation",
        "owner": "Product team",
        "verified": false,
        "verify": "[[VERIFY: that Classic takes the Series I recess kit and its 20 in cavity — Product team]]"
      },
      "cavity_mm": 508,
      "note": "Classic keeps Series I mounting and the existing Tungsten recess kit, not the low-clearance kit; the cavity takes two layers of 5/8 in fireproof insulation and an installer-built ceiling box.",
      "source": "data/product-facts.json tungsten-classic mounting (\"existing Tungsten recess kit (not the low-clearance kit)\"); data/product-marketing/tungsten-electric-series-ii.json tiers classic, m2 recess and installation s1",
      "verify": "[[VERIFY: Classic recess kit name, part numbers and cavity depth — Product team]]"
    },
    "platinum-electric": {
      "name": "Platinum Electric Low-Clearance Recess Kit",
      "image": "w-lcrecesskit-c24102ba-d2d9-4eef-b8a7-0b2a05fa",
      "cavity_in": {
        "value": 7.1,
        "unit": "in",
        "source": "data/product-marketing/platinum-electric.json tiers lcrk (180 mm / 7.1 in minimum cavity); Low Clearance Ceiling Recess instructions REV3",
        "owner": "Product team",
        "verified": false,
        "verify": "[[VERIFY: whether 7.1 in applies to 4500 W as well as 2300 and 3400 W — Product team]]"
      },
      "cavity_mm": 180,
      "per_size": true,
      "note": "Sized to the heater; recess box supplied; integrated cooling fan on its own always-on supply under 1 A; thermal cut-offs. Joists at least 9.4 in apart (12.5 in for 4500 W).",
      "alt": "Where the ceiling has 10 in above the heater (13.8 in for 4500 W), the standard Platinum Electric recess kit fits instead.",
      "source": "data/product-marketing/platinum-electric.json tiers lcrk and classic recessing, m1 installers recess",
      "verify": "[[VERIFY: recess kit part numbers by heater size — Product team]]"
    }
  },
  "heights": {
    "_readme": "Recommended mounting height of the heater itself (floor to heater), by model. When the ceiling is above the top of the range, the planner hangs the heater on a pole that brings it into the range (`poles`); when no pole Bromic offers can, the model is not offered at that height.",
    "tungsten-s2-2000": {
      "min_ft": {
        "value": 8,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "max_ft": {
        "value": 9,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      }
    },
    "tungsten-s2-3000": {
      "min_ft": {
        "value": 8,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "max_ft": {
        "value": 9,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      }
    },
    "tungsten-s2-4000": {
      "min_ft": {
        "value": 8,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "max_ft": {
        "value": 10,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      }
    },
    "tungsten-s2-6000": {
      "min_ft": {
        "value": 8,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "max_ft": {
        "value": 12,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      }
    },
    "platinum-2300": {
      "min_ft": {
        "value": 8,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "max_ft": {
        "value": 9,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      }
    },
    "platinum-3400": {
      "min_ft": {
        "value": 8,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "max_ft": {
        "value": 9,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      }
    },
    "platinum-4500": {
      "min_ft": {
        "value": 8,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "max_ft": {
        "value": 10,
        "unit": "ft",
        "source": "Owner-approved recommended mounting heights (data/product-facts.json mount_heights, owner 27 Nov 2026; Platinum and Eclipse confirmed by the owner in the heat planner review, 29 Nov 2026)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      }
    },
    "eclipse": {
      "min_ft": {
        "value": 8,
        "unit": "ft",
        "source": "Owner (heat planner review, 29 Nov 2026): Eclipse head at 8 ft or more; data/product-marketing/eclipse.json (head at least 8 ft above the floor)",
        "verified": false,
        "verify": "[[VERIFY: sign-off of product-facts.json — Product team]]",
        "owner": "Product team"
      },
      "max_ft": {
        "value": 12,
        "unit": "ft",
        "source": "Assumption: no upper head height is published for Eclipse; the planner uses the widest owner-approved electric range (Tungsten 6 kW, 8–12 ft). bromic.com: the 48 in pole lowers the head to about 8 ft under high ceilings",
        "verified": false,
        "verify": "[[VERIFY: highest recommended Eclipse head height — Product team]]",
        "owner": "Product team"
      }
    }
  },
  "poles": {
    "_readme": "Poles that bring a heater down from a high ceiling. Lengths come only from Bromic sources; a length or fit Bromic has not confirmed is not offered (`lengths_in` empty) and carries a [[VERIFY]] note. `always`: the ceiling mount always hangs on a pole (Platinum and Eclipse); otherwise a pole is added only when the ceiling is above the range.",
    "platinum-electric": {
      "name": "Platinum Electric mounting pole",
      "always": true,
      "included_in": 8,
      "lengths_in": {
        "value": [
          8,
          24,
          48
        ],
        "unit": "in (8 in in the box, 2 ft and 4 ft sold separately)",
        "source": "bromic.com Platinum Electric Mounting Poles (read 29 Oct 2026, data/site-inventory.json): 8 in included, 2 ft and 4 ft; heater suspended between 8 and 9 ft; data/product-marketing/platinum-electric.json; owner, 29 Nov 2026",
        "verified": false,
        "verify": "[[VERIFY: pole lengths and the heater height each gives — Product team]]",
        "owner": "Product team"
      }
    },
    "eclipse": {
      "name": "Eclipse pole",
      "always": true,
      "included_in": 24,
      "twin_in": 24,
      "lengths_in": {
        "value": [
          8,
          24,
          48
        ],
        "unit": "in (24 in twin pole in the box; 8 in and 48 in straight poles sold separately)",
        "source": "data/product-facts.json eclipse-electric (single pole 8, 24 or 48 in; 24 in twin pole standard); bromic.com Eclipse poles (the 48 in pole lowers the head to about 8 ft)",
        "verified": false,
        "verify": "[[VERIFY: pole lengths and the heater height each gives — Product team]]",
        "owner": "Product team"
      }
    },
    "tungsten-classic": {
      "name": "Tungsten Electric mounting pole",
      "always": false,
      "lengths_in": {
        "value": [
          36
        ],
        "unit": "in",
        "source": "bromic.com Tungsten Electric Mounting Poles (read 29 Oct 2026, data/site-inventory.json): 3 ft; data/product-facts.json tungsten-classic: same mounting as Series I",
        "verified": false,
        "verify": "[[VERIFY: that the Series I 3 ft Tungsten pole fits Classic, and its length (a Bromic case study says a 1200 mm pole) — Product team]]",
        "owner": "Product team"
      }
    },
    "tungsten-select": {
      "name": "Tungsten Series II suspension pole",
      "always": false,
      "lengths_in": {
        "value": [],
        "unit": "in",
        "source": "None listed: data/product-marketing/tungsten-electric-series-ii.json accessories name no suspension pole",
        "verified": false,
        "verify": "[[VERIFY: suspension pole lengths for Tungsten Select and Coastal — Product team]]",
        "owner": "Product team"
      }
    },
    "tungsten-coastal": {
      "name": "Tungsten Series II suspension pole",
      "always": false,
      "lengths_in": {
        "value": [],
        "unit": "in",
        "source": "None listed: data/product-marketing/tungsten-electric-series-ii.json accessories name no suspension pole",
        "verified": false,
        "verify": "[[VERIFY: suspension pole lengths for Tungsten Select and Coastal — Product team]]",
        "owner": "Product team"
      }
    }
  }
};
