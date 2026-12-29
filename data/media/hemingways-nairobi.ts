// data/media/hemingways-nairobi.ts
// Photo manifest for Hemingways Nairobi.
// 29 photos given to Muchiri for this lodge; use approved by Hemingways Collection on 2026-12-27
// (see docs/image-credits.md). Muchiri states the approval covers all Hemingways lodges in Kenya.
// The photos were treated as part of the same Hemingways Collection media link as the other Hemingways lodges.
// Whether that is exact for this lodge: REQUIRES_VERIFICATION.
// Captions describe only what is visible in each photo. Room and area names (Hemingways, Blixen, Karen, Executive and
// Deluxe suites, the Brasserie, City Market, Nairobi National Park) come only from the file names the lodge supplied.
// The two giraffe photos and the balcony photos have no place name in their file names, so none is given.
// Source file Brasserie_Outdoor_dining_5.JPG shows a breakfast table whose setting is not clear; its caption follows the
// picture, not the file name. Source files Hemingsways_suite_05.jpg and Hemingsways_suite_07.jpg carry a misspelt name
// and are captioned as Hemingways Suite balconies. Source file Hemingways_Nairobi_Spa_pool_09.jpg shows a gym and is
// filed under dining and common areas. The two giraffe photos are near-duplicates and both are kept.
// Whether the lodge offers each service shown (afternoon tea, balcony dinner, wine tasting, gym, City Market and
// park visits): REQUIRES_VERIFICATION, no caption claims it.
import type { LodgeMediaManifest } from "./types";

export const hemingwaysNairobiMedia: LodgeMediaManifest = {
  lodgeId: "hemingways-nairobi",
  bucket: "lodge-media",
  folder: "hemingways-nairobi",
  credit: "Hemingways Collection",
  creditsRegisterRow: "hemingways-nairobi",
  photos: [
    // ---- Setting
    { file: "01-setting-pool-pergola-loungers.jpg", group: "setting", width: 1600, height: 1067, sourceFile: "Hemingways_Nairobi_Spa_pool_05.jpg",
      caption: "A swimming pool with blue tiled steps, edged by a white pergola with sun loungers, with a person walking past and trees behind.",
      alt: "A curved swimming pool with blue tiled steps in the foreground and a long white pergola behind it, sheltering a row of sun loungers with two lifebuoys on the wall, a person walking past, and tall trees and palms beyond." },
    // ---- Rooms
    { file: "02-rooms-hemingways-suite-bedroom-balcony-doors.jpg", group: "rooms", width: 1600, height: 1072, sourceFile: "Hemingways_Suite_Bedroom_lifestyle_3_2024_TC.jpg",
      caption: "The Hemingways Suite bedroom, with a canopy bed beside sliding glass doors to a balcony and a person standing at the window.",
      alt: "A bedroom with a four-poster bed hung with white netting in the foreground, a sofa at its foot and sliding glass doors onto a balcony with wicker chairs and trees beyond, while a person in a long dress and shawl stands near the window on the right and a tripod-style floor lamp stands on the left." },
    { file: "03-rooms-hemingways-suite-living-area.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Hemingways_Suite_Living_Area_2.jpg",
      caption: "The Hemingways Suite living area, with a patterned sofa, two armchairs, a glass coffee table and white flowers.",
      alt: "A spacious living room with a large sofa and armchairs in patterned fabric, a glass-topped coffee table with three books, vases of white flowers, a wooden cabinet with mirrored doors at the back and doorways leading to other rooms." },
    { file: "04-rooms-hemingways-suite-dining-area.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Hemingways_Suite_Dining_Area.jpg",
      caption: "The Hemingways Suite dining area, with an oval table and upholstered wooden chairs below a large framed landscape.",
      alt: "An oval dark-wood dining table laid with glasses, plates and folded napkins, surrounded by wooden chairs with patterned upholstery, seen through a doorway, with a glass chandelier overhead and a large framed picture of green fields, trees and a snow-capped peak on the wall." },
    { file: "05-rooms-hemingways-suite-bathroom-freestanding-tub.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Hemingways_Suite_Bathroom.jpg",
      caption: "The Hemingways Suite bathroom, with a freestanding white tub, a marble washstand and a wooden wardrobe holding two white robes.",
      alt: "A marble-floored bathroom with a freestanding oval tub in the foreground, a washstand with a framed mirror beyond, and sliding mirrored wooden doors open to a wardrobe with two white robes, drawers and a black handbag." },
    { file: "06-rooms-blixen-suite-bedroom-canopy-bed.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Blixen_Suite_Bedroom_1.jpg",
      caption: "The Blixen Suite bedroom, with a canopy bed, a cream sofa and an orange trunk under exposed roof beams.",
      alt: "A high-ceilinged bedroom with exposed timber roof trusses, a four-poster bed with white netting, a cream sofa with grey and patterned cushions, a patterned armchair and footstool on the left, an orange studded trunk on the right and a large wall picture of green fields and mountains, with a doorway on the left showing a lit bathroom." },
    { file: "07-rooms-blixen-suite-desk-corner-balcony-door.jpg", group: "rooms", width: 1600, height: 1067, sourceFile: "Blixen_suite_balcony_view_3_2024_TC.jpg",
      caption: "A corner of the Blixen Suite with a wooden desk and chair beneath a round mirror and framed pictures, beside a balcony door.",
      alt: "A sitting corner seen past a sofa, with a half-moon wooden desk and upholstered chair, a round mirror with a gold rim surrounded by framed black-and-white pictures, a table lamp, a studded leather trunk with a vase of white flowers, and a glass door opening to a balcony with wicker chairs and green trees." },
    { file: "08-rooms-blixen-suite-kitchen.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Blixen_Suite_Living_Kitchen.jpg",
      caption: "The Blixen Suite kitchen, with cream cabinets, a built-in oven, a microwave, a sink and a large drinks dispenser in the foreground.",
      alt: "A corner kitchen with cream panelled cabinets with lit glass doors, a black granite worktop, a built-in oven, a hob, a microwave, a kettle and two bottles of water, a sink with a mixer tap, and a large black beverage dispenser in the foreground on the left." },
    { file: "09-rooms-karen-suite-canopy-bed-cheetah-photo.jpg", group: "rooms", width: 1600, height: 1067, sourceFile: "Karen_suite_02.jpg",
      caption: "The Karen Suite bedroom, with a canopy bed, a cream sofa and an orange trunk, and a lit wall photograph of cheetahs beside the bed.",
      alt: "A bedroom under timber roof trusses with a four-poster bed hung with white netting, a cream sofa and small coffee table in front, an orange studded trunk on the right, a tripod floor lamp and two framed animal prints, and a lit wall photograph of cheetahs beside the bed, with glass doors on the right opening to a balcony." },
    { file: "10-rooms-executive-suite-canopy-bed-balcony.jpg", group: "rooms", width: 1600, height: 1067, sourceFile: "Executive_suite_01.jpg",
      caption: "The Executive Suite bedroom, seen from the foot of a canopy bed, with glass doors open to a balcony and trees.",
      alt: "A bedroom seen from the foot of a four-poster bed with white netting, a patterned bedspread and grey cushions, a striped rug and wooden floor, a wall picture of an orange sky over dark hills, and sliding glass doors open to a balcony with a white railing and trees." },
    { file: "11-rooms-deluxe-suite-twin-beds.jpg", group: "rooms", width: 1600, height: 1067, sourceFile: "Deluxe_Twin_Bedroom.jpg",
      caption: "The Deluxe Suite with twin beds, a cream sofa with orange cushions and an orange trunk under a beamed ceiling.",
      alt: "A wide room under a beamed ceiling with a ceiling fan, two single beds with grey and white bedding behind a cream sofa with orange cushions, a dark coffee table with a vase of flowers, a beige armchair in the foreground, framed pictures and a round mirror on the left wall and a large dark wall picture of a tree against an orange sky on the right." },
    { file: "12-rooms-deluxe-suite-double-bed.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Deluxe_Suite_Double_Bedroom.jpg",
      caption: "The Deluxe Suite with a double bed, a cream sofa, an orange trunk and sliding doors to a balcony.",
      alt: "A wide bedroom under timber ceiling beams with a double bed with a leaf-patterned runner on the right, flowers on a round side table, a cream sofa and an orange studded trunk, a tripod floor lamp and framed pictures on the back wall, and sliding glass doors on the left leading to a balcony." },
    { file: "13-rooms-deluxe-suite-wide-view.jpg", group: "rooms", width: 1600, height: 1067, sourceFile: "Deluxe_suite_08.jpg",
      caption: "A wide view of a Deluxe Suite with a bed, a cream sofa, an orange trunk and a large wall picture of open plains.",
      alt: "A wide-angle view of a suite in warm light, with exposed ceiling beams and a ceiling fan, a bed and cream sofa in the middle, a studded orange trunk in the foreground, a large lit wall picture of open grassland with a tree, framed pictures and a round mirror on the left, and a tall wooden cabinet on the right." },
    // ---- Dining and common areas
    { file: "14-dining-lobby-staircase-chandelier.jpg", group: "dining", hero: true, width: 1600, height: 1066, sourceFile: "Hemingways_Nairobi_017.jpg",
      caption: "The entrance hall, with a ring chandelier, a curved staircase with a scrolled iron railing and a concierge desk.",
      alt: "A tall hall with an arched window, a ring-shaped chandelier with cylindrical lamps, a wide white staircase with a scrolled iron railing and wooden handrail, a framed landscape picture with a rhino on the wall, a concierge desk with two red leather chairs, a chequered marble floor, pink lilies in the foreground and a person in a yellow-green top standing on the stairs." },
    { file: "15-dining-lounge-sofas-propeller-sculpture.jpg", group: "dining", width: 1600, height: 1067, sourceFile: "Hemingways_Nairobi_033.jpg",
      caption: "A lounge with striped sofas, grey armchairs and a wooden coffee table, with a metal propeller on the wall.",
      alt: "A large lounge with a polished wooden floor and ceiling fans, striped cream sofas around a pale coffee table with red roses, grey armchairs on the left, a metal propeller mounted on the wall above a dark console table holding a sculpture, bookshelves on the right and a stone fireplace in the distance." },
    { file: "16-dining-lounge-bar-leather-armchairs.jpg", group: "dining", width: 1600, height: 1067, sourceFile: "Hemingways_Nairobi_034.jpg",
      caption: "A lounge with dark leather armchairs and sofas on a marble floor, a drinks trolley and glass doors opening to the garden.",
      alt: "A high-ceilinged lounge with deep brown leather armchairs and sofas on a marble floor, a brass drinks trolley with bottles in the foreground, a bar in the background and a wall of tall glazed doors opening to a terrace and green landscape beyond, with a black ceiling fan overhead." },
    { file: "17-dining-bar-fireplace-leather-armchairs.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Bar_Interior_with_Fireplace.jpg",
      caption: "The bar lounge, with a lit fireplace, brown leather armchairs, a round coffee table with two glasses and a mirrored bar behind.",
      alt: "A lounge with a white marble fireplace and a lit fire, tufted brown leather armchairs and a footstool on a marble floor, a round coffee table with two glasses of amber drink and red roses, a framed painting of running birds above the mantel, and a leather-fronted bar with shelves of bottles in front of mirrored panels." },
    { file: "18-dining-brasserie-bar-green-banquette.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Brasserie_Interior_2.jpg",
      caption: "The Brasserie, with a wooden bar counter edged in brass, shelves of bottles and a green banquette with laid tables.",
      alt: "A bar and dining room with a curved wooden counter lit along its base, two cocktail glasses on the counter, a staff member in a black waistcoat behind it, wall shelves of bottles and glasses and a coffee machine, a brass drinks trolley, a green padded banquette with laid tables and wooden chairs to the right, tall mirrors with gold wall lights and a polished wooden floor." },
    { file: "19-dining-breakfast-table-pancakes-eggs.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Brasserie_Outdoor_dining_5.JPG",
      caption: "A breakfast table with pancakes and fruit, a croissant, eggs with smoked salmon, coffee and orange juice.",
      alt: "A wooden table set for breakfast, with a plate of pancakes topped with banana, strawberries and an edible flower being set down by a hand, a croissant and a pastry on a plate, a cup of black coffee, a glass of orange juice, two small layered desserts in glasses, a plate of eggs with smoked salmon and a bud vase with a red flower, with two people in white shirts partly visible." },
    { file: "20-dining-wine-tasting-table.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Wine_Tasting_and_Pairing_1.jpg",
      caption: "A staff member pouring wine at a long laid table while a guest in a cream dress holds a glass of red wine to their nose.",
      alt: "A long table with a white cloth, folded napkins, cutlery and upturned glasses, a platter of food, a person's hand holding a wine bottle on the left, and a person with dark curly hair in a cream dress with eyes closed holding a glass of red wine to their nose, with wine racks on the wall behind." },
    { file: "21-dining-steak-plate-red-wine.jpg", group: "dining", width: 1600, height: 1067, sourceFile: "Dining_set_up_1.jpg",
      caption: "A grilled steak on a dark plate with three small side dishes, a glass of red wine and a glass of water on a green placemat.",
      alt: "A view from above of a dark round plate holding a salted grilled steak, with a fork on the left and a knife on the right, three small white bowls of side dishes (one with a creamy sauce and a yellow flower, two with golden and orange sticks), a glass of red wine and a glass of water on a green woven placemat." },
    { file: "22-dining-gym-treadmills-yoga-pose.jpg", group: "dining", width: 1600, height: 1067, sourceFile: "Hemingways_Nairobi_Spa_pool_09.jpg",
      caption: "A gym with treadmills, exercise bikes and a weights bench, with glass doors open to a person in a yoga pose outside.",
      alt: "A wood-floored gym with a coffered wooden ceiling, treadmills and exercise bikes in front of shuttered windows, a weights bench and dumbbells in the foreground on the left, and open glass doors showing a person in blue standing on one leg in a yoga pose outside." },
    // ---- Experiences and wildlife
    { file: "23-experiences-giraffes-in-bush-elevated-bridge.jpg", group: "experiences", width: 1600, height: 900, sourceFile: "DSC05188-19.jpg",
      caption: "Three giraffes among green bushes and dry grass, with a long elevated bridge crossing the skyline behind them.",
      alt: "A giraffe in the foreground stands facing left beside a leafy bush, with two more giraffes standing farther back among thick green bush, dry grass in front and a long concrete bridge on tall pillars across the top of the picture." },
    { file: "24-experiences-giraffes-grassland-bridge-pillars.jpg", group: "experiences", width: 1600, height: 900, sourceFile: "DSC05187-18.jpg",
      caption: "Three giraffes standing in grass and bush beneath an elevated bridge, in a second frame of the same scene.",
      alt: "Three giraffes standing in grass and green bush, the nearest facing left beside a leafy bush, with the pillars of a long elevated bridge at the top left of the picture." },
    { file: "25-experiences-city-market-painted-murals.jpg", group: "experiences", width: 1600, height: 900, sourceFile: "City_Market_1.jpg",
      caption: "The painted murals covering the City Market building, with market stalls and umbrellas at street level.",
      alt: "A tall building with rows of windows whose walls are painted with bright geometric patterns and scenes, including a person carrying a basket on their head, a large group of vegetables and a fishing boat, with a lower building covered in green, yellow, black and white shapes, market umbrellas and a striped awning at street level, a bird perched on the roof and a person in a white shirt at the bottom left." },
    { file: "26-experiences-antelope-tall-grass.jpg", group: "experiences", width: 1600, height: 900, sourceFile: "Antelope_at_Nairobi_National_Park_1.jpg",
      caption: "An antelope with long ridged horns standing in tall grass in Nairobi National Park, looking away from the camera.",
      alt: "An impala seen from behind and the side, with long curved ridged horns, an orange-brown coat, black stripes on its rump and black marks above the hooves, standing in tall dry and green grass on a patch of bare earth with shrubs behind." },
    // ---- Views
    { file: "27-views-suite-balcony-tea-stand.jpg", group: "views", width: 1600, height: 1067, sourceFile: "Hemingsways_suite_05.jpg",
      caption: "A curved Hemingways Suite balcony with a round table laid with a tiered stand of cakes and teapots, and wicker armchairs.",
      alt: "A curved balcony with a round table in a pale cloth holding teapots, cups, a three-tier stand of cakes and a small vase of flowers, wicker armchairs with striped cushions, a tall potted palm, a white railing and a lawn, palms and trees beyond under a blue sky with clouds." },
    { file: "28-views-suite-balcony-dinner-table-candles.jpg", group: "views", width: 1600, height: 1067, sourceFile: "Hemingsways_suite_07.jpg",
      caption: "A round table laid for two on a Hemingways Suite balcony, with candle lamps and an ice bucket, overlooking a lawn and trees.",
      alt: "A round table with a pale cloth laid for two with glasses, folded napkins, small lamps and an ice bucket holding a bottle, wicker armchairs, potted palms, a white railing and a lawn and trees beyond under a sky with pink and blue clouds." },
    { file: "29-views-executive-suite-balcony-garden.jpg", group: "views", width: 1600, height: 1066, sourceFile: "Executive_Suite_Balcony.jpg",
      caption: "The Executive Suite balcony, with wicker seats and a curved white railing looking out over a lawn and trees.",
      alt: "A covered balcony framed by two white columns, with a curved white railing, two wicker seats with cushions in the foreground, a lawn and thick green trees beyond and a cloudy sky." },
  ],
};
