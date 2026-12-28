export const mnaraniBeachClub = {
  id: "mnarani-beach-club-kilifi",
  name: "Mnarani Beach Club",
  country: "Kenya",
  region: "Coast",
  subRegion: "Kilifi Creek, Kilifi County",
  ecosystem: "Marine: clifftop setting overlooking the confluence of Kilifi Creek and the Indian Ocean",
  propertyType: "Clifftop Beach Resort and Water Sports Club",
  accommodationStyle: "Swahili-influenced clifftop thatched room blocks and garden chalets with open-air terraces, hardwood furnishings and elevated ocean and creek views; Standard Garden Rooms, Pool Rooms, Creek View Rooms and Mzuri Suites",
  locationDetail: "Clifftop on the southern edge of Kilifi Creek; independently owned and managed, with sailing and water sports run in partnership with 3 Degrees South; 84 rooms; established about the 1980s and continuously maintained, with modern suite additions",
  nearestAirstrips: [
    "Vipingo Airstrip (VPG): about 27 km, 25 to 30 minutes by road, primary",
    "Moi International Airport, Mombasa (MBA): 1.5 to 2 hours by road via Kilifi Bridge",
    "Malindi Airport (MYD): secondary",
  ],
  nearestGate: "N/A (marine location). The nearest wildlife area is Arabuko Sokoke Forest (Kararapon Gate, 38 km).",
  accessibilityNotes: "Paved access off the Mombasa-Malindi highway across Kilifi Bridge, navigable by all vehicle types. The cliffside layout means steep stone stairs and multi-tiered stairways to reach the private beach cove, beach bar and water sports centre.",

  // The research document gives "$150-300 USD per night (Half Board / Full Board / All-Inclusive depending on room
  // tier and season)" and does not state the price basis. Founder decision 2026-12-28: treat as per room per night.
  // Entered as UNVERIFIED; re-derive the tier once the lodge confirms its published non-resident rate and basis.
  priceRangeMinUsd: 150,
  priceRangeMaxUsd: 300,

  // Self-stated "Mid". Midpoint of $150-300 = $225 per room (no doubling, as the basis is per room), which falls in
  // Mid-Range ($150-299). Matches the self-stated tier.
  rawMarketTier: "Mid",
  swafarisExperienceTier: "Tier 2",
  budgetTier: "Mid-range",

  experienceIdentity: "REQUIRES_VERIFICATION",
  // Finch Hattons (Tsavo West) and Tortilis Camp (Amboseli) are named in the research document.
  pairsWellWith: ["Finch Hattons", "Tortilis Camp"],

  rawSourceJson: {
    officialBrandName: "Mnarani Beach Club",
    yearEstablished: "About the 1980s",
    unitBreakdown: "84 rooms: Standard Garden Rooms, Pool Rooms, Creek View Rooms and Mzuri Suites",
    priceRange: "About $150-300 USD per night, half board, full board or all-inclusive depending on room tier and season (research estimate; basis treated as per room; REQUIRES_VERIFICATION).",
  },

  experienceDna: {
    emotionalTone: ["Exploratory", "Peaceful", "Social"], // all canonical as stated

    // CORRECTED 2026-12-28 (founder-approved): source lists "Decompression Retreat | Sensory-Rich | Active Aquatic
    // Lifestyle". "Decompression Retreat" resolves to Wellness (Eco Villas precedent). "Active Aquatic Lifestyle"
    // maps to Adventure (sailing, windsurfing, kayaking, scuba). "Sensory-Rich" has no canonical equivalent and is
    // dropped.
    energyType: ["Wellness", "Adventure"],

    experiencePace: "Balanced", // canonical as stated

    // Founder decision 2026-12-28: broad "Adventure Luxury" as stated. The source's detailed "Contemporary Luxury"
    // is not canonical; resolved to "Contemporary Comfort" under the conservatism rule (mid-tier lodge with cosmetic
    // age in entry-level rooms). Flagged for visibility.
    comfortPhilosophy: ["Adventure Luxury"],
    comfortPhilosophyDetailed: "Contemporary Comfort",

    // Source: "Coastal Decompression / Adventure Transition (Recovery/Reset Phase)". Only one canonical role appears
    // (Recovery), so it auto-resolves under the hedge rule.
    // Kilifi sub-phase running tally: Recovery x2 (Cardamom House, Mnarani Beach Club).
    journeyRole: "Recovery",

    // CORRECTED 2026-12-28: source primary types included "First-Time Safari Travelers" (no archetype support,
    // dropped) and "Couple & Group Decompression Travelers" (not canonical, dropped). "Active Families" and
    // "Luxury Adventurers & Water Sports Enthusiasts" relabelled to the canonical categories.
    idealTravelersPrimary: ["Burned-Out Executives", "Families", "Luxury Adventurers"],
    idealTravelersSecondary: [],

    intensityScore: 5,
    relaxationScore: 7,
    authenticityScore: 6,
    premiumScore: 7,
    adventureScore: 7,
    privacyScore: 6,
    wildlifeExperienceScore: 4,
    culturalImmersionScore: 5,
    familySuitabilityScore: 7,
    comfortScore: 7,
    socialDynamic: "Balanced", // canonical as stated
    travelFatigue: "Medium", // canonical as stated
  },

  operationalIntelligence: {
    accessibilityScore: null, // REQUIRES_VERIFICATION
    transferTime: "25 to 30 minutes by road from Vipingo Airstrip; 1.5 to 2 hours from Moi International Airport, Mombasa, via Kilifi Bridge",
    seasonalAccessibility: "Open year-round. On-site water sports and scuba (3 Degrees South and 3 Degrees Scuba) close for mandatory seasonal maintenance, typically from May to mid-July during the peak rains. Exact fleet maintenance dates REQUIRES_VERIFICATION.",
    electricitySystem: "24-hour mains grid electricity with automatic back-up diesel generators",
    powerReliability: "High",
    waterReliability: "High: municipal and borehole supply with solar water heating; hot water reliable in all room categories",
    internetAvailability: "Complimentary Wi-Fi in the central lounges, the infinity pool deck and the main restaurant; moderate to strong signal in guest suites",
    mobileNetwork: "Strong 4G coverage (Safaricom and Airtel)",
    medicalAccess: "On-site first aid station; private medical treatment at Kilifi County Hospital or Kilifi Mariakani Hospital, 5 to 10 minutes away (3 to 5 km)",
    // Good for active older children and teenagers who can swim; less suitable for toddlers because of cliffside
    // drop-offs and extensive stairs. Graded true (favourable overall), with the limitation kept below.
    childFriendly: true,
    // Mobility concerns redirect here per the ontology rule: steep, multi-tiered stone stairways. Source grade: Low.
    mobilityFriendly: false,
    operationalLimitations: [
      "Steep, multi-tiered stone stairways between the clifftop rooms and the beach cove, beach bar and water sports centre",
      "Less suitable for toddlers and strollers because of the cliffside drop-offs and stairs",
      "Entry-level standard rooms show cosmetic age and have firm mattresses",
      "Food and beverage service can bottleneck at peak occupancy",
      "Water sports and scuba close from May to mid-July",
      "Tidal cove: at low tide the cove turns into sand flats",
    ],
  },

  travelerMatches: [
    // The research document gives no match strength, so it is left null (REQUIRES_VERIFICATION).
    // REMAPPED 2026-12-28 (founder-approved): source listed "The Sanctuary Seekers (Burned-out Executives)". The
    // Sanctuary Seekers is a Honeymooners archetype; remapped to The Cathartic Challenger so the Burned-Out
    // Executives primary category keeps its support.
    {
      fitType: "ideal",
      category: "Burned-Out Executives",
      archetype: "The Cathartic Challenger",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "An elevated clifftop position and panoramic views of calm creek waters act as an immediate nervous-system reset after an intense work schedule or rugged bush safaris, with active water sports on hand.",
      supportingSignals: ["Relaxation score 7/10", "Calm, sheltered creek waters", "Optional sailing, windsurfing and kayaking"],
      mismatchConditions: ["Must choose the premium Mzuri Suites for better bed comfort and uninterrupted views"],
    },
    {
      fitType: "ideal",
      category: "Luxury Adventurers",
      archetype: "The High-Octane Collector",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "The on-site partnership with 3 Degrees South gives instant access to accredited sailing, windsurfing and paddle sports in flat, wind-reliable creek waters.",
      supportingSignals: ["Adventure score 7/10", "Accredited sailing and scuba centre on site"],
      mismatchConditions: ["Avoid travelling in the May to mid-July water sports maintenance closure"],
    },
    {
      fitType: "ideal",
      category: "Families",
      archetype: "The Early-Stage Nurturers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "A secure, beach-vendor-free private cove where teenagers and young adults can learn to sail, kayak or swim safely.",
      supportingSignals: ["Family suitability score 7/10", "Private tidal cove"],
      mismatchConditions: ["Steep staircases make toddlers and strollers physically demanding"],
    },
    // CORRECTED CATEGORY: source listed "The Incognito Ascetic (Ultra-High-Net-Worth Seclusion Seekers)". The
    // archetype is canonical under Burned-Out Executives; only the category label was invented.
    {
      fitType: "poorFit",
      category: "Burned-Out Executives",
      archetype: "The Incognito Ascetic",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Mid-market resort scale, shared clifftop pool decks and communal dining lack the hyper-private butlering and absolute solitude of ultra-exclusive villas.",
      supportingSignals: [],
      mismatchConditions: ["Dissatisfaction with a social pool scene and no private plunge pools"],
    },
    // DROPPED 2026-12-28: "The Checklist Minimalist (Flat-Beach Pure Leisure Seekers)" is an invented archetype with
    // no canonical match. "Mobility-Impaired Travelers" redirects to mobilityFriendly: false and
    // operationalLimitations. The guidance is kept in recommendationNotes.
  ],

  journeyIntelligence: {
    idealStayDuration: "3 to 4 nights",
    recommendedPositionNote: "Source role \"Coastal Decompression / Adventure Transition (Recovery/Reset Phase)\" contains one canonical role (Recovery) and auto-resolves to Recovery. Kilifi sub-phase running tally: Recovery x2.",
    whatShouldComeBefore: "A rugged, dusty southern safari circuit in Tsavo East or West (such as Finch Hattons) or Amboseli (such as Tortilis Camp)",
    whatShouldComeAfter: "A flight home from Vipingo or Mombasa, or a continuation north to Watamu or Lamu for deeper cultural exploration",
    emotionalTransitionRationale: "Shifts the traveller from dry, high-intensity savannah game drives to cool, breezy, fluid water energy, flushing dust and fatigue from the system.",
  },

  narrative: {
    whyChosen: "A vibrant clifftop resort overlooking Kilifi Creek, offering an active yet restorative coastal escape that pairs therapeutic panoramic views with sailing infrastructure for safari-weary travellers.",
    bestUsedFor: "Multi-generational families with teens, mid-tier luxury buyers, active couples and safari-weary executives who want a restorative coastal escape with optional sailing and a private cove.",
    lessSuitableFor: "Ultra-high-net-worth clients wanting private plunge pools and one-to-one butler service; travellers with knee issues or mobility impairments; and water-sports-focused stays between May and mid-July.",
    overview: "Mnarani Beach Club sits on the cliffs on the southern edge of Kilifi Creek. Instead of the flat, endless beach horizons of Diani, it offers an elevated view of a protected turquoise waterway meeting the open ocean. Guests move between the breezy clifftop grounds and the sheltered private tidal cove below, with the constant rustle of old coastal trees, fishermen and sailing dinghies on the water.",
    emotionalFeel: "A protected sanctuary. The resort looks inward toward the creek rather than onto the open sea, so the water feels calm and meditative. The day follows the tides: high tide invites sailing and swimming, and low tide turns the cove to quiet beach walks and birdwatching.",
    sensorySignature: {
      visual: ["Panoramic cliff-edge views over turquoise creek waters", "Dhows gliding below", "An infinity pool edge blending into the ocean", "Shade from the baobab garden"],
      auditory: ["Ocean breezes rustling coastal palms", "Tidal water lapping against the cove rocks", "Distant sea birds"],
      olfactory: ["Salty sea spray with tropical garden blooms", "Wood-fired seafood", "Sun-warmed baobab bark"],
    },
    positiveSignals: [
      "On-site sailing, windsurfing and kayaking with 3 Degrees South, with patient instructors",
      "Panoramic infinity pool and restaurant deck views over Kilifi Creek at sunset",
      "A kitchen that tailors menus to guests' dietary needs",
      "Spacious Mzuri Suites with modern design, high comfort and unobstructed views",
    ],
    negativeSignals: [
      "Steep stone stairways between the upper resort and the beach cove",
      "Entry-level garden rooms show cosmetic wear and have firm mattresses",
      "Occasional bar bottlenecks and slower service at peak occupancy",
      "Water sports and scuba close for maintenance from May to mid-July",
    ],
    hiddenGems: [
      "The cove beach is enclosed by natural cliff faces, which keeps beach vendors out and gives organic privacy",
      "Kilifi Creek is one of East Africa's finest natural sailing grounds: flat, sheltered from swells, with reliable wind",
    ],
    signatureMemory: "Sipping a chilled drink on the infinity pool terrace at sunset, watching white-sailed dhows and dinghies slip across the mirror-like turquoise waters of Kilifi Creek as the clifftop breeze cools the evening.",
    expectationManagement: "Travellers should be prepared for steep cliffside stairs, tidal changes that alter the cove, and simpler entry-level rooms. Planners should book the premium Mzuri Suites and avoid May to mid-July for active water sports clients.",
    idealNights: "3 to 4 nights",
  },

  recommendationNotes: {
    recommendConditions: [
      "Multi-generational families with teens, mid-tier luxury buyers, active couples and safari-weary executives",
      "A restorative coastal escape with optional sailing and a private cove",
    ],
    doNotRecommendConditions: [
      "Ultra-high-net-worth clients demanding private plunge pools and one-to-one butler service (the research document suggests Alfajiri Cliff Villas)",
      "Travellers with knee issues or mobility impairments",
      "Water-sports-focused stays between May and mid-July",
      "Travellers expecting a flat white-sand beach at room level",
    ],
    confidenceLevel: "Medium Confidence",
    competitiveAdvantage: "An elevated clifftop view over Kilifi Creek, an accredited 3 Degrees South sailing centre on site, and a naturally protected beach cove free of vendors.",
    mainLimitation: "Mandatory cliffside stairs restrict mobility access, and entry-level standard garden rooms show cosmetic age.",
    positioningSummary: "A vibrant clifftop resort overlooking Kilifi Creek, offering an active yet restorative coastal escape that pairs panoramic views with sailing for safari-weary travellers.",
  },

  pairings: [
    {
      pairedEntity: "Tsavo West (Finch Hattons) or Amboseli (Tortilis Camp)",
      pairingCategory: "Complementary Ecosystem",
      rationale: "Rugged, arid bush landscapes contrast with the cool, breezy water energy of Kilifi Creek.",
    },
    {
      pairedEntity: "Watamu Marine National Park and Gede Ruins",
      pairingCategory: "Complementary Region",
      rationale: "About 40 minutes north: day trips to ancient Swahili ruins or snorkelling on coral gardens, then back to Kilifi.",
    },
    {
      pairedEntity: "Mzuri Suite upgrade with an introductory 3 Degrees South private sailing lesson",
      pairingCategory: "Complementary Experience",
      rationale: "Book the Mzuri Suite category and schedule a private sailing lesson during the stay.",
    },
  ],

  dataQuality: {
    researchDate: null,
    sourcesConsulted: ["Gemini research document"],
    // The research document labels itself "Verified & High Confidence" but names no specific sources; held at Medium.
    confidenceLevel: "Medium Confidence",
    verificationRequirements: [
      "Price range and price basis: the lodge's published non-resident rate and the board basis shown",
      "Annual maintenance dates for the 3 Degrees South fleet during the May to July closure",
      "Match strength for each archetype",
    ],
  },
};
