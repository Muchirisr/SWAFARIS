export const cardamomHouse = {
  id: "cardamom-house-kilifi",
  name: "Cardamom House",
  country: "Kenya",
  region: "Coast",
  subRegion: "Vipingo, Kilifi County",
  ecosystem: "Coastal / Marine: Kuruwitu Beach and the adjacent Kuruwitu marine sanctuary, set among palms and coastal vegetation",
  propertyType: "Boutique Beachfront Retreat / Suites and Villas",
  accommodationStyle: "Swahili and Afro-chic boutique: 8 suites and 2 penthouses across four buildings (Manda Toto, The Tower, Villa Shela, Villa Lulu), linked by tree-lined paths, with a pool, terraces and barazzas, outdoor baths and showers, and a sand fire-pit",
  locationDetail: "Kuruwitu Beach, Vipingo, north of Mombasa (Kenya's north coast); small boutique scale with owner presence and personal butler support, per the research document",
  nearestAirstrips: [
    "Vipingo Airstrip: REQUIRES_VERIFICATION (the research document says about a 15-minute road transfer; the lodge's own materials name Mombasa and Malindi airstrip transfers, arranged in advance)",
    "Mombasa and Malindi airstrips: transfers arranged in advance",
  ],
  nearestGate: "N/A (coastal property)",
  accessibilityNotes: "Multi-level buildings with stairs and garden paths; no elevator (per the research document). Terrace and outdoor areas need supervision with very young children.",

  // The research document gives only an estimate: about $275-600+ per night "depending on season,
  // occupancy and board basis", and itself marks it REQUIRES_VERIFICATION. The price basis is not
  // stated. Entered as UNVERIFIED, per founder decision 2026-12-28. Re-derive the tier once the
  // lodge confirms its published non-resident rate. No figure from any lodge-supplied rate sheet is
  // used here. Resident (KES) rates in the research document are deliberately left out.
  priceRangeMinUsd: 275,
  priceRangeMaxUsd: 600,

  // The research document states no self-described market tier.
  // Midpoint of $275-600 = $437.50; doubled per the per-person rule = $875, which is Ultra Luxury ($800+).
  // Tier 3 is the cap for any budgetTier above Premium.
  rawMarketTier: "REQUIRES_VERIFICATION",
  swafarisExperienceTier: "Tier 3",
  budgetTier: "Ultra Luxury",

  experienceIdentity: "REQUIRES_VERIFICATION",
  // Kipalo Hills is named in the research document as a sister bush property and a pairing; it is not
  // yet in the knowledge base.
  pairsWellWith: ["Kipalo Hills"],

  rawSourceJson: {
    officialBrandName: "Cardamom House",
    unitBreakdown: "8 suites and 2 penthouses across four buildings",
    priceRange: "About $275-600+ USD per night depending on season, occupancy and board basis (research estimate; REQUIRES_VERIFICATION).",
  },

  experienceDna: {
    // CORRECTED 2026-12-28: source lists "Peaceful, Intimate, Romantic". "Intimate" resolves to
    // Romantic under the case-by-case rule (Honeymooners present and romance explicitly supported);
    // Romantic is already listed, so the final set is two values.
    emotionalTone: ["Peaceful", "Romantic"],

    // CORRECTED 2026-12-28 (founder-approved): "Decompression Retreat" resolves to Wellness (Eco Villas
    // precedent). "Sensory-Rich" is not a canonical Energy Type; resolved to Luxury Escape.
    energyType: ["Wellness", "Luxury Escape"],

    experiencePace: "Slow", // canonical as stated

    // Broad value confirmed by the founder as Authentic Luxury (same pairing as Eco Villas Watamu).
    // The source's "Eco-luxury" matches canonical detailed value "Eco Luxury". The source also says
    // "Quiet luxury", which is a canonical broad value: raised with the founder as an optional addition.
    comfortPhilosophy: ["Authentic Luxury"],
    comfortPhilosophyDetailed: "Eco Luxury",

    // The source gave a two-way hedge ("Recovery/reset" and "Romantic finale"). Founder decision
    // 2026-12-28: Recovery. Kilifi sub-phase running tally: Recovery x1.
    journeyRole: "Recovery",

    // Source primary categories: Honeymooners, Families, Slow Travelers, Burned-out executives
    // (casing corrected to the canonical "Burned-Out Executives").
    idealTravelersPrimary: ["Honeymooners", "Families", "Slow Travelers", "Burned-Out Executives"],
    idealTravelersSecondary: [],

    intensityScore: 3,
    relaxationScore: 8,
    authenticityScore: 8,
    premiumScore: 8,
    // Not given in the research document. REQUIRES_VERIFICATION.
    adventureScore: null,
    privacyScore: null,
    wildlifeExperienceScore: null,
    culturalImmersionScore: null,
    familySuitabilityScore: null,
    comfortScore: null,

    socialDynamic: "Balanced", // canonical as stated
    travelFatigue: "Low", // canonical as stated
  },

  operationalIntelligence: {
    accessibilityScore: null, // REQUIRES_VERIFICATION
    transferTime: "REQUIRES_VERIFICATION (research document: about 15 minutes by road from Vipingo Airstrip; longer transfers from Malindi, Voi/Tsavo and Kipalo Hills)",
    seasonalAccessibility: "REQUIRES_VERIFICATION",
    electricitySystem: "REQUIRES_VERIFICATION",
    powerReliability: "REQUIRES_VERIFICATION",
    waterReliability: "REQUIRES_VERIFICATION",
    internetAvailability: "REQUIRES_VERIFICATION",
    mobileNetwork: "REQUIRES_VERIFICATION",
    medicalAccess: "REQUIRES_VERIFICATION",
    // Research document: warm, family-oriented, multi-suite family configurations (Manda Toto penthouses,
    // Villa Shela combined with Villa Lulu); very young children need awareness around terraces.
    childFriendly: true,
    // Mobility concerns redirect here per the ontology rule: stairs and steps, multi-level, no elevator.
    mobilityFriendly: false,
    operationalLimitations: [
      "Multi-level buildings with stairs and steps, and no elevator",
      "What is included depends on the board basis (bed and breakfast, half board, full board or package); drinks, transfers and activities may be excluded on some bases",
      "Pets are not permitted for guests, and resident dogs live on the property (per the research document; REQUIRES_VERIFICATION)",
      "Terraces and outdoor areas need attention with very young children",
    ],
  },

  travelerMatches: [
    // Archetypes below were approved by the founder on 2026-12-28. The research document names only the
    // categories, so match strength is not stated and is left null (REQUIRES_VERIFICATION).
    {
      fitType: "ideal",
      category: "Honeymooners",
      archetype: "The Sanctuary Seekers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Ocean-facing suites, private terraces and barazzas, outdoor baths and showers, and quiet beachfront privacy suit couples seeking seclusion and warmth.",
      supportingSignals: ["Outdoor bath and shower suites", "Private terraces", "Low-density beachfront setting"],
      mismatchConditions: [],
    },
    {
      fitType: "ideal",
      category: "Families",
      archetype: "The Early-Stage Nurturers",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Multi-suite configurations (the Manda Toto penthouses, and Villa Shela combined with Villa Lulu) and a warm, family-oriented atmosphere support families.",
      supportingSignals: ["Penthouses and combinable villa layouts", "Warm, family-oriented hosting"],
      mismatchConditions: ["Terraces and outdoor areas need attention with very young children", "Stairs throughout; no elevator"],
    },
    {
      fitType: "ideal",
      category: "Slow Travelers",
      archetype: "The Biophilic Restorer",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "The unhurried rhythm of beach time, reef walks, dhow and boat outings, and shifting meal settings fits travellers who want to slow down.",
      supportingSignals: ["Slow pace", "Marine sanctuary on the doorstep", "Reef walks and boat outings"],
      mismatchConditions: [],
    },
    {
      fitType: "ideal",
      category: "Burned-Out Executives",
      archetype: "The Incognito Ascetic",
      matchStrength: null, // REQUIRES_VERIFICATION
      reasoning: "Low-density seclusion, quiet surroundings, and attentive, low-friction hospitality help someone recover from a demanding schedule.",
      supportingSignals: ["Small scale (8 suites and 2 penthouses)", "Quiet, uncrowded beach", "Personal butler support"],
      mismatchConditions: [],
    },
    // NOT ENTERED: poor-fit archetypes. The research document gives only "do not recommend" conditions
    // (see recommendationNotes), not named archetypes. Not invented.
  ],

  journeyIntelligence: {
    idealStayDuration: "3 to 5 nights",
    // The source hedged between "Recovery/reset" and "Romantic finale"; founder decision 2026-12-28: Recovery.
    // Kilifi sub-phase running tally: Recovery x1.
    recommendedPositionNote: "Works best in the latter half of an itinerary as a recovery stop after bush or safari legs. Founder decision 2026-12-28 resolved the source's Recovery/Romantic finale hedge to Recovery.",
    whatShouldComeBefore: "Bush or safari legs, such as Tsavo East/Voi or longer inland circuits",
    whatShouldComeAfter: "Onward travel or departure after a calm coastal wind-down; Kilifi Creek, Watamu or Vipingo Ridge are light extensions",
    emotionalTransitionRationale: "Moves travellers from dry, active game viewing into calm coastal air and ocean views.",
  },

  narrative: {
    whyChosen: "An intimate Swahili-meets-Afro-chic coastal retreat on secluded Kuruwitu Beach, for couples, families and slow travellers seeking a restorative stay near Vipingo.",
    bestUsedFor: "Couples, slow travellers and families who want an uncrowded coastal retreat with personal service, flexible suite and villa layouts, and a calm wind-down after a safari.",
    lessSuitableFor: "Travellers who want a lively resort scene, nightlife or large-scale watersports; who need step-free access or an elevator; who need drinks and activities included on a lower board basis; or who are uncomfortable around resident dogs.",
    overview: "Cardamom House is an intimate, low-density Swahili and Afro-chic boutique property on Kuruwitu Beach in Vipingo, north of Mombasa. It is organised around four buildings (Manda Toto, The Tower, Villa Shela and Villa Lulu) linked by shaded, tree-lined paths; existing trees were kept during construction. Living spaces include barazzas, terraces, a rooftop sundowner spot on the tower, a pool and a sand fire-pit lounge.",
    emotionalFeel: "Quiet, warm and easy. The rhythm is unhurried and adaptable, and the atmosphere feels closer to a stylish private coastal home than a commercial hotel.",
    sensorySignature: "REQUIRES_VERIFICATION",
    positiveSignals: [
      "Natural beach seclusion on Kuruwitu Beach, away from heavy tourist strips",
      "Personal, attentive service, including personal butler support",
      "Swahili and Afro-chic design with repurposed timber and mature trees kept in place",
      "Varied dining settings (terraces, pool and garden, fire pit, tower rooftop) with fresh seafood",
      "Flexible suite, villa and penthouse configurations for couples and family groups",
    ],
    negativeSignals: [
      "Small public review base, so sentiment leans on a limited set of reviews (REQUIRES_VERIFICATION)",
      "Multi-level buildings with stairs and no elevator",
      "What is included varies by board basis, which can create expectation gaps if not clarified",
      "Pets are not permitted; resident dogs live on the property",
    ],
    hiddenGems: [
      "Rotating evening and dining settings rather than one fixed restaurant table",
      "Proximity to the Kuruwitu marine sanctuary for reef walks and snorkelling",
      "A tree-preserving footprint that gives the grounds a lush, settled feel",
    ],
    signatureMemory: "REQUIRES_VERIFICATION",
    expectationManagement: "Travellers should be told that what is included depends on the board basis, that the buildings are multi-level without an elevator, and that pets are not permitted.",
    idealNights: "3 to 5 nights",
  },

  recommendationNotes: {
    recommendConditions: [
      "Travellers wanting an intimate, uncrowded coastal retreat on Kenya's north coast with warm personal service",
      "A post-safari decompression stop, or a quiet coastal wind-down before departure",
      "Couples, slow travellers and families who want flexible suite and villa layouts",
    ],
    doNotRecommendConditions: [
      "Travellers seeking a lively resort scene, nightlife or large-scale watersports and entertainment",
      "Guests who need elevator access or fully step-free multi-level layouts",
      "Clients who need guaranteed all-inclusive drinks and activities on a lower-tier meal plan",
      "Guests who dislike resident dogs on the property",
    ],
    confidenceLevel: "Medium Confidence",
    competitiveAdvantage: "REQUIRES_VERIFICATION",
    mainLimitation: "Multi-level layout without an elevator, and inclusions that vary by board basis.",
    positioningSummary: "An intimate, Swahili-meets-Afro-chic coastal retreat on secluded Kuruwitu Beach, for couples, families and slow travellers seeking a restorative stay or a quiet finale near Vipingo.",
  },

  pairings: [
    {
      pairedEntity: "Tsavo East / Voi and other inland bush legs",
      pairingCategory: "Complementary Ecosystem",
      rationale: "Dry, active game viewing followed by calm coastal air and ocean views.",
    },
    {
      pairedEntity: "Kilifi Creek, Watamu and Vipingo Ridge",
      pairingCategory: "Complementary Region",
      rationale: "Varied coastal scenery and light excursions (including golf and tennis at Vipingo Ridge) with Cardamom House as the quiet home base.",
    },
    {
      pairedEntity: "Intimate, character-driven lodges elsewhere in the trip",
      pairingCategory: "Complementary Experience",
      rationale: "Pairs best with small, personal lodges rather than a jump into a large, impersonal chain resort.",
    },
  ],

  dataQuality: {
    researchDate: null,
    sourcesConsulted: ["Gemini research document", "The lodge's own fact sheet (facts only)"],
    confidenceLevel: "Medium Confidence",
    verificationRequirements: [
      "Price range and price basis: the lodge's published non-resident rate and the board basis shown",
      "Airstrip and transfer details",
      "Six experience scores not given in the research document (adventure, privacy, wildlife, cultural immersion, family suitability, comfort)",
      "Operational details (power, water, internet, mobile network, medical access)",
      "Match strength for each archetype",
      "Sensory signature, signature memory and competitive advantage",
      "Pet policy",
    ],
  },
};
