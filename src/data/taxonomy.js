// =========================================================================
// 1. COMPLETE OSMO SCENT TAXONOMY v1.2 DATASET (EXTRACTED FROM BUNDLE)
// =========================================================================

const AXIS_IDS = [
  "weight", "temperature", "moisture", "sweetness", "edge",
  "grain", "diffusion", "luminosity", "persistence", "cleanliness"
];
const AXIS_SCORE_MIN = -3;
const AXIS_SCORE_MAX = 3;
const AXIS_SCORE_COUNT = AXIS_SCORE_MAX - AXIS_SCORE_MIN + 1;

function axisScoreIndex(score) {
  return score - AXIS_SCORE_MIN;
}

function axisScoreFromIndex(index) {
  return index + AXIS_SCORE_MIN;
}

const TAXONOMY_META = {
  sources: {
    osmo: {
      name: "The Osmo Scent Taxonomy",
      author: "Osmo Labs, PBC",
      url: "https://github.com/osmoai/taxonomy",
      version: "1.2",
      license: "ODC-ODbL 1.0",
      licenseUrl: "https://opendatacommons.org/licenses/odbl/1-0/"
    },
    purefumez: {
      name: "PureFumez Fragrance Wheel",
      url: "https://www.purefumez.com/fragrance-wheel",
      bundleUrl: "https://www.purefumez.com/_next/static/chunks/app/(public)/(routes)/fragrance-wheel/page-a14ee19c6eccb6c5.js",
      fileName: "page-a14ee19c6eccb6c5.js"
    }
  }
};

const CONCENTRATIONS = [
  "eau fraîche",
  "eau de cologne",
  "eau de toilette",
  "eau de parfum",
  "parfum",
  "extrait de parfum"
];

function normalizeConcentration(value) {
  if (typeof value !== "string") return "";
  const normalizedValue = value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  if (!normalizedValue) return "";
  if (normalizedValue.includes("cologne")) return "eau de cologne";
  return CONCENTRATIONS.find(concentration =>
    concentration.localeCompare(normalizedValue, undefined, { sensitivity: "base" }) === 0
  ) || "";
}

const AXES = [
  {
    id: "weight", label: "Weight",
    poleLow: "light", poleHigh: "heavy", color: "#6E7B8B",
    means: "Perceived mass — how much air it displaces.",
    notConfusedWith: "Persistence. Vetiver is heavy and long; a mercaptan is light and long.",
    lexicon: ["aerial", "transparent", "light", "balanced", "substantial", "dense", "massive"]
  },
  {
    id: "temperature", label: "Temperature",
    poleLow: "icy", poleHigh: "burning", color: "#A9714F",
    means: "Thermal impression — trigeminal at the cold end, metabolic at the hot end.",
    notConfusedWith: "Freshness. 'Cool' means a real chill (menthol, camphor), not merely citric.",
    lexicon: ["icy", "cold", "cool", "temperate", "warm", "hot", "burning"]
  },
  {
    id: "moisture", label: "Moisture",
    poleLow: "parched", poleHigh: "saturated", color: "#4F7C8A",
    means: "Implied water content of the source.",
    notConfusedWith: "Sweetness. Powder is arid and often sweet; cassis is wet and dry.",
    lexicon: ["parched", "dusty", "dry", "neutral", "moist", "damp", "saturated"]
  },
  {
    id: "sweetness", label: "Sweetness",
    poleLow: "bitter", poleHigh: "candied", color: "#9A7B3F",
    means: "Sugar-signal. In perfumery 'dry' means unsweet, never un-wet.",
    notConfusedWith: "Gourmand identity. Oud is dry, honey is sweet, both are arid.",
    lexicon: ["bitter", "dry", "austere", "neutral", "mellow", "sweet", "candied"]
  },
  {
    id: "edge", label: "Edge",
    poleLow: "blurred", poleHigh: "cutting", color: "#7B5E86",
    means: "Attack — arrives with a blade or a blur. Jellinek's narcotic/stimulating axis, ungendered.",
    notConfusedWith: "Grain, which is surface rather than attack.",
    lexicon: ["blurred", "soft", "rounded", "even", "defined", "sharp", "cutting"]
  },
  {
    id: "grain", label: "Grain",
    poleLow: "creamy", poleHigh: "rasping", color: "#7A6A55",
    means: "Surface texture under the nose — sandalwood against vetiver.",
    notConfusedWith: "Weight. Oakmoss is rough and mid-weight; benzoin is heavy and smooth.",
    lexicon: ["creamy", "velvety", "smooth", "neutral", "textured", "grainy", "rasping"]
  },
  {
    id: "diffusion", label: "Diffusion",
    poleLow: "skin-close", poleHigh: "enveloping", color: "#5F8272",
    means: "How the smell occupies space, independent of how long it lasts.",
    notConfusedWith: "Weight and intensity. A trace of thiol is tiny and crosses a room.",
    lexicon: ["skin-close", "intimate", "contained", "present", "carrying", "radiant", "enveloping"]
  },
  {
    id: "luminosity", label: "Luminosity",
    poleLow: "opaque", poleHigh: "blinding", color: "#8A8340",
    means: "Perceived light level. Drives lightness in the display palette.",
    notConfusedWith: "Intensity — a smell can be huge and very dark.",
    lexicon: ["opaque", "dark", "shadowed", "neutral", "clear", "radiant", "blinding"]
  },
  {
    id: "persistence", label: "Persistence",
    poleLow: "fleeting", poleHigh: "tenacious", color: "#8A5F5F",
    means: "Substantivity on skin or paper. Separated from weight because a material can be quiet and immortal.",
    notConfusedWith: "Weight. Iso E Super is light and tenacious; galbanum is dense and quick.",
    lexicon: ["fleeting", "ephemeral", "brief", "moderate", "persistent", "lingering", "tenacious"]
  },
  {
    id: "cleanliness", label: "Cleanliness",
    poleLow: "sterile", poleHigh: "rancid", color: "#5D7C8A",
    means: "Hygienic register, from laundry to lees. The most culturally loaded axis here — it is a reading of the smell, not a property of the molecule.",
    notConfusedWith: "Pleasantness. Funk is desirable at the right dose; sterile can be joyless.",
    lexicon: ["sterile", "soapy", "clean", "neutral", "lived-in", "funky", "rancid"]
  }
];

const QUALIA = [
  { tag: "metallic", means: "cold coin, blood, struck steel" },
  { tag: "waxy", means: "candle and peel" },
  { tag: "oily", means: "fatty film, unrancid" },
  { tag: "milky", means: "lactonic opacity" },
  { tag: "chalky", means: "absorbing mineral dust" },
  { tag: "sticky", means: "resin and syrup that cling" },
  { tag: "sooty", means: "carbon and cold ash" },
  { tag: "inky", means: "oakmoss and iron gall" },
  { tag: "indolic", means: "the shared molecule of flowers and animals" },
  { tag: "camphorous", means: "cold sinus-opening lift" },
  { tag: "terpenic", means: "turpentine bite" },
  { tag: "phenolic", means: "tar, smoke, medicine, hide" },
  { tag: "saline", means: "salt on skin and stone" },
  { tag: "gauzy", means: "veiling rather than covering" },
  { tag: "fizzy", means: "effervescent prickle" },
  { tag: "iodic", means: "seaweed iodine" },
  { tag: "sulfurous", means: "struck match at trace level" },
  { tag: "aldehydic", means: "soapy-fatty sparkle" },
  { tag: "green-sap", means: "broken living tissue" },
  { tag: "smoky", means: "combustion products" },
  { tag: "animalic", means: "warm-blooded" },
  { tag: "dusty", means: "settled, still air" }
];

const TASTE = [
  { tag: "sour", means: "acetic or lactic bite" },
  { tag: "salty", means: "brine" },
  { tag: "umami", means: "savoury, broth-like" },
  { tag: "pungent", means: "trigeminal sting" },
  { tag: "astringent", means: "drying tannin" },
  { tag: "effervescent", means: "carbonation" }
];

const STATES = [
  { tag: "raw" }, { tag: "fresh" }, { tag: "dried" },
  { tag: "cured" }, { tag: "aged" }, { tag: "oxidized" },
  { tag: "fermented" }, { tag: "distilled" }, { tag: "cooked" },
  { tag: "roasted" }, { tag: "burnt" }, { tag: "refined" },
  { tag: "synthetic" }, { tag: "mineral" }, { tag: "living" }
];

const SCENES = [
  { tag: "forest" }, { tag: "garden" }, { tag: "orchard" },
  { tag: "meadow" }, { tag: "cellar" }, { tag: "bakery" },
  { tag: "kitchen" }, { tag: "dairy" }, { tag: "bar" },
  { tag: "bedroom" }, { tag: "bathroom" }, { tag: "library" },
  { tag: "church" }, { tag: "laboratory" }, { tag: "workshop" },
  { tag: "garage" }, { tag: "harbour" }, { tag: "ocean" },
  { tag: "beach" }, { tag: "mountain" }, { tag: "desert" },
  { tag: "rain" }, { tag: "storm" }, { tag: "snow" },
  { tag: "summer" }, { tag: "winter" }, { tag: "autumn" },
  { tag: "spring" }, { tag: "night" }, { tag: "dawn" },
  { tag: "dusk" }, { tag: "market" }, { tag: "attic" },
  { tag: "tannery" }, { tag: "farmyard" }, { tag: "road" }
];

const EFFECTS = [
  { tag: "refreshing", x: -0.9, y: -0.1 },
  { tag: "animating", x: -0.7, y: -0.65 },
  { tag: "modern", x: -0.55, y: -0.3 },
  { tag: "austere", x: -0.3, y: -0.55 },
  { tag: "clinical", x: -0.65, y: -0.15 },
  { tag: "meditative", x: -0.15, y: 0.55 },
  { tag: "wild", x: 0.2, y: -0.8 },
  { tag: "melancholic", x: 0.15, y: 0.45 },
  { tag: "nostalgic", x: 0.3, y: 0.6 },
  { tag: "mysterious", x: 0.35, y: 0.05 },
  { tag: "comforting", x: 0.25, y: 0.85 },
  { tag: "sacred", x: -0.05, y: 0.35 },
  { tag: "luxurious", x: 0.55, y: 0.35 },
  { tag: "seductive", x: 0.9, y: 0.3 }
];

const FAMILIES = [
  {
    id: "floral",
    name: "Floral",
    description: "Petals in every register, entered from cold soapy air and leaving through indole into the edible.",
    seamIn: "aldehydic → muguet, the No. 5 hand-off",
    hue: 352, chroma: 0.145, colorAssociation: [{ color: "pink", weight: 0.8 }, { color: "white", weight: 0.6 }, { color: "magenta", weight: 0.4 }],
    subs: [
      {
        ref: "floral:0",
        name: "Muguet",
        note: "lily of the valley: green, watery, unextractable",
        materials: ["hydroxycitronellal", "bourgeonal", "cyclamen aldehyde", "Florol"],
        objectSmells: [], scores: [-2, -1, 2, 0, 1, -1, 1, 2, -1, -2],
        state: ["living"], qualia: ["gauzy"], taste: [], scenes: ["garden", "spring"], effects: ["refreshing", "modern"], colorAssociation: [{ color: "white", weight: 0.8 }, { color: "green", weight: 0.4 }]
      },
      {
        ref: "floral:1",
        name: "Rosy",
        note: "the whole rose — honeyed, green, faintly metallic",
        materials: ["rose otto", "rose absolute", "geraniol", "citronellol", "rose oxide"],
        objectSmells: [], scores: [0, 1, 1, 1, 0, -2, 2, 1, 1, -1],
        state: ["fresh"], qualia: ["metallic"], taste: [], scenes: ["garden"], effects: ["luxurious"], colorAssociation: [{ color: "pink", weight: 0.9 }, { color: "red", weight: 0.5 }]
      },
      {
        ref: "floral:2",
        name: "Violetty / Orris",
        note: "cold powdery rhizome, the most expensive smell in perfumery",
        materials: ["orris butter", "iris", "violet absolute", "alpha-ionone", "methyl ionone"],
        objectSmells: [], scores: [1, -2, -2, 0, 0, 1, -2, -1, 2, -2],
        state: ["aged"], qualia: ["chalky", "metallic"], taste: [], scenes: ["attic"], effects: ["nostalgic", "melancholic"], colorAssociation: [{ color: "violet", weight: 0.9 }, { color: "grey", weight: 0.4 }]
      },
      {
        ref: "floral:3",
        name: "Jasmine / Indolic",
        note: "fruity-animal white flower at full volume",
        materials: ["jasmine absolute", "hedione", "benzyl acetate", "indole"],
        objectSmells: [], scores: [2, 2, 1, 2, -1, -3, 3, 0, 2, 1],
        state: ["fresh"], qualia: ["indolic"], taste: [], scenes: ["night", "garden"], effects: ["seductive"], colorAssociation: [{ color: "white", weight: 0.7 }, { color: "yellow", weight: 0.5 }]
      },
      {
        ref: "floral:4",
        name: "Tuberose",
        note: "narcotic, camphorous, almost rubbery",
        materials: ["tuberose absolute", "methyl benzoate"],
        objectSmells: ["tuberose accord"], scores: [3, 2, 1, 2, -1, -2, 3, -1, 2, 1],
        state: ["fresh"], qualia: ["indolic", "camphorous"], taste: [], scenes: ["night"], effects: ["seductive"], colorAssociation: [{ color: "white", weight: 0.8 }, { color: "green", weight: 0.3 }]
      },
      {
        ref: "floral:5",
        name: "Orange Blossom",
        note: "honeyed neroli-adjacent flower with a green bitter edge",
        materials: ["orange blossom absolute", "neroli", "methyl anthranilate"],
        objectSmells: [], scores: [1, 1, 1, 2, 0, -2, 2, 1, 1, -1],
        state: ["fresh"], qualia: ["indolic"], taste: [], scenes: ["garden", "spring"], effects: ["luxurious"], colorAssociation: [{ color: "white", weight: 0.8 }, { color: "orange", weight: 0.3 }]
      },
      {
        ref: "floral:6",
        name: "Ylang",
        note: "banana-custard flower, creamy and spiced",
        materials: ["ylang-ylang extra", "benzyl salicylate", "cresyl acetate"],
        objectSmells: [], scores: [2, 2, 0, 2, -1, -2, 2, 0, 1, 1],
        state: ["fresh"], qualia: ["indolic", "oily"], taste: [], scenes: ["summer"], effects: ["seductive"], colorAssociation: [{ color: "yellow", weight: 0.7 }, { color: "cream", weight: 0.5 }]
      },
      {
        ref: "floral:7",
        name: "Mimosic / Cassie",
        note: "honeyed yellow pollen, dusty and gentle",
        materials: ["mimosa absolute", "cassie absolute", "wattle", "acacia"],
        objectSmells: [], scores: [0, 1, -1, 1, -2, -1, 0, 1, 0, -1],
        state: ["dried"], qualia: ["waxy", "dusty"], taste: [], scenes: ["spring"], effects: ["nostalgic"], colorAssociation: [{ color: "yellow", weight: 0.9 }, { color: "gold", weight: 0.4 }]
      },
      {
        ref: "floral:8",
        name: "Powdery Floral",
        note: "face powder and warm skin — flowers blurred",
        materials: ["heliotropin", "ionones", "ambrette", "orris concrete"],
        objectSmells: [], scores: [1, 0, -2, 2, -3, -2, -2, -1, 2, -2],
        state: ["refined"], qualia: ["chalky"], taste: [], scenes: ["bedroom"], effects: ["comforting"], colorAssociation: [{ color: "pink", weight: 0.6 }, { color: "beige", weight: 0.6 }]
      },
      {
        ref: "floral:9",
        name: "Honeyed Floral",
        note: "linden and osmanthus: nectar, leather, apricot",
        materials: ["linden blossom", "osmanthus absolute", "broom absolute", "phenylacetaldehyde"],
        objectSmells: [], scores: [1, 2, 0, 3, -1, -1, 1, 0, 1, 1],
        state: ["fresh"], qualia: ["waxy"], taste: [], scenes: ["meadow", "summer"], effects: ["nostalgic"], colorAssociation: [{ color: "gold", weight: 0.7 }, { color: "amber", weight: 0.5 }, { color: "coral", weight: 0.4 }]
      }
    ]
  },
  {
    id: "lactonic",
    name: "Lactonic / Creamy",
    description: "Fat, milk and coconut. Its own family because lactones are a texture before they are a flavour.",
    seamIn: "ylang custard → milk: the same fat, minus the flower",
    hue: 80, chroma: 0.085, colorAssociation: [{ color: "cream", weight: 0.9 }, { color: "ivory", weight: 0.6 }, { color: "white", weight: 0.4 }],
    subs: [
      {
        ref: "lactonic:0",
        name: "Milky",
        note: "warm milk skin, faintly sweet",
        materials: ["milk lactone", "lactone C-14", "delta-decalactone"],
        objectSmells: [], scores: [2, 1, 0, 2, -3, -3, 0, 0, 1, -1],
        state: ["raw"], qualia: ["milky"], taste: [], scenes: ["dairy", "kitchen"], effects: ["comforting"], colorAssociation: [{ color: "cream", weight: 0.9 }, { color: "ivory", weight: 0.6 }, { color: "white", weight: 0.4 }]
      },
      {
        ref: "lactonic:1",
        name: "Buttery",
        note: "diacetyl and cultured fat, on the edge of turning",
        materials: ["diacetyl", "butyric ester"],
        objectSmells: ["butter accord"], scores: [2, 1, 0, 1, -2, -3, 1, -1, 0, 1],
        state: ["raw"], qualia: ["oily", "milky"], taste: [], scenes: ["bakery", "kitchen"], effects: ["comforting"], colorAssociation: [{ color: "cream", weight: 0.9 }, { color: "ivory", weight: 0.6 }, { color: "white", weight: 0.4 }]
      },
      {
        ref: "lactonic:2",
        name: "Coconut",
        note: "sun-hot pulp and suntan oil",
        materials: ["coconut lactone", "gamma-nonalactone", "massoia lactone"],
        objectSmells: [], scores: [2, 2, 0, 3, -2, -3, 1, 1, 1, -1],
        state: ["raw"], qualia: ["oily", "milky"], taste: [], scenes: ["beach", "summer"], effects: ["comforting"], colorAssociation: [{ color: "white", weight: 0.7 }, { color: "brown", weight: 0.3 }]
      },
      {
        ref: "lactonic:3",
        name: "Stone-fruit Lactone",
        note: "peach skin and apricot flesh — the bridge from fruit to flower",
        materials: ["peach lactone", "gamma-undecalactone", "apricot lactone"],
        objectSmells: [], scores: [1, 1, 2, 2, -2, -2, 1, 1, 1, -1],
        state: ["raw"], qualia: ["milky"], taste: [], scenes: ["orchard", "summer"], effects: ["comforting"], colorAssociation: [{ color: "coral", weight: 0.7 }, { color: "gold", weight: 0.4 }]
      },
      {
        ref: "lactonic:4",
        name: "Custard",
        note: "cooked egg, cream and vanilla-adjacent sweetness",
        materials: ["ethyl maltol"],
        objectSmells: ["custard accord", "creamy base"], scores: [2, 2, 0, 3, -3, -3, 1, 0, 1, 0],
        state: ["cooked"], qualia: ["milky"], taste: [], scenes: ["bakery"], effects: ["comforting"], colorAssociation: [{ color: "cream", weight: 0.9 }, { color: "ivory", weight: 0.6 }, { color: "white", weight: 0.4 }]
      }
    ]
  },
  {
    id: "sweet",
    name: "Sweet / Gourmand",
    description: "Sugar, syrup and comb — comfort rendered as smell, and the easiest family to overdo.",
    seamIn: "custard → vanilla: the same dessert, one ingredient later",
    hue: 66, chroma: 0.125, colorAssociation: [{ color: "gold", weight: 0.7 }, { color: "amber", weight: 0.6 }, { color: "brown", weight: 0.4 }],
    subs: [
      {
        ref: "sweet:0",
        name: "Vanilla",
        note: "warm, creamy, universally liked",
        materials: ["vanillin", "ethyl vanillin", "vanilla absolute", "vanitrope"],
        objectSmells: [], scores: [2, 2, -1, 3, -2, -2, 1, -1, 2, -1],
        state: ["cured"], qualia: [], taste: [], scenes: ["bakery", "bedroom"], effects: ["comforting"], colorAssociation: [{ color: "gold", weight: 0.7 }, { color: "amber", weight: 0.6 }, { color: "brown", weight: 0.4 }]
      },
      {
        ref: "sweet:1",
        name: "Caramel",
        note: "cooked sugar, buttery and dense",
        materials: ["furaneol", "maltol"],
        objectSmells: ["caramel accord"], scores: [2, 3, -1, 3, 0, -1, 2, 1, 1, 0],
        state: ["cooked"], qualia: ["sticky"], taste: [], scenes: ["kitchen"], effects: ["nostalgic"], colorAssociation: [{ color: "gold", weight: 0.7 }, { color: "amber", weight: 0.6 }, { color: "brown", weight: 0.4 }]
      },
      {
        ref: "sweet:2",
        name: "Burnt Sugar",
        note: "the moment after caramel, bitter at the edge",
        materials: ["cyclotene", "caramel furanone"],
        objectSmells: ["burnt sugar accord"], scores: [2, 3, -2, 2, 1, 0, 2, -1, 1, 0],
        state: ["burnt"], qualia: ["sticky"], taste: [], scenes: ["kitchen"], effects: ["nostalgic"], colorAssociation: [{ color: "gold", weight: 0.7 }, { color: "amber", weight: 0.6 }, { color: "brown", weight: 0.4 }]
      },
      {
        ref: "sweet:3",
        name: "Honey",
        note: "comb and pollen with a urinous edge",
        materials: ["honey absolute", "beeswax absolute", "phenylacetic acid"],
        objectSmells: [], scores: [2, 2, -1, 3, -1, 0, 1, 0, 2, 1],
        state: ["raw"], qualia: ["waxy", "sticky", "animalic"], taste: [], scenes: ["farmyard", "summer"], effects: ["seductive"], colorAssociation: [{ color: "gold", weight: 0.9 }, { color: "amber", weight: 0.6 }]
      },
      {
        ref: "sweet:4",
        name: "Praline / Nutty",
        note: "toasted hazelnut and sesame, dry and oily",
        materials: ["hazelnut", "pistachio", "sesame"],
        objectSmells: ["praline accord"], scores: [2, 2, -2, 2, 0, 1, 0, -1, 1, 0],
        state: ["roasted"], qualia: ["oily"], taste: [], scenes: ["bakery"], effects: ["comforting"], colorAssociation: [{ color: "brown", weight: 0.7 }, { color: "tan", weight: 0.5 }]
      },
      {
        ref: "sweet:5",
        name: "Marshmallow",
        note: "sugar held in air — light, powdery, almost floral",
        materials: ["ethyl maltol", "vanillin"],
        objectSmells: ["marshmallow accord"], scores: [1, 1, -2, 3, -3, -3, 1, 1, 0, -1],
        state: ["cooked"], qualia: ["chalky"], taste: [], scenes: ["kitchen"], effects: ["comforting"], colorAssociation: [{ color: "white", weight: 0.8 }, { color: "pink", weight: 0.5 }]
      },
      {
        ref: "sweet:6",
        name: "Cotton Candy",
        note: "spun sugar, thin and loud",
        materials: ["ethyl maltol", "furaneol"],
        objectSmells: ["cotton candy accord"], scores: [1, 2, -1, 3, 0, -2, 2, 2, 0, -1],
        state: ["cooked"], qualia: [], taste: [], scenes: ["summer", "market"], effects: ["nostalgic"], colorAssociation: [{ color: "pink", weight: 0.8 }, { color: "white", weight: 0.4 }]
      },
      {
        ref: "sweet:7",
        name: "Maple / Molasses",
        note: "dark syrup, faintly smoky, mineral underneath",
        materials: ["molasses", "sotolon"],
        objectSmells: ["maple accord"], scores: [3, 2, 0, 3, 0, 0, 1, -2, 2, 1],
        state: ["cooked"], qualia: ["sticky"], taste: [], scenes: ["kitchen"], effects: ["comforting"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "black", weight: 0.3 }]
      },
      {
        ref: "sweet:8",
        name: "Pastry",
        note: "butter, flour and sugar under heat",
        materials: ["baked dough"],
        objectSmells: ["pastry accord", "butter accord"], scores: [2, 2, -1, 2, -2, 0, 1, 0, 1, 0],
        state: ["cooked"], qualia: ["oily"], taste: [], scenes: ["bakery"], effects: ["comforting"], colorAssociation: [{ color: "gold", weight: 0.6 }, { color: "tan", weight: 0.5 }]
      }
    ]
  },
  {
    id: "fermented",
    name: "Fermented",
    description: "Where sugar turns. Yeast, lees, culture and rind — a family, not an accident.",
    seamIn: "pastry → dough: the same flour before the oven",
    hue: 88, chroma: 0.05, colorAssociation: [{ color: "beige", weight: 0.7 }, { color: "olive", weight: 0.4 }, { color: "grey", weight: 0.3 }],
    subs: [
      {
        ref: "fermented:0",
        name: "Bread / Dough",
        note: "warm yeast and proving dough",
        materials: [],
        objectSmells: ["yeast accord", "sourdough accord", "bread accord"], scores: [1, 1, 0, 1, -2, 1, 0, -1, 0, 1],
        state: ["fermented"], qualia: [], taste: [], scenes: ["bakery", "kitchen"], effects: ["comforting", "nostalgic"], colorAssociation: [{ color: "beige", weight: 0.7 }, { color: "olive", weight: 0.4 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "fermented:1",
        name: "Yeast",
        note: "the culture itself: sour, faintly sulfurous",
        materials: ["yeast extract", "sulfurol"],
        objectSmells: ["brewer's yeast accord"], scores: [1, 0, 1, 0, 0, 1, 0, -1, 0, 2],
        state: ["fermented"], qualia: ["sulfurous"], taste: ["umami"], scenes: ["cellar"], effects: ["wild"], colorAssociation: [{ color: "beige", weight: 0.7 }, { color: "olive", weight: 0.4 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "fermented:2",
        name: "Wine Lees",
        note: "must and sediment — sharp, cold, alive",
        materials: ["grape must"],
        objectSmells: ["wine lees accord", "champagne accord"], scores: [0, -1, 2, 0, 2, 1, 1, -1, 0, 2],
        state: ["fermented"], qualia: ["fizzy"], taste: ["sour"], scenes: ["cellar"], effects: ["wild"], colorAssociation: [{ color: "beige", weight: 0.7 }, { color: "olive", weight: 0.4 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "fermented:3",
        name: "Malt / Beer",
        note: "cereal sweetness gone slightly sour",
        materials: ["hops"],
        objectSmells: ["malt accord", "beer accord"], scores: [1, 1, 1, 1, 0, 1, 1, -1, 0, 1],
        state: ["fermented"], qualia: [], taste: ["umami"], scenes: ["bar", "cellar"], effects: ["nostalgic"], colorAssociation: [{ color: "beige", weight: 0.7 }, { color: "olive", weight: 0.4 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "fermented:4",
        name: "Cultured Dairy",
        note: "yogurt and kefir — butyric, live, on the edge",
        materials: ["butyric acid"],
        objectSmells: ["yogurt accord", "kefir accord"], scores: [2, 0, 1, 0, 1, 0, 1, -1, 1, 2],
        state: ["fermented"], qualia: ["milky"], taste: ["sour"], scenes: ["dairy", "kitchen"], effects: ["wild"], colorAssociation: [{ color: "beige", weight: 0.7 }, { color: "olive", weight: 0.4 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "fermented:5",
        name: "Cheese Rind",
        note: "washed rind and mould bloom",
        materials: ["isovaleric acid"],
        objectSmells: ["cheese accord", "penicillium accord"], scores: [3, 1, 0, 0, 1, 2, 2, -2, 2, 3],
        state: ["fermented"], qualia: ["animalic"], taste: ["umami"], scenes: ["cellar"], effects: ["wild"], colorAssociation: [{ color: "beige", weight: 0.7 }, { color: "olive", weight: 0.4 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "fermented:6",
        name: "Vinegar / Acetic",
        note: "volatile sour, cleansing and aggressive",
        materials: ["acetic acid", "ethyl acetate"],
        objectSmells: ["balsamic vinegar accord"], scores: [-1, 0, 1, -1, 3, 0, 2, 0, -2, 1],
        state: ["oxidized"], qualia: [], taste: ["sour"], scenes: ["kitchen"], effects: ["clinical"], colorAssociation: [{ color: "beige", weight: 0.7 }, { color: "olive", weight: 0.4 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "fermented:7",
        name: "Fermented Fruit",
        note: "overripe flesh, alcohol beginning",
        materials: ["ethyl butyrate", "banana ester"],
        objectSmells: ["overripe fruit accord"], scores: [1, 2, 2, 3, 0, -1, 2, 0, 0, 2],
        state: ["fermented"], qualia: [], taste: ["sour"], scenes: ["orchard", "summer"], effects: ["wild"], colorAssociation: [{ color: "yellow", weight: 0.5 }, { color: "brown", weight: 0.4 }]
      },
      {
        ref: "fermented:8",
        name: "Soy / Miso",
        note: "dark savoury ferment, salt and depth",
        materials: ["sotolon"],
        objectSmells: ["soy accord", "miso accord"], scores: [3, 1, 0, 1, 0, 1, 1, -2, 2, 2],
        state: ["fermented"], qualia: [], taste: ["umami", "salty"], scenes: ["kitchen"], effects: ["mysterious"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "black", weight: 0.4 }]
      }
    ]
  },
  {
    id: "alcoholic",
    name: "Alcoholic / Vinous",
    description: "Barrel and glass — fermentation aged into something darker and slower.",
    seamIn: "lees → wine: the same sugar, one barrel later",
    hue: 8, chroma: 0.09, colorAssociation: [{ color: "red", weight: 0.7 }, { color: "brown", weight: 0.5 }, { color: "gold", weight: 0.3 }],
    subs: [
      {
        ref: "alcoholic:0",
        name: "Wine",
        note: "grape skin, tannin and oak",
        materials: ["grape skin"],
        objectSmells: ["wine accord", "tannin accord"], scores: [1, 0, 1, 1, 1, -1, 0, -2, 1, 1],
        state: ["aged"], qualia: [], taste: ["astringent"], scenes: ["cellar", "bar"], effects: ["luxurious", "mysterious"], colorAssociation: [{ color: "red", weight: 0.7 }, { color: "brown", weight: 0.5 }, { color: "gold", weight: 0.3 }]
      },
      {
        ref: "alcoholic:1",
        name: "Champagne",
        note: "cold mineral fizz over bread",
        materials: [],
        objectSmells: ["champagne accord", "fizz accord", "chalk note"], scores: [-1, -2, 2, 1, 2, 0, 2, 1, -1, 0],
        state: ["fermented"], qualia: ["fizzy", "chalky"], taste: ["effervescent"], scenes: ["bar", "night"], effects: ["luxurious"], colorAssociation: [{ color: "gold", weight: 0.5 }, { color: "white", weight: 0.5 }]
      },
      {
        ref: "alcoholic:2",
        name: "Cognac / Brandy",
        note: "raisined, oily, hot in the throat",
        materials: ["cognac oil"],
        objectSmells: ["brandy accord", "raisin note"], scores: [2, 3, 0, 2, 1, -1, 2, -2, 1, 1],
        state: ["aged"], qualia: ["oily"], taste: [], scenes: ["cellar", "winter"], effects: ["seductive"], colorAssociation: [{ color: "amber", weight: 0.8 }, { color: "brown", weight: 0.5 }]
      },
      {
        ref: "alcoholic:3",
        name: "Whisky / Bourbon",
        note: "barrel lactone, vanilla and char",
        materials: ["whisky lactone", "charred oak"],
        objectSmells: ["bourbon accord"], scores: [2, 2, 0, 2, 0, -1, 1, -2, 2, 1],
        state: ["aged"], qualia: ["oily", "smoky"], taste: [], scenes: ["bar", "winter"], effects: ["seductive"], colorAssociation: [{ color: "amber", weight: 0.8 }, { color: "brown", weight: 0.6 }]
      },
      {
        ref: "alcoholic:4",
        name: "Rum",
        note: "molasses heat and tropical funk",
        materials: ["molasses", "ethyl butyrate"],
        objectSmells: ["rum accord"], scores: [2, 3, 0, 3, 0, -1, 1, -1, 1, 2],
        state: ["aged"], qualia: ["sticky"], taste: [], scenes: ["bar", "summer"], effects: ["seductive"], colorAssociation: [{ color: "brown", weight: 0.7 }, { color: "amber", weight: 0.5 }]
      },
      {
        ref: "alcoholic:5",
        name: "Gin / Botanical Spirit",
        note: "juniper and coriander in cold alcohol",
        materials: ["juniper", "coriander seed"],
        objectSmells: ["gin accord"], scores: [-1, -1, 1, 0, 3, 0, 2, 1, -2, -1],
        state: ["distilled"], qualia: ["terpenic"], taste: [], scenes: ["bar"], effects: ["animating"], colorAssociation: [{ color: "transparent", weight: 0.7 }, { color: "green", weight: 0.4 }]
      }
    ]
  },
  {
    id: "roasted",
    name: "Roasted / Burnt",
    description: "Pyrogenic. Maillard through to combustion — the bridge from barrel to hide.",
    seamIn: "charred oak → roasted bean: the first application of real heat",
    hue: 42, chroma: 0.07, colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "black", weight: 0.6 }, { color: "grey", weight: 0.3 }],
    subs: [
      {
        ref: "roasted:0",
        name: "Coffee",
        note: "roasted bean: rough, bitter, instantly recognisable",
        materials: ["coffee absolute"],
        objectSmells: ["roasted bean accord", "espresso accord"], scores: [2, 2, -2, 0, 1, 2, 1, -2, 1, 0],
        state: ["roasted"], qualia: [], taste: [], scenes: ["kitchen", "dawn"], effects: ["animating", "modern"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "black", weight: 0.6 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "roasted:1",
        name: "Cocoa",
        note: "dry bitter cocoa, dusty rather than sweet",
        materials: ["cocoa absolute", "cacao nib"],
        objectSmells: ["dark chocolate accord"], scores: [2, 1, -3, 1, 0, 2, 0, -2, 1, 0],
        state: ["roasted"], qualia: ["chalky"], taste: [], scenes: ["kitchen"], effects: ["mysterious", "comforting"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "black", weight: 0.6 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "roasted:2",
        name: "Toast / Roasted Grain",
        note: "cereal browned to the edge of burning",
        materials: ["bread crust", "pyrazines"],
        objectSmells: ["toasted grain accord"], scores: [2, 2, -3, 1, 0, 2, 1, -1, 1, 0],
        state: ["roasted"], qualia: [], taste: [], scenes: ["bakery", "kitchen"], effects: ["comforting"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "black", weight: 0.6 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "roasted:3",
        name: "Roasted Nut",
        note: "oil brought out by heat",
        materials: ["roasted hazelnut", "roasted sesame", "filbert pyrazine"],
        objectSmells: [], scores: [2, 2, -2, 1, 0, 1, 0, -1, 1, 0],
        state: ["roasted"], qualia: ["oily"], taste: [], scenes: ["kitchen"], effects: ["comforting"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "black", weight: 0.6 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "roasted:4",
        name: "Smoke",
        note: "wood smoke carried on air",
        materials: ["guaiacol", "liquid smoke"],
        objectSmells: ["smoked wood accord"], scores: [2, 3, -3, -1, 2, 2, 3, -2, 2, 1],
        state: ["burnt"], qualia: ["smoky", "phenolic"], taste: [], scenes: ["forest", "winter"], effects: ["wild", "mysterious"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "black", weight: 0.6 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "roasted:5",
        name: "Ash / Soot",
        note: "cold hearth, mineral and dead",
        materials: [],
        objectSmells: ["ash accord", "soot note", "cold hearth accord"], scores: [2, -1, -3, -2, 1, 3, 0, -3, 2, 1],
        state: ["burnt"], qualia: ["sooty", "chalky"], taste: [], scenes: ["cellar", "winter"], effects: ["melancholic", "austere"], colorAssociation: [{ color: "grey", weight: 0.8 }, { color: "black", weight: 0.6 }]
      },
      {
        ref: "roasted:6",
        name: "Charred Wood",
        note: "the surface of burnt timber",
        materials: ["charred cedar", "birch tar", "cade oil"],
        objectSmells: [], scores: [3, 3, -3, -1, 2, 3, 2, -3, 3, 1],
        state: ["burnt"], qualia: ["phenolic", "sooty"], taste: [], scenes: ["workshop"], effects: ["wild"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "black", weight: 0.6 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "roasted:7",
        name: "Tar / Phenolic",
        note: "road tar, creosote, medicine",
        materials: ["birch tar", "cresol"],
        objectSmells: ["creosote accord"], scores: [3, 3, -3, -1, 3, 3, 2, -3, 3, 2],
        state: ["burnt"], qualia: ["phenolic"], taste: [], scenes: ["road", "harbour"], effects: ["wild", "mysterious"], colorAssociation: [{ color: "black", weight: 0.9 }]
      }
    ]
  },
  {
    id: "animalic",
    name: "Animalic",
    description: "Musk, leather, skin and fur — the warm-blooded end, and the reason a fragrance smells like a person.",
    seamIn: "tar → hide: birch tar is literally the material both sides are built on",
    hue: 340, chroma: 0.05, colorAssociation: [{ color: "brown", weight: 0.6 }, { color: "grey", weight: 0.4 }, { color: "red", weight: 0.3 }],
    subs: [
      {
        ref: "animalic:0",
        name: "Musky",
        note: "soft, round, skin-close: the most used and least noticed materials there are",
        materials: ["galaxolide", "habanolide", "muscone", "ambrette seed"],
        objectSmells: [], scores: [2, 1, -1, 1, -3, -2, -3, -1, 3, 0],
        state: ["synthetic"], qualia: ["gauzy"], taste: [], scenes: ["bedroom"], effects: ["seductive", "comforting"], colorAssociation: [{ color: "brown", weight: 0.6 }, { color: "grey", weight: 0.4 }, { color: "red", weight: 0.3 }]
      },
      {
        ref: "animalic:1",
        name: "Skin",
        note: "warm skin and clean laundry — barely a smell, impossible to remove",
        materials: ["cashmeran", "Cetalox"],
        objectSmells: ["skin musk accord"], scores: [2, 1, -1, 1, -2, -1, -1, 0, 3, -1],
        state: ["synthetic"], qualia: ["saline", "gauzy"], taste: [], scenes: ["bedroom"], effects: ["comforting", "modern"], colorAssociation: [{ color: "brown", weight: 0.6 }, { color: "grey", weight: 0.4 }, { color: "red", weight: 0.3 }]
      },
      {
        ref: "animalic:2",
        name: "Sweaty / Cuminic",
        note: "the human note perfumery keeps flirting with",
        materials: ["cumin", "isovaleric acid"],
        objectSmells: ["sweat accord"], scores: [2, 3, 1, -1, 1, 2, 1, -1, 1, 3],
        state: ["raw"], qualia: ["animalic"], taste: [], scenes: ["summer"], effects: ["wild"], colorAssociation: [{ color: "brown", weight: 0.6 }, { color: "grey", weight: 0.4 }, { color: "red", weight: 0.3 }]
      },
      {
        ref: "animalic:3",
        name: "Leathery",
        note: "birch tar and quinoline — tannery, saddle, smoke-cured hide",
        materials: ["isobutyl quinoline", "styrax"],
        objectSmells: ["leather accord"], scores: [3, 2, -3, -1, 2, 3, 1, -3, 3, 1],
        state: ["cured"], qualia: ["phenolic"], taste: [], scenes: ["tannery", "workshop"], effects: ["seductive", "austere"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "black", weight: 0.5 }]
      },
      {
        ref: "animalic:4",
        name: "Suede",
        note: "leather with the smoke taken out — soft, powdery, blind",
        materials: ["safraleine", "ionone leather"],
        objectSmells: ["suede accord"], scores: [2, 1, -2, 1, -2, -1, 0, -1, 2, 0],
        state: ["cured"], qualia: ["chalky"], taste: [], scenes: ["bedroom"], effects: ["luxurious"], colorAssociation: [{ color: "tan", weight: 0.8 }, { color: "beige", weight: 0.5 }]
      },
      {
        ref: "animalic:5",
        name: "Fur / Hairy",
        note: "costus and scalp: unwashed warmth",
        materials: ["costus", "hyraceum"],
        objectSmells: ["hair accord"], scores: [3, 3, -1, 0, 1, 3, 1, -2, 3, 3],
        state: ["raw"], qualia: ["animalic"], taste: [], scenes: ["attic"], effects: ["wild"], colorAssociation: [{ color: "brown", weight: 0.6 }, { color: "grey", weight: 0.4 }, { color: "red", weight: 0.3 }]
      },
      {
        ref: "animalic:6",
        name: "Fecal / Indolic",
        note: "the smell flowers and animals secretly share",
        materials: ["indole", "skatole", "para-cresol"],
        objectSmells: [], scores: [3, 3, 0, 1, 0, 2, 2, -2, 3, 3],
        state: ["raw"], qualia: ["indolic", "animalic"], taste: [], scenes: ["farmyard"], effects: ["wild", "seductive"], colorAssociation: [{ color: "brown", weight: 0.6 }, { color: "grey", weight: 0.4 }, { color: "red", weight: 0.3 }]
      },
      {
        ref: "animalic:7",
        name: "Civet-like",
        note: "hot, sweet, urinous, floral at dilution",
        materials: ["civettone"],
        objectSmells: ["civet accord", "civetone base"], scores: [3, 3, 0, 1, 0, 2, 2, -2, 3, 3],
        state: ["raw"], qualia: ["animalic"], taste: [], scenes: ["night"], effects: ["seductive", "wild"], colorAssociation: [{ color: "brown", weight: 0.6 }, { color: "grey", weight: 0.4 }, { color: "red", weight: 0.3 }]
      },
      {
        ref: "animalic:8",
        name: "Castoreum-like",
        note: "birch-tar animal: leather, smoke and salt",
        materials: ["castoreum absolute", "birch tar"],
        objectSmells: ["castoreum accord"], scores: [3, 2, -2, 0, 1, 3, 1, -3, 3, 2],
        state: ["cured"], qualia: ["phenolic", "animalic"], taste: [], scenes: ["tannery"], effects: ["mysterious"], colorAssociation: [{ color: "brown", weight: 0.6 }, { color: "grey", weight: 0.4 }, { color: "red", weight: 0.3 }]
      },
      {
        ref: "animalic:9",
        name: "Ambergris",
        note: "salt, skin and old paper — the animal that behaves like a mineral",
        materials: ["ambergris tincture", "ambroxan", "Cetalox", "ambrinol"],
        objectSmells: [], scores: [2, 1, -1, 1, -2, 0, 2, 0, 3, 0],
        state: ["aged"], qualia: ["saline", "gauzy"], taste: [], scenes: ["ocean", "beach"], effects: ["luxurious", "mysterious"], colorAssociation: [{ color: "grey", weight: 0.7 }, { color: "ivory", weight: 0.4 }]
      }
    ]
  },
  {
    id: "resinous",
    name: "Resinous / Balsamic",
    description: "Gum, balsam, hay and incense — the golden centre of gravity, and where sweetness gets a skeleton.",
    seamIn: "ambergris → labdanum: the two halves of the word 'amber'",
    hue: 64, chroma: 0.14, colorAssociation: [{ color: "amber", weight: 0.9 }, { color: "gold", weight: 0.6 }, { color: "brown", weight: 0.5 }],
    subs: [
      {
        ref: "resinous:0",
        name: "Frankincense",
        note: "dry, lemony, sacred smoke before it burns",
        materials: ["frankincense", "olibanum resinoid"],
        objectSmells: ["incense accord"], scores: [1, 1, -2, 0, 1, 1, 2, 1, 2, -1],
        state: ["raw"], qualia: ["terpenic"], taste: [], scenes: ["church", "mountain"], effects: ["sacred", "meditative"], colorAssociation: [{ color: "gold", weight: 0.6 }, { color: "white", weight: 0.4 }]
      },
      {
        ref: "resinous:1",
        name: "Myrrh",
        note: "bitter, medicinal, mushroom-adjacent resin",
        materials: ["myrrh", "opoponax", "myrrh resinoid"],
        objectSmells: [], scores: [2, 1, -2, 0, 0, 2, 0, -2, 2, 0],
        state: ["raw"], qualia: [], taste: [], scenes: ["church"], effects: ["sacred", "mysterious"], colorAssociation: [{ color: "brown", weight: 0.7 }]
      },
      {
        ref: "resinous:2",
        name: "Elemi",
        note: "fresh peppery resin, almost citrus",
        materials: ["elemi", "elemicin", "elemi resinoid"],
        objectSmells: [], scores: [0, 1, -1, 0, 2, 1, 2, 1, 1, -1],
        state: ["raw"], qualia: ["terpenic"], taste: [], scenes: ["workshop"], effects: ["animating"], colorAssociation: [{ color: "amber", weight: 0.9 }, { color: "gold", weight: 0.6 }, { color: "brown", weight: 0.5 }]
      },
      {
        ref: "resinous:3",
        name: "Labdanum",
        note: "the smell of a censer going cold: honeyed, leathery, vast",
        materials: ["labdanum", "cistus", "labdanum absolute"],
        objectSmells: [], scores: [3, 2, -3, 1, 0, 2, 1, -2, 3, 1],
        state: ["raw"], qualia: ["sticky", "animalic"], taste: [], scenes: ["church", "attic"], effects: ["mysterious", "luxurious"], colorAssociation: [{ color: "brown", weight: 0.7 }, { color: "amber", weight: 0.7 }]
      },
      {
        ref: "resinous:4",
        name: "Benzoin / Tolu",
        note: "sweet, sticky, vanilla-adjacent",
        materials: ["benzoin", "tolu balsam", "peru balsam"],
        objectSmells: [], scores: [3, 2, -1, 3, -2, -1, 0, -1, 3, 0],
        state: ["raw"], qualia: ["sticky"], taste: [], scenes: ["church", "bedroom"], effects: ["comforting", "luxurious"], colorAssociation: [{ color: "amber", weight: 0.9 }, { color: "gold", weight: 0.6 }, { color: "brown", weight: 0.5 }]
      },
      {
        ref: "resinous:5",
        name: "Styrax",
        note: "balsam with smoke in it — the leather resin",
        materials: ["styrax", "styrax resinoid", "cinnamic alcohol"],
        objectSmells: [], scores: [3, 2, -2, 1, 1, 2, 1, -2, 3, 1],
        state: ["raw"], qualia: ["phenolic", "sticky"], taste: [], scenes: ["tannery"], effects: ["mysterious"], colorAssociation: [{ color: "amber", weight: 0.9 }, { color: "gold", weight: 0.6 }, { color: "brown", weight: 0.5 }]
      },
      {
        ref: "resinous:6",
        name: "Pine Resin",
        note: "colophony and sap: sticky, terpenic, hot in sun",
        materials: ["colophony", "pine resin"],
        objectSmells: ["abietic accord"], scores: [1, 1, 0, 1, 2, 2, 1, 0, 2, 0],
        state: ["raw"], qualia: ["terpenic", "sticky"], taste: [], scenes: ["forest", "summer"], effects: ["meditative"], colorAssociation: [{ color: "gold", weight: 0.6 }, { color: "green", weight: 0.3 }]
      },
      {
        ref: "resinous:7",
        name: "Coumarinic / Hay",
        note: "new-mown hay and tonka — sweet, dusty, unmistakably nostalgic",
        materials: ["coumarin", "tonka bean", "hay absolute", "deertongue"],
        objectSmells: [], scores: [2, 1, -2, 2, -2, 0, 0, 0, 2, 0],
        state: ["dried"], qualia: ["chalky"], taste: [], scenes: ["meadow", "autumn"], effects: ["nostalgic", "comforting"], colorAssociation: [{ color: "tan", weight: 0.7 }, { color: "gold", weight: 0.5 }]
      },
      {
        ref: "resinous:8",
        name: "Tobacco (cured)",
        note: "barn loft and pipe jar: leaf sweetness before combustion",
        materials: ["tobacco absolute"],
        objectSmells: ["tobacco leaf accord", "dried leaf note"], scores: [2, 1, -2, 1, 0, 1, 0, -1, 2, 1],
        state: ["cured"], qualia: [], taste: [], scenes: ["attic", "autumn"], effects: ["nostalgic", "luxurious"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "gold", weight: 0.4 }]
      }
    ]
  },
  {
    id: "spicy",
    name: "Spicy",
    description: "Seed, bark and bud — the heat that turns a wood into an amber.",
    seamIn: "elemi → pink pepper: the same peppery terpenes, one lighter",
    hue: 30, chroma: 0.13, colorAssociation: [{ color: "red", weight: 0.7 }, { color: "orange", weight: 0.6 }, { color: "brown", weight: 0.4 }],
    subs: [
      {
        ref: "spicy:0",
        name: "Peppery",
        note: "black pepper: dry, dusty, biting",
        materials: ["black pepper", "pepper CO2"],
        objectSmells: ["piperine accord"], scores: [0, 2, -2, -1, 3, 2, 1, 0, 0, 0],
        state: ["dried"], qualia: ["terpenic"], taste: ["pungent"], scenes: ["kitchen", "market"], effects: ["animating"], colorAssociation: [{ color: "red", weight: 0.7 }, { color: "orange", weight: 0.6 }, { color: "brown", weight: 0.4 }]
      },
      {
        ref: "spicy:1",
        name: "Pink Pepper",
        note: "rose-tinted, fizzy, top-note spice",
        materials: ["pink pepper", "schinus molle"],
        objectSmells: ["pepper rose accord"], scores: [-1, 1, 0, 1, 3, 1, 2, 1, -1, -1],
        state: ["dried"], qualia: ["fizzy", "terpenic"], taste: [], scenes: ["market"], effects: ["animating", "modern"], colorAssociation: [{ color: "pink", weight: 0.7 }, { color: "red", weight: 0.4 }]
      },
      {
        ref: "spicy:2",
        name: "Cardamom",
        note: "cool camphorous spice, almost herbal",
        materials: ["cardamom", "cineole", "cardamom CO2"],
        objectSmells: [], scores: [0, 1, 0, 0, 2, 1, 2, 1, 0, -1],
        state: ["dried"], qualia: ["camphorous"], taste: [], scenes: ["kitchen"], effects: ["animating"], colorAssociation: [{ color: "green", weight: 0.5 }, { color: "tan", weight: 0.4 }]
      },
      {
        ref: "spicy:3",
        name: "Cinnamon",
        note: "mulled, dense, deeply nostalgic",
        materials: ["cinnamon bark", "cinnamic aldehyde", "cassia"],
        objectSmells: [], scores: [2, 3, -2, 2, 1, 1, 1, -1, 1, 0],
        state: ["dried"], qualia: [], taste: ["pungent"], scenes: ["kitchen", "winter"], effects: ["comforting", "seductive"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "red", weight: 0.5 }]
      },
      {
        ref: "spicy:4",
        name: "Clove / Eugenol",
        note: "hot, medicinal, numbing",
        materials: ["clove bud", "eugenol", "isoeugenol"],
        objectSmells: [], scores: [2, 3, -2, 1, 2, 1, 1, -1, 2, 0],
        state: ["dried"], qualia: ["phenolic"], taste: ["pungent"], scenes: ["kitchen"], effects: ["seductive"], colorAssociation: [{ color: "red", weight: 0.7 }, { color: "orange", weight: 0.6 }, { color: "brown", weight: 0.4 }]
      },
      {
        ref: "spicy:5",
        name: "Nutmeg / Mace",
        note: "dusty warm spice with a soapy edge",
        materials: ["nutmeg", "mace", "myristicin"],
        objectSmells: [], scores: [1, 2, -2, 1, 1, 1, 0, -1, 1, 0],
        state: ["dried"], qualia: ["dusty"], taste: [], scenes: ["kitchen"], effects: ["comforting"], colorAssociation: [{ color: "red", weight: 0.7 }, { color: "orange", weight: 0.6 }, { color: "brown", weight: 0.4 }]
      },
      {
        ref: "spicy:6",
        name: "Ginger",
        note: "fresh sharp heat, lemony at the top",
        materials: ["ginger CO2", "fresh ginger"],
        objectSmells: ["gingerol accord"], scores: [0, 2, 1, 0, 3, 1, 2, 1, 0, -1],
        state: ["fresh"], qualia: ["terpenic"], taste: ["pungent"], scenes: ["kitchen"], effects: ["animating"], colorAssociation: [{ color: "gold", weight: 0.5 }, { color: "tan", weight: 0.4 }]
      },
      {
        ref: "spicy:7",
        name: "Saffron",
        note: "leathery, iodine-tinged, nearly animalic",
        materials: ["saffron", "safranal", "safraleine"],
        objectSmells: [], scores: [2, 2, -3, -1, 1, 2, 0, -1, 2, 1],
        state: ["dried"], qualia: ["iodic", "animalic"], taste: [], scenes: ["market"], effects: ["seductive", "mysterious"], colorAssociation: [{ color: "gold", weight: 0.8 }, { color: "red", weight: 0.5 }]
      },
      {
        ref: "spicy:8",
        name: "Cumin / Coriander Seed",
        note: "seed spice at the human edge",
        materials: ["cumin", "coriander seed", "caraway"],
        objectSmells: [], scores: [2, 2, -2, -1, 1, 2, 1, -1, 1, 2],
        state: ["dried"], qualia: ["animalic"], taste: [], scenes: ["market"], effects: ["wild"], colorAssociation: [{ color: "red", weight: 0.7 }, { color: "orange", weight: 0.6 }, { color: "brown", weight: 0.4 }]
      }
    ]
  },
  {
    id: "woody",
    name: "Woody",
    description: "Heartwood and timber — the family that gives a fragrance its skeleton and makes it last. Root, soil and moss have moved out.",
    seamIn: "saffron → oud: the canonical pairing, and the map's deepest point",
    hue: 50, chroma: 0.068, colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "tan", weight: 0.5 }, { color: "gold", weight: 0.3 }],
    subs: [
      {
        ref: "woody:0",
        name: "Cedar",
        note: "pencil shavings and dry cedar chest",
        materials: ["cedarwood oil", "cedrol", "cedramber"],
        objectSmells: [], scores: [1, -1, -2, 0, 2, 1, 0, 0, 2, -1],
        state: ["dried"], qualia: ["camphorous", "dusty"], taste: [], scenes: ["library", "workshop"], effects: ["austere", "meditative"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "tan", weight: 0.5 }, { color: "gold", weight: 0.3 }]
      },
      {
        ref: "woody:1",
        name: "Sandalwood",
        note: "milky, rounded, almost edible — the softest wood",
        materials: ["sandalwood oil", "santalol", "javanol", "sandalore"],
        objectSmells: [], scores: [2, 1, 0, 2, -3, -3, -1, 0, 3, -1],
        state: ["aged"], qualia: ["milky"], taste: [], scenes: ["church", "bedroom"], effects: ["meditative", "comforting"], colorAssociation: [{ color: "cream", weight: 0.6 }, { color: "tan", weight: 0.5 }]
      },
      {
        ref: "woody:2",
        name: "Guaiac",
        note: "smoky-sweet wood, tar and rose",
        materials: ["guaiac wood", "guaiacol", "guaiac resinoid"],
        objectSmells: [], scores: [2, 2, -2, 1, 1, 2, 0, -2, 2, 0],
        state: ["aged"], qualia: ["smoky"], taste: [], scenes: ["workshop"], effects: ["mysterious"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "tan", weight: 0.5 }, { color: "gold", weight: 0.3 }]
      },
      {
        ref: "woody:3",
        name: "Modern Amberwood",
        note: "abstract, transparent, enormous — wood that behaves like light",
        materials: ["Iso E Super", "cashmeran", "Norlimbanol", "Amberwood"],
        objectSmells: [], scores: [1, 1, -1, 0, 0, -1, 3, 1, 3, -1],
        state: ["synthetic"], qualia: ["gauzy"], taste: [], scenes: ["laboratory"], effects: ["modern"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "tan", weight: 0.5 }, { color: "gold", weight: 0.3 }]
      },
      {
        ref: "woody:4",
        name: "Oud",
        note: "fermented resinous heartwood: barnyard, medicinal, hypnotic",
        materials: ["oud oil", "agarwood", "kyara"],
        objectSmells: ["oud accord"], scores: [3, 3, -1, 0, 1, 2, 1, -3, 3, 2],
        state: ["fermented"], qualia: ["phenolic", "animalic"], taste: [], scenes: ["attic", "night"], effects: ["mysterious", "luxurious"], colorAssociation: [{ color: "black", weight: 0.7 }, { color: "brown", weight: 0.7 }]
      },
      {
        ref: "woody:5",
        name: "Cypress / Hinoki",
        note: "cool pale wood, faintly citric and wet",
        materials: ["hinoki oil", "cypress wood", "hiba wood"],
        objectSmells: [], scores: [1, -2, 0, -1, 2, 1, 1, 1, 1, -2],
        state: ["fresh"], qualia: ["terpenic"], taste: [], scenes: ["bathroom", "forest"], effects: ["meditative", "clinical"], colorAssociation: [{ color: "white", weight: 0.5 }, { color: "green", weight: 0.4 }]
      },
      {
        ref: "woody:6",
        name: "Dry Timber",
        note: "sawn plank and sawdust",
        materials: [],
        objectSmells: ["sawdust accord", "timber accord", "dry wood base"], scores: [1, 0, -3, -1, 1, 3, 0, 0, 1, 0],
        state: ["dried"], qualia: ["dusty"], taste: [], scenes: ["workshop"], effects: ["austere"], colorAssociation: [{ color: "tan", weight: 0.7 }]
      },
      {
        ref: "woody:7",
        name: "Driftwood",
        note: "salt-bleached wood: mineral, weathered",
        materials: ["salt-bleached wood", "ambrinol"],
        objectSmells: ["driftwood accord"], scores: [2, -1, 0, 0, 0, 2, 1, -1, 2, 0],
        state: ["aged"], qualia: ["saline"], taste: [], scenes: ["beach", "ocean"], effects: ["meditative", "mysterious"], colorAssociation: [{ color: "grey", weight: 0.7 }, { color: "tan", weight: 0.4 }]
      },
      {
        ref: "woody:8",
        name: "Aged Wood / Cigar Box",
        note: "old cabinet, varnish and tobacco dust",
        materials: ["aged cedar"],
        objectSmells: ["cigar box accord", "vanilla-wood note"], scores: [2, 1, -2, 1, 0, 1, 0, -2, 2, 1],
        state: ["aged"], qualia: ["dusty"], taste: [], scenes: ["library", "attic"], effects: ["nostalgic", "luxurious"], colorAssociation: [{ color: "brown", weight: 0.8 }]
      }
    ]
  },
  {
    id: "earthy",
    name: "Earthy / Fungal",
    description: "Soil, root, moss and mushroom. Separated from Woody because a truffle and a plank have nothing in common but a color.",
    seamIn: "driftwood → forest floor: the wood stops, the ground continues",
    hue: 110, chroma: 0.055, colorAssociation: [{ color: "brown", weight: 0.7 }, { color: "olive", weight: 0.5 }, { color: "green", weight: 0.3 }],
    subs: [
      {
        ref: "earthy:0",
        name: "Soil / Humus",
        note: "turned earth and leaf litter: cool, mineral, damp shade",
        materials: ["geosmin", "earth absolute"],
        objectSmells: ["humus", "leaf litter", "fallen leaf"], scores: [3, -1, 2, -1, 0, 3, 0, -3, 2, 1],
        state: ["living"], qualia: ["dusty", "green-sap"], taste: [], scenes: ["garden", "forest", "autumn"], effects: ["meditative", "mysterious"], colorAssociation: [{ color: "brown", weight: 0.7 }, { color: "olive", weight: 0.5 }, { color: "green", weight: 0.3 }]
      },
      {
        ref: "earthy:1",
        name: "Petrichor",
        note: "rain on dry ground, at one part per trillion",
        materials: ["geosmin"],
        objectSmells: ["petrichor accord", "wet stone accord"], scores: [0, -1, 3, -1, 0, 1, 1, -1, 0, 0],
        state: ["living"], qualia: ["chalky"], taste: [], scenes: ["rain", "storm"], effects: ["nostalgic", "meditative"], colorAssociation: [{ color: "grey", weight: 0.6 }, { color: "green", weight: 0.3 }]
      },
      {
        ref: "earthy:2",
        name: "Rooty",
        note: "vetiver and angelica: cold, bitter, hairy root",
        materials: ["vetiver", "angelica root"],
        objectSmells: ["orris root note"], scores: [3, 0, 1, -2, 1, 3, 0, -2, 3, 1],
        state: ["raw"], qualia: [], taste: [], scenes: ["cellar", "autumn"], effects: ["austere", "meditative"], colorAssociation: [{ color: "brown", weight: 0.7 }, { color: "olive", weight: 0.5 }, { color: "green", weight: 0.3 }]
      },
      {
        ref: "earthy:3",
        name: "Patchouli",
        note: "camphorous cellar-sweet leaf, endlessly deep",
        materials: ["patchouli oil", "patchoulol", "patchouli fractions"],
        objectSmells: [], scores: [3, 1, 0, 1, 0, 2, 1, -2, 3, 1],
        state: ["dried"], qualia: ["camphorous"], taste: [], scenes: ["cellar", "attic"], effects: ["mysterious"], colorAssociation: [{ color: "brown", weight: 0.7 }, { color: "purple", weight: 0.3 }]
      },
      {
        ref: "earthy:4",
        name: "Mushroom",
        note: "cold flesh and spore, faintly marine",
        materials: ["octenol"],
        objectSmells: ["mushroom accord", "shiitake note"], scores: [2, -1, 2, -1, 0, 2, 0, -2, 1, 2],
        state: ["living"], qualia: [], taste: ["umami"], scenes: ["forest", "autumn"], effects: ["mysterious", "wild"], colorAssociation: [{ color: "grey", weight: 0.6 }, { color: "white", weight: 0.3 }]
      },
      {
        ref: "earthy:5",
        name: "Truffle",
        note: "garlic-mineral fungus, almost animal",
        materials: ["bis(methylthio)methane"],
        objectSmells: ["truffle accord", "truffle note"], scores: [3, 1, 1, 0, 1, 2, 2, -3, 2, 3],
        state: ["living"], qualia: ["sulfurous"], taste: ["umami"], scenes: ["cellar"], effects: ["seductive", "wild"], colorAssociation: [{ color: "black", weight: 0.7 }, { color: "brown", weight: 0.5 }]
      },
      {
        ref: "earthy:6",
        name: "Moss / Lichen",
        note: "oakmoss: inky, dry, faintly seaside. The spine of the chypre",
        materials: ["oakmoss absolute", "treemoss", "evernyl"],
        objectSmells: ["lichen accord"], scores: [2, 0, 0, -3, 1, 2, 0, -2, 3, 1],
        state: ["dried"], qualia: ["inky"], taste: [], scenes: ["forest"], effects: ["austere", "mysterious"], colorAssociation: [{ color: "green", weight: 0.6 }, { color: "grey", weight: 0.5 }]
      }
    ]
  },
  {
    id: "mineral",
    name: "Mineral / Metallic",
    description: "Stone, flint, salt and metal. Cold, dry and inorganic — the quarter of the map with nothing alive in it.",
    seamIn: "wet earth → wet stone: the last organic thing drops away",
    hue: 250, chroma: 0.05, colorAssociation: [{ color: "grey", weight: 0.8 }, { color: "silver", weight: 0.5 }, { color: "blue", weight: 0.3 }],
    subs: [
      {
        ref: "mineral:0",
        name: "Flint",
        note: "struck stone, gunflint, a sulfur trace",
        materials: ["sulfurol"],
        objectSmells: ["flint accord", "gunflint note"], scores: [0, 1, -2, -2, 3, 1, 1, -1, 1, 0],
        state: ["mineral"], qualia: ["sulfurous", "metallic"], taste: [], scenes: ["mountain"], effects: ["austere", "modern"], colorAssociation: [{ color: "grey", weight: 0.8 }, { color: "silver", weight: 0.5 }, { color: "blue", weight: 0.3 }]
      },
      {
        ref: "mineral:1",
        name: "Stone / Granite",
        note: "sun-hot rock, dry and almost silent",
        materials: [],
        objectSmells: ["hot stone accord", "granite note", "slate accord"], scores: [1, 1, -3, -2, 1, 2, -1, 0, 1, -1],
        state: ["mineral"], qualia: ["chalky"], taste: [], scenes: ["mountain", "desert", "summer"], effects: ["meditative", "austere"], colorAssociation: [{ color: "grey", weight: 0.8 }, { color: "silver", weight: 0.5 }, { color: "blue", weight: 0.3 }]
      },
      {
        ref: "mineral:2",
        name: "Chalk / Dust",
        note: "absorbing white dust, and the grey urban version of it",
        materials: ["cement dust"],
        objectSmells: ["chalk", "calcium", "blackboard", "concrete"], scores: [1, -1, -3, -2, 1, 2, -1, 0, 1, -1],
        state: ["mineral"], qualia: ["chalky", "dusty"], taste: [], scenes: ["laboratory", "library", "garage"], effects: ["clinical", "austere"], colorAssociation: [{ color: "white", weight: 0.7 }, { color: "grey", weight: 0.7 }]
      },
      {
        ref: "mineral:3",
        name: "Clay",
        note: "damp mineral plasticity",
        materials: [],
        objectSmells: ["wet clay", "kaolin", "terracotta"], scores: [2, 0, 2, -1, 0, 2, 0, -1, 1, 0],
        state: ["mineral"], qualia: ["chalky"], taste: [], scenes: ["workshop", "rain"], effects: ["meditative"], colorAssociation: [{ color: "tan", weight: 0.6 }, { color: "grey", weight: 0.5 }]
      },
      {
        ref: "mineral:4",
        name: "Metallic",
        note: "coin, blade and the warm iron edge of blood",
        materials: ["trans-2-nonenal", "hexanal"],
        objectSmells: ["blood", "iron", "cold steel"], scores: [1, -1, -1, -2, 3, 1, 0, -1, 1, 1],
        state: ["mineral"], qualia: ["metallic"], taste: [], scenes: ["tannery", "laboratory"], effects: ["clinical", "mysterious"], colorAssociation: [{ color: "silver", weight: 0.7 }, { color: "red", weight: 0.4 }]
      },
      {
        ref: "mineral:5",
        name: "Mineral Salt",
        note: "salt on stone, without the sea",
        materials: [],
        objectSmells: ["sea salt accord", "mineral salt note", "saline base"], scores: [1, -1, 0, -1, 1, 1, 0, 1, 1, -1],
        state: ["mineral"], qualia: ["saline"], taste: ["salty"], scenes: ["beach", "mountain"], effects: ["austere"], colorAssociation: [{ color: "white", weight: 0.7 }, { color: "grey", weight: 0.4 }]
      }
    ]
  },
  {
    id: "industrial",
    name: "Industrial / Chemical",
    description: "Petrol, rubber, solvent and asphalt. A real olfactory world that perfumery keeps borrowing from and taxonomies keep ignoring.",
    seamIn: "hot metal → machine oil: the same workshop, one shelf along",
    hue: 285, chroma: 0.04, colorAssociation: [{ color: "grey", weight: 0.7 }, { color: "black", weight: 0.5 }, { color: "violet", weight: 0.3 }],
    subs: [
      {
        ref: "industrial:0",
        name: "Petrol / Diesel",
        note: "volatile hydrocarbon, sweet and dizzying",
        materials: [],
        objectSmells: ["petrol accord", "diesel note", "naphtha accord"], scores: [1, 1, -1, 1, 2, 1, 3, -1, 1, 2],
        state: ["refined"], qualia: ["phenolic"], taste: [], scenes: ["garage", "road"], effects: ["wild", "modern"], colorAssociation: [{ color: "grey", weight: 0.7 }, { color: "black", weight: 0.5 }, { color: "violet", weight: 0.3 }]
      },
      {
        ref: "industrial:1",
        name: "Rubber",
        note: "hot tyre and vulcanised sulfur",
        materials: [],
        objectSmells: ["rubber accord", "isoprene note", "tyre accord"], scores: [2, 2, -1, 0, 1, 2, 1, -2, 2, 2],
        state: ["synthetic"], qualia: ["sulfurous", "phenolic"], taste: [], scenes: ["garage"], effects: ["modern", "wild"], colorAssociation: [{ color: "black", weight: 0.8 }, { color: "grey", weight: 0.5 }]
      },
      {
        ref: "industrial:2",
        name: "Plastic / Vinyl",
        note: "warm polymer, faintly sweet",
        materials: [],
        objectSmells: ["vinyl accord", "plastic note", "polymer base"], scores: [1, 2, -2, 1, 1, 0, 1, -1, 2, 1],
        state: ["synthetic"], qualia: [], taste: [], scenes: ["workshop"], effects: ["modern"], colorAssociation: [{ color: "white", weight: 0.5 }, { color: "pink", weight: 0.3 }]
      },
      {
        ref: "industrial:3",
        name: "Solvent",
        note: "acetone and nail polish: cutting, bright, brief",
        materials: ["ethyl acetate"],
        objectSmells: ["acetone note", "solvent accord"], scores: [-2, 0, -1, 0, 3, 0, 3, 2, -3, -3],
        state: ["synthetic"], qualia: [], taste: [], scenes: ["laboratory", "bathroom"], effects: ["clinical", "animating"], colorAssociation: [{ color: "transparent", weight: 0.8 }]
      },
      {
        ref: "industrial:4",
        name: "Paint / Varnish",
        note: "linseed, resin and turpentine drying",
        materials: ["turpentine"],
        objectSmells: ["linseed note", "varnish accord"], scores: [1, 1, -1, 0, 2, 1, 2, 0, 1, 1],
        state: ["refined"], qualia: ["terpenic", "oily"], taste: [], scenes: ["workshop"], effects: ["modern", "nostalgic"], colorAssociation: [{ color: "grey", weight: 0.7 }, { color: "black", weight: 0.5 }, { color: "violet", weight: 0.3 }]
      },
      {
        ref: "industrial:5",
        name: "Glue",
        note: "cyanoacrylate and rubber cement",
        materials: [],
        objectSmells: ["glue accord", "cement note", "adhesive base"], scores: [0, 1, -2, 0, 3, 1, 2, 0, 0, 1],
        state: ["synthetic"], qualia: [], taste: [], scenes: ["workshop"], effects: ["clinical"], colorAssociation: [{ color: "grey", weight: 0.7 }, { color: "black", weight: 0.5 }, { color: "violet", weight: 0.3 }]
      },
      {
        ref: "industrial:6",
        name: "Asphalt",
        note: "road tar in the sun after rain",
        materials: [],
        objectSmells: ["asphalt accord", "bitumen note", "hot road base"], scores: [3, 3, 0, 0, 1, 3, 2, -3, 3, 2],
        state: ["burnt"], qualia: ["phenolic", "sooty"], taste: [], scenes: ["road", "summer", "storm"], effects: ["wild", "nostalgic"], colorAssociation: [{ color: "black", weight: 0.9 }]
      },
      {
        ref: "industrial:7",
        name: "Machine Oil",
        note: "clean mineral lubricant, metal underneath",
        materials: [],
        objectSmells: ["machine oil accord", "mineral oil note", "lubricant base"], scores: [2, 1, -1, 0, 0, 0, 0, -1, 2, 1],
        state: ["refined"], qualia: ["oily", "metallic"], taste: [], scenes: ["garage", "workshop"], effects: ["modern", "austere"], colorAssociation: [{ color: "grey", weight: 0.7 }, { color: "black", weight: 0.5 }, { color: "violet", weight: 0.3 }]
      }
    ]
  },
  {
    id: "marine",
    name: "Marine / Aquatic",
    description: "Salt water and what lives in it. Separated from air, because seaweed and ozone are not the same smell.",
    seamIn: "asphalt → brine: the harbour accord, tar and salt water",
    hue: 200, chroma: 0.11, colorAssociation: [{ color: "blue", weight: 0.8 }, { color: "turquoise", weight: 0.6 }, { color: "grey", weight: 0.3 }],
    subs: [
      {
        ref: "marine:0",
        name: "Brine / Sea Salt",
        note: "salt spray on skin",
        materials: [],
        objectSmells: ["sea salt accord", "brine note", "saline marine base"], scores: [0, -2, 2, -1, 1, 1, 2, 1, 0, 0],
        state: ["living"], qualia: ["saline"], taste: ["salty"], scenes: ["ocean", "beach"], effects: ["refreshing", "wild"], colorAssociation: [{ color: "blue", weight: 0.8 }, { color: "turquoise", weight: 0.6 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "marine:1",
        name: "Seaweed / Algae",
        note: "cold vegetal iodine",
        materials: ["seaweed absolute"],
        objectSmells: ["algae accord", "kelp note"], scores: [1, -2, 2, -1, 1, 2, 2, -1, 1, 2],
        state: ["living"], qualia: ["iodic"], taste: ["umami"], scenes: ["ocean", "harbour"], effects: ["wild"], colorAssociation: [{ color: "blue", weight: 0.8 }, { color: "turquoise", weight: 0.6 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "marine:2",
        name: "Iodic",
        note: "the medicinal edge of the sea",
        materials: [],
        objectSmells: ["iodine accord", "dulse note", "iodic base"], scores: [1, -1, 1, -2, 2, 1, 2, -1, 1, 2],
        state: ["living"], qualia: ["iodic"], taste: [], scenes: ["harbour"], effects: ["clinical", "wild"], colorAssociation: [{ color: "blue", weight: 0.8 }, { color: "turquoise", weight: 0.6 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "marine:3",
        name: "Rockpool",
        note: "stone, shell and standing seawater",
        materials: ["wet stone marine"],
        objectSmells: ["rockpool accord", "oyster shell note"], scores: [1, -2, 3, -1, 0, 2, 1, -1, 1, 1],
        state: ["living"], qualia: ["saline", "chalky"], taste: [], scenes: ["beach", "ocean"], effects: ["meditative", "mysterious"], colorAssociation: [{ color: "blue", weight: 0.8 }, { color: "turquoise", weight: 0.6 }, { color: "grey", weight: 0.3 }]
      },
      {
        ref: "marine:4",
        name: "Melon-Marine",
        note: "calone: cold flesh, rind and rockpool",
        materials: ["calone", "melonal", "Melozone"],
        objectSmells: [], scores: [-2, -1, 3, 1, 0, -1, 2, 2, 0, -1],
        state: ["synthetic"], qualia: ["gauzy"], taste: [], scenes: ["beach", "summer"], effects: ["modern", "refreshing"], colorAssociation: [{ color: "turquoise", weight: 0.7 }, { color: "green", weight: 0.4 }]
      },
      {
        ref: "marine:5",
        name: "Fresh Water",
        note: "river, rain-barrel, cold stone water",
        materials: [],
        objectSmells: ["fresh water accord", "river note", "water base"], scores: [-1, -2, 3, 0, 0, -1, 1, 1, -1, -1],
        state: ["living"], qualia: ["gauzy"], taste: [], scenes: ["rain", "mountain"], effects: ["refreshing", "meditative"], colorAssociation: [{ color: "transparent", weight: 0.8 }, { color: "blue", weight: 0.4 }]
      }
    ]
  },
  {
    id: "atmospheric",
    name: "Atmospheric / Aldehydic",
    description: "Air, weather and altitude. Ozonic, aldehydic and electric — the family that smells of no object at all.",
    seamIn: "brine → ozone: salt air handing over to air itself",
    hue: 225, chroma: 0.105, colorAssociation: [{ color: "white", weight: 0.7 }, { color: "silver", weight: 0.5 }, { color: "cyan", weight: 0.4 }],
    subs: [
      {
        ref: "atmospheric:0",
        name: "Ozonic / Electric",
        note: "air after lightning, and the smell of a machine thinking",
        materials: ["helional", "Floralozone"],
        objectSmells: ["ozone", "static", "hot metal"], scores: [-3, -1, 0, -1, 3, 0, 3, 3, -1, -2],
        state: ["synthetic"], qualia: ["metallic"], taste: [], scenes: ["storm", "laboratory"], effects: ["modern", "refreshing"], colorAssociation: [{ color: "silver", weight: 0.6 }, { color: "white", weight: 0.4 }]
      },
      {
        ref: "atmospheric:1",
        name: "Aldehydic",
        note: "cold soapy sparkle: the fizz that opens No. 5",
        materials: ["aldehyde C-11", "aldehyde C-12", "nonanal", "decanal"],
        objectSmells: [], scores: [-2, -2, -1, 0, 3, -1, 3, 3, -1, -2],
        state: ["synthetic"], qualia: ["aldehydic", "waxy", "fizzy"], taste: [], scenes: ["bathroom", "winter"], effects: ["luxurious", "refreshing"], colorAssociation: [{ color: "white", weight: 0.8 }, { color: "silver", weight: 0.5 }]
      },
      {
        ref: "atmospheric:2",
        name: "Airy / Gauzy",
        note: "volume without substance — cold, sun-warm or rain-damp is a reading off the axes, not a second facet",
        materials: ["Helvetolide", "Serenolide"],
        objectSmells: ["air", "gauze", "cold air", "frost", "sun-warmed air", "hot dust", "rain air", "humid air"], scores: [-3, 0, 0, 0, -1, -1, 2, 2, 0, -1],
        state: ["synthetic"], qualia: ["gauzy", "dusty"], taste: [], scenes: ["bedroom", "dawn", "winter", "rain"], effects: ["meditative", "modern"], colorAssociation: [{ color: "transparent", weight: 0.9 }]
      }
    ]
  },
  {
    id: "domestic",
    name: "Domestic / Human",
    description: "The made world close to the body: soap, linen, paper, wax. Most people's most familiar smells, and almost never mapped.",
    seamIn: "linen/cotton → tea leaf: dry woven fibre passes into dried infusion",
    hue: 235, chroma: 0.03, colorAssociation: [{ color: "white", weight: 0.8 }, { color: "ivory", weight: 0.5 }, { color: "blue", weight: 0.2 }],
    subs: [
      {
        ref: "domestic:0",
        name: "Soap",
        note: "the classic soapy accord: aldehyde, lavender, musk",
        materials: ["aldehyde C-12"],
        objectSmells: ["soap accord", "soap base"], scores: [0, 0, 0, 0, 1, -1, 1, 2, 1, -2],
        state: ["refined"], qualia: ["waxy", "aldehydic"], taste: [], scenes: ["bathroom"], effects: ["clinical", "comforting"], colorAssociation: [{ color: "white", weight: 0.9 }]
      },
      {
        ref: "domestic:1",
        name: "Laundry / Detergent",
        note: "hot cotton and white musk",
        materials: ["laundry musk"],
        objectSmells: ["detergent accord", "fabric base"], scores: [1, 1, 0, 1, -1, -1, 2, 2, 2, -2],
        state: ["synthetic"], qualia: ["gauzy"], taste: [], scenes: ["bathroom", "bedroom"], effects: ["comforting", "modern"], colorAssociation: [{ color: "white", weight: 0.8 }, { color: "blue", weight: 0.3 }]
      },
      {
        ref: "domestic:2",
        name: "Linen / Cotton",
        note: "dry woven fibre, sun-dried",
        materials: [],
        objectSmells: ["linen accord", "cotton note", "dried fabric base"], scores: [0, 0, -1, 0, 0, 1, 0, 1, 0, -1],
        state: ["dried"], qualia: ["dusty"], taste: [], scenes: ["bedroom", "summer"], effects: ["comforting", "nostalgic"], colorAssociation: [{ color: "white", weight: 0.7 }, { color: "beige", weight: 0.4 }]
      },
      {
        ref: "domestic:3",
        name: "Paper / Cardboard",
        note: "pulp, dust and a faint sweetness",
        materials: [],
        objectSmells: ["paper accord", "cardboard note", "pulp base"], scores: [1, 0, -2, 0, 0, 2, -1, 0, 1, 0],
        state: ["dried"], qualia: ["dusty"], taste: [], scenes: ["library", "workshop"], effects: ["nostalgic", "austere"], colorAssociation: [{ color: "beige", weight: 0.8 }, { color: "tan", weight: 0.5 }]
      },
      {
        ref: "domestic:4",
        name: "Old Book",
        note: "glue, lignin, vanilla and mould",
        materials: ["vanillin"],
        objectSmells: ["old book accord", "lignin note"], scores: [2, 0, -1, 1, -1, 2, -1, -2, 2, 1],
        state: ["aged"], qualia: ["dusty"], taste: [], scenes: ["library", "attic"], effects: ["nostalgic", "melancholic"], colorAssociation: [{ color: "brown", weight: 0.7 }, { color: "beige", weight: 0.5 }]
      },
      {
        ref: "domestic:5",
        name: "Wax / Candle",
        note: "paraffin and beeswax, hot and cold",
        materials: ["beeswax"],
        objectSmells: ["paraffin note", "candle accord"], scores: [2, 1, -2, 1, -2, 0, -1, -1, 2, -1],
        state: ["refined"], qualia: ["waxy"], taste: [], scenes: ["church", "bedroom"], effects: ["meditative", "comforting"], colorAssociation: [{ color: "ivory", weight: 0.8 }, { color: "gold", weight: 0.3 }]
      },
      {
        ref: "domestic:6",
        name: "Starch / Rice",
        note: "cooked grain and ironed cloth",
        materials: [],
        objectSmells: ["rice accord", "starch note", "steamed grain base"], scores: [1, 1, 1, 1, -2, 0, -1, 0, 1, -1],
        state: ["cooked"], qualia: ["chalky"], taste: [], scenes: ["kitchen"], effects: ["comforting"], colorAssociation: [{ color: "white", weight: 0.8 }, { color: "beige", weight: 0.4 }]
      },
      {
        ref: "domestic:7",
        name: "Cosmetic Powder",
        note: "compact, lipstick, a mother's handbag",
        materials: ["violet powder"],
        objectSmells: ["cosmetic powder accord", "talc note"], scores: [1, 0, -3, 2, -3, -1, -1, 0, 2, -2],
        state: ["refined"], qualia: ["chalky"], taste: [], scenes: ["bedroom", "bathroom"], effects: ["nostalgic", "luxurious"], colorAssociation: [{ color: "pink", weight: 0.6 }, { color: "white", weight: 0.6 }]
      }
    ]
  },
  {
    id: "tea",
    name: "Tea",
    description: "Dried and processed tea leaf, from pale floral infusions to oxidized, tannic and smoke-cured depths.",
    seamIn: "dry linen → oxidized tea: the leaf keeps the household's muted, woven register",
    hue: 38, chroma: 0.09, colorAssociation: [{ color: "green", weight: 0.5 }, { color: "amber", weight: 0.7 }, { color: "beige", weight: 0.5 }],
    subs: [
      {
        ref: "tea:0",
        name: "White Tea",
        note: "delicate dried leaf, soft hay and pale floral air",
        materials: ["white tea absolute"],
        objectSmells: ["white tea accord", "tea note"], scores: [-1, 0, 0, 0, -1, -1, -1, 2, 0, -1],
        state: ["dried"], qualia: ["gauzy"], taste: [], scenes: ["kitchen", "dawn"], effects: ["meditative"], colorAssociation: [{ color: "ivory", weight: 0.7 }, { color: "beige", weight: 0.4 }, { color: "white", weight: 0.3 }]
      },
      {
        ref: "tea:1",
        name: "Green Tea",
        note: "dry bitter leaf, smoke at a distance",
        materials: ["green tea absolute"],
        objectSmells: ["matcha accord", "tea note"], scores: [0, -1, 0, -1, 1, 1, 0, 0, 1, -1],
        state: ["dried"], qualia: ["dusty"], taste: ["astringent"], scenes: ["kitchen", "dawn"], effects: ["meditative", "modern"], colorAssociation: [{ color: "green", weight: 0.6 }, { color: "beige", weight: 0.4 }]
      },
      {
        ref: "tea:2",
        name: "Black Tea",
        note: "dry oxidized leaf: malty, tannic and faintly smoky",
        materials: ["black tea absolute"],
        objectSmells: ["black tea accord", "tea note"], scores: [1, 1, -1, 0, 1, 2, 0, -1, 2, 1],
        state: ["oxidized"], qualia: ["dusty", "smoky"], taste: ["astringent"], scenes: ["kitchen", "dawn"], effects: ["meditative", "austere"], colorAssociation: [{ color: "amber", weight: 0.7 }, { color: "brown", weight: 0.6 }, { color: "beige", weight: 0.3 }]
      },
      {
        ref: "tea:3",
        name: "Smoked Tea",
        note: "tea leaf cured over wood smoke: lapsang souchong's resinous, phenolic depth",
        materials: ["lapsang souchong tea", "guaiacol"],
        objectSmells: ["smoked tea accord", "tea note"], scores: [1, 2, -2, -1, 2, 2, 1, -2, 2, 1],
        state: ["cured"], qualia: ["smoky", "phenolic"], taste: ["astringent"], scenes: ["kitchen", "forest", "winter"], effects: ["austere", "mysterious"], colorAssociation: [{ color: "brown", weight: 0.8 }, { color: "black", weight: 0.6 }, { color: "amber", weight: 0.3 }]
      }
    ]
  },
  {
    id: "herbal",
    name: "Herbal / Aromatic",
    description: "The kitchen garden, the hillside and the apothecary. The spine of the fougère.",
    seamIn: "tea leaf → lavender: dried garden matter opens into aromatic herbs",
    hue: 150, chroma: 0.095, colorAssociation: [{ color: "green", weight: 0.7 }, { color: "olive", weight: 0.5 }, { color: "silver", weight: 0.3 }],
    subs: [
      {
        ref: "herbal:0",
        name: "Minty",
        note: "cold enough to feel on the skin, not just smell",
        materials: ["peppermint", "spearmint", "menthol", "cornmint"],
        objectSmells: [], scores: [-2, -3, 1, 0, 3, 0, 2, 2, -2, -2],
        state: ["fresh"], qualia: ["camphorous"], taste: ["pungent"], scenes: ["garden", "winter"], effects: ["animating", "refreshing"], colorAssociation: [{ color: "green", weight: 0.7 }, { color: "olive", weight: 0.5 }, { color: "silver", weight: 0.3 }]
      },
      {
        ref: "herbal:1",
        name: "Camphoraceous",
        note: "eucalyptus and camphor: the sinus-opening lift",
        materials: ["camphor", "eucalyptus", "cajeput"],
        objectSmells: [], scores: [-1, -2, -1, -1, 3, 1, 2, 1, -1, -2],
        state: ["fresh"], qualia: ["camphorous", "terpenic"], taste: [], scenes: ["bathroom", "laboratory"], effects: ["animating", "clinical"], colorAssociation: [{ color: "green", weight: 0.7 }, { color: "olive", weight: 0.5 }, { color: "silver", weight: 0.3 }]
      },
      {
        ref: "herbal:2",
        name: "Lavender",
        note: "clean, camphorous, faintly soapy — the most used herb in perfumery",
        materials: ["lavender oil", "lavandin", "linalool", "linalyl acetate"],
        objectSmells: [], scores: [0, -1, 0, 0, 0, 0, 1, 1, 0, -2],
        state: ["fresh"], qualia: ["camphorous"], taste: [], scenes: ["garden", "bathroom"], effects: ["meditative", "refreshing"], colorAssociation: [{ color: "violet", weight: 0.6 }, { color: "green", weight: 0.4 }]
      },
      {
        ref: "herbal:3",
        name: "Anisic",
        note: "liquorice and fennel: sweet, cool, numbing",
        materials: ["star anise", "fennel", "anethole", "estragole"],
        objectSmells: [], scores: [0, -1, 0, 2, 0, -1, 1, 0, 1, -1],
        state: ["dried"], qualia: [], taste: [], scenes: ["kitchen", "market"], effects: ["mysterious", "nostalgic"], colorAssociation: [{ color: "green", weight: 0.7 }, { color: "olive", weight: 0.5 }, { color: "silver", weight: 0.3 }]
      },
      {
        ref: "herbal:4",
        name: "Basilic",
        note: "green-anisic leaf, peppery and bruised",
        materials: ["basil oil", "methyl chavicol", "basil absolute"],
        objectSmells: [], scores: [0, 0, 1, 0, 2, 1, 2, 1, -1, 0],
        state: ["fresh"], qualia: ["green-sap"], taste: [], scenes: ["garden", "kitchen"], effects: ["animating"], colorAssociation: [{ color: "green", weight: 0.7 }, { color: "olive", weight: 0.5 }, { color: "silver", weight: 0.3 }]
      },
      {
        ref: "herbal:5",
        name: "Rosemary",
        note: "resinous needle-herb, hot stone behind it",
        materials: ["rosemary oil", "cineole", "rosemary absolute"],
        objectSmells: [], scores: [0, 0, -1, -1, 2, 1, 2, 1, 0, -1],
        state: ["fresh"], qualia: ["camphorous", "terpenic"], taste: [], scenes: ["mountain", "kitchen"], effects: ["animating", "meditative"], colorAssociation: [{ color: "green", weight: 0.7 }, { color: "olive", weight: 0.5 }, { color: "silver", weight: 0.3 }]
      },
      {
        ref: "herbal:6",
        name: "Sage / Artemisia",
        note: "bitter grey-green hillside, faintly animal",
        materials: ["clary sage", "artemisia", "wormwood"],
        objectSmells: [], scores: [1, 0, -2, -1, 1, 1, 1, 0, 1, 1],
        state: ["dried"], qualia: [], taste: [], scenes: ["mountain", "summer"], effects: ["austere", "meditative"], colorAssociation: [{ color: "green", weight: 0.7 }, { color: "olive", weight: 0.5 }, { color: "silver", weight: 0.3 }]
      },
      {
        ref: "herbal:7",
        name: "Thyme / Oregano",
        note: "phenolic kitchen herb, hot and medicinal",
        materials: ["thyme oil", "thymol", "oregano oil"],
        objectSmells: [], scores: [1, 2, -2, -1, 3, 1, 1, 0, 1, 0],
        state: ["dried"], qualia: ["phenolic"], taste: ["pungent"], scenes: ["kitchen", "mountain"], effects: ["animating"], colorAssociation: [{ color: "green", weight: 0.7 }, { color: "olive", weight: 0.5 }, { color: "silver", weight: 0.3 }]
      },
      {
        ref: "herbal:8",
        name: "Chamomile",
        note: "hay-apple herb, warm and slightly bitter",
        materials: ["chamomile roman", "chamomile blue", "chamomile absolute"],
        objectSmells: [], scores: [1, 1, -1, 1, 0, 1, 0, -1, 1, 0],
        state: ["dried"], qualia: [], taste: [], scenes: ["meadow"], effects: ["comforting", "meditative"], colorAssociation: [{ color: "gold", weight: 0.5 }, { color: "green", weight: 0.4 }]
      },
      {
        ref: "herbal:9",
        name: "Conifer Needle",
        note: "pine, fir, juniper: sap, turpentine, cold forest",
        materials: ["pine needle", "fir balsam", "juniper berry"],
        objectSmells: [], scores: [0, -1, 1, -1, 2, 2, 2, 1, 1, -1],
        state: ["fresh"], qualia: ["terpenic", "sticky"], taste: [], scenes: ["forest", "winter", "mountain"], effects: ["refreshing", "meditative"], colorAssociation: [{ color: "green", weight: 0.8 }]
      }
    ]
  },
  {
    id: "green",
    name: "Green",
    description: "Leaves, stems and sap — the smell of something growing, or just broken.",
    seamIn: "conifer needle → cut grass: needle gives way to blade",
    hue: 138, chroma: 0.145, colorAssociation: [{ color: "green", weight: 0.9 }, { color: "yellow", weight: 0.3 }, { color: "white", weight: 0.2 }],
    subs: [
      {
        ref: "green:0",
        name: "Grassy",
        note: "cut grass and galbanum: the greenest thing there is",
        materials: ["cis-3-hexenol", "galbanum"],
        objectSmells: ["cut grass accord"], scores: [-1, -2, 2, -2, 2, 1, 2, 2, -1, -1],
        state: ["living"], qualia: ["green-sap", "terpenic"], taste: [], scenes: ["meadow", "summer"], effects: ["refreshing", "nostalgic"], colorAssociation: [{ color: "green", weight: 0.9 }, { color: "yellow", weight: 0.3 }, { color: "white", weight: 0.2 }]
      },
      {
        ref: "green:1",
        name: "Leafy",
        note: "crushed leaf, cool and bitter",
        materials: ["leaf alcohol"],
        objectSmells: ["leafy accord", "crushed leaf base"], scores: [-1, -1, 2, -1, 1, 1, 1, 1, -1, 0],
        state: ["living"], qualia: ["green-sap"], taste: [], scenes: ["forest", "garden"], effects: ["refreshing"], colorAssociation: [{ color: "green", weight: 0.9 }, { color: "yellow", weight: 0.3 }, { color: "white", weight: 0.2 }]
      },
      {
        ref: "green:2",
        name: "Stemmy",
        note: "snapped stems and flower water",
        materials: ["hyacinth", "stemone", "tomato stem"],
        objectSmells: [], scores: [-1, -1, 2, -1, 2, 1, 1, 0, 0, 1],
        state: ["living"], qualia: ["green-sap"], taste: [], scenes: ["garden", "spring"], effects: ["wild", "refreshing"], colorAssociation: [{ color: "green", weight: 0.9 }, { color: "yellow", weight: 0.3 }, { color: "white", weight: 0.2 }]
      },
      {
        ref: "green:3",
        name: "Sap / Green Resin",
        note: "galbanum at full bitterness — green with a knife in it",
        materials: ["galbanum resinoid", "styrallyl acetate"],
        objectSmells: ["green resin accord"], scores: [1, -1, 1, -3, 3, 2, 2, 0, 1, 0],
        state: ["raw"], qualia: ["terpenic", "green-sap"], taste: [], scenes: ["forest"], effects: ["austere", "wild"], colorAssociation: [{ color: "green", weight: 0.9 }, { color: "yellow", weight: 0.3 }, { color: "white", weight: 0.2 }]
      },
      {
        ref: "green:4",
        name: "Violet Leaf",
        note: "damp leaf and cucumber skin",
        materials: ["violet leaf absolute", "nonadienal"],
        objectSmells: ["violet leaf accord"], scores: [-1, -1, 2, -1, 1, 0, 0, 0, 0, 0],
        state: ["living"], qualia: ["metallic", "gauzy"], taste: [], scenes: ["garden", "rain"], effects: ["meditative", "modern"], colorAssociation: [{ color: "green", weight: 0.7 }, { color: "violet", weight: 0.3 }]
      },
      {
        ref: "green:5",
        name: "Fig Leaf",
        note: "milky green: coconut, sap and bitterness at once",
        materials: ["fig leaf absolute", "stemone"],
        objectSmells: ["fig accord"], scores: [0, 0, 2, 0, 1, 0, 1, 0, 1, 0],
        state: ["living"], qualia: ["milky", "green-sap"], taste: [], scenes: ["garden", "summer"], effects: ["meditative"], colorAssociation: [{ color: "green", weight: 0.7 }, { color: "white", weight: 0.4 }]
      },
      {
        ref: "green:6",
        name: "Tomato Leaf",
        note: "hot green with a metallic sting",
        materials: ["tomato stem", "methyl jasmonate"],
        objectSmells: ["tomato leaf accord"], scores: [0, 1, 2, -1, 2, 1, 1, 0, 0, 1],
        state: ["living"], qualia: ["green-sap", "metallic"], taste: [], scenes: ["garden", "summer"], effects: ["wild", "nostalgic"], colorAssociation: [{ color: "green", weight: 0.9 }, { color: "yellow", weight: 0.3 }, { color: "white", weight: 0.2 }]
      },
      {
        ref: "green:7",
        name: "Cucumber",
        note: "cold water in a vegetable",
        materials: ["nonadienal"],
        objectSmells: ["cucumber accord", "melon-green note"], scores: [-2, -2, 3, 0, 1, -1, 1, 1, -2, -1],
        state: ["living"], qualia: ["gauzy"], taste: [], scenes: ["garden", "summer"], effects: ["refreshing", "clinical"], colorAssociation: [{ color: "green", weight: 0.9 }, { color: "yellow", weight: 0.3 }, { color: "white", weight: 0.2 }]
      }
    ]
  },
  {
    id: "citrus",
    name: "Citrus",
    description: "Zest and peel — the most volatile family, gone in twenty minutes and worth every one of them.",
    seamIn: "cucumber → bergamot: bitterness moves from green leaf to peel",
    hue: 102, chroma: 0.155, colorAssociation: [{ color: "yellow", weight: 0.9 }, { color: "orange", weight: 0.5 }, { color: "green", weight: 0.3 }],
    subs: [
      {
        ref: "citrus:0",
        name: "Lemon",
        note: "cold sharp zest: the sound a knife makes",
        materials: ["lemon oil", "citral", "lemon terpenes"],
        objectSmells: [], scores: [-3, -2, 2, 0, 3, 0, 3, 3, -3, -2],
        state: ["fresh"], qualia: ["terpenic"], taste: ["sour"], scenes: ["kitchen", "summer"], effects: ["refreshing", "animating"], colorAssociation: [{ color: "yellow", weight: 1 }]
      },
      {
        ref: "citrus:1",
        name: "Lime",
        note: "greener, more bitter, faintly sulfurous",
        materials: ["lime oil", "lime distilled", "lime terpenes"],
        objectSmells: [], scores: [-3, -2, 2, -1, 3, 0, 3, 2, -3, -1],
        state: ["fresh"], qualia: ["terpenic"], taste: ["sour"], scenes: ["bar", "summer"], effects: ["animating"], colorAssociation: [{ color: "green", weight: 0.7 }, { color: "yellow", weight: 0.6 }]
      },
      {
        ref: "citrus:2",
        name: "Bergamot",
        note: "the perfumer's citrus: floral, cool, slightly bitter",
        materials: ["bergamot oil", "bergamot FCF", "linalyl acetate"],
        objectSmells: [], scores: [-2, -1, 1, 0, 1, -1, 2, 2, -2, -1],
        state: ["fresh"], qualia: ["terpenic"], taste: [], scenes: ["garden", "dawn"], effects: ["luxurious", "refreshing"], colorAssociation: [{ color: "yellow", weight: 0.7 }, { color: "green", weight: 0.4 }]
      },
      {
        ref: "citrus:3",
        name: "Sweet Orange",
        note: "warm oily peel, immediately friendly",
        materials: ["sweet orange", "orange terpenes", "orange essence"],
        objectSmells: [], scores: [-2, 1, 2, 2, 0, -1, 2, 2, -2, -1],
        state: ["fresh"], qualia: ["oily", "waxy"], taste: [], scenes: ["kitchen", "winter"], effects: ["comforting"], colorAssociation: [{ color: "orange", weight: 1 }]
      },
      {
        ref: "citrus:4",
        name: "Mandarin",
        note: "soft, sweet, slightly dusty citrus",
        materials: ["mandarin oil", "tangerine", "methyl anthranilate"],
        objectSmells: [], scores: [-2, 1, 2, 2, -1, -1, 2, 2, -2, -1],
        state: ["fresh"], qualia: ["waxy"], taste: [], scenes: ["winter", "kitchen"], effects: ["comforting", "nostalgic"], colorAssociation: [{ color: "orange", weight: 0.8 }, { color: "gold", weight: 0.4 }]
      },
      {
        ref: "citrus:5",
        name: "Grapefruit",
        note: "bitter pith and a sulfur trace — citrus with a growl",
        materials: ["grapefruit oil", "nootkatone", "grapefruit mercaptan"],
        objectSmells: [], scores: [-2, -1, 2, -2, 3, 1, 2, 2, -2, -1],
        state: ["fresh"], qualia: ["sulfurous"], taste: [], scenes: ["summer", "dawn"], effects: ["animating", "modern"], colorAssociation: [{ color: "yellow", weight: 0.6 }, { color: "pink", weight: 0.5 }]
      },
      {
        ref: "citrus:6",
        name: "Yuzu / Citron",
        note: "aromatic, floral, cold-climate citrus",
        materials: ["yuzu oil", "citron oil"],
        objectSmells: ["sudachi note"], scores: [-2, -2, 2, 0, 2, 0, 2, 2, -2, -1],
        state: ["fresh"], qualia: ["terpenic"], taste: [], scenes: ["garden", "autumn"], effects: ["modern", "refreshing"], colorAssociation: [{ color: "yellow", weight: 0.8 }, { color: "green", weight: 0.4 }]
      },
      {
        ref: "citrus:7",
        name: "Petitgrain / Zest",
        note: "the tree rather than the fruit: leaf, twig, bitter oil",
        materials: ["petitgrain", "orange leaf"],
        objectSmells: ["zest accord"], scores: [-1, -1, 1, -1, 2, 1, 1, 1, 0, -1],
        state: ["fresh"], qualia: ["terpenic", "green-sap"], taste: [], scenes: ["garden"], effects: ["refreshing", "austere"], colorAssociation: [{ color: "green", weight: 0.6 }, { color: "yellow", weight: 0.4 }]
      }
    ]
  },
  {
    id: "fruity",
    name: "Fruity",
    description: "Orchard, berry, stone and tropical flesh — with ripeness treated as a state, not a different fruit.",
    seamIn: "zest → orchard: peel oil hands over to flesh, and flesh hands back to petals",
    hue: 24, chroma: 0.145, colorAssociation: [{ color: "red", weight: 0.7 }, { color: "coral", weight: 0.6 }, { color: "purple", weight: 0.3 }],
    subs: [
      {
        ref: "fruity:0",
        name: "Apple / Pear",
        note: "crisp esters: cold fruit, thin skin, a clean snap",
        materials: ["apple esters", "hexyl acetate", "Manzanate"],
        objectSmells: ["pear accord"], scores: [-2, -1, 3, 1, 2, -1, 1, 2, -2, -1],
        state: ["fresh"], qualia: ["fizzy"], taste: [], scenes: ["orchard", "autumn"], effects: ["modern", "refreshing"], colorAssociation: [{ color: "green", weight: 0.6 }, { color: "yellow", weight: 0.4 }]
      },
      {
        ref: "fruity:1",
        name: "Peach / Apricot",
        note: "velvet skin and warm flesh",
        materials: ["gamma-undecalactone"],
        objectSmells: ["peach accord", "apricot accord"], scores: [0, 1, 2, 2, -2, -2, 1, 1, 0, 0],
        state: ["fresh"], qualia: ["milky"], taste: [], scenes: ["orchard", "summer"], effects: ["comforting", "nostalgic"], colorAssociation: [{ color: "coral", weight: 0.8 }, { color: "gold", weight: 0.4 }]
      },
      {
        ref: "fruity:2",
        name: "Plum",
        note: "cool dark skin over sweet flesh",
        materials: ["damascenone"],
        objectSmells: ["plum accord", "prune note"], scores: [1, 1, 2, 2, -1, -1, 1, -1, 1, 1],
        state: ["fresh"], qualia: [], taste: [], scenes: ["orchard", "autumn"], effects: ["seductive", "luxurious"], colorAssociation: [{ color: "purple", weight: 0.7 }, { color: "red", weight: 0.5 }]
      },
      {
        ref: "fruity:3",
        name: "Cherry / Almond",
        note: "marzipan and stone: sweet with a bitter kernel",
        materials: ["benzaldehyde", "bitter almond"],
        objectSmells: ["cherry accord"], scores: [1, 1, 0, 2, 0, -1, 1, 0, 1, 0],
        state: ["fresh"], qualia: [], taste: [], scenes: ["kitchen", "spring"], effects: ["nostalgic"], colorAssociation: [{ color: "red", weight: 0.8 }, { color: "pink", weight: 0.4 }]
      },
      {
        ref: "fruity:4",
        name: "Berry",
        note: "crushed red fruit, tart and jammy at once",
        materials: ["raspberry ketone", "furaneol"],
        objectSmells: ["blackberry accord"], scores: [0, 0, 3, 2, 1, 0, 1, 1, 0, 0],
        state: ["fresh"], qualia: [], taste: ["sour"], scenes: ["garden", "summer"], effects: ["nostalgic", "wild"], colorAssociation: [{ color: "red", weight: 0.8 }, { color: "magenta", weight: 0.5 }]
      },
      {
        ref: "fruity:5",
        name: "Cassis",
        note: "blackcurrant bud: sulfurous, catty, thrillingly sharp",
        materials: ["blackcurrant bud", "buchu leaf"],
        objectSmells: ["cassis accord"], scores: [-1, -1, 2, 0, 3, 1, 2, -1, 0, 1],
        state: ["raw"], qualia: ["sulfurous", "green-sap"], taste: [], scenes: ["garden", "spring"], effects: ["wild", "modern"], colorAssociation: [{ color: "purple", weight: 0.7 }, { color: "green", weight: 0.3 }]
      },
      {
        ref: "fruity:6",
        name: "Fig",
        note: "green, milky and jammy in one fruit",
        materials: ["fig lactone", "stemone"],
        objectSmells: ["fig accord"], scores: [1, 1, 2, 2, 0, -1, 1, 0, 1, 0],
        state: ["fresh"], qualia: ["milky", "green-sap"], taste: [], scenes: ["garden", "summer"], effects: ["comforting", "meditative"], colorAssociation: [{ color: "purple", weight: 0.6 }, { color: "green", weight: 0.5 }]
      },
      {
        ref: "fruity:7",
        name: "Tropical",
        note: "sun-hot pulp: mango, passion fruit, pineapple",
        materials: ["mango", "passion fruit", "pineapple", "allyl hexanoate"],
        objectSmells: [], scores: [1, 3, 2, 3, -1, -2, 2, 2, 0, 1],
        state: ["fresh"], qualia: ["sticky", "sulfurous"], taste: [], scenes: ["beach", "summer"], effects: ["wild", "comforting"], colorAssociation: [{ color: "yellow", weight: 0.7 }, { color: "orange", weight: 0.6 }]
      },
      {
        ref: "fruity:8",
        name: "Dried Fruit",
        note: "raisin, date, fig leather — sugar concentrated by air",
        materials: [],
        objectSmells: ["raisin note", "date accord", "dried fig note"], scores: [2, 2, -1, 3, -1, 1, 0, -2, 2, 1],
        state: ["dried"], qualia: ["sticky"], taste: [], scenes: ["market", "winter"], effects: ["nostalgic", "luxurious"], colorAssociation: [{ color: "brown", weight: 0.7 }, { color: "purple", weight: 0.4 }]
      },
      {
        ref: "fruity:9",
        name: "Jammy",
        note: "fruit cooked down: dense, dark, slightly burnt",
        materials: ["furaneol"],
        objectSmells: ["jam accord", "cooked fruit base"], scores: [2, 2, 1, 3, 0, -1, 1, -1, 1, 1],
        state: ["cooked"], qualia: ["sticky"], taste: [], scenes: ["kitchen"], effects: ["comforting", "nostalgic"], colorAssociation: [{ color: "red", weight: 0.7 }, { color: "brown", weight: 0.4 }]
      }
    ]
  }
];

const TAXONOMY_COUNTS = {
  familyCount: FAMILIES.length,
  subfamilyCount: FAMILIES.reduce((count, family) => count + family.subs.length, 0),
  materialCount: new Set(FAMILIES.flatMap(family => family.subs.flatMap(sub => sub.materials))).size,
  axisCount: AXES.length
};

const BRIDGES = [
  { a: "floral:3", b: "animalic:6", because: "indole, the same molecule in both" },
  { a: "floral:8", b: "sweet:0", because: "heliotropin sits in both accords" },
  { a: "floral:2", b: "earthy:2", because: "orris butter is as rooty as it is floral" },
  { a: "floral:1", b: "mineral:4", because: "rose oxide reads as cold metal" },
  { a: "floral:1", b: "fruity:4", because: "the rose-raspberry bond (damascones)" },
  { a: "floral:1", b: "woody:4", because: "rose-oud, the most reproduced accord of the last 20 years" },
  { a: "floral:9", b: "fruity:1", because: "osmanthus is an apricot with petals" },
  { a: "lactonic:3", b: "fruity:1", because: "the same lactone, read as texture or as fruit" },
  { a: "lactonic:2", b: "woody:1", because: "milk is what they share" },
  { a: "lactonic:1", b: "fermented:4", because: "diacetyl on either side of the turn" },
  { a: "sweet:3", b: "animalic:7", because: "honey turns animalic above one percent" },
  { a: "sweet:4", b: "roasted:3", because: "the same nut before and after the pan" },
  { a: "fermented:2", b: "alcoholic:1", because: "sediment and bubble" },
  { a: "fermented:5", b: "animalic:5", because: "isovaleric acid does both jobs" },
  { a: "alcoholic:3", b: "woody:8", because: "the barrel is the wood" },
  { a: "roasted:7", b: "animalic:3", because: "birch tar, shared outright" },
  { a: "roasted:7", b: "industrial:6", because: "the same phenolics, different century" },
  { a: "roasted:4", b: "woody:4", because: "shared phenolics" },
  { a: "animalic:9", b: "marine:0", because: "salt and skin" },
  { a: "animalic:9", b: "woody:7", because: "ambergris is what driftwood is imitating" },
  { a: "animalic:1", b: "woody:3", because: "cashmeran and ambroxan work both jobs" },
  { a: "resinous:7", b: "green:0", because: "cut grass and new-mown hay are one smell drying" },
  { a: "resinous:7", b: "fruity:3", because: "hay, almond and tonka overlap" },
  { a: "resinous:8", b: "animalic:3", because: "cured leaf, cured hide" },
  { a: "resinous:6", b: "herbal:9", because: "colophony is distilled conifer" },
  { a: "spicy:7", b: "animalic:3", because: "saffron is the shortcut to leather" },
  { a: "spicy:8", b: "animalic:2", because: "the same molecule, one dose apart" },
  { a: "spicy:2", b: "herbal:1", because: "cineole in both" },
  { a: "woody:0", b: "herbal:1", because: "the camphoraceous wood cluster" },
  { a: "woody:2", b: "roasted:4", because: "guaiacol names them both" },
  { a: "earthy:6", b: "citrus:2", because: "the two poles of the chypre" },
  { a: "earthy:1", b: "mineral:1", because: "rain needs stone to smell of anything" },
  { a: "earthy:5", b: "marine:1", because: "sulfur and umami, land and sea versions" },
  { a: "mineral:0", b: "roasted:5", because: "gunflint and cold hearth" },
  { a: "mineral:5", b: "marine:0", because: "salt with and without the water" },
  { a: "mineral:4", b: "atmospheric:0", because: "cold metal and ozone are the same impression" },
  { a: "industrial:1", b: "floral:4", because: "tuberose has a rubber facet nobody planned" },
  { a: "industrial:3", b: "fruity:0", because: "fruit esters are solvents at heart" },
  { a: "marine:4", b: "fruity:7", because: "calone is a melon that never ripens" },
  { a: "atmospheric:1", b: "citrus:0", because: "decanal is described as citrus peel" },
  { a: "atmospheric:1", b: "domestic:0", because: "the soap accord is aldehyde plus musk" },
  { a: "atmospheric:2", b: "herbal:0", because: "cold air and menthol are both trigeminal, not olfactory" },
  { a: "atmospheric:2", b: "earthy:1", because: "the air before rain and the ground after it" },
  { a: "domestic:4", b: "woody:8", because: "lignin and vanillin" },
  { a: "domestic:7", b: "floral:8", because: "violet powder is the link" },
  { a: "domestic:5", b: "sweet:3", because: "beeswax is in both" },
  { a: "herbal:8", b: "resinous:7", because: "hay-apple, shared" },
  { a: "green:7", b: "marine:5", because: "nonadienal reads as water" },
  { a: "tea:1", b: "tea:2", because: "green and black tea share the dried leaf character but differ in oxidation" },
  { a: "tea:0", b: "herbal:8", because: "white tea's delicate dried leaf meets chamomile's hay-apple herb" },
  { a: "tea:3", b: "roasted:4", because: "smoked tea shares wood-smoke phenolics" },
  { a: "tea:1", b: "green:1", because: "green tea and crushed leaf share a cool, bitter leaf register" },
  { a: "tea:2", b: "domestic:3", because: "dry black tea and paper share tannin, pulp and oxidized dry fibre" },
  { a: "tea:2", b: "fermented:3", because: "black tea and malt both become dry, malty and tannic through processing" },
  { a: "green:5", b: "lactonic:2", because: "fig milk and coconut milk" },
  { a: "citrus:5", b: "fruity:5", because: "thiols at trace level" },
  { a: "citrus:7", b: "green:1", because: "the leaf of the fruit tree" }
];

const CLASSICAL_ACCORDS = [
  { name: "Eau de Cologne", since: 1709, note: "Zest over aromatics. The oldest surviving accord still in production.", of: ["citrus:2", "citrus:0", "floral:5", "herbal:5", "herbal:2"] },
  { name: "Fougère", since: 1882, note: "Lavender + coumarin + oakmoss, geranium optional. Smells of no fern whatsoever.", of: ["herbal:2", "resinous:7", "earthy:6", "floral:1"] },
  { name: "Chypre", since: 1917, note: "A vertical contrast: cold bergamot on top, labdanum and moss underneath, nothing comfortable between.", of: ["citrus:2", "earthy:6", "earthy:3", "resinous:3", "floral:1"] },
  { name: "Ambreine / Amber", since: 1905, note: "Labdanum + vanillin + musk. The accord that made 'oriental' a category and then renamed it.", of: ["resinous:3", "sweet:0", "animalic:0", "citrus:2"] },
  { name: "Cuir / Leather", since: 1875, note: "Birch tar and quinoline, saffron for lift, tobacco for sweetness.", of: ["animalic:3", "roasted:7", "spicy:7", "resinous:8"] },
  { name: "Gourmand", since: 1992, note: "Edible base notes worn as perfume. The newest accord that changed the market.", of: ["sweet:0", "sweet:1", "roasted:1", "lactonic:4", "resinous:7"] },
  { name: "Modern Fresh / Aquatic", since: 1988, note: "Calone and helional over transparent woods — what replaced fougère in men's mass fragrance.", of: ["atmospheric:0", "marine:4", "citrus:0", "woody:3"] },
  { name: "Rose–Oud", since: 2002, note: "A chord, not a neighbourhood: 12 o'clock married to 8 o'clock.", of: ["floral:1", "woody:4", "spicy:7", "resinous:3"] },
  { name: "Chanel-type Aldehydic Floral", since: 1921, note: "Aldehydes as a lens in front of a floral bouquet. The reason Atmospheric sits beside Floral here.", of: ["atmospheric:1", "floral:1", "floral:3", "woody:1", "animalic:0"] },
  { name: "Natural Wine", since: null, note: "Lees, funk, soil and flint. Modelled as an accord because it is a construction, not a facet.", of: ["fermented:2", "fermented:1", "alcoholic:0", "earthy:0", "fermented:7", "mineral:0"] }
];

const SWATCH_COLORS = {
  white: "#f6f4ef", ivory: "#f2ead6", cream: "#f0e3c4", yellow: "#ecd93f",
  gold: "#d5a531", amber: "#c8801f", orange: "#e07a22", coral: "#e8705f",
  red: "#c23b32", pink: "#e388a8", rose: "#d16b86", magenta: "#bd3f80",
  violet: "#8a6bb8", purple: "#6f4a91", blue: "#3f6fae", cyan: "#4fb4c9",
  turquoise: "#40b39c", green: "#5f9c48", olive: "#7f8542", brown: "#7a5236",
  tan: "#b99268", beige: "#d6c8ac", grey: "#8d938f", silver: "#c2c7c6",
  black: "#1b1f1e", transparent: "#dfe6e4", iridescent: "#9fd0c6"
};

const DESCRIPTOR_FIELDS = {
  qualia: "qualia",
  taste: "taste",
  effect: "effects",
  state: "state",
  scene: "scenes"
};

const DESCRIPTOR_USAGE_COUNTS = Object.fromEntries(
  Object.keys(DESCRIPTOR_FIELDS).map(type => [type, new Map()])
);

for (const family of FAMILIES) {
  for (const sub of family.subs) {
    for (const [type, field] of Object.entries(DESCRIPTOR_FIELDS)) {
      for (const tag of new Set(sub[field] || [])) {
        const counts = DESCRIPTOR_USAGE_COUNTS[type];
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
  }
}

function getDescriptorUsageCount(type, tag) {
  return DESCRIPTOR_USAGE_COUNTS[type]?.get(tag) || 0;
}

function createDescriptorFilterKey(type, id, score) {
  if (type === "axis") {
    if (!AXIS_IDS.includes(id) || !Number.isInteger(score) || score < AXIS_SCORE_MIN || score > AXIS_SCORE_MAX) {
      throw new Error(`Invalid axis descriptor filter: ${id}:${score}`);
    }
    return JSON.stringify([type, id, score]);
  }

  if (!DESCRIPTOR_FIELDS[type] || typeof id !== "string" || !id) {
    throw new Error(`Invalid descriptor filter: ${type}:${id}`);
  }
  return JSON.stringify([type, id]);
}

function parseDescriptorFilterKey(key) {
  let parts;
  try {
    parts = JSON.parse(key);
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }

  if (!Array.isArray(parts)) return null;
  const [type, id, score] = parts;
  if (type === "axis") {
    return AXIS_IDS.includes(id) && Number.isInteger(score) && score >= AXIS_SCORE_MIN && score <= AXIS_SCORE_MAX
      ? { type, id, score }
      : null;
  }
  return DESCRIPTOR_FIELDS[type] && typeof id === "string" && id
    ? { type, id }
    : null;
}

function validateTaxonomyData() {
  if (AXES.length !== AXIS_IDS.length || AXES.some((axis, index) => axis.id !== AXIS_IDS[index])) {
    throw new Error("Taxonomy axis definitions must match AXIS_IDS order.");
  }
  if (AXES.some(axis => axis.lexicon.length !== AXIS_SCORE_COUNT)) {
    throw new Error(`Each axis lexicon must contain ${AXIS_SCORE_COUNT} scores.`);
  }

  for (const family of FAMILIES) {
    for (const sub of family.subs) {
      if (!Array.isArray(sub.scores) || sub.scores.length !== AXIS_IDS.length) {
        throw new Error(`Facet ${sub.ref} must provide one score for each axis.`);
      }
      if (sub.scores.some(score =>
        !Number.isInteger(score) || score < AXIS_SCORE_MIN || score > AXIS_SCORE_MAX
      )) {
        throw new Error(`Facet ${sub.ref} has an axis score outside the supported range.`);
      }
    }
  }
}

validateTaxonomyData();
