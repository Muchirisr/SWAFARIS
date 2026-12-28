export const hemingwaysOlSekiMara = {
  id: "hemingways-ol-seki-mara", // NEW lodge; id without a sub-region suffix (founder decision 2026-12-28)
  name: "Hemingways Ol Seki Mara",
  country: "Kenya",
  region: "Maasai Mara",
  subRegion: "Naboisho Conservancy",
  ecosystem: "Savannah: an elevated rocky escarpment overlooking open plains and wooded hills inside a private, community-owned wildlife conservancy, with a salt lick below the camp",
  propertyType: "Private Conservancy Luxury Tented Camp and Villas",
  accommodationStyle: "Domed canvas suites (Nina Tents, guests aged 8 and over) on a rocky ridge, plus two exclusive-use private villas (Simba and Chui) with their own vehicle, chef, butler and plunge pool; solar power with fans and natural ventilation rather than air conditioning; classic safari styling",
  locationDetail: "Perched on a rocky bluff in the Naboisho Conservancy, which pools land owned by more than 500 Maasai landowners; part of the Hemingways collection. Number of tents is REQUIRES_VERIFICATION (the research document says both 8 to 10 and 10, plus two villas)",
  nearestAirstrips: [
    "Ol Seki Airstrip: about 10 minutes by road to camp; about 40 minutes by air from Wilson Airport in Nairobi (REQUIRES_VERIFICATION)",
  ],
  nearestGate: "REQUIRES_VERIFICATION",
  accessibilityNotes: "Reached by bush flight into the Ol Seki Naboisho airstrip with a camp transfer. The camp is built into a rocky bluff, with stone steps between the tents and the main mess tent; the farthest tents involve the most climbing.",

  // The research document gives a Nina Tent range of about $905 to $1,500 per person sharing per night across
  // the seasons, and marks nothing as a published non-resident rate. Entered as UNVERIFIED per founder decision
  // 2026-12-28; re-derive the tier once the lodge confirms its published non-resident rate. Villa rates,
  // resident rates and conservancy fees are left out on purpose, and no other figure from a lodge-supplied rate
  // sheet is used here. Park and conservancy fees stay excluded under the pricing rules.
  priceRangeMinUsd: 905,
  priceRangeMaxUsd: 1500,

  // The document states no self-stated market tier. Midpoint of $905-1,500 = about $1,203 per person, which is
  // already above $800 before doubling, so the tier is Ultra Luxury. Tier 3 is the cap for any budgetTier above
  // Premium.
  rawMarketTier: "REQUIRES_VERIFICATION",
  swafarisExperienceTier: "Tier 3",
  budgetTier: "Ultra Luxury",

  experienceIdentity: "REQUIRES_VERIFICATION",
  // Approved 2026-12-28. Hemingways Nairobi is not in the knowledge base yet; it is named now and ingested next.
  pairsWellWith: ["Hemingways Watamu", "Lewa Wilderness", "Hemingways Nairobi"],

  rawSourceJson: {
    officialBrandName: "Hemingways Ol Seki Mara (Hemingways Collection)",
    unitBreakdown: "About 8 to 10 Nina Tents (count REQUIRES_VERIFICATION) and 2 exclusive-use private villas (Simba and Chui)",
    priceRange: "About $905-1,500 USD per person sharing per night for a Nina Tent across the seasons (research estimate; REQUIRES_VERIFICATION).",
  },

  experienceDna: {
    // CORRECTED 2026-12-28: source lists "Intimate | Peaceful | Wild". "Intimate" is not a canonical tone. It
    // resolves to Exclusive (founder-approved) because the document supports it with a small footprint and
    // private dining as the default.
    emotionalTone: ["Peaceful", "Wild", "Exclusive"],

    // CORRECTED 2026-12-28: source lists "Immersive nature | Quiet luxury". "Immersive nature" is a word-order
    // variant of canonical "Nature Immersion". "Quiet luxury" is a comfort philosophy, not an energy type, so it
    // moves to comfortPhilosophy; Luxury Escape is the founder-approved second energy value.
    energyType: ["Nature Immersion", "Luxury Escape"],

    experiencePace: "Balanced", // canonical as stated

    // Source: "Eco-luxury | Quiet luxury". Broad Quiet Luxury, detailed Eco Luxury (founder-approved 2026-12-28).
    comfortPhilosophy: ["Quiet Luxury"],
    comfortPhilosophyDetailed: "Eco Luxury",

    // CORRECTED 2026-12-28: source "Mid-journey peak | Romantic finale". Mid-Journey Peak was folded into Safari
    // Climax in the v1.1 ontology merge. "Romantic finale" would map to Grand Finale. Founder chose Safari Climax
    // because the document's own sequencing notes place the lodge before a coastal wind-down.
    journeyRole: "Safari Climax",

    // Source archetypes: Honeymooners, Luxury adventurers, Burned-out executives, Slow travelers.
    idealTravelersPrimary: ["Honeymooners", "Luxury Adventurers", "Burned-Out Executives", "Slow Travelers"],
    idealTravelersSecondary: [],

    intensityScore: 6,
    relaxationScore: 8,
    authenticityScore: 7,
    premiumScore: 8,
    // The six extra scores come from the second research document and were approved 2026-12-28.
    adventureScore: 7,
    privacyScore: 8,
    wildlifeExperienceScore: 9,
    culturalImmersionScore: 6,
    familySuitabilityScore: 7,
    comfortScore: 8,
    socialDynamic: "Balanced", // canonical as stated
    travelFatigue: "Low", // canonical as stated
  },

  operationalIntelligence: {
    accessibilityScore: null, // REQUIRES_VERIFICATION
    transferTime: "About 40 minutes by air from Wilson Airport in Nairobi to the Ol Seki Airstrip, then about 10 minutes by road to camp; or about 4.5 hours by road from Nairobi (exact times REQUIRES_VERIFICATION)",
    seasonalAccessibility: "Strong predator sightings in the conservancy throughout the year, including outside the migration months. Ridge winds are strongest in July and August. Any seasonal closure dates REQUIRES_VERIFICATION.",
    electricitySystem: "Solar powered, with fans and natural ventilation; there is no air conditioning. Battery or inverter capacity and heavy-appliance limits REQUIRES_VERIFICATION",
    powerReliability: "REQUIRES_VERIFICATION",
    waterReliability: "Plunge pool at each private villa; hot-water supply and pressure REQUIRES_VERIFICATION",
    internetAvailability: "Complimentary Wi-Fi is reported; speed and coverage in the tents REQUIRES_VERIFICATION",
    mobileNetwork: "REQUIRES_VERIFICATION",
    medicalAccess: "REQUIRES_VERIFICATION",
    // The Nina Tents take guests aged 8 and over only; the two private villas can take younger children. The
    // flag is false because the main tented accommodation is closed to younger children (founder-approved poor
    // fit for families with children under 8, 2026-12-28).
    childFriendly: false,
    // Mobility concerns redirect here per the ontology rule: steep stone steps on a rocky ridge.
    mobilityFriendly: false,
    operationalLimitations: [
      "Nina Tents are for guests aged 8 and over; younger children need a private villa",
      "Steep stone steps between the tents and the mess tent on a rocky ridge",
      "No air conditioning: cooling is by solar fans and breezes",
      "Strong ridge winds (especially July and August) and noisy rock hyraxes can disturb light sleepers and outdoor dinners",
      "The Mara River crossings are inside the main Reserve, so seeing them means a separate day excursion with a transfer and park fees",
      "Game drives are shared unless the guest books a private villa or a private vehicle",
    ],
  },

  travelerMatches: [
    // The research document gives no match strength, so it is left null (REQUIRES_VERIFICATION).
    // Archetype names below were proposed and approved by the founder on 2026-12-28; the document lists
    // categories only.
    {
      fitType: "ideal",
      category: "Honeymooners",
      archetype: "The Sanctuary Seekers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Private dining tables instead of communal dinners, elevated views from the decks, a small camp and the private villas support intimate, unrushed romance.",
      supportingSignals: ["Individual dining tables by default", "Elevated panoramic views", "Exclusive-use private villas with plunge pool"],
      mismatchConditions: ["Must accept strong ridge winds and wildlife noise at night, and no air conditioning"],
    },
    {
      fitType: "ideal",
      category: "Luxury Adventurers",
      archetype: "The High-Octane Collector",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Off-road driving, night drives and walking safaris in a low-vehicle conservancy sit alongside classic tented comfort and full service.",
      supportingSignals: ["Night drives and guided bush walks", "Strict vehicle limits in the conservancy", "High predator density"],
      mismatchConditions: ["River crossings need a separate day trip into the main Reserve"],
    },
    {
      fitType: "ideal",
      category: "Burned-Out Executives",
      archetype: "The Incognito Ascetic",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Low vehicle density, a quiet ridge setting and flexible private dining give psychological decompression without losing high-spec service.",
      supportingSignals: ["Relaxation score 8/10", "Private dining by default", "Low-density conservancy"],
      mismatchConditions: ["Wind and hyrax noise at night and the climb between tents can interrupt rest"],
    },
    {
      fitType: "ideal",
      category: "Slow Travelers",
      archetype: "The Biophilic Restorer",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "An unhurried conservancy rhythm and longer-stay pacing reward guests who linger rather than chase a checklist.",
      supportingSignals: ["Afternoon downtime overlooking the plains", "Salt lick visible from the tent", "3 to 4 night sweet spot"],
      mismatchConditions: ["Guests who want the migration river crossings close at hand will be frustrated"],
    },
    // Poor fit approved 2026-12-28: the Nina Tents are for guests aged 8 and over, so families with younger
    // children fit only the private villas.
    {
      fitType: "poorFit",
      category: "Families",
      archetype: "The Early-Stage Nurturers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "The tented suites are closed to children under 8, and the rocky ridge and exposed night wind are harder with small children; only the private villas take younger guests.",
      supportingSignals: [],
      mismatchConditions: ["Children under 8 need a private villa", "Steep stone steps and exposed ridge"],
    },
    // DROPPED/REDIRECTED 2026-12-28: mobility-limited guests redirect to mobilityFriendly: false and
    // operationalLimitations. Light sleepers, travellers needing air conditioning and culinary-focused travellers
    // are not archetypes; that guidance is kept in recommendationNotes.
  ],

  journeyIntelligence: {
    idealStayDuration: "3 to 4 nights",
    recommendedPositionNote: "Source roles \"Mid-journey peak\" and \"Romantic finale\" resolve to Safari Climax (founder decision 2026-12-28; Mid-Journey Peak was folded into Safari Climax in the v1.1 ontology merge).",
    whatShouldComeBefore: "A northern conservancy stay (such as Lewa Wilderness or Laikipia) or an urban Nairobi night for opening immersion and rest",
    whatShouldComeAfter: "A coastal wind-down such as Hemingways Watamu, for a change from dry, elevated savannah to the Indian Ocean",
    emotionalTransitionRationale: "Moves travellers from transit or an earlier stop into a crowd-free big-cat peak, then hands them to a restful coastal finish. Avoid stacking it straight after another windy, rugged canvas camp for guests who sleep lightly.",
  },

  narrative: {
    whyChosen: "A wind-swept, elevated quiet-luxury camp in the Naboisho Conservancy for couples, introverts and privacy-seeking travellers who value crowd-free big-cat immersion and classic hospitality over river-crossing spectacle.",
    bestUsedFor: "Honeymooners, introverted couples, privacy-seekers and adventure-minded travellers who want uncrowded conservancy driving, night drives and walks, and the option of exclusive-use villas for families or two couples.",
    lessSuitableFor: "Travellers whose top priority is watching migration river crossings from camp, guests with limited mobility or who need air conditioning or silent rooms, and families with children under 8 (unless in a private villa).",
    overview: "Hemingways Ol Seki Mara is a ridge-top tented camp on a rocky escarpment inside the private Naboisho Conservancy, looking over open plains, wooded hills and a salt lick. Domed canvas suites and two exclusive-use villas follow the classic Hemingways style of polished, slightly traditional safari comfort, run on solar power with natural cooling, and dining is private by default. Strict vehicle limits in the conservancy allow off-road driving, night drives and walking safaris that the busier main Reserve does not.",
    emotionalFeel: "Quiet awe with a raw edge. The sense of space, stillness and altitude comes from watching weather and wildlife roll across the plains from above, while night wind and hyrax calls keep the camp feeling exposed and alive rather than sealed in. The pace is unhurried and restorative, especially for couples and introverts who return to their own table at dinner.",
    sensorySignature: {
      visual: ["Sweeping escarpment views over savannah and wooded hills", "Domed canvas suites on a rocky ridge", "Wildlife at the salt lick below"],
      auditory: ["Wind rushing against the canvas at night", "Rock hyraxes calling", "Conservancy wildlife at night"],
      olfactory: ["REQUIRES_VERIFICATION"],
    },
    positiveSignals: [
      "Low vehicle density, off-road freedom and night drives in the Naboisho Conservancy",
      "High lion density and reliable big-cat sightings through the year",
      "Elevated panoramic views, with the salt lick visible from the tent",
      "Private dining tables and warm, personal service",
      "Standard drinks included, and exclusive-use villas with a private vehicle, chef, butler and plunge pool",
    ],
    negativeSignals: [
      "Food is a recurring minor critique: reviewers describe it as unremarkable or leaning British compared with the best Mara peers",
      "Steep stone steps on the rocky ridge become noticeable over several days",
      "Strong ridge winds and noisy hyraxes disturb light sleepers and can spoil outdoor dinners",
      "Migration river crossings are in the main Reserve, so seeing them needs a separate paid day excursion",
      "No air conditioning, and shared game drives unless a villa or private vehicle is booked",
    ],
    hiddenGems: [
      "Watching wildlife visit the salt lick quietly from bed through the tent hatch",
      "The evening ritual around the main fire pit, which reviewers often rank above the paid cave dinner on windy nights",
      "Strong lion sightings outside the peak migration months",
    ],
    signatureMemory: "Watching a storm and the wildlife cross the plains from the elevated deck, then finishing the evening at the main fire pit.",
    expectationManagement: "Travellers should expect an exposed, wind-swept ridge camp with solar fans instead of air conditioning, stone steps between tents, and migration crossings that need a separate day trip into the main Reserve.",
    idealNights: "3 to 4 nights",
  },

  recommendationNotes: {
    recommendConditions: [
      "Crowd-free Maasai Mara predator viewing with private dining and elevated views",
      "Honeymooners and introverted couples who dislike communal tables",
      "Multi-generational families or two couples booking an exclusive-use private villa",
    ],
    doNotRecommendConditions: [
      "Travellers whose first priority is watching migration river crossings from camp",
      "Guests with limited mobility or knee problems, because of the steep stone steps",
      "Light sleepers or guests who need air conditioning",
      "Travellers who expect top-tier gastronomy in the bush",
      "Families with children under 8, unless booking a private villa",
    ],
    // Held at Medium Confidence per founder decision 2026-12-28 (the research document rates itself High).
    confidenceLevel: "Medium Confidence",
    competitiveAdvantage: "Elevated Naboisho Conservancy setting with low vehicle density, private dining and strong year-round big-cat sightings, in a classic Hemingways style.",
    mainLimitation: "An exposed ridge: steep steps, wind and noise, no air conditioning, and the migration river crossings are a separate day trip away.",
    positioningSummary: "An elevated, wind-swept quiet-luxury tented camp in the Naboisho Conservancy, ideal for couples, introverts and privacy-seeking travellers who prefer crowd-free big-cat immersion and classic hospitality to river-crossing spectacle.",
  },

  pairings: [
    {
      pairedEntity: "Hemingways Watamu (Watamu)",
      pairingCategory: "Complementary Ecosystem",
      rationale: "Dry, elevated savannah followed by an Indian Ocean marine setting for a clear sensory and geographic reset.",
    },
    {
      pairedEntity: "Lewa Wilderness and the Laikipia Plateau",
      pairingCategory: "Complementary Region",
      rationale: "A north and Mara contrast: rhino country and highland forest paired with the big-cat savannah of Naboisho.",
    },
    {
      pairedEntity: "Hemingways Nairobi (Nairobi)",
      pairingCategory: "Complementary Experience",
      rationale: "A one or two night urban arrival with rest and luggage storage before the bush, then a flight into the conservancy.",
    },
  ],

  dataQuality: {
    researchDate: null,
    sourcesConsulted: ["Gemini research documents (two passes)"],
    confidenceLevel: "Medium Confidence",
    verificationRequirements: [
      "Price range and price basis: the lodge's published non-resident rate and the board basis shown",
      "Number of tents (the research document says both 8 to 10 and 10)",
      "Distance and drive time to the nearest reserve gate",
      "The two MICHELIN Keys recognition claimed in the research document",
      "An advisor's note that guides are unarmed on bush walks in dangerous-game territory",
      "Flight and road transfer times from Nairobi, and the airstrip to camp transfer",
      "Solar battery limits, hot-water supply, Wi-Fi speed and tent coverage, and mobile coverage",
      "Medical and evacuation arrangements, and step-free access",
      "Seasonal closure dates, if any",
      "Match strength for each archetype",
    ],
  },
};
