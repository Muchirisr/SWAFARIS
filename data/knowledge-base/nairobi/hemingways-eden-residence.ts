export const hemingwaysEdenResidence = {
  id: "hemingways-eden-residence", // NEW lodge; id without a sub-region suffix, as for the other Hemingways Collection lodges (founder decision 2026-12-28)
  name: "Hemingways Eden Residence",
  country: "Kenya",
  region: "Nairobi",
  subRegion: "Karen / Langata",
  ecosystem: "Leafy forested estate: indigenous woodland gardens beside the Giraffe Sanctuary",
  propertyType: "Boutique Luxury Residence, Art Gallery and Forest Retreat",
  accommodationStyle: "Individually decorated, art-filled rooms across three buildings: the Main House (three bedrooms), Tonio's Studios (garden and forest view rooms plus three garden lofts with internal staircases) and a standalone Cottage with a kitchenette; fireplaces and a living-room library; no lifts",
  locationDetail: "A former family home of the artists Anna and Tonio Trzebinski, built in 1992 and now run by the Hemingways Collection, on a quiet residential road in Langata/Karen; 9 rooms and units, with exclusive-use options for the Main House, the studios or the whole estate. The year the Hemingways Collection took over management is REQUIRES_VERIFICATION",
  nearestAirstrips: [
    "Wilson Airport: about 20 to 30 minutes by road (domestic bush flights)",
  ],
  nearestGate: "Nairobi National Park (about 4 minutes by road); the Giraffe Centre is about a 10-minute walk",
  accessibilityNotes: "Paved suburban road access, about 43 minutes from Jomo Kenyatta International Airport (the expressway route is available) and about 20 to 30 minutes from Wilson Airport. The rooms are split across separate buildings connected by garden paths. The studio lofts have internal staircases and the property has no lifts.",

  // The research document gives per-room bed-and-breakfast rates of about $280 to $1,070 for the Main House
  // rooms, and does not state a published non-resident rate or whether the figures are per person or per room.
  // Entered as UNVERIFIED per founder decision 2026-12-28, treated as per room and marked for verification;
  // re-derive the tier once the lodge confirms its published non-resident rate. The other room categories,
  // exclusive-use, resident, day-use and pass prices, transfer fees and offers are left out on purpose, and no
  // other figure from a lodge-supplied rate sheet is used here.
  priceRangeMinUsd: 280,
  priceRangeMaxUsd: 1070,

  // Self-stated "Luxury (Boutique Private Gallery and Residence)", preserved as Luxury in rawMarketTier.
  // Midpoint of $280-1,070 = $675 per room per night. A per-room rate is not doubled or halved (the same
  // precedent as Hemingways Nairobi), and $675 sits in the Luxury band ($500-799), which agrees with the
  // self-stated tier. Luxury maps to Tier 4. NOTE FOR REVIEW: the founder approved this on 2026-12-28 after being
  // told "Premium"; the midpoint rule gives Luxury, so Luxury / Tier 4 is used here and flagged in the pull
  // request.
  rawMarketTier: "Luxury",
  swafarisExperienceTier: "Tier 4",
  budgetTier: "Luxury",

  experienceIdentity: "REQUIRES_VERIFICATION",
  // Approved 2026-12-28. Hemingways River Camp Mara is named now and ingested next.
  pairsWellWith: ["Hemingways Ol Seki Mara", "Hemingways Watamu", "Hemingways River Camp Mara"],

  rawSourceJson: {
    officialBrandName: "Hemingways Eden Residence (Hemingways Collection)",
    unitBreakdown: "9 rooms and units: 3 bedrooms in the Main House, 5 units in Tonio's Studios and 1 Cottage",
    priceRange: "About $280-1,070 USD per room per night, bed and breakfast, for the Main House rooms (research estimate; basis REQUIRES_VERIFICATION).",
  },

  experienceDna: {
    // CORRECTED 2026-12-28: source "Intimate | Peaceful | Romantic | Elegant". "Intimate" is not a canonical tone
    // and Romantic already carries it, so it is dropped (founder-approved).
    emotionalTone: ["Peaceful", "Romantic", "Elegant"],

    // CORRECTED 2026-12-28: source "Quiet Luxury | Restorative | Decompression Retreat | Sensory-Rich".
    // "Restorative" and "Decompression Retreat" both resolve to canonical Wellness. "Quiet Luxury" is a comfort
    // philosophy, so it moves there and Luxury Escape is the second energy value (as at Hemingways Nairobi).
    // "Sensory-Rich" has no canonical match and is dropped.
    energyType: ["Wellness", "Luxury Escape"],

    experiencePace: "Slow", // canonical as stated

    // CORRECTED 2026-12-28: source "Heritage Luxury | Quiet Luxury". "Heritage Luxury" resolves to Authentic
    // Luxury. Detailed value Classic Safari Elegance (founder-approved).
    comfortPhilosophy: ["Quiet Luxury", "Authentic Luxury"],
    comfortPhilosophyDetailed: "Classic Safari Elegance",

    // CORRECTED 2026-12-28: source "Opening Immersion (or Recovery/Reset before international departure)" is a
    // hedge between two canonical roles. Founder chose Opening Immersion.
    journeyRole: "Opening Immersion",

    // CORRECTED 2026-12-28: the source lists Honeymooners, Slow Travelers, Burned-Out Executives and Luxury
    // Adventurers, but only the first two (plus group buy-outs, which is Families) have supporting archetypes, and
    // the document rules out business travel. Founder-approved primary list below.
    idealTravelersPrimary: ["Honeymooners", "Slow Travelers", "Families"],
    idealTravelersSecondary: [],

    intensityScore: 2,
    relaxationScore: 9,
    authenticityScore: 9,
    premiumScore: 8,
    adventureScore: 3,
    privacyScore: 9,
    wildlifeExperienceScore: 5,
    culturalImmersionScore: 8,
    familySuitabilityScore: 6,
    // Source gives 9.5/10; the field is a whole number. Founder chose 9 because the document calls the lodge
    // slightly less polished than Hemingways Nairobi, which is 10.
    comfortScore: 9,
    // CORRECTED 2026-12-28: source "Isolated (or Balanced in communal living room/Deck Restaurant)". Resolved to
    // Private (founder-approved); the importer vocabulary accepts both Private and Isolated.
    socialDynamic: "Private",
    travelFatigue: "Low", // canonical as stated
  },

  operationalIntelligence: {
    accessibilityScore: null, // REQUIRES_VERIFICATION
    transferTime: "About 43 minutes by road from Jomo Kenyatta International Airport and about 20 to 30 minutes from Wilson Airport",
    seasonalAccessibility: "Open year-round. Peak seasons run from July to September and from mid-December to early January, with stricter agent cancellation terms in peak season.",
    electricitySystem: "Standard grid power; backup generator or solar details REQUIRES_VERIFICATION",
    powerReliability: "REQUIRES_VERIFICATION",
    waterReliability: "Hot-water en-suite bathrooms with tubs or showers; heating and filtration details REQUIRES_VERIFICATION",
    internetAvailability: "Complimentary high-speed Wi-Fi in the rooms and public areas",
    mobileNetwork: "REQUIRES_VERIFICATION",
    medicalAccess: "Close to Nairobi's private hospitals in Karen and the city (drive time to the nearest REQUIRES_VERIFICATION)",
    // Children under 8 are not accepted unless the Main House or the whole estate is booked for exclusive use.
    childFriendly: false,
    // No lifts, internal staircases in the studio lofts and garden paths between the buildings.
    mobilityFriendly: false,
    operationalLimitations: [
      "Children under 8 are accepted only on exclusive-use bookings of the Main House or the whole estate",
      "No lifts; the studio lofts have internal staircases and the buildings are linked by garden paths",
      "Not set up as a business hotel: small staff team and a residential setting away from Westlands and the city centre",
      "No pets",
      "Strict morning check-out; day use and day passes are offered separately",
      "Slightly older and less polished in places than the flagship Hemingways Nairobi",
    ],
  },

  travelerMatches: [
    // The research document gives no match strength, so it is left null (REQUIRES_VERIFICATION).
    // Archetype names below were proposed and approved by the founder on 2026-12-28; the document lists
    // categories (and, for Honeymooners, "The Sanctuary Seekers") only.
    {
      fitType: "ideal",
      category: "Honeymooners",
      archetype: "The Sanctuary Seekers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "A small, art-filled artist's home with fireplaces, woodland gardens and a quiet deck suits couples who want an intimate, private start or finish to a safari.",
      supportingSignals: ["Privacy score 9/10", "Only 9 rooms in three buildings", "Fireplaces and art-filled rooms"],
      mismatchConditions: ["Older architectural character than a modern luxury hotel"],
    },
    {
      fitType: "ideal",
      category: "Slow Travelers",
      archetype: "The Biophilic Restorer",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "An unhurried residential atmosphere, a living-room library, a deck restaurant and woodland gardens with monkeys and birdlife encourage lingering rather than rushing.",
      supportingSignals: ["Intensity score 2/10", "Woodland gardens and pool", "Giraffe Centre within a short walk"],
      mismatchConditions: ["Limited structured activity on the property for long stays"],
    },
    {
      fitType: "ideal",
      category: "Families",
      archetype: "The Multi-Generational Legacy Family",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Exclusive-use options for the Main House, the studios or the whole estate (up to 18 adults and 3 children) suit private family gatherings and group buy-outs.",
      supportingSignals: ["Exclusive-use booking options", "Several separate buildings", "Older children (8 and over) welcome in the loft and cottage"],
      mismatchConditions: ["Children under 8 are accepted only on exclusive-use bookings"],
    },
    // Poor fits approved 2026-12-28.
    {
      fitType: "poorFit",
      category: "Families",
      archetype: "The Early-Stage Nurturers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Children under 8 cannot book individual rooms; they are accepted only when the Main House or the whole estate is booked for exclusive use.",
      supportingSignals: [],
      mismatchConditions: ["Age rule for children under 8 on non-exclusive bookings", "No lifts and separate buildings"],
    },
    {
      fitType: "poorFit",
      category: "Bleisure Explorers",
      archetype: "The Corporate Catalyst",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Reviewers describe the lodge as an experience property that is not suited to business travel: a residential, lightly staffed setting well away from the Westlands and city-centre business districts.",
      supportingSignals: [],
      mismatchConditions: ["Transit times to business hubs", "No corporate-hotel services"],
    },
  ],

  journeyIntelligence: {
    idealStayDuration: "1 to 2 nights (a day-use room or day pass is also offered before late departures)",
    recommendedPositionNote: "Source role \"Opening Immersion (or Recovery/Reset before international departure)\" resolves to Opening Immersion (founder decision 2026-12-28).",
    whatShouldComeBefore: "An international long-haul arrival into Jomo Kenyatta International Airport",
    whatShouldComeAfter: "A domestic bush flight from Wilson Airport to the Maasai Mara (such as Hemingways Ol Seki Mara or Hemingways River Camp Mara) or a coastal stay such as Hemingways Watamu; it can also serve as a quiet last stop before the flight home",
    emotionalTransitionRationale: "Moves travellers out of airport transit into an intimate, creative and unhurried Kenyan home before the wild, or offers a calm reset before an international departure.",
  },

  narrative: {
    whyChosen: "A soulful, art-filled forest residence in Langata/Karen that gives a characterful alternative to a large Nairobi hotel as the opening or closing stop of a safari.",
    bestUsedFor: "Honeymooners, slow travellers, art and design lovers, and families or groups booking the house for exclusive use.",
    lessSuitableFor: "Business travellers, guests who prefer sleek ultra-modern luxury over an eclectic heritage home, and families with children under 8 who are not booking exclusive use.",
    overview: "Hemingways Eden Residence is a nine-room boutique residence and private art gallery in Langata/Karen, beside the Giraffe Sanctuary. Built in 1992 as the family home of the artists Anna and Tonio Trzebinski, it replaces hotel formality with timber-vaulted spaces, fireplaces, original artwork, woodland gardens and a deck restaurant.",
    emotionalFeel: "Soulful, artistic, personal and serene: guests describe feeling cut off from the city in a private sanctuary that feels like a home rather than a hotel.",
    sensorySignature: {
      visual: ["Original paintings and sculptures by Tonio Trzebinski", "Carved timber interiors and exposed beams", "Forest canopy and a quiet garden pond"],
      auditory: ["Forest birdsong", "Monkeys moving through the trees", "A crackling fire and garden stillness"],
      olfactory: ["Woodsmoke and garden foliage; other signature scents REQUIRES_VERIFICATION"],
    },
    positiveSignals: [
      "Distinctive design, original artwork and a lived-in, home-like warmth",
      "Guests rate the staff, comfort and Wi-Fi very highly",
      "A tranquil forest and pool setting with a well-liked deck restaurant",
      "Exclusive-use options for private groups and family gatherings",
    ],
    negativeSignals: [
      "A few reviewers find it slightly dated and less polished than the sister property, Hemingways Nairobi",
      "Not suited to business travel",
      "Children under 8 are barred on non-exclusive bookings",
    ],
    hiddenGems: [
      "A day pass with meals and showers, useful before a late-night departure from Nairobi",
      "Watching monkeys in the woodland trees from the pool, then returning to a fireside living room",
    ],
    signatureMemory: "Relaxing by the woodland pool watching monkeys in the trees, then returning to the fireplace-warmed living room among Tonio Trzebinski's artwork.",
    expectationManagement: "Travellers should expect an eclectic, lived-in artist's residence rather than a gleaming corporate hotel, with bed and breakfast as the base plan. Confirm the age rule (8 and over unless exclusive use) before booking, and note that there are no lifts.",
    idealNights: "1 to 2 nights",
  },

  recommendationNotes: {
    recommendConditions: [
      "Honeymooners, art and design lovers and slow travellers who prefer soulful, intimate residential charm to a large hotel",
      "Families or groups booking the Main House or the whole estate for exclusive use",
      "A calm reset before an international flight home",
    ],
    doNotRecommendConditions: [
      "Formal corporate or business trips",
      "Travellers who prefer ultra-modern minimalist luxury to an eclectic heritage home",
      "Families with children under 8 who are not booking exclusive use",
      "Guests who need step-free access",
    ],
    // Held at Medium Confidence per founder decision 2026-12-28 (the research document rates itself High).
    confidenceLevel: "Medium Confidence",
    competitiveAdvantage: "Artistic heritage, a small private-home scale, exclusive-use flexibility and a day-pass option for transit guests.",
    mainLimitation: "Small scale and light staffing compared with flagship hotels, no lifts, and the under-8 rule on individual bookings.",
    positioningSummary: "A soulful, art-filled forest residence and former artist's home in Langata offering intimate tranquillity and exclusive-use flexibility as Nairobi's most characterful safari gateway.",
  },

  pairings: [
    {
      pairedEntity: "Hemingways Ol Seki Mara (Naboisho Conservancy)",
      pairingCategory: "Complementary Ecosystem",
      rationale: "Woodland gallery gardens followed by the open plains of a Mara conservancy.",
    },
    {
      pairedEntity: "Hemingways Watamu (Watamu)",
      pairingCategory: "Complementary Region",
      rationale: "A cohesive boutique city, bush and beach journey with the Kenyan north coast.",
    },
    {
      pairedEntity: "A day pass or day-use room before a late flight home",
      pairingCategory: "Complementary Experience",
      rationale: "Anchoring the arrival here decompresses international travellers gently before the wild, and a day room closes the trip before a late departure.",
    },
  ],

  dataQuality: {
    researchDate: null,
    sourcesConsulted: ["Gemini research document"],
    confidenceLevel: "Medium Confidence",
    verificationRequirements: [
      "Price range and price basis: the lodge's published non-resident rate and the board basis shown",
      "Year the Hemingways Collection took over management",
      "Backup power and water-heating specifications",
      "Drive time to the nearest private hospital",
      "Mobile coverage",
      "Match strength for each archetype",
    ],
  },
};
