# Aangan House: geometry for the full-size model

A Wright-style hillside house in Pennsylvania sandstone and oak around a Kerala court. Two U-shaped
ranges, the upper one half a storey above the lower, close a 24 ft square court. Flat meadow roofs,
thin copper-edged eaves, red concrete floors. 1,000 sq ft heated. Contractor-built, full size.

Feet. x east, y north, z up. Front (south, the glass) faces -Y. Origin: south glass line, centre,
lower floor. Plan module 4 ft. The single source is `/home/claude/house/src/model.js` (boxes
`b(x0,x1,y0,y1,z0,z1,material,group)`); the lists below are the same numbers.

Levels: lower floor 0, court floor -1.333, upper floor UP = 5.333 (8 risers of 8 in).
Lower ceiling 9.0, lower roof top 11.0. Upper ceiling 14.333, upper roof top 16.333.
Beam soffits 8.0 and 13.333. Glass heads 7.67 above each floor.

## Sandstone (2 ft thick, ledge courses)
- West wall x -20..-18: y -2..28 to z 9; y 28..54 to z 14.33. East wall x 18..20 the same.
  Inside the heated rooms the buried walls (east wall, north wall, west wall of the bedroom) are lime plastered.
- North wall y 52..54, x -18..18, to z 14.33.
- Entry slot wall x -14..-12, y -2..16, to z 9 (the entry is the 4 ft gap x -18..-14).
- Court wall of the south range, y 14..16: stone at x -12..-8 and x 0..4; the rest is glass at y 16.
- Kitchen front y -2..0, x 12..18, to z 9, with a window x 12.75..17.25, z 3.5..6.5.
- Hearth: mass x 0.5..3.5, y 4..10, floor to 18.5 (chimney through the roof), cap 18.5..18.85.
  Firebox in its west face, y 5.5..8.5, z 0.6..3.2. Raised hearth slab x -0.7..0.5, y 4.6..9.4, to 0.6.
- Lower wing walls y -2..0, stepping away from the house on both sides: x 20..28 top 11.25,
  28..36 top 8, 36..44 top 4.75, 44..52 top 1.5 (mirrored on the west).
- Upper wing walls y 26..28, both sides: x 20..28 top 16.63, 28..36 top 13.4, 36..44 top 10.2, 44..52 top 7.
- South terrace x -20..20, y -14..-2 at z 0, with a low wall (top 1.33) on its south and east edges
  and two steps at its west end (x -22.4..-20, y -9..-2).

## Floors and court
- Red concrete, scored at 4 ft, polished indoors and broomed for grip outdoors (verandah, loggia, upper terrace): south range x -12..18, y 0..16; verandah x -12..12, y 16..20;
  loggia x -18..-12, y 16..29; gallery x 12..18, y 16..29; upper range x -18..18, y 40..52 at UP;
  upper terrace x -12..12, y 36..40 at UP; loggia and gallery landings y 36..40 at UP.
- Court: a lap pool lies across the sunk floor. Water x -11..11, y 21..27 (22 x 6 ft), surface at -1.0, 4 ft deep
  (floor -5.0), walls 8 in. A stone coping step 1 ft wide and 6 in thick rings it at -0.667: y 20..21 and y 27..28
  across x -12..12, x -12..-11 and x 11..12 between. Steps into the water in the south-west corner (x -11..-7,
  y 21..24): four treads at -1.533, -2.4, -3.267, -4.133, with a bronze grab hoop 34 in high on the south coping
  (x -11.5..-10.67, y 20.5).
  A powered safety cover runs in grooves in the inner faces of the long copings; its reel sits in a vault behind the
  west pool wall (x -13.25..-11.67), under a walk-on lid that takes the place of the west coping. Coping and treads
  are flamed for grip. Stone pads carry the parts of the court-edge post bases that overhang a coping or a seat
  step (seven on the coping, one under the loggia stair post, three at the terrace edge); the upper gallery base is
  x 11.75..12.5. No post stands over the cover vault: the loggia edge beam spans y 20..28.
  Tree at (9, 29), planted in the first seat step.
- Five stone seat steps, each 2 ft deep and 1.333 high, across x -12..12 from y 28: tops 0, 1.333,
  2.667, 4.0 and the terrace at 5.333 from y 36. An inset stair x 0..4 halves each rise (the north coping is its first step; 10 risers, y 27..36).
- Loggia and gallery stairs: 8 risers at y 29..36, 1 ft treads.
- Stone base under the gallery glass: x 12..12.5, y 16..28 to z 0 and y 28..36 to z 5.333.

## Oak frame
- Posts 6 in (ring posts 7 in), floor to 7.67 or to the beam soffit:
  south glass y 0 at x -12,-8,...,12; court wall y 16 at x -8,-4,0,4,8,12; verandah y 20 at x -12,-4,4;
  gallery x 12 at y 20,24 (lower), 28 (0 to 13.33), 32,36,40 (upper); loggia x -12 at y 28 (tall), 32, 36;
  upper ring y 36 at x -4, 4 (5 in, to 13.83); north glass y 40 at x -12,-8,...,12.
- Plates 6 x 4 in on the posts at 7.67..8.0 (and +UP).
- Beams at 4 ft centres, running north-south. Lower, 8 in wide, top at 9.0: at x -8,-4,0,4,8 from y 0 to 20 and
  at x 12, 16 from y 0 to 28. Each is 16 in deep between the plates (soffit 7.67, level with the glass heads,
  y 0.92..15.08), rising in a sloped haunch to 12 in where it sits on the plates at y 0 and y 16. No beam over the
  4 ft entry slot: the deck spans wall to wall there. Loggia beams 6 x 12 in at x -16 and -12 from y 16 to 28.
  Upper, 6 x 12 in, soffit 13.33: at x -16,-12,12,16 from y 28 to 52 and x -8..8 from y 40 to 52, each with a
  2 ft tapered tip to y 38; a 6 x 12 in ledger on the north wall carries their ends.
  Edge and cross beams, 6 x 12 in: tie beam at y 20 (x -18..18), header at y 16 over the kitchen opening
  (x 12.33..18), cross beams at y 28 over both links at both levels and at y 40 over both links (upper).
- Upper terrace (x -12..12, y 36..40) has no solid roof. A light 4 x 6 in rail runs along y 36 at 13.83..14.33 on
  the two posts, tied back at x -4 and 4, with stainless wires at 1 ft from the rail to the eave for a deciduous vine.
- Eave ends: the lower beams at x -8..16 carry a tapered tip from y 0 to -4 (12 in deep at the wall, 4.5 in at the
  tip). Oak brackets 6 in wide, built 2 ft into the wall ends at x -19, -13 and 19, carry the eave beyond them.
  Short tapered outriggers carry the 2 ft court eaves of the links (y 24, 28 lower; y 32 upper) and the
  1.5 ft eave over the clerestories (y 26.5..28).

## Edges and stairs
- Bronze guards 42 in high, 2 in posts at no more than 4 ft, flat top rail, cables between: along the south edge of
  the lower roof (y 0.15), its court edge (y 15.85, x -12..12) and both link edges (x -12.15 and 12.15, y 15.85..26.2),
  with a return across each link roof at y 26.2, short of the clerestory eave; round the upper roof's court edges
  (y 40.15, x -12.15..12.15; x -12.15 and 12.15, y 28.15..40.15; y 28.15 out to x -20 and 20); and on every
  wing wall step that has a drop below it. A short return at each of the four corners joins the roof guard to the
  wing wall guard (x -20 and 20, y -1..0.15 lower and y 27..28.15 upper).
- Guards 36 in high along the upper terrace edge (y 36.12), x -11.7..0 and x 4.25..11.75, either side of the court stair.
- Bronze handrails on the gallery, loggia and court stairs.
- The chimney rises to 18.5 (7 ft 6 in above the lower meadow roof) with a raised cap
  and spark screen and a 3 ft stone margin on the roof. Deck boards, membrane and insulation stand 2 in clear of
  its stone, behind a sheet-metal fireblock and flashing.

## Roofs
- Thick slabs (oak boards under, insulation, soil and meadow over; copper fascia on the exposed edges):
  lower, z 9..11: x -20..20, y 0..16; x -20..-12, y 16..28; x 12..20, y 16..28.
  upper, z 14.33..16.33: x -20..20, y 40..54; x -20..-12, y 28..40; x 12..20, y 28..40.
- Thin eaves (boards under, copper over, 3 in thick) at ceiling level: south x -20.5..20.5, y -4..0;
  verandah x -12..12, y 16..20.3; link eaves x +-12..+-10, y 20.3..28 (lower) and y 28..35.7 (upper);
  upper range x -12..12, y 38..40 (2 ft); over the clerestories y 26.5..28 on both links.
- Copper kerbs 6 in above the meadow along every exposed slab edge.
- A copper spout and rain chain drop from the verandah eave to a stone basin on the south coping at (9, 20.6), so
  roof water stays out of the pool.

## Glass (oak frames, triple glazed)
- South, y 0: six bays x -12..12, floor to 7.67, doors in bays 2 and 5; transoms 8..9 between beams.
- Court wall, y 16: bays -8..-4 (fixed), -4..0 (the front door), 4..8 and 8..12 (fixed); transoms.
- Gallery, x 12: bays y 16..28 from the floor, y 28..40 from UP; transoms. Clerestory at y 28, x 12.25..18, z 11.3..13.33.
- North range, y 40: six bays x -12..12 from UP, doors in bay 4; transoms.
- Kitchen window above.

## Upper range partitions (oak boards)
- Bedroom east wall x -4, y 43.6..52, sliding door y 40.4..43.6. Bath and utility front y 44, x -4..6, to 13.33
  with glass above. Walls at x 2 and x 6, y 44..52. Bedroom south wall x -18..-12 at y 40 with a door x -17..-14.

## Rooms
South range: living x -12..0.5, dining x 3.5..12, kitchen x 12..18 (one room, hearth between).
Gallery x 12..18, y 14..40 with the stair. Upper range: bedroom x -18..-4, bath x -4..2, utility x 2..6,
study x 6..18, sun gallery y 40..44 along the glass. Outside: entry slot, loggia x -18..-12 (open, with stair),
verandah, court, upper terrace, south terrace.

## Earth
The hill rises north at 15%. Earth is banked to the roof on the west, north and east at 1 in 2.5 and
carries over both roofs. The wing walls retain it at the south front and at the level change.
