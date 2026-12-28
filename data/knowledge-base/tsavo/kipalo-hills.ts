export const kipaloHills = {
  id: "kipalo-hills",
  name: "Kipalo Hills",
  country: "Kenya",
  region: "Tsavo",
  subRegion: "Mbulia Conservancy (bordering Tsavo West National Park)",
  ecosystem: "Savannah / Hills and Bushland Conservancy: Mbulia Hills slopes, waterhole viewing, views toward the Ngulia Hills and Mt. Kilimanjaro, bordering Tsavo West National Park",
  propertyType: "Private Conservancy Luxury Bush Camp and Villa",
  accommodationStyle: "Six Traditional Safari Tents, The Rock Suite (rock veranda and private dining area) and The Cliff Villa (outdoor shower, furnished deck, rooftop terrace with lounge and skybed, and plunge pool), with an open mess tent, a swimming pool and a waterhole viewing terrace",
  locationDetail: "Slopes of the Mbulia Hills within the 36,000-acre Mbulia Conservancy; operated by Secluded Africa (ownership and management structure REQUIRES_VERIFICATION); 8 units in total",
  nearestAirstrips: [
    "Kilaguni Airstrip: about a 3-hour game drive to camp",
    "Voi Airstrip: road transfer to camp",
  ],
  nearestGate: "Tsavo West National Park border access (the conservancy borders Tsavo West); exact gate, distance and drive time REQUIRES_VERIFICATION",
  accessibilityNotes: "Reached by flight to Kilaguni plus a game drive, by flight to Voi plus a road transfer, by SGR train from Nairobi or Mombasa plus a road transfer, or by private vehicle. Hillside, rocky and bush terrain needs careful footing.",

  // The research document gives about $450-900+ per person per night, "depending on season, occupancy and unit
  // category", and marks the exact rates and conservancy or park fees REQUIRES_VERIFICATION. Entered as UNVERIFIED per
  // the founder's standing decision of 2026-12-28; re-derive the tier once the lodge confirms its published
  // non-resident rate. No figure from any lodge-supplied rate sheet is used here. The resident (KES) rates the
  // research document mentions are deliberately left out.
  priceRangeMinUsd: 450,
  priceRangeMaxUsd: 900,

  // Self-stated "Upper-Mid to Luxury" (itself REQUIRES_VERIFICATION). Preserved in rawMarketTier for the audit trail.
  // Midpoint of $450-900 = $675 per person; doubled per the per-person rule = $1,350, which is Ultra Luxury ($800+).
  // The price-guide midpoint overrides the self-stated tier in either direction. Tier 3 is the cap above Premium.
  rawMarketTier: "Upper-Mid to Luxury",
  swafarisExperienceTier: "Tier 3",
  budgetTier: "Ultra Luxury",

  experienceIdentity: "REQUIRES_VERIFICATION",
  pairsWellWith: ["Cardamom House"],

  rawSourceJson: {
    officialBrandName: "Kipalo Hills (Secluded Africa)",
    unitBreakdown: "6 Traditional Safari Tents, 1 Rock Suite, 1 Cliff Villa",
    priceRange: "About $450-900+ USD per person per night depending on season, occupancy and unit category (research estimate; REQUIRES_VERIFICATION).",
  },

  experienceDna: {
    emotionalTone: ["Peaceful", "Wild", "Exploratory"], // all canonical as stated

    // CORRECTED 2026-12-28: source lists "Immersive nature | Decompression retreat". "Immersive nature" is a
    // word-order variant of canonical "Nature Immersion"; "Decompression retreat" resolves to Wellness (Eco Villas
    // precedent).
    energyType: ["Nature Immersion", "Wellness"],

    experiencePace: "Balanced", // canonical as stated

    // Source: "Eco-luxury | Quiet luxury". Same resolution as Instinct of the Mara: broad Quiet Luxury, detailed
    // Eco Luxury.
    comfortPhilosophy: ["Quiet Luxury"],
    comfortPhilosophyDetailed: "Eco Luxury",

    // CORRECTED 2026-12-28: source "Mid-Journey Peak / Safari Climax". Mid-Journey Peak was folded into Safari Climax
    // in the v1.1 ontology merge, so both terms resolve to Safari Climax.
    // Tsavo tally with this lodge: Safari Climax x2, Reflection x1, Grand Finale x1, Opening Immersion x1 (5 lodges).
    journeyRole: "Safari Climax",

    // Source primary types: Burned-out executives, Slow travelers, Nature photographers, Luxury adventurers.
    // "Slow Travelers" dropped (no archetype support). "Families" added: The Early-Stage Nurturers is a listed fit
    // (Eco Villas precedent).
    idealTravelersPrimary: ["Burned-Out Executives", "Nature Photographers", "Luxury Adventurers", "Families"],
    idealTravelersSecondary: [],

    intensityScore: 5,
    relaxationScore: 8,
    authenticityScore: 8,
    premiumScore: 8,
    adventureScore: 7,
    privacyScore: 8,
    wildlifeExperienceScore: 8,
    culturalImmersionScore: 6,
    familySuitabilityScore: 7,
    comfortScore: 7,
    socialDynamic: "Balanced", // canonical as stated

    // CORRECTED 2026-12-28 (founder-approved): source "Medium to High", a hedge. Resolved to High because of the
    // 3.5 to 5-hour road transfers and the roughly 3-hour game drive from the airstrip.
    travelFatigue: "High",
  },

  operationalIntelligence: {
    accessibilityScore: null, // REQUIRES_VERIFICATION
    transferTime: "A flight from Nairobi to Kilaguni Airstrip then about a 3-hour game drive; a flight from the Maasai Mara to Voi Airstrip then a road transfer; by road about 5 hours from Nairobi, 4.5 hours from Mombasa or 3.5 hours from Malindi; by SGR train about 4 hours from Nairobi or 2 hours from Mombasa, then a road transfer",
    seasonalAccessibility: "Open year-round. January to February are lush, with birding and unpredictable weather; March to May see less frequent rain than much of Kenya and the lowest crowds; June to September is prime dry-season game viewing around the waterholes, especially elephants; October to December move from dry to the short rains in November, with returning migratory birds and greening plains.",
    electricitySystem: "Solar powered throughout; 24-hour battery or inverter capacity and in-room charging details REQUIRES_VERIFICATION",
    powerReliability: "REQUIRES_VERIFICATION",
    waterReliability: "Traditional tents have a safari bucket shower and toilet; the Rock Suite and the Cliff Villa have en-suite bathrooms with hot running water (plus an outdoor shower and a plunge pool at the Cliff Villa); water pressure and heating details REQUIRES_VERIFICATION",
    internetAvailability: "Wi-Fi in the mess area only, not in the tents or suites",
    mobileNetwork: "REQUIRES_VERIFICATION",
    medicalAccess: "REQUIRES_VERIFICATION",
    // Children of all ages welcome, with child-tailored activities and spacious suite and villa layouts; slopes,
    // rocks, the plunge pool, the waterhole and wildlife need active parental supervision.
    childFriendly: true,
    // Mobility concerns redirect here per the ontology rule: hillside placement, rocky verandas and long transfers.
    mobilityFriendly: false,
    operationalLimitations: [
      "Wi-Fi in the mess area only",
      "Long transfers: about a 3-hour game drive from Kilaguni, or 3.5 to 5 hours by road",
      "Safari bucket showers in the traditional tents rather than hot running water",
      "Off-grid solar power",
      "Hillside slopes and rocky verandas; exact step-free access REQUIRES_VERIFICATION",
      "Slopes, the plunge pool, the waterhole and wildlife need active supervision of children",
    ],
  },

  travelerMatches: [
    // The research document gives no match strength, so it is left null (REQUIRES_VERIFICATION).
    // REMAPPED 2026-12-28 (founder-approved): source listed "The Sanctuary Seekers (Burned-out Executives)". The
    // Sanctuary Seekers is a Honeymooners archetype; remapped to The Incognito Ascetic, whose seclusion and
    // low-decision profile fits the rationale.
    {
      fitType: "ideal",
      category: "Burned-Out Executives",
      archetype: "The Incognito Ascetic",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Hillside seclusion in the Mbulia Conservancy, uncrowded surroundings, waterhole and Mt. Kilimanjaro views, and flexible guest-led days help travellers step out of high-stress routines.",
      supportingSignals: ["Relaxation score 8/10", "Privacy score 8/10", "No fixed meal or drive times"],
      mismatchConditions: ["Wi-Fi limited to the mess area", "Longer road and game-drive transfers to reach camp"],
    },
    // REMAPPED 2026-12-28: source listed "The Checklist Maximalist / Visual Explorer (Nature Photographers)". The
    // first name belongs to First-Time Safari Travelers and the second is not canonical; remapped to The Fine-Art
    // Ethologist (same resolution as Instinct of the Mara).
    {
      fitType: "ideal",
      category: "Nature Photographers",
      archetype: "The Fine-Art Ethologist",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "A private game-drive vehicle, custom timing, waterhole wildlife visits (including large elephant herds in the dry months) and sweeping hillside and Kilimanjaro views suit photography.",
      supportingSignals: ["Wildlife score 8/10", "Waterhole at the lodge", "Exclusive vehicle with flexible timing"],
      mismatchConditions: ["Consider the Rock Suite or the Cliff Villa over a traditional tent if hot running water or expansive deck and rooftop vantage points matter"],
    },
    {
      fitType: "ideal",
      category: "Luxury Adventurers",
      archetype: "The High-Octane Collector",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Night drives in the conservancy, bush walks, ranger-post visits, game drives in Tsavo East and Tsavo West, and full-day Taita or Chyulu Hills trips offer varied exploration.",
      supportingSignals: ["Adventure score 7/10", "Night drives and guided bush walks", "Exclusive vehicle per booking"],
      mismatchConditions: ["Multi-hour transfers from airstrips, cities or distant hill excursions need tolerance for travel time"],
    },
    {
      fitType: "ideal",
      category: "Families",
      archetype: "The Early-Stage Nurturers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Children of all ages are welcome, with child-oriented activities and a calm conservancy base where families can pace their own days.",
      supportingSignals: ["Family suitability score 7/10", "Spacious Rock Suite and Cliff Villa layouts"],
      mismatchConditions: ["Hillside terrain, the waterhole and pool areas, and longer transit legs need active parental oversight"],
    },
    // DROPPED 2026-12-28: incompatible entries "Short-Stop / Low-Transit Travelers" and "Always-Connected /
    // Resort-Amenity Seekers" are invented archetypes with no canonical match. "Mobility-Impaired Travelers"
    // redirects to mobilityFriendly: false and operationalLimitations. The guidance is kept in recommendationNotes.
  ],

  journeyIntelligence: {
    idealStayDuration: "3 to 4 nights",
    recommendedPositionNote: "Source role \"Mid-Journey Peak / Safari Climax\" resolves to Safari Climax (Mid-Journey Peak was folded into it in the v1.1 ontology merge).",
    whatShouldComeBefore: "Arrival from Nairobi or the coast (a flight to Kilaguni plus a game drive, Voi air and road transfer, SGR train plus road, or a private car transfer), or an earlier safari or city leg",
    whatShouldComeAfter: "A coastal beach stay (such as Kuruwitu Beach in Vipingo, Mombasa or Malindi) or onward travel to another Kenyan wilderness or city hub",
    emotionalTransitionRationale: "Moves travellers from transit or earlier stops into expansive, uncrowded hill and bush scenery with waterhole wildlife watching and self-paced days.",
  },

  narrative: {
    whyChosen: "A quiet, solar-powered hillside camp in the Mbulia Conservancy for nature lovers, photographers and explorers seeking uncrowded wildlife viewing, flexible pacing and views toward Mt. Kilimanjaro.",
    bestUsedFor: "Travellers who want an uncrowded Tsavo conservancy base with flexible pacing, an exclusive vehicle, waterhole wildlife viewing, and walking and night safaris, with easy road, rail and air links toward the coast or Nairobi.",
    lessSuitableFor: "Travellers who want in-room Wi-Fi, short low-transit stops, large-resort amenities, or guaranteed hot running water without booking the Rock Suite or the Cliff Villa; and guests with limited mobility.",
    overview: "Kipalo Hills is a small, solar-powered bush camp on the slopes of the Mbulia Hills within the 36,000-acre Mbulia Conservancy, which borders Tsavo West National Park. It has six Traditional Safari Tents, the Rock Suite and the Cliff Villa, with an open mess tent, a swimming pool, a waterhole viewing terrace, exclusive vehicles and guest-led scheduling. It offers quiet wildlife immersion with views across the hills toward Mt. Kilimanjaro.",
    emotionalFeel: "Grounded, uncrowded and restorative. With no fixed meal or drive times, guests settle into the rhythm of the hills, watching wildlife at the waterhole or pool deck, heading out on walks or drives, and taking in wide views without resort crowds.",
    sensorySignature: {
      visual: ["Mbulia Hills slopes and red, earthy bushland", "Waterhole gatherings of elephants, buffalo, baboons and occasional predators", "Pool and viewing terrace vistas", "Views toward the Ngulia Hills and Mt. Kilimanjaro"],
      auditory: ["Birdlife", "Bush sounds around the waterhole and scrubland", "Breeze across the hillside", "Quiet evenings"],
      olfactory: ["Dry bush and red-earth notes after sun or rain", "Woody hillside air", "Open-air bush dining aromas"],
    },
    positiveSignals: [
      "Waterhole and pool viewing terrace at the lodge, drawing elephants, buffalo, baboons and occasional lions, leopards or wild dogs",
      "Exclusive game-drive vehicle and guest-planned timing, with no rigid schedules",
      "Wide range: conservancy game drives, night drives and bush walks, plus Tsavo East and West drives and Taita or Chyulu Hills day trips",
      "Distinct suite and villa options, including a rooftop skybed and plunge pool at the Cliff Villa",
    ],
    negativeSignals: [
      "Wi-Fi only in the mess area",
      "Long transfers: about a 3-hour game drive from Kilaguni, or 3.5 to 5 hours by road (or train plus road)",
      "A comfort gap between tiers: bucket showers in the traditional tents versus hot running water in the Rock Suite and the Cliff Villa",
      "Limited independent review depth (REQUIRES_VERIFICATION)",
    ],
    hiddenGems: [
      "Large numbers of elephants gathering at the conservancy waterhole, watched from the viewing terrace or pool deck with a drink in hand, combined with night drives, bush walks and views toward Mt. Kilimanjaro",
    ],
    signatureMemory: "Watching elephants and other wildlife gather at the waterhole below the lodge at golden hour, or from the pool and viewing terrace, followed by sundowners with views toward Mt. Kilimanjaro.",
    expectationManagement: "Travellers should plan around the transfer times, know that Wi-Fi is only in the mess area and that solar power is used throughout, and choose between the traditional bucket-shower tents and the hot-running-water Rock Suite or Cliff Villa upgrade.",
    idealNights: "3 to 4 nights",
  },

  recommendationNotes: {
    recommendConditions: [
      "Travellers seeking an uncrowded Tsavo conservancy base with flexible pacing and an exclusive vehicle",
      "Waterhole wildlife viewing, and walking and night safaris",
      "Easy road, rail or air links toward the coast or Nairobi",
    ],
    doNotRecommendConditions: [
      "Travellers who want in-room Wi-Fi or large-resort amenities",
      "Short, low-transit stops: a one-night stay spends too much of the trip in transit",
      "Guests who need guaranteed hot running water without booking the Rock Suite or the Cliff Villa",
      "Guests with severe physical access needs (hillside slopes and rocky verandas)",
    ],
    confidenceLevel: "Medium Confidence",
    competitiveAdvantage: "Uncrowded 36,000-acre conservancy wildlife, including an active lodge waterhole and night and walking safaris, with an exclusive vehicle, flexible timing and direct road and rail access between Nairobi and the coast.",
    mainLimitation: "Long transfer legs, Wi-Fi only in the mess area, and bucket showers in the traditional tents.",
    positioningSummary: "A quiet, solar-powered hillside camp in the Mbulia Conservancy, ideal for nature lovers, photographers and explorers seeking uncrowded wildlife viewing, flexible pacing and views toward Mt. Kilimanjaro.",
  },

  pairings: [
    {
      pairedEntity: "Cardamom House (Kuruwitu Beach, Vipingo)",
      pairingCategory: "Complementary Ecosystem",
      rationale: "Tsavo bush and hills followed by ocean breezes and a calm coastal wind-down.",
    },
    {
      pairedEntity: "Kenya North Coast (Vipingo, Mombasa or Malindi)",
      pairingCategory: "Complementary Region",
      rationale: "Direct road connections of about 3.5 to 5 hours, or SGR train links of about 2 to 4 hours plus a transfer.",
    },
    {
      pairedEntity: "A slower, restorative coastal stay",
      pairingCategory: "Complementary Experience",
      rationale: "Active bush walks, night drives and Tsavo or hill excursions, followed by a stay for physical and mental recovery.",
    },
  ],

  dataQuality: {
    researchDate: null,
    sourcesConsulted: ["Gemini research document", "The lodge's own fact sheet (facts only)"],
    confidenceLevel: "Medium Confidence",
    verificationRequirements: [
      "Price range and price basis: the lodge's published non-resident rate, the board basis shown, and conservancy or park fee inclusions",
      "Year established, maximum guest capacity, and ownership and management structure",
      "Exact park gate, distance and drive time",
      "Solar battery and inverter limits, and water pressure and heating",
      "Medical and evacuation arrangements, and mobile network coverage",
      "Step-free access and mobility accommodations",
      "Full cultural itinerary scope",
      "Match strength for each archetype",
    ],
  },
};
