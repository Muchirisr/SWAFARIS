export const hemingwaysRiverCampMara = {
  id: "hemingways-river-camp-mara", // NEW lodge; id without a sub-region suffix, as for Hemingways Ol Seki Mara (founder decision 2026-12-28)
  name: "Hemingways River Camp Mara",
  country: "Kenya",
  region: "Maasai Mara",
  subRegion: "Mara North Conservancy",
  ecosystem: "Riverine corridor and savannah plains along the Njageteck River and the Ngoyanai Springs inside a community-leased conservancy",
  propertyType: "Intimate Luxury Tented Safari Camp and Suites",
  accommodationStyle: "Canvas-and-wood tented units with private verandas, en-suite bathrooms and indoor and outdoor showers: Classic Safari Tents (guests aged 8 and over), one Family Safari Suite and one Private Safari Suite (two-bedroom suites of about 180 square metres with a lounge and veranda, open to all ages)",
  locationDetail: "Eight tented units on the Njageteck River in the Mara North Conservancy, started in 2006 as the private family home of Richard and Liz Roberts and run as Richard's River Camp, then bought by the Hemingways Collection in July 2025 and refurbished in 2026 (both dates REQUIRES_VERIFICATION)",
  nearestAirstrips: [
    "Mara North Airstrip: about 40 to 45 minutes by air from Wilson Airport in Nairobi, then about 40 to 60 minutes by road to camp (REQUIRES_VERIFICATION)",
  ],
  nearestGate: "REQUIRES_VERIFICATION",
  accessibilityNotes: "Reached by bush flight into the Mara North Airstrip with a vehicle transfer across conservancy tracks that often doubles as a game drive; soft-bag weight limits apply on the light aircraft. The camp is unfenced, with uneven natural ground and steps up to the tents and verandas.",

  // The research document gives a Classic Safari Tent range of about $840 to $1,320 per person sharing per night
  // across the seasons, full board, on the rack basis, and marks nothing as a published non-resident rate.
  // Entered as UNVERIFIED per founder decision 2026-12-28 (the same basis as Hemingways Ol Seki Mara); re-derive
  // the tier once the lodge confirms its published non-resident rate. Suite rates, agent and resident rates,
  // conservancy and reserve fees, vehicle and excursion charges and offers are left out on purpose, and no other
  // figure from a lodge-supplied rate sheet is used here. Park and conservancy fees stay excluded under the
  // pricing rules.
  priceRangeMinUsd: 840,
  priceRangeMaxUsd: 1320,

  // The document states a self-stated tier of Luxury, preserved in rawMarketTier. Midpoint of $840-1,320 = $1,080
  // per person per night, already above $800 (no doubling needed), so the price-guide midpoint gives Ultra
  // Luxury. Tier 3 is the cap for any budgetTier above Premium. Note: Ultra Luxury lodges show only to travellers
  // who chose Ultra Luxury.
  rawMarketTier: "Luxury",
  swafarisExperienceTier: "Tier 3",
  budgetTier: "Ultra Luxury",

  experienceIdentity: "REQUIRES_VERIFICATION",
  // Approved 2026-12-28. Hemingways Eden Residence is named now and ingested alongside it.
  pairsWellWith: ["Hemingways Nairobi", "Hemingways Eden Residence", "Hemingways Watamu"],

  rawSourceJson: {
    officialBrandName: "Hemingways River Camp Mara (formerly Richard's River Camp; Hemingways Collection)",
    unitBreakdown: "8 tented units: 6 Classic Safari Tents, 1 Family Safari Suite and 1 Private Safari Suite",
    priceRange: "About $840-1,320 USD per person sharing per night for a Classic Safari Tent across the seasons, full board, rack basis (research estimate; REQUIRES_VERIFICATION).",
  },

  experienceDna: {
    // CORRECTED 2026-12-28: source lists "Intimate | Wild | Peaceful". "Intimate" is not a canonical tone. It
    // resolves to Exclusive (founder-approved, as at Hemingways Ol Seki Mara) because the document supports it
    // with an eight-tent footprint.
    emotionalTone: ["Exclusive", "Wild", "Peaceful"],

    // CORRECTED 2026-12-28: source "Immersive Nature | Restorative". "Immersive Nature" is a word-order variant of
    // canonical Nature Immersion, and "Restorative" resolves to Wellness.
    energyType: ["Nature Immersion", "Wellness"],

    experiencePace: "Balanced", // canonical as stated

    // CORRECTED 2026-12-28: source "Eco-Luxury | Heritage Luxury". "Heritage Luxury" resolves to Authentic Luxury
    // (broad value); "Eco-Luxury" is the detailed value Eco Luxury (founder-approved).
    comfortPhilosophy: ["Authentic Luxury"],
    comfortPhilosophyDetailed: "Eco Luxury",

    // CORRECTED 2026-12-28: source "Mid-Journey Peak (or Safari Climax)". Mid-Journey Peak was folded into Safari
    // Climax in the v1.1 ontology merge, so both names are one canonical role.
    journeyRole: "Safari Climax",

    // Source archetypes: Families, Luxury Adventurers, Honeymooners, Slow Travelers.
    idealTravelersPrimary: ["Families", "Luxury Adventurers", "Honeymooners", "Slow Travelers"],
    idealTravelersSecondary: [],

    intensityScore: 6,
    relaxationScore: 8,
    authenticityScore: 8,
    premiumScore: 8,
    adventureScore: 7,
    privacyScore: 8,
    wildlifeExperienceScore: 9,
    culturalImmersionScore: 6,
    familySuitabilityScore: 8,
    comfortScore: 8,
    socialDynamic: "Balanced", // canonical as stated
    travelFatigue: "Low", // canonical as stated
  },

  operationalIntelligence: {
    accessibilityScore: null, // REQUIRES_VERIFICATION
    transferTime: "About 40 to 45 minutes by air from Wilson Airport to the Mara North Airstrip, then about 40 to 60 minutes by road to camp; the overland drive time from Nairobi is REQUIRES_VERIFICATION",
    // The document states a closure from 10 April to 10 May 2027, founder-approved for entry on 2026-12-28.
    seasonalAccessibility: "Stated closure from 10 April to 10 May 2027 (REQUIRES_VERIFICATION). A two-night minimum stay applies in the high and premium seasons. Heavy rains can affect bush tracks and weather-dependent transfers.",
    electricitySystem: "Solar powered; generator back-up and in-tent charging details REQUIRES_VERIFICATION",
    powerReliability: "REQUIRES_VERIFICATION",
    waterReliability: "Solar-heated hot water with indoor and outdoor showers; pressure and filtration details REQUIRES_VERIFICATION",
    internetAvailability: "Complimentary Wi-Fi is offered; speed and coverage in the tents REQUIRES_VERIFICATION",
    mobileNetwork: "REQUIRES_VERIFICATION",
    medicalAccess: "REQUIRES_VERIFICATION",
    // Children under 8 cannot stay in the Classic Safari Tents, but the two Family and Private Safari Suites accept
    // all ages and Families is a primary type (founder-approved 2026-12-28).
    childFriendly: true,
    // Unfenced riverside bush with uneven ground and steps; step-free access REQUIRES_VERIFICATION (founder-approved).
    mobilityFriendly: false,
    operationalLimitations: [
      "Stated closure from 10 April to 10 May 2027, and a two-night minimum in the high and premium seasons",
      "Classic Safari Tents take guests aged 8 and over; younger children need the Family or Private Safari Suite",
      "Unfenced camp: wildlife moves through, and canvas walls let night sounds in, which can disturb light sleepers",
      "Uneven natural ground and steps to the tents and verandas",
      "Excursions into the main Mara Reserve and a private safari vehicle cost extra",
      "Soft-bag weight limits on the light aircraft",
    ],
  },

  travelerMatches: [
    // The research document gives no match strength, so it is left null (REQUIRES_VERIFICATION).
    // The document names "Multi-Generational / Family Travelers" and "Slow Travelers" without an official
    // archetype; the archetype names below were proposed and approved by the founder on 2026-12-28.
    {
      fitType: "ideal",
      category: "Families",
      archetype: "The Early-Stage Nurturers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "The two-bedroom Family and Private Safari Suites (about 180 square metres with a lounge and veranda) accept all ages, which is unusual in a small Mara camp.",
      supportingSignals: ["Family suites with no age limit", "Family suitability score 8/10", "Eight-tent scale with personal service"],
      mismatchConditions: ["Classic Safari Tents are for guests aged 8 and over", "Unfenced camp"],
    },
    {
      fitType: "ideal",
      category: "Luxury Adventurers",
      archetype: "The High-Octane Collector",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Day and night game drives, guided bush walks and conservancy wildlife tracking sit alongside classic canvas comfort and full-board service.",
      supportingSignals: ["Day and night drives and guided walks included", "Strong predator presence in Mara North", "Wildlife experience score 9/10"],
      mismatchConditions: ["A private vehicle and main Reserve excursions cost extra"],
    },
    {
      fitType: "ideal",
      category: "Honeymooners",
      archetype: "The Sanctuary Seekers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "An eight-tent scale, a secluded riverside setting and private verandas suit couples looking for an intimate bush stay.",
      supportingSignals: ["Privacy score 8/10", "Private verandas on the river", "Small camp"],
      mismatchConditions: ["Canvas walls carry night sounds", "Game drives are shared unless a private vehicle is booked"],
    },
    {
      fitType: "ideal",
      category: "Slow Travelers",
      archetype: "The Biophilic Restorer",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Flexible schedules and unhurried veranda time beside the river reward longer stays of three or four nights.",
      supportingSignals: ["Relaxation score 8/10", "River frontage", "Flexible meal pacing"],
      mismatchConditions: ["A two-night minimum applies in the high and premium seasons", "Closed from 10 April to 10 May 2027"],
    },
    // DROPPED/REDIRECTED 2026-12-28: the source's incompatible entries "Travelers Seeking Fenced, Soundproof
    // Hotel-Style Rooms" and "Travelers Visiting 10 April - 10 May 2027" are not archetypes. The guidance is
    // kept in operationalLimitations and recommendationNotes.
  ],

  journeyIntelligence: {
    idealStayDuration: "3 to 4 nights",
    recommendedPositionNote: "Source role \"Mid-Journey Peak (or Safari Climax)\" resolves to Safari Climax (Mid-Journey Peak was folded into Safari Climax in the v1.1 ontology merge).",
    whatShouldComeBefore: "A one or two night Nairobi stay (such as Hemingways Nairobi or Hemingways Eden Residence) or an earlier conservation or safari stop",
    whatShouldComeAfter: "A coastal recovery stay such as Hemingways Watamu, or the return and departure through Nairobi",
    emotionalTransitionRationale: "Moves travellers from arrival or an earlier stop into an intimate, wildlife-rich riverine camp with a balanced rhythm of active drives and quiet camp time, before a coastal reset or departure.",
  },

  narrative: {
    whyChosen: "An intimate eight-tent riverside camp in the Mara North Conservancy with two-bedroom family suites that welcome all ages, as a Mara highlight for families, couples and wildlife-focused travellers.",
    bestUsedFor: "Families wanting suite space in a small camp, adventure-minded travellers who want day and night drives and bush walks, honeymooners and slow travellers who enjoy veranda time beside the river.",
    lessSuitableFor: "Travellers who need a fenced, soundproof hotel-style room, anyone visiting during the stated closure window, and guests expecting main Reserve river crossings without extra transfers and park fees.",
    overview: "Hemingways River Camp Mara is an intimate luxury tented camp on the Njageteck River in the Mara North Conservancy. It began in 2006 as the private family home of the conservationists Richard and Liz Roberts and operated as Richard's River Camp before joining the Hemingways Collection in 2025 and being refurbished in 2026. It pairs classic canvas living and two-bedroom family and private suites with personal hospitality and conservancy wildlife access.",
    emotionalFeel: "Intimate, personal and closely tied to the surrounding bush, balancing unhurried riverside calm with the clear presence of wild animals in an unfenced conservancy.",
    sensorySignature: {
      visual: ["Njageteck River frontage", "Acacia and riverine bushland", "Canvas interiors and open verandas"],
      auditory: ["River and bush sounds", "Birdsong", "Night calls of wildlife (specific reports REQUIRES_VERIFICATION)"],
      olfactory: ["Fresh bush air and warm canvas and timber (specific scents REQUIRES_VERIFICATION)"],
    },
    positiveSignals: [
      "An eight-tent scale that supports attentive, tailored hosting",
      "Two-bedroom family and private suites that give groups space without losing intimacy",
      "A full-board core package with day and night drives, guided bush walks, laundry, local airstrip transfers and house drinks",
    ],
    negativeSignals: [
      "Extra cost for main Mara Reserve excursions and for a private safari vehicle",
      "A stated closure from 10 April to 10 May 2027, and a two-night minimum in the high and premium seasons",
      "Canvas and an unfenced setting need comfort with natural sounds and bush safety routines",
    ],
    hiddenGems: [
      "A residential, personal warmth from the camp's origin as a family home, with two-bedroom suites that are rare among small Mara camps",
    ],
    signatureMemory: "Unwinding on a private veranda over the Njageteck River as dusk settles after a day of conservancy game tracking (a guest-reported moment would REQUIRE_VERIFICATION).",
    expectationManagement: "Travellers should confirm the closure window, the age rule for the Classic Safari Tents compared with the suites, the extra cost of main Reserve visits and private vehicles, and the soft-bag limit on the flight in.",
    idealNights: "3 to 4 nights",
  },

  recommendationNotes: {
    recommendConditions: [
      "An intimate eight-tent luxury camp in the Mara North Conservancy with day and night drives and bush walks",
      "Families or small groups who want two-bedroom suite space",
      "Couples and slow travellers who want river views and unhurried days",
    ],
    doNotRecommendConditions: [
      "Travel during the stated closure from 10 April to 10 May 2027",
      "Travellers who need a fenced, soundproof hotel-style room",
      "Travellers who expect main Reserve river crossings without extra transfer and park fees",
      "Families with children under 8 who would stay in the Classic Safari Tents rather than a suite",
    ],
    // Held at Medium Confidence per founder decision 2026-12-28 (the research document rates itself High).
    confidenceLevel: "Medium Confidence",
    competitiveAdvantage: "An eight-tent scale and conservation heritage in Mara North, a full-board package with night drives and bush walks, and two-bedroom suites for families and private groups.",
    mainLimitation: "Extra cost for main Reserve drives and private vehicles, and the stated seasonal closure.",
    positioningSummary: "An intimate riverine luxury tented camp and suite retreat in the Mara North Conservancy, ideal for families, couples and wildlife-focused travellers who want personal service and balanced bush immersion as a mid-journey or safari-climax highlight.",
  },

  pairings: [
    {
      pairedEntity: "Hemingways Nairobi (Nairobi)",
      pairingCategory: "Complementary Ecosystem",
      rationale: "Manicured highland gardens in Nairobi contrast with the riverine wildlife of Mara North.",
    },
    {
      pairedEntity: "Hemingways Watamu (Watamu)",
      pairingCategory: "Complementary Region",
      rationale: "A city, bush and beach circuit that ends with a coastal reset after the Mara.",
    },
    {
      pairedEntity: "Hemingways Eden Residence (Nairobi)",
      pairingCategory: "Complementary Experience",
      rationale: "An art-filled Nairobi residence as a quiet one or two night start before flying into the conservancy.",
    },
  ],

  dataQuality: {
    researchDate: null,
    sourcesConsulted: ["Gemini research document"],
    confidenceLevel: "Medium Confidence",
    verificationRequirements: [
      "Price range and price basis: the lodge's published non-resident rate and the board basis shown",
      "Closure from 10 April to 10 May 2027",
      "Acquisition by the Hemingways Collection in July 2025 and the 2026 refurbishment",
      "Distance and drive time to the nearest gate, and the overland drive time from Nairobi",
      "Step-free access and pathway details",
      "Solar and generator specifications, Wi-Fi speed and coverage, and mobile coverage",
      "On-site medical cover and evacuation arrangements",
      "Match strength for each archetype",
    ],
  },
};
