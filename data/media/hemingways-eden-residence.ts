// data/media/hemingways-eden-residence.ts
// Photo manifest for Hemingways Eden Residence.
// 27 photos given to Muchiri for this lodge (sent in two batches); use approved by Hemingways Collection on 2026-12-27
// (see docs/image-credits.md). Muchiri states the approval covers all Hemingways lodges in Kenya.
// The photos were treated as part of the same Hemingways Collection media link as the other Hemingways lodges.
// Whether that is exact for this lodge: REQUIRES_VERIFICATION.
// Captions describe only what is visible in each photo. Room and area names (Garden view bedroom, Garden Lofts, Main
// House, Forest View, Kids Loft, Bedroom 2, Bedroom 3, Cottage, the Eden concept store, the Artisanal Gallery) come only
// from the file names the lodge supplied. Which room type each room belongs to, and how the rooms relate to each other:
// REQUIRES_VERIFICATION.
// There are no exterior, setting or view photos in this set, so the setting and views groups are empty.
// Judgment calls on groups, easy to change in this file: the concept store, concept shop and Artisanal Gallery photos are
// filed under dining and common areas, and the spa photo under experiences.
// Source file Samburu_Experience_1.jpg is captioned from the picture only (a seated person in red cloth holding a wooden
// stringed instrument by a fire pit); the file name calls it an experience. What the lodge offers under that name:
// REQUIRES_VERIFICATION. Whether the lodge offers each service shown (spa treatments, the shops, cocktails, plated
// dining, coffee on the verandah): REQUIRES_VERIFICATION, no caption claims it.
// Source file Bedroom_2_bed_and_interior.jpg arrived at 1500 x 1000, smaller than the others, and was not enlarged.
// Source file Garden_view_bedroom_1_-_March_2025_TC.JPG carries a date and initials in its name; they are kept only in
// sourceFile.
import type { LodgeMediaManifest } from "./types";

export const hemingwaysEdenResidenceMedia: LodgeMediaManifest = {
  lodgeId: "hemingways-eden-residence",
  bucket: "lodge-media",
  folder: "hemingways-eden-residence",
  credit: "Hemingways Collection",
  creditsRegisterRow: "hemingways-eden-residence",
  photos: [
    // ---- Rooms
    { file: "01-rooms-garden-view-bedroom-canopy-bed.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Garden_view_bedroom_1_-_March_2025_TC.JPG",
      caption: "Garden view bedroom with a canopy bed, a rustic wooden bench at its foot and tall windows with long curtains.",
      alt: "A bedroom with a four-poster bed hung with white netting on wooden poles, a chunky wooden bench holding books at the foot of the bed, a patterned armchair on the left, a woven rug on the carpet, and tall windows with floor-length curtains looking onto trees." },
    { file: "02-rooms-garden-view-bathroom.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Garden_View_Bathroom_2.jpg",
      caption: "Garden view bathroom with a built-in bath, a console basin below a large mirror and a window with a striped blind.",
      alt: "A bathroom with a long bath set into a tiled surround under a window with a striped blind, a toilet, a white basin on a metal console stand beneath a large mirror and three framed sketches, wooden-effect floor tiles and a wooden towel rail in the foreground." },
    { file: "03-rooms-garden-lofts-double-bed-stairs.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Garden_Lofts_Double.jpg",
      caption: "A Garden Lofts double bed with a big-cat-pattern feature wall, a staircase beside it and glass doors to the garden.",
      alt: "A large bed with a curved brown headboard against a wall papered with a big-cat pattern, a wooden staircase rising on its left, a leopard-print chair and desk in the foreground, and glass doors with curtains opening onto a lawn and trees." },
    { file: "04-rooms-garden-lofts-upstairs.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Garden_Lofts_Upstairs_1.jpg",
      caption: "The upstairs area of a Garden Lofts room, with a green sofa, a desk and shelves beyond a low wall, and a drinks tray in front.",
      alt: "An upper level with cream carpet, a deep green sofa with striped cushions, a wooden desk with a red lamp and a bust, a metal shelving unit with ornaments and framed drawings on the walls, seen over a low wall with a wooden table holding an ice bucket, cocktail shaker and tissue box in the foreground." },
    { file: "05-rooms-garden-lofts-living-area-fireplace.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Garden_Lofts_Living_Area_2.jpg",
      caption: "A Garden Lofts living area with a lit fireplace, cream sofas, a dark wooden coffee table and large windows onto the garden.",
      alt: "A living room with a lit stone fireplace in the centre, cream sofas and two white armchairs around a low dark wooden coffee table with books, orange and grey patterned cushions in the foreground, large portrait paintings on the walls and tall windows looking onto lawn and trees." },
    { file: "06-rooms-garden-lofts-workstation.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Garden_Lofts_Workstation.jpg",
      caption: "A Garden Lofts workstation, with a wooden desk, a leather chair, a red floor lamp and shelves of ornaments.",
      alt: "A corner of a room with a dark wooden desk holding a head sculpture, a kettle and a black lamp, a brown chair, a red floor lamp, a framed line drawing and a large framed textured picture on the walls, a metal shelving unit with ornaments, and a low table in front." },
    { file: "07-rooms-main-house-master-bedroom.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Main_house_master_bedroom_2.JPG",
      caption: "The Main House master bedroom, with a canopy bed, open doors to a balcony and arched windows.",
      alt: "A bedroom with white netting hanging from wooden poles over a bed in the foreground, a patterned sofa at its foot, a panelled ceiling, framed paintings, two arched windows and open glass doors with curtains leading to a wooden balcony and trees." },
    { file: "08-rooms-forest-view-bedroom.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Forest_View_Bedroom.jpg",
      caption: "A Forest View bedroom, with a canopy bed, a tall orange-red painting and a window onto leafy trees.",
      alt: "A bedroom with a four-poster bed under white netting, a wooden bench at its foot, a tall painting of a red figure on the wall, a window of white-framed panes looking onto green trees, a wooden desk with a brown chair and a lamp, and a patterned rug on the carpet." },
    { file: "09-rooms-kids-loft-bedroom.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Kids_Loft_bedroom.jpg",
      caption: "The Kids Loft bedroom, with three canopied beds, butterfly motifs on the walls and ceiling and a long chest of drawers.",
      alt: "A low-ceilinged room with three beds draped in white netting and covered with blue, yellow and teal throws, pale walls and ceiling decorated with drawn butterflies, a row of narrow windows, a long white chest of drawers with lamps and carafes, two framed line drawings and a green patterned runner." },
    { file: "10-rooms-bedroom-2-bed.jpg", group: "rooms", width: 1500, height: 1000, sourceFile: "Bedroom_2_bed_and_interior.jpg",
      caption: "Bedroom 2, with a canopy bed on a rustic wooden frame, a patterned armchair and a window onto trees.",
      alt: "A bedroom with a bed on a chunky rough-hewn wooden frame under white netting, a patterned armchair on the left, a window of small panes looking onto green trees, a bedside table with a lamp on the right, and woven rugs on a wooden floor." },
    { file: "11-rooms-bedroom-2-interior.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Bedroom_2_interior_3.JPG",
      caption: "Bedroom 2, with a wardrobe, a small wall mirror above a shelf and a framed portrait painting beside an arched window.",
      alt: "Part of a bed with a leopard-pattern runner in the foreground, a framed painting of a figure with yellow hair, a wardrobe with two panelled doors and gold handles, a wall mirror above a wooden shelf holding bottles and a vase with an orchid, an arched window and a wooden floor with two woven mats." },
    { file: "12-rooms-bedroom-2-bathroom.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Bedroom_2_Bathroom.jpg",
      caption: "The Bedroom 2 bathroom, with a console basin and mirror, a walk-in shower with stone-effect tiles and a window.",
      alt: "A bathroom with a large window with a striped blind and an orchid on the sill, a white basin on a chrome stand below a wooden-framed mirror, brown stone-effect wall tiles, a glass-fronted walk-in shower with a rain head, a toilet in the foreground, and a wooden towel stand." },
    { file: "13-rooms-bedroom-3-double.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Bedroom_3_double.jpg",
      caption: "Bedroom 3 with a double bed under a canopy, a large painting of a cyclist and an open arched window.",
      alt: "A double bed with white netting and a leopard-pattern runner, patterned headboards behind it, a large yellow painting of a figure in red on a bicycle, and a tall arched window standing open onto green trees." },
    { file: "14-rooms-bedroom-3-twin-beds.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Bedroom_3_Twin_set_up.jpg",
      caption: "Bedroom 3 set up with twin beds, a painting of a cyclist and a built-in wooden shelf and desk on the left.",
      alt: "Two single beds with leopard-pattern runners and brown cushions under white netting on wooden poles, a large painting of a cyclist in red between two arched windows, a built-in wooden shelf and desk with a lamp on the left, and a doorway leading to another room." },
    { file: "15-rooms-bedroom-3-twin-beds-front-view.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Bedroom_3_Twin_set_up_front_view.jpg",
      caption: "Bedroom 3 set up with twin beds under a canopy, patterned headboards and an arched window.",
      alt: "Two single beds with white linen, leopard-pattern runners and brown cushions under a white net canopy, headboards in a grey and cream pattern, a bedside table with a lamp and a bowl of fruit on the right, and arched windows beside a large painting of a cyclist." },
    { file: "16-rooms-cottage-bathroom.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Cottage_bathroom_2.jpg",
      caption: "The Cottage bathroom, with a built-in bath, a pedestal basin, a wooden towel stand and a large orchid picture.",
      alt: "A bathroom with a long white bath in a grey plaster surround holding painted wooden fish ornaments, a white pedestal basin with a wooden towel stand holding folded towels, a large framed black-and-white orchid picture, a wooden-framed mirror, glass shelves, and a window with frosted panes looking onto greenery." },
    // ---- Dining and common areas
    { file: "17-dining-main-house-living-area.jpg", group: "dining", hero: true, width: 1600, height: 1066, sourceFile: "Main_House_Living_Area.jpg",
      caption: "The Main House living area, with a leaf-covered chandelier, a large wooden coffee table and a timber staircase to a bookshelf gallery.",
      alt: "A large living room with a chandelier of green leaves hanging over a rough-hewn wooden coffee table with a glass top and candles, a grey sofa with patterned cushions, two egg-shaped armchairs in brown and grey, a timber staircase leading up to a gallery with bookshelves, wooden doors, paintings, and tall windows looking onto trees." },
    { file: "18-dining-main-house-verandah.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Main_house_Verandah_14.JPG",
      caption: "The Main House verandah, with striped sofas, a large wooden table and a carved ceiling, where two people sit with coffee and pastries.",
      alt: "A covered verandah open to the trees, with a carved wooden ceiling, a sofa with striped cushions where two people sit close, one holding a cup, a large rough-hewn wooden coffee table with a cup of coffee, pastries and a carved wooden ornament, a wooden railing and framed drawings on the back wall." },
    { file: "19-dining-restaurant-cocktails.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Restaurant_Cocktails.jpg",
      caption: "Two cocktails on a bar counter, one clear with lime and one layered in green, orange and red with a cherry and mint, with shelves of bottles behind.",
      alt: "A dark bar counter with a clear drink with lime wedges and a straw on the left and a tall layered drink in green, orange and red topped with a cherry and mint on the right, each on a round coaster, with rows of bottles on shelves and a blurred person in a patterned shirt behind." },
    { file: "20-dining-platter-and-cocktail.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Shamba_platter_and_Cocktail_2.JPG",
      caption: "A plated dish of dips, salad and a fried ball beside a red cocktail on a table with a bright printed fabric runner.",
      alt: "A table with a grey cloth and a yellow, orange and grey floral-print runner, holding a round white bowl of dips, salad leaves and a fried ball, a red cocktail with berries in a tall glass, and cutlery wrapped in a printed napkin." },
    { file: "21-dining-plating-in-metal-pan.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Dining_experience_6.JPG",
      caption: "A hand adds a garnish with tweezers to a dish served in a metal pan on a wooden slice.",
      alt: "A close view of a seared dish with orange crisps, chilli slices, mint and edible flowers in a small metal pan resting on a round wooden slice, while a hand places a garnish with tweezers and another hand is held out behind." },
    { file: "22-dining-plating-grilled-vegetables.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Dining_experience_7.JPG",
      caption: "Hands plate a dish of grilled vegetables, radish, cucumber and mint on a creamy base in a dark bowl, while another hand holds a small bowl of mint.",
      alt: "A view from above of a dark round bowl holding a white creamy base topped with grilled vegetables, sliced radish, cucumber, crisp toppings and mint leaves, with one hand placing a garnish with tweezers and another hand holding a small white bowl of mint, on a speckled stone counter." },
    { file: "23-dining-concept-store-ground-floor.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Eden_ConceptStore_003.jpg",
      caption: "The Eden concept store, with clothing, jewellery on mannequins, bags and baskets on metal shelves and a rail of garments.",
      alt: "A shop room with a wooden floor and exposed beams, a mannequin in a fringed jacket with necklaces, another mannequin with an orange bead necklace and a brown shawl, a rail of coats and jackets, a red check cloth, and metal shelves holding bags, baskets and bowls." },
    { file: "24-dining-concept-shop-upstairs.jpg", group: "dining", width: 1600, height: 1067, sourceFile: "Eden_Concept_Shop_upstairs.jpg",
      caption: "The upstairs room of the Eden concept shop, with garments on a rail, jewellery on stands, baskets and a window onto trees.",
      alt: "A bright room with a wooden floor and a wooden shelf of woven baskets above a rail of tan and orange garments, black stands displaying large necklaces, wrapped gift boxes, a mannequin in a tan jacket, a mannequin draped in orange cloth, a basket and a wooden-framed window looking onto trees." },
    { file: "25-dining-artisanal-gallery.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Artisanal_Gallery_1.JPG",
      caption: "The Artisanal Gallery, with two patterned armchairs on a woven mat, surrounded by shelves of bags and baskets and rails of clothing.",
      alt: "A shop room with exposed beams and metal shelving full of bags, woven baskets and jewellery on stands, rails of patterned and colourful clothing, and two armchairs with black-and-white geometric upholstery beside a wooden mushroom sculpture on a woven mat." },
    // ---- Experiences and wildlife
    { file: "26-experiences-spa-treatment.jpg", group: "experiences", width: 1600, height: 1066, sourceFile: "Spa_treatment_3.JPG",
      caption: "A person in a floral-print shirt gives a back massage to someone lying under a white sheet in a spa treatment room.",
      alt: "A bright treatment room with whitewashed walls and shelves of folded towels and linen on the left, a counter with dark bottles and a diffuser at the back, and a person in a floral-print shirt giving a back massage to a person lying face down under a white sheet on the right." },
    { file: "27-experiences-garden-fire-pit-musician.jpg", group: "experiences", width: 1600, height: 1066, sourceFile: "Samburu_Experience_1.jpg",
      caption: "A seated person in red cloth holds a wooden stringed instrument beside a lit fire pit among trees, with folding chairs around it.",
      alt: "A garden clearing among tall trees with a lit metal fire pit on a paved area, canvas folding chairs around it, and a person in red cloth seated holding an upright wooden stringed instrument, with a low roofed building in the background." },
  ],
};
