export const instinctOfTheMara = {
  id: "instinct-of-the-mara",
  name: "Instinct of the Mara",
  country: "Kenya",
  region: "Maasai Mara",
  subRegion: "Olderkesi Conservancy / Southeastern Border",
  ecosystem: "Savannah / Wilderness Conservancy: hilly scrubland, riverine habitats, springs and waterholes, bordering the wider Maasai Mara ecosystem",
  propertyType: "Private Conservancy Luxury Bush Camp and Villa",
  accommodationStyle: "Canvas safari tents on raised decks (7 Premium Safari Tents), a two-bedroom Forest Suite and a two-bedroom Private Villa, with a central mess tent and fire pit",
  locationDetail: "7,600-acre Olderkesi Conservancy on the south-eastern border of the Maasai Mara, near the Tanzania border; operated by Secluded Africa (ownership and management structure REQUIRES_VERIFICATION); 9 units in total",
  nearestAirstrips: [
    "Cottars Airstrip: about 45 minutes by road",
    "Keekorok Airstrip: about 1.5 hours by road",
  ],
  nearestGate: "Oloolaimutia Gate / Maasai Mara National Reserve border access (exact distance and drive time REQUIRES_VERIFICATION)",
  accessibilityNotes: "Reached by air from Nairobi to Cottars or Keekorok airstrips plus a road transfer, or by road from Nairobi (about 5 hours). Conservancy tracks suit safari 4x4 vehicles. Uneven bush terrain, raised decks and unlit night paths need care.",

  // The research document gives about $415-875+ per person per night, "depending on season, occupancy and
  // tent, suite or villa category", and marks the exact rates REQUIRES_VERIFICATION. The lodge's fact sheet
  // carries no rates. Entered as UNVERIFIED per founder decision 2026-12-28; re-derive the tier once the
  // lodge confirms its published non-resident rate. No figure from any lodge-supplied rate sheet is used here.
  priceRangeMinUsd: 415,
  priceRangeMaxUsd: 875,

  // Self-stated "Upper-Mid to Luxury" (itself REQUIRES_VERIFICATION). Preserved in rawMarketTier for the audit
  // trail. Midpoint of $415-875 = $645 per person; doubled per the per-person rule = $1,290, which is Ultra
  // Luxury ($800+). The price-guide midpoint overrides the self-stated tier in either direction.
  // Tier 3 is the cap for any budgetTier above Premium.
  rawMarketTier: "Upper-Mid to Luxury",
  swafarisExperienceTier: "Tier 3",
  budgetTier: "Ultra Luxury",

  experienceIdentity: "REQUIRES_VERIFICATION",
  pairsWellWith: ["Cardamom House"],

  rawSourceJson: {
    officialBrandName: "Instinct of the Mara (Secluded Africa)",
    unitBreakdown: "7 Premium Safari Tents, 1 Forest Suite (2 bedrooms), 1 Private Villa (2 bedrooms)",
    priceRange: "About $415-875+ USD per person per night depending on season, occupancy and category (research estimate; REQUIRES_VERIFICATION).",
  },

  experienceDna: {
    // CORRECTED 2026-12-28: source lists "Wild | Intimate | Exploratory". "Intimate" resolves to Romantic under the
    // case-by-case rule because the Honeymooners fit text explicitly supports romance (private decks, fire pit,
    // plunge pool).
    emotionalTone: ["Wild", "Romantic", "Exploratory"],

    // CORRECTED 2026-12-28: source lists "Immersive nature | Adventurous". "Immersive nature" is a word-order
    // variant of canonical "Nature Immersion"; "Adventurous" maps to canonical Energy Type "Adventure".
    energyType: ["Nature Immersion", "Adventure"],

    experiencePace: "Balanced", // canonical as stated

    // Source: "Eco-luxury | Quiet luxury". Founder confirmed 2026-12-28: broad Quiet Luxury, detailed Eco Luxury.
    comfortPhilosophy: ["Quiet Luxury"],
    comfortPhilosophyDetailed: "Eco Luxury",

    // CORRECTED 2026-12-28: source "Safari Climax / Mid-Journey Peak". Mid-Journey Peak was folded into Safari
    // Climax in the v1.1 ontology merge, so both terms resolve to Safari Climax.
    // Maasai Mara tally with this lodge: Opening Immersion x6, Safari Climax x4, Recovery x1, Grand Finale x1,
    // Adventure Peak x1 (13 lodges).
    journeyRole: "Safari Climax",

    // Source primary types: Luxury adventurers, Families, Nature photographers, Honeymooners.
    idealTravelersPrimary: ["Luxury Adventurers", "Families", "Nature Photographers", "Honeymooners"],
    idealTravelersSecondary: [],

    intensityScore: 6,
    relaxationScore: 7,
    authenticityScore: 8,
    premiumScore: 8,
    adventureScore: 8,
    privacyScore: 8,
    wildlifeExperienceScore: 8,
    culturalImmersionScore: 7,
    familySuitabilityScore: 8,
    comfortScore: 7,
    socialDynamic: "Balanced", // canonical as stated
    travelFatigue: "Medium", // canonical as stated
  },

  operationalIntelligence: {
    accessibilityScore: null, // REQUIRES_VERIFICATION
    transferTime: "About 1 hour by air from Nairobi to Cottars or Keekorok airstrips, then about 45 minutes or about 1.5 hours by road; or about 5 hours by road from Nairobi",
    seasonalAccessibility: "Open across dry and green seasons. January to February are green and warm; March to May are long rains with fewer visitors and muddy tracks; June is cooler after the rains; July to October is the Great Migration peak; November to December are the short rains. Any closure dates REQUIRES_VERIFICATION.",
    electricitySystem: "Solar powered, with three-pin charging points in the tents; 24-hour battery or inverter capacity and heavy-appliance limits REQUIRES_VERIFICATION",
    powerReliability: "REQUIRES_VERIFICATION",
    waterReliability: "En-suite bathrooms with shower and toilet, an outdoor bath in the Forest Suite and a plunge pool at the Private Villa; hot-water heating and pressure REQUIRES_VERIFICATION",
    internetAvailability: "Wi-Fi in the mess area only, not in the tents or suites",
    mobileNetwork: "REQUIRES_VERIFICATION",
    medicalAccess: "REQUIRES_VERIFICATION",
    // Children of all ages welcome, with child-tailored activities; wildlife, water features and natural terrain
    // need active parental supervision.
    childFriendly: true,
    // Mobility concerns redirect here per the ontology rule: raised decks, uneven terrain, long transfers.
    mobilityFriendly: false,
    operationalLimitations: [
      "Wi-Fi in the mess area only",
      "Road transfers of about 45 minutes to 1.5 hours from the airstrips, or about 5 hours from Nairobi",
      "Rain and muddy tracks during the long rains (March to May)",
      "Off-grid solar power",
      "Raised decks and uneven natural terrain; exact step-free access REQUIRES_VERIFICATION",
      "Unfenced conservancy: children need active supervision",
    ],
  },

  travelerMatches: [
    // The research document gives no match strength, so it is left null (REQUIRES_VERIFICATION).
    {
      fitType: "ideal",
      category: "Luxury Adventurers",
      archetype: "The High-Octane Collector",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "An exclusive vehicle, night drives in the conservancy, walking safaris and waterfall outings suit active, self-directed explorers.",
      supportingSignals: ["Adventure score 8/10", "Night drives and guided bush walks", "Exclusive vehicle per booking"],
      mismatchConditions: ["Must accept off-grid solar power, Wi-Fi in the mess area only, and road transfers from airstrips or distant reserve sectors"],
    },
    {
      fitType: "ideal",
      category: "Families",
      archetype: "The Early-Stage Nurturers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Children of all ages are welcome, with child-tailored activities and two-bedroom layouts in the Forest Suite and the Private Villa.",
      supportingSignals: ["Family suitability score 8/10", "Two-bedroom Forest Suite and Private Villa"],
      mismatchConditions: ["Active parental supervision in an unfenced, natural conservancy", "Flexible expectations during rainy periods"],
    },
    // REMAPPED 2026-12-28 (founder-approved): source listed "The Checklist Maximalist / Visual Explorer (Nature
    // Photographers)". The first name belongs to First-Time Safari Travelers and the second is not canonical;
    // remapped to The Fine-Art Ethologist because the rationale is about patient wildlife and landscape photography.
    {
      fitType: "ideal",
      category: "Nature Photographers",
      archetype: "The Fine-Art Ethologist",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Private-vehicle freedom, custom scheduling, low-crowd conservancy sightings and varied habitats support patient wildlife and landscape photography.",
      supportingSignals: ["Exclusive vehicle with flexible timing", "Low-crowd conservancy", "Scrubland, riverine and spring habitats"],
      mismatchConditions: ["Reaching distant reserve hotspots or river crossings can mean long drives or early starts"],
    },
    {
      fitType: "ideal",
      category: "Honeymooners",
      archetype: "The Sanctuary Seekers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "A low guest count, private decks and patios, an outdoor tub, fire pit and plunge pool in the top units, and private bush and sundowner moments support intimate romance.",
      supportingSignals: ["Privacy score 8/10", "Forest Suite fire pit and outdoor tub", "Private Villa fireplace and plunge pool"],
      mismatchConditions: ["Canvas bush-camp styling and mess-only Wi-Fi suit nature-loving couples better than resort-style luxury seekers"],
    },
    // DROPPED 2026-12-28: incompatible entries "Resort & Nightlife Seekers" and "Rigid Schedule / Crowded-Hotspot
    // Seekers" are invented archetypes with no canonical match. "Mobility-Impaired Travelers" redirects to
    // mobilityFriendly: false and operationalLimitations. The guidance is kept in recommendationNotes.
  ],

  journeyIntelligence: {
    idealStayDuration: "3 to 4 nights (longer during migration or green-season stays)",
    recommendedPositionNote: "Source role \"Safari Climax / Mid-Journey Peak\" resolves to Safari Climax (Mid-Journey Peak was folded into it in the v1.1 ontology merge).",
    whatShouldComeBefore: "Arrival from Nairobi (a flight of about an hour to Cottars or Keekorok plus a road transfer, or about 5 hours overland) or an introductory Kenyan stop that builds momentum toward the Mara",
    whatShouldComeAfter: "A calmer coastal retreat (such as Cardamom House in Vipingo, via air links) or a contrasting inland or waterside stop for decompression",
    emotionalTransitionRationale: "Shifts travellers from transit or earlier stops into uncrowded, self-paced wilderness immersion and varied day, night and walking wildlife discovery.",
  },

  narrative: {
    whyChosen: "An intimate, solar-powered conservancy camp in Olderkesi for couples, families and wildlife explorers seeking uncrowded, flexible bush days and authentic Mara immersion.",
    bestUsedFor: "Couples, families, photographers and adventure-minded travellers who want uncrowded conservancy space, a private vehicle, flexible scheduling, and night drives and walking safaris.",
    lessSuitableFor: "Travellers who need in-room Wi-Fi, lively resort amenities, minimal transit to the far north-western Mara or rigid schedules; and guests with limited mobility.",
    overview: "Instinct of the Mara is a small, solar-powered luxury bush camp in the 7,600-acre Olderkesi Conservancy on the south-eastern border of the Maasai Mara, near Tanzania. It has seven Premium Safari Tents, a two-bedroom Forest Suite and a two-bedroom Private Villa, with a central mess tent, a fire pit and exclusive vehicles with flexible timing. It offers uncrowded wildlife exploration across hilly scrubland, riverine habitats and springs, far from the busier Mara hubs.",
    emotionalFeel: "Secluded, unhurried and self-directed. Guests set their own rhythm for drives and meals with their guide, moving between active bush outings and quiet fire-pit or deck downtime without feeling rushed.",
    sensorySignature: {
      visual: ["Hilly scrubland, riverine trees and spring and waterhole activity", "Canvas decks", "Sweeping views from nearby hills over the Mara"],
      auditory: ["Bush birds", "Wildlife activity around water and riverine cover", "Breeze through trees and canvas", "Evening fire-pit stillness"],
      olfactory: ["Woodsmoke from the campfire", "Sun-warmed earth and scrub", "Fresh bush air"],
    },
    positiveSignals: [
      "Low-crowd conservancy privacy, away from the busier north-western Mara",
      "Exclusive vehicle per booking, with no fixed times for game drives or meals",
      "Varied bush activities: night game drives, walking safaris, waterfall hikes and swims, hill sundowners and Maasai village visits",
      "Family and group versatility, with two-bedroom layouts in the Forest Suite (fire pit, outdoor tub) and the Private Villa (fireplace, plunge pool)",
    ],
    negativeSignals: [
      "Wi-Fi only in the mess area",
      "Road transfers from the airstrips or Nairobi, and longer drives to far reserve areas",
      "Rain and muddy tracks during the long rains (March to May)",
      "Limited independent review depth (REQUIRES_VERIFICATION)",
    ],
    hiddenGems: [
      "The conservancy permits night game drives and guided bush walks, opening up nocturnal wildlife and close-up habitat detail",
      "The Forest Suite and Private Villa add private outdoor bath, fire pit, fireplace or plunge-pool living within a small camp",
    ],
    signatureMemory: "Watching sunset from a nearby hill overlooking the Maasai Mara with sundowners, then returning to the camp fire pit after a night drive or bush walk under open skies.",
    expectationManagement: "Travellers should expect an intimate, solar-powered conservancy camp with Wi-Fi only in the mess area, road transfers from the airstrips or Nairobi, and seasonal weather variation (such as the March to May rains).",
    idealNights: "3 to 4 nights",
  },

  recommendationNotes: {
    recommendConditions: [
      "Couples, families, photographers and adventure-minded travellers wanting uncrowded conservancy space",
      "A private vehicle, flexible scheduling, and night drives and walking safaris",
    ],
    doNotRecommendConditions: [
      "Travellers who need in-room Wi-Fi or lively resort amenities",
      "Travellers who want minimal transit to the far north-western Mara zones, or rigid schedules",
      "Guests with severe physical access needs (raised decks, uneven terrain and long transfers)",
      "Manage expectations during the heavy rain windows",
    ],
    confidenceLevel: "Medium Confidence",
    competitiveAdvantage: "Uncrowded Olderkesi Conservancy privacy and night and walking safari options, with an exclusive vehicle and flexible guest-led pacing.",
    mainLimitation: "Wi-Fi is restricted to the mess area, and reaching broader reserve zones involves road transfer times and seasonal weather trade-offs.",
    positioningSummary: "An intimate, solar-powered conservancy camp in Olderkesi, ideal for couples, families and wildlife explorers seeking uncrowded, flexible bush days and authentic Mara immersion.",
  },

  pairings: [
    {
      pairedEntity: "Cardamom House (Kuruwitu Beach, Vipingo)",
      pairingCategory: "Complementary Ecosystem",
      rationale: "Scrubland and riverine wildlife followed by ocean breezes and a calm coastal wind-down.",
    },
    {
      pairedEntity: "Kenya North Coast (Vipingo and Kilifi)",
      pairingCategory: "Complementary Region",
      rationale: "A multi-stop journey that pairs wildlife depth with coastal rest, reached via air links.",
    },
    {
      pairedEntity: "A slower, restorative coastal stay",
      pairingCategory: "Complementary Experience",
      rationale: "Private day and night game drives and bush walks, followed by a stay to unwind from active safari days.",
    },
  ],

  dataQuality: {
    researchDate: null,
    sourcesConsulted: ["Gemini research document", "The lodge's own fact sheet (facts only)"],
    confidenceLevel: "Medium Confidence",
    verificationRequirements: [
      "Price range and price basis: the lodge's published non-resident rate and the board basis shown",
      "Year established, maximum guest capacity, and ownership and management structure",
      "Distance and drive time to the nearest reserve gate",
      "Solar battery and inverter limits, and hot-water heating",
      "Medical and evacuation arrangements, and mobile network coverage",
      "Step-free access and mobility accommodations",
      "Camp closure dates, if any",
      "Match strength for each archetype",
    ],
  },
};
