// data/media/explore-nature-mara-lodge.ts
// Photo manifest for Explore Nature Mara Lodge (lodge id swafaris_ke_mara_explore_nature_001).
// 26 photos given to Muchiri for this lodge (sent in two batches); use approved by the lodge owner on 2026-12-26, in
// WhatsApp messages (see docs/image-credits.md). Muchiri keeps a screenshot of the messages outside the repository.
// Credit line: Explore Nature Mara Lodge. Whether the approval names every photo individually: REQUIRES_VERIFICATION.
// The source file names carry only a running number, so no room or area names are used in any caption. Which building
// is a guest room, and which room type each room belongs to: REQUIRES_VERIFICATION. Captions describe only what is
// visible in each photo.
// Judgment calls on groups, easy to change in this file: the tent-walled and stone-walled buildings (06 to 10) are filed
// under setting because the photos do not show that they are guest rooms; the tent with an open front showing a bed (11)
// is filed under rooms; the roasted meat photo (21) under dining and common areas; the elevated view with the pool (25)
// under views, next to the river photo (26).
// Photos 22 (wildebeest) and 26 (river) do not say where they were taken. Whether they were taken at or near the lodge:
// REQUIRES_VERIFICATION. Photos 23 and 24 show safari vehicles; what drives or tours the lodge runs with them:
// REQUIRES_VERIFICATION, no caption claims it. Whether the lodge offers each thing shown (the roasted meat, the lounge,
// the pool): REQUIRES_VERIFICATION, no caption claims it.
// Photos that show people (06, 18, 19, 20, 23, 24) include guests as well as people in red check cloth. The lodge owner's
// approval does not cover guests. Whether the guests agreed to appear on a public site: REQUIRES_VERIFICATION. Muchiri
// decides whether these stay before the live upload; captions describe clothing and actions only.
// Suggested main image (hero) is photo 01, an aerial view of the whole lodge. Muchiri can move it.
import type { LodgeMediaManifest } from "./types";

export const exploreNatureMaraLodgeMedia: LodgeMediaManifest = {
  lodgeId: "swafaris_ke_mara_explore_nature_001",
  bucket: "lodge-media",
  folder: "swafaris_ke_mara_explore_nature_001",
  credit: "Explore Nature Mara Lodge",
  creditsRegisterRow: "swafaris_ke_mara_explore_nature_001",
  photos: [
    // ---- Setting
    { file: "01-setting-aerial-lodge-pool-and-vehicles.jpg", group: "setting", hero: true, width: 1600, height: 899, sourceFile: "Explore_Nature_Mara_Lodge-50.jpg",
      caption: "Aerial view of the lodge's thatched buildings among trees, with a kidney-shaped pool on the right and two safari vehicles parked at the lower left.",
      alt: "Seen from above, a cluster of thatched-roof buildings sits among green and dry bushes, with more roofs scattered across the slope behind. A kidney-shaped turquoise pool with a pale paved surround is on the right, a solar panel stands near the buildings, an orange dirt track runs along the bottom and two safari vehicles are parked at the lower left." },
    { file: "02-setting-aerial-thatched-roofs-and-grounds.jpg", group: "setting", width: 1600, height: 899, sourceFile: "Explore_Nature_Mara_Lodge-49.jpg",
      caption: "Angled aerial view of the thatched roofs, the pool and scattered buildings on dry, bushy ground, with several safari vehicles parked on red earth below.",
      alt: "Looking down at an angle, a group of large thatched roofs sits among trees and dry scrub, with smaller thatched and green-roofed buildings spread across the slope behind and a kidney-shaped pool at the upper right. Several safari vehicles are parked on a patch of red earth at the lower left." },
    { file: "03-setting-thatched-roof-peaks-behind-tree.jpg", group: "setting", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-42.jpg",
      caption: "Pointed thatched roofs rising above bushes beyond a grassy slope, with a large branching tree in the foreground under a cloudy sky.",
      alt: "Two pointed thatched roofs show above green bushes at the far side of a grassy slope with scattered rocks. A large tree with thick, forked branches fills the right foreground, and white and grey clouds fill much of the sky." },
    { file: "04-setting-pointed-thatched-building-among-bushes.jpg", group: "setting", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-9.jpg",
      caption: "A thatched building with a pointed roof, half hidden by green bushes, with a line of pale stones along the grass at the front right.",
      alt: "A building with a steep pointed thatched roof stands behind a screen of leafy green bushes on a grassy slope. A curving line of pale stones runs along the ground at the front right, and the sky behind is pale and mostly clear." },
    { file: "05-setting-thatched-buildings-among-trees-and-rock.jpg", group: "setting", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-37.jpg",
      caption: "Thatched buildings among trees and bushes beyond a large pale rock, with a flat rock outcrop on the left under a cloudy sky.",
      alt: "Two thatched buildings stand among trees and green bushes in the middle distance. A large pale rock fills the lower right foreground, a flat rock outcrop lies in the grass on the left and a band of hills shows faintly behind under a heavy, cloudy sky." },
    { file: "06-setting-tent-walled-building-with-walkway.jpg", group: "setting", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-64.jpg",
      caption: "A tent-walled building under a wooden-framed thatched roof, reached by a short paved walkway between tall grasses, with a person sitting in the doorway.",
      alt: "A building with canvas-coloured tent walls and a thatched roof held up by rough wooden poles sits behind tall pale grasses and leafy plants. A short paved walkway with a wooden rail leads to the entrance, where one person sits in the doorway." },
    { file: "07-setting-tent-walled-building-garden-edge.jpg", group: "setting", width: 1600, height: 1067, sourceFile: "Explore_Nature_Mara_Lodge-45.jpg",
      caption: "A tent-walled building under a raised thatched roof on wooden poles, at the edge of a grassy garden with bushes and a tree in the middle distance.",
      alt: "In the left foreground, a tent-walled building sits under a thatched roof raised on thin wooden poles. A garden of long green grass, spiky plants and flowering bushes runs toward a tree and more roofs in the distance under a partly cloudy sky." },
    { file: "08-setting-stone-walled-thatched-building.jpg", group: "setting", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-46.jpg",
      caption: "A low building with stone walls, small windows and a large thatched roof, standing on a grassy slope under a blue sky with clouds.",
      alt: "A single-storey building with walls of rough stone, small windows and an open section at the left stands under a large thatched roof. Green bushes grow at its left, long bright grass covers the slope in front and a blue sky with white clouds fills the background." },
    { file: "09-setting-tent-walled-building-open-lawn.jpg", group: "setting", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-39.jpg",
      caption: "A tent-walled building under a thatched roof with wooden cross-bracing, seen across an open lawn dotted with rocks, with trees behind it.",
      alt: "A building with tent-style walls between wooden posts with crossed bracing stands under a long thatched roof. Open green lawn with small rocks and a few bushes lies in front, trees and another roof show behind it and large white clouds fill the sky." },
    { file: "10-setting-horns-on-log-railing.jpg", group: "setting", width: 1600, height: 1067, sourceFile: "Explore_Nature_Mara_Lodge-651.jpg",
      caption: "A pair of curved horns resting on a log railing in front of a tent-walled doorway, with a small lamp on a post beside them.",
      alt: "Close view of a pair of pale, curved horns lying along a rough log railing. Behind them is a tent-walled doorway with a wooden door, a thick wooden post wrapped with rope and a small lamp, and spiky green plants grow in front." },
    // ---- Rooms
    { file: "11-rooms-tent-with-open-front-canopy-bed.jpg", group: "rooms", width: 1600, height: 1067, sourceFile: "Explore_Nature_Mara_Lodge-16.jpg",
      caption: "A safari tent with its front open to show a canopy bed with white netting inside, under a tented roof with a wooden frame, among bushes and grass.",
      alt: "A canvas safari tent with a pitched roof over a wooden frame stands on a pale base among green bushes and grass. Its front is open, showing a bed with white netting and a yellow cushion inside, and a blue sky with thin clouds is behind it." },
    { file: "12-rooms-two-canopy-beds-yellow-walls.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-59.jpg",
      caption: "A room with two canopy beds draped in white netting, carved wooden headboards and footboards and yellow walls, with a wooden door at the back.",
      alt: "Two beds with white linen and yellow throws are hung with white netting on rough wooden posts. The nearer bed has a carved dark-wood footboard and headboard. The walls are yellow with a framed picture of a row of figures, there is a window with red curtains and a wooden door at the back." },
    { file: "13-rooms-canopy-beds-striped-fabric-on-post.jpg", group: "rooms", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-58.jpg",
      caption: "A room with white netting over its beds, a red and blue striped cloth wrapped around a bedpost, yellow walls and a small wooden side table.",
      alt: "Looking along a room with yellow walls, white netting hangs from a wooden frame, with a red and blue striped cloth wrapped around one post. One bed has a rough-hewn wooden footboard, another has a dark headboard and white pillows, and a small wooden table stands by a window with red curtains." },
    { file: "14-rooms-two-canopy-beds-striped-chair.jpg", group: "rooms", width: 1600, height: 1067, sourceFile: "Explore_Nature_Mara_Lodge-57.jpg",
      caption: "Two canopy beds with white netting in a yellow-walled room, one with a carved wooden headboard, with an orange striped chair in the foreground.",
      alt: "A room with yellow walls holds two beds draped in white netting. The nearer bed has a carved wooden headboard, a yellow cushion and folded towels, and the second bed has log posts. An orange striped chair with a woven frame sits in the foreground, with a wooden door at the back." },
    { file: "15-rooms-tent-room-canopy-beds-yellow-cushion.jpg", group: "rooms", width: 1600, height: 1067, sourceFile: "Explore_Nature_Mara_Lodge-74.jpg",
      caption: "Inside a tent-walled room, a canopy bed with a yellow cushion in the foreground and more beds draped in netting further back.",
      alt: "Inside a room with canvas walls, a large bed with white linen and a yellow cushion stands under white netting at a dark wooden frame. Further back, several more beds hung with netting line the room, and a grey armchair is at the left edge." },
    { file: "16-rooms-bathroom-tiled-partition.jpg", group: "rooms", width: 1600, height: 1067, sourceFile: "Explore_Nature_Mara_Lodge-70.jpg",
      caption: "A bathroom with a tiled partition wall, a round mirror with a multicoloured rim and a black basin on a tiled shelf, under a sloping ceiling with a wooden beam.",
      alt: "A bathroom with warm yellow light has a tiled partition wall in the centre, a tiled shelf holding a black basin at the left and a round mirror with a red, green and black rim above it. A wooden beam crosses the sloping ceiling and a toilet is partly visible at the bottom." },
    { file: "17-rooms-doorway-view-two-canopy-beds.jpg", group: "rooms", width: 1600, height: 1067, sourceFile: "Explore_Nature_Mara_Lodge-56.jpg",
      caption: "A view through a doorway of a room with two canopy beds draped in white netting, one with a carved headboard and one with log posts, and an orange striped chair.",
      alt: "Seen through an open door, a room with yellow walls and a ceiling of wooden poles and cloth holds two beds hung with white netting. The bed on the left has a carved headboard, the bed on the right has log posts and an orange striped chair with a woven frame sits in front of a small table." },
    // ---- Dining and common areas
    { file: "18-dining-lounge-people-in-red-check-cloth.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-44.jpg",
      caption: "A lounge with a brick-pattern wall and a thatched ceiling, where several people in red and pink check cloth stand near a counter and others stand or sit nearby.",
      alt: "A round lounge with orange brick-pattern walls, wall decorations and a thatched ceiling. Several people in red and pink check cloth stand together near a counter on the right, and a person in a dark jacket and backpack walks past. A person in a hat sits on a sofa in the background." },
    { file: "19-dining-lounge-striped-bench-seating.jpg", group: "dining", width: 1600, height: 1067, sourceFile: "Explore_Nature_Mara_Lodge-41.jpg",
      caption: "A lounge with striped bench seating, wicker armchairs, framed pictures and cloths on the wall and a patterned floor, with several people standing and sitting.",
      alt: "Several people in hats and casual clothes sit and stand in a lounge. Benches with red and orange striped cushions and wicker armchairs line the walls, which are decorated with framed pictures and check cloths above a brick-pattern section, and the floor has a brown and tan parquet pattern." },
    { file: "20-dining-lounge-sofas-with-red-check-throws.jpg", group: "dining", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-421.jpg",
      caption: "A lounge with cream and pale green sofas topped with red check throws, a brick-pattern wall and a patterned floor, with five people in the room.",
      alt: "In a round lounge with a thatched ceiling, cream and pale green sofas are covered with red check throws. Five people in hats and light jackets sit and stand among them. The walls show a brick-pattern section, a stone and painted-pattern border and a canvas section with a window, and the floor has a brown and tan parquet pattern." },
    { file: "21-dining-carving-roasted-meat-on-board.jpg", group: "dining", width: 1600, height: 1067, sourceFile: "Explore_Nature_Mara_Lodge-89.jpg",
      caption: "A person in red clothing with a beaded belt cuts a roasted piece of meat held upright on a wooden board, with another person's hands beside them, in dim light.",
      alt: "Close view, in dim light outdoors, of a person in red clothing and a beaded belt holding a roasted piece of meat on the bone upright on a large wooden board and cutting it with a knife. Another person in a green and blue top reaches in from behind with a flat serving tool. Bushes are in the background." },
    // ---- Experiences and wildlife
    { file: "22-experiences-wildebeest-herd-on-grassland.jpg", group: "experiences", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-38.jpg",
      caption: "A herd of wildebeest grazing on dry grassland, with hills and a wide pale sky behind.",
      alt: "A large herd of wildebeest stands and grazes on dry golden grass, most facing away, with a few green bushes and low scrub behind them. Low hills rise on the left, flat plains stretch to the right and the sky is pale blue with thin cloud." },
    { file: "23-experiences-safari-vehicle-open-roof.jpg", group: "experiences", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-451.jpg",
      caption: "A safari vehicle with a raised open roof and its door open on grass among trees, with one person seated inside and another standing at the left.",
      alt: "A cream safari vehicle with a pop-up roof, a spare wheel on the back and its side door open is parked on short grass among trees with yellow-green leaves. One person sits inside with their hands raised to their face and another person stands at the left edge of the frame." },
    { file: "24-experiences-people-between-two-safari-vehicles.jpg", group: "experiences", width: 1600, height: 1066, sourceFile: "Explore_Nature_Mara_Lodge-461.jpg",
      caption: "A group of people standing on grass between two safari vehicles with open roofs, with trees and a blue sky behind.",
      alt: "A group of people in casual clothes stand and talk on a patch of grass between two cream safari vehicles with raised roofs. One person wears a red check wrap and cap. Thorny trees and bushes are behind them under a blue sky." },
    // ---- Views
    { file: "25-views-elevated-view-over-roofs-and-pool-to-hills.jpg", group: "views", width: 1600, height: 899, sourceFile: "Explore_Nature_Mara_Lodge-51.jpg",
      caption: "Elevated view over thatched roofs and the pool towards an open plain and distant hills under a partly cloudy sky.",
      alt: "Looking down from a height, large thatched roofs and a kidney-shaped pool with a paved surround sit among bushes and orange earth in the foreground. Beyond them, other roofs and trees lead out across an open plain to low hills under a blue sky with thin cloud." },
    { file: "26-views-muddy-river-with-boulders.jpg", group: "views", width: 1600, height: 1067, sourceFile: "Explore_Nature_Mara_Lodge-65.jpg",
      caption: "A muddy, shallow river with scattered boulders and a steep eroded bank on the left, with a motorbike on the far bank among grass and trees.",
      alt: "A shallow river with brown water runs over and around pale boulders, with a steep, eroded earth bank on the left and wet sandy ground in the foreground. On the far bank there are grass, bushes and trees, a wire fence and a motorbike." },
  ],
};
