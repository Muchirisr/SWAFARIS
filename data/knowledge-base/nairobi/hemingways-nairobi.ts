export const hemingwaysNairobi = {
  id: "hemingways-nairobi", // NEW lodge; follows the "-nairobi" id ending used by the other Nairobi lodges (founder decision 2026-12-28)
  name: "Hemingways Nairobi",
  country: "Kenya",
  region: "Nairobi",
  subRegion: "Karen (Mbagathi Ridge)",
  ecosystem: "Leafy suburban highland estate: manicured gardens with views toward the Ngong Hills",
  propertyType: "Boutique Luxury Plantation-Style City Hotel",
  accommodationStyle: "Plantation-style suites with vaulted ceilings, private balconies or terraces, seating areas and private butler service (Deluxe, Executive, Blixen and Hemingways Suites), spread across separate buildings with a golf-cart service between wings",
  locationDetail: "Flagship property of the Hemingways collection in the Karen suburb, opened in 2013; about 45 suites (exact count and breakdown by category REQUIRES_VERIFICATION)",
  nearestAirstrips: [
    "Wilson Airport: about 30 minutes by road (domestic bush flights)",
  ],
  nearestGate: "Nairobi National Park (about 16 miles away)",
  accessibilityNotes: "Paved suburban road access. About 40 minutes from Jomo Kenyatta International Airport (the expressway route is available) and about 30 minutes from Wilson Airport. Suites sit in separate buildings; a golf-cart service helps with walking distances and stairs, and guests with mobility needs can ask for a room close to the main building.",

  // The research document gives a Deluxe Suite double range of about $710 to $1,120 per room per night, bed and
  // breakfast, and does not state a published non-resident rate. Entered as UNVERIFIED per founder decision
  // 2026-12-28; re-derive the tier once the lodge confirms its published non-resident rate. The other suite
  // categories, single-occupancy and resident rates, transfer fees, meal supplements and offers are left out on
  // purpose, and no other figure from a lodge-supplied rate sheet is used here.
  priceRangeMinUsd: 710,
  priceRangeMaxUsd: 1120,

  // Self-stated "Luxury (5-Star Boutique Flagship)", preserved as Luxury in rawMarketTier. Midpoint of $710-1,120
  // = $915 per room per night; a per-room rate is not doubled, and $915 is above $800, so the price-guide
  // midpoint gives Ultra Luxury. Tier 3 is the cap for any budgetTier above Premium. Note: Ultra Luxury lodges
  // show only to travellers who chose Ultra Luxury.
  rawMarketTier: "Luxury",
  swafarisExperienceTier: "Tier 3",
  budgetTier: "Ultra Luxury",

  experienceIdentity: "REQUIRES_VERIFICATION",
  // Approved 2026-12-28. Only lodges already in the knowledge base are named.
  pairsWellWith: ["Hemingways Ol Seki Mara", "Hemingways Watamu"],

  rawSourceJson: {
    officialBrandName: "Hemingways Nairobi (Hemingways Collection)",
    unitBreakdown: "About 45 suites across Deluxe, Executive, Blixen and Hemingways categories (count REQUIRES_VERIFICATION)",
    priceRange: "About $710-1,120 USD per room per night for a Deluxe Suite double, bed and breakfast (research estimate; REQUIRES_VERIFICATION).",
  },

  experienceDna: {
    // Source "Elegant | Peaceful | Romantic": all canonical as stated.
    emotionalTone: ["Elegant", "Peaceful", "Romantic"],

    // CORRECTED 2026-12-28: source "Quiet Luxury | Restorative | Decompression Retreat". "Restorative" and
    // "Decompression Retreat" both resolve to canonical Wellness (precedent: Eco Villas Watamu). "Quiet Luxury" is
    // a comfort philosophy, not an energy type; Luxury Escape is the founder-approved second energy value.
    energyType: ["Wellness", "Luxury Escape"],

    experiencePace: "Slow", // canonical as stated

    // CORRECTED 2026-12-28: source "Heritage Luxury | Quiet Luxury". "Heritage Luxury" is not a canonical broad
    // value and resolves to Authentic Luxury (founder-approved). Detailed value Classic Safari Elegance.
    comfortPhilosophy: ["Quiet Luxury", "Authentic Luxury"],
    comfortPhilosophyDetailed: "Classic Safari Elegance",

    // CORRECTED 2026-12-28: source "Opening Immersion (or Recovery/Reset before international departure)" is a
    // hedge between two canonical roles. Founder chose Opening Immersion; the other Nairobi lodges are Opening
    // Immersion too.
    journeyRole: "Opening Immersion",

    // Source primary types: Burned-Out Executives, Honeymooners, First-Time Safari Travelers, Slow Travelers.
    idealTravelersPrimary: ["Burned-Out Executives", "Honeymooners", "First-Time Safari Travelers", "Slow Travelers"],
    idealTravelersSecondary: [],

    intensityScore: 2,
    relaxationScore: 9,
    authenticityScore: 7,
    premiumScore: 9,
    adventureScore: 3,
    privacyScore: 8,
    wildlifeExperienceScore: 4,
    culturalImmersionScore: 6,
    familySuitabilityScore: 7,
    // Source gives 9.6/10; the field is a whole number, so it is rounded to 10 (founder-approved 2026-12-28).
    comfortScore: 10,
    socialDynamic: "Balanced", // canonical as stated
    travelFatigue: "Low", // canonical as stated
  },

  operationalIntelligence: {
    accessibilityScore: null, // REQUIRES_VERIFICATION
    transferTime: "About 40 minutes by road from Jomo Kenyatta International Airport and about 30 minutes from Wilson Airport",
    seasonalAccessibility: "Open year-round. Busiest from June to October and from mid-December to early January; March to May is the quieter green season.",
    electricitySystem: "Grid power with backup generation (specifications REQUIRES_VERIFICATION); suites have air conditioning and ceiling fans",
    powerReliability: "REQUIRES_VERIFICATION",
    waterReliability: "Hot water and soaking tubs in the suites; borehole and filtration details REQUIRES_VERIFICATION",
    internetAvailability: "Complimentary Wi-Fi across the property; speeds in the suites REQUIRES_VERIFICATION",
    mobileNetwork: "4G and 5G coverage reported",
    medicalAccess: "Close to Nairobi's private hospitals (drive time to the nearest REQUIRES_VERIFICATION), with AMREF Flying Doctors coordination for safari circuits",
    // Younger children stay in the suites and cribs are available; the Blixen and Hemingways Suites are not set up
    // for child rates.
    childFriendly: true,
    // Source "Moderate": golf-cart service and rooms near the main building on request (founder-approved).
    mobilityFriendly: true,
    operationalLimitations: [
      "Occasional noise when events are held on the terrace",
      "A small outdoor pool compared with a resort",
      "Mosquitoes in the outdoor dining areas at dusk",
      "Suites farther from reception involve walking and stairs, eased by the golf-cart service",
      "Lunch and dinner are extra on a bed and breakfast basis",
      "A third adult or an older child may not be able to share a standard suite",
      "Away from the central business district and the Westlands dining and nightlife areas",
    ],
  },

  travelerMatches: [
    // The research document gives no match strength, so it is left null (REQUIRES_VERIFICATION).
    {
      fitType: "ideal",
      category: "Burned-Out Executives",
      archetype: "The Incognito Ascetic",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "A quiet Karen setting, work areas, express check-in and out, reliable Wi-Fi, a spa with sauna and steam room, and attentive butler service suit jet-lag recovery and executive travel.",
      supportingSignals: ["Relaxation score 9/10", "Private butler service", "Complimentary Wi-Fi"],
      mismatchConditions: ["Traffic from Karen to central Nairobi for frequent downtown meetings"],
    },
    {
      fitType: "ideal",
      category: "Honeymooners",
      archetype: "The Sanctuary Seekers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Plantation elegance, Ngong Hills views, private balconies and fine brasserie dining make a smooth romantic start or finish to a safari.",
      supportingSignals: ["Privacy score 8/10", "Private balconies or terraces", "Spacious suites"],
      mismatchConditions: ["A modest outdoor pool, and terrace events can occasionally disturb the quiet"],
    },
    {
      fitType: "ideal",
      category: "First-Time Safari Travelers",
      archetype: "The Checklist Maximalist",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "An easy pre- or post-safari base close to Wilson Airport and to the Giraffe Centre, the Sheldrick Wildlife Trust, the Karen Blixen Museum and Nairobi National Park.",
      supportingSignals: ["About 30 minutes from Wilson Airport", "Several Nairobi wildlife and heritage sights nearby"],
      mismatchConditions: ["Bed and breakfast rates mean lunch and dinner are paid separately"],
    },
    {
      fitType: "ideal",
      category: "Slow Travelers",
      archetype: "The Biophilic Restorer",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Unhurried garden ambience and afternoon drinks overlooking the Ngong Hills reward a slow night or two before moving on.",
      supportingSignals: ["Intensity score 2/10", "Manicured gardens", "Spa, pool and garden lounging"],
      mismatchConditions: ["Limited on-property activity beyond the spa, pool and dining for stays beyond two or three nights"],
    },
    // DROPPED 2026-12-28: the source's incompatible entries "Budget / Backpacker Travelers" and "Nightlife /
    // High-Energy Urban Explorers" are invented archetypes with no canonical match. The guidance is kept in
    // recommendationNotes.
  ],

  journeyIntelligence: {
    idealStayDuration: "1 to 2 nights (a day-use room is also offered before late departures)",
    recommendedPositionNote: "Source role \"Opening Immersion (or Recovery/Reset before international departure)\" resolves to Opening Immersion (founder decision 2026-12-28).",
    whatShouldComeBefore: "An international long-haul arrival into Jomo Kenyatta International Airport",
    whatShouldComeAfter: "A domestic bush flight from Wilson Airport to the Maasai Mara (such as Hemingways Ol Seki Mara), Amboseli or Samburu, or a coastal retreat such as Hemingways Watamu; it also works as a final night before the flight home",
    emotionalTransitionRationale: "Cushions travellers out of long-haul fatigue into refined Kenyan hospitality before the bush, or offers a hot shower, spa and fine dining as a bridge before flying home.",
  },

  narrative: {
    whyChosen: "A refined plantation-style boutique sanctuary in leafy Karen, with spacious butler-serviced suites and garden calm, as the opening or recovery anchor for a luxury Kenyan safari.",
    bestUsedFor: "Jet-lag recovery, pre- or post-safari decompression, honeymoon starts and finishes, and easy access to Wilson Airport and the Karen attractions.",
    lessSuitableFor: "Travellers who need to be close to downtown or Westlands business meetings, expect a large resort pool, want nightlife, or are travelling on a tight budget.",
    overview: "Hemingways Nairobi is a plantation-style boutique hotel opened in 2013 in the leafy Karen suburb on Mbagathi Ridge, looking over manicured gardens toward the Ngong Hills. Vaulted-ceiling suites, private balconies, personal butler service, a spa and a brasserie combine classic East African elegance with contemporary standards, making it a luxury gateway to a Kenyan safari.",
    emotionalFeel: "Refined, hushed and warmly regal. It shields guests from the city's bustle and offers calm, anticipatory Kenyan service in a timeless garden setting.",
    sensorySignature: {
      visual: ["White plantation-style facades", "Manicured green lawns and a turquoise outdoor pool", "Ngong Hills silhouettes at sunset"],
      auditory: ["A gentle garden fountain at night", "Birdsong in the Karen tree canopy", "Quiet garden stillness"],
      olfactory: ["Fresh garden foliage", "Brasserie cooking aromas", "Crisp linen interiors"],
    },
    positiveSignals: [
      "Warm, anticipatory service and butler care",
      "Generously sized suites with vaulted ceilings and balcony views",
      "Tranquil gardens, a relaxing spa and a varied breakfast",
      "Close to Wilson Airport and to the Giraffe Centre, the Sheldrick Wildlife Trust and the Karen Blixen Museum",
    ],
    negativeSignals: [
      "Occasional slow bar service, and noise when events are held on the terrace",
      "A relatively small outdoor pool, and walking distances between wings",
      "Mosquitoes in the outdoor dining areas at dusk",
    ],
    hiddenGems: [
      "A day-use room before a late-night flight home, which suits guests returning from the Mara",
      "Sunset drinks at the bar over the Ngong Hills after a spa treatment",
    ],
    signatureMemory: "Sipping a sunset drink at the bar over the Ngong Hills after a spa massage, then a candlelit dinner at the brasserie.",
    expectationManagement: "Travellers should expect a calm Karen suburban hotel, not a central business tower or a safari lodge in a park. Bed and breakfast is the base, so lunch and dinner cost extra, and guests who need to avoid stairs should ask for a room near the main building.",
    idealNights: "1 to 2 nights",
  },

  recommendationNotes: {
    recommendConditions: [
      "A calm, high-spec gateway in Nairobi for jet-lag recovery or pre- and post-safari decompression",
      "Honeymoon starts and finishes",
      "Easy access to Wilson Airport and the Karen attractions",
    ],
    doNotRecommendConditions: [
      "Travellers who need immediate proximity to downtown or Westlands business meetings",
      "Travellers who want a large resort pool or nightlife and high-energy urban dining",
      "Travellers on a tight budget, since lunch and dinner are extra on top of high suite rates",
    ],
    // Held at Medium Confidence per founder decision 2026-12-28 (the research document rates itself High).
    confidenceLevel: "Medium Confidence",
    competitiveAdvantage: "Spacious all-suite layouts, personal butler service, Karen tranquillity and Wilson Airport convenience.",
    mainLimitation: "Distance from central Nairobi business and nightlife districts, and a small outdoor pool.",
    positioningSummary: "A refined, plantation-style boutique sanctuary in leafy Karen offering spacious butler-serviced suites and tranquil garden calm as the ideal opening or recovery anchor for a luxury Kenyan safari.",
  },

  pairings: [
    {
      pairedEntity: "Hemingways Ol Seki Mara (Naboisho Conservancy)",
      pairingCategory: "Complementary Ecosystem",
      rationale: "Manicured highland gardens followed by the wild plains of a Mara conservancy.",
    },
    {
      pairedEntity: "Hemingways Watamu (Watamu)",
      pairingCategory: "Complementary Region",
      rationale: "A complete city, bush and beach circuit with the Kenyan north coast.",
    },
    {
      pairedEntity: "A final night or day-use room before the flight home",
      pairingCategory: "Complementary Experience",
      rationale: "One or two nights at the start of a trip, and a closing stop for a hot shower, packing reset and calm before flying home.",
    },
  ],

  dataQuality: {
    researchDate: null,
    sourcesConsulted: ["Gemini research document"],
    confidenceLevel: "Medium Confidence",
    verificationRequirements: [
      "Price range and price basis: the lodge's published non-resident rate and the board basis shown",
      "Exact suite count and breakdown by category",
      "Backup generator and borehole specifications",
      "Drive time to the nearest private hospital",
      "Wi-Fi speeds in the suites",
      "Step-free access options",
      "Match strength for each archetype",
    ],
  },
};
