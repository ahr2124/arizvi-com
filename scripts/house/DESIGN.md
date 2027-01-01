# Aangan House: geometry for the full-size model

A Wright-style hillside house in Pennsylvania sandstone and oak around a Kerala court. One floor: a south
range and a north range, joined by a glazed gallery and an open loggia, close a 24 ft square court. Flat
meadow roofs, thin copper-edged eaves, red concrete floors. 1,000 sq ft heated. Contractor-built, full size.

Feet. x east, y north, z up. Front (south, the glass) faces -Y. Origin: south glass line, centre, floor.
Plan module 4 ft. The single source is `src/model.js` (boxes `b(x0,x1,y0,y1,z0,z1,material,group)`); the
lists below are the same numbers.

Levels: every room, the verandah, the loggia and the north terrace at 0. Court floor -1.333, the step round it -0.667.
South range, gallery and loggia: ceiling 9, roof top 11, beam soffit 8. North range: ceiling 12, roof top 14,
beam soffit 11. Glass heads 7.67, and 10.67 for the band of high windows in the north range.

Why the north roof is 3 ft higher: on one level the south roof shades the glass across the court. At noon on
21 December (25.6 degrees at 41 north) the sun clears the south roof kerb (y 15.7, z 11.3) and lands at y 39.3, so it only
just reaches the foot of the north glass, and for about 3 hours. The high windows take it for about 6 hours.
With them the north range takes in 8.8 kWh a day in December, against 7.0 when it stood half a storey higher.

## Sandstone (2 ft thick, ledge courses)
- West wall x -20..-18: y -2..40 to z 9, y 40..54 to z 12. East wall x 18..20 the same.
  Inside the heated rooms the buried walls (east wall, north wall, west wall of the bedroom) are lime plastered.
- North wall y 52..54, x -18..18, to z 12.
- Entry slot wall x -14..-12, y -2..16, to z 9 (the entry is the 4 ft gap x -18..-14).
- Court wall of the south range, y 14..16: stone at x -12..-8 and x 0..4; the rest is glass at y 16.
- Kitchen front y -2..0, x 12..18, to z 9, with a window x 12.75..17.25, z 3.5..6.5.
- Hearth: mass x 0.5..3.5, y 4..10, floor to 18.5 (chimney through the roof), cap 18.5..18.85.
  Firebox in its west face, y 5.5..8.5, z 0.6..3.2. Raised hearth slab x -0.7..0.5, y 4.6..9.4, to 0.6.
- Wing walls y -2..0, stepping away from the house on both sides: x 20..28 top 11.25,
  28..36 top 8, 36..44 top 4.75, 44..52 top 1.5 (mirrored on the west).
- South terrace x -20..20, y -14..-2 at z 0, with a low wall (top 1.33) on its south and east edges
  and two steps at its west end (x -22.4..-20, y -9..-2).

## Floors and court
- Red concrete, scored at 4 ft, polished indoors and broomed for grip outdoors (verandah, loggia, north terrace):
  south range x -12..18, y 0..16; verandah x -12..12, y 16..20; loggia x -18..-12, y 16..40; gallery x 12..18, y 16..40;
  north terrace x -12..12, y 36..40; north range x -18..18, y 40..52.
- Court: a sunk flagged floor, open to the sky, x -11..11, y 21..35 at -1.333, with one stone step 1 ft wide (top -0.667)
  all round it. The floor falls to a drain piped to daylight (not drawn). Tree at (6, 29), in the floor.
  Stone pads on the step carry the parts of the court-edge post bases that overhang a slab.
- Stone base under the gallery glass: x 12..12.5, y 16..40, to -0.7.

## Oak frame
- Posts 6 in (ring posts 7 in), floor to 7.67 or to the beam soffit:
  south glass y 0 at x -12,-8,...,12; court wall y 16 at x -8,-4,0,4,8,12; verandah y 20 at x -12,-4,4;
  gallery x 12 at y 20,24,28,32,36; loggia x -12 at y 28, 36; north glass y 40 at x -12,-8,...,12 (to 10.67);
  vine frame y 36 at x -4, 4 (5 in, to 7.5).
- Plates 6 x 4 in on the posts at 7.67..8.0, and at 10.67..11.0 over the high windows.
- Beams at 4 ft centres, running north-south. South range, 8 in wide, top at 9.0: at x -8,-4,0,4,8 from y 0 to 20 and
  at x 12, 16 from y 0 to 40. Each is 16 in deep between the plates (soffit 7.67, level with the glass heads,
  y 0.92..15.08), rising in a sloped haunch to 12 in where it sits on the plates at y 0 and y 16. No beam over the
  4 ft entry slot: the deck spans wall to wall there. Loggia beams 6 x 12 in at x -16 and -12 from y 16 to 40.
  North range, 6 x 12 in, soffit 11: at x -16..16 every 4 ft from y 40 to 52, those at x -12..12 with a
  2 ft tapered tip to y 38; a 6 x 12 in ledger on the north wall carries their ends.
  Edge and cross beams, 6 x 12 in: tie beam at y 20 (x -18..18), header at y 16 over the kitchen opening
  (x 12.33..18), cross beams at y 28 and y 40 over both links.
- North terrace (x -12..12, y 36..40) has no solid roof. A light 4 x 6 in rail runs along y 36 at 7.5..8 on
  two posts, tied back at x -4 and 4, with stainless wires at 1 ft from the rail to the glass wall for a deciduous vine.
- Eave ends: the beams at x -8..16 carry a tapered tip from y 0 to -4 (12 in deep at the wall, 4.5 in at the
  tip). Oak brackets 6 in wide, built 2 ft into the wall ends at x -19, -13 and 19, carry the eave beyond them.
  Short tapered outriggers carry the 2 ft court eaves of the links (y 24, 28, 32).

## Edges
- Bronze guards 42 in high, 2 in posts at no more than 4 ft, flat top rail, cables between: along the south edge of
  the south roof (y 0.15), its court edge (y 15.85) and both link edges (x -12.15 and 12.15, y 15.85..39.7);
  along the south edge of the north roof (y 40.15) and back along its ends to y 46, where the bank is level with it;
  and on every wing wall step that has a drop below it. A short return at each front corner joins the roof guard to the
  wing wall guard (x -20 and 20, y -1..0.15).
- The chimney rises to 18.5 (7 ft 6 in above the meadow roof) with a raised cap
  and spark screen and a 3 ft stone margin on the roof. Deck boards, membrane and insulation stand 2 in clear of
  its stone, behind a sheet-metal fireblock and flashing.

## Roofs
- Thick slabs (oak boards under, insulation, soil and meadow over; copper fascia on the exposed edges):
  z 9..11: x -20..20, y 0..16; x -20..-12 and x 12..20, y 16..40. z 12..14: x -20..20, y 40..54.
- Thin eaves (boards under, copper over, 3 in thick) at ceiling level: south x -20.5..20.5, y -4..0;
  verandah x -12..12, y 16..20.3; link eaves x +-12..+-10, y 20.3..35.7; north range x -12..12, y 38..40 at 12.
- Copper kerbs 6 in above the meadow along every exposed slab edge, and a copper upstand where the link roofs meet the
  north roof.
- A copper spout and rain chain drop from the verandah eave to a stone basin on the court step at (9, 20.5).

## Glass (oak frames, triple glazed)
- South, y 0: six bays x -12..12, floor to 7.67, doors in bays 2 and 5; transoms 8..9 between beams.
- Court wall, y 16: bays -8..-4 (fixed), -4..0 (the front door), 4..8 and 8..12 (fixed); transoms.
- Gallery, x 12: six bays y 16..40, doors in the first and last; transoms.
- North range, y 40: six bays x -12..12, doors in bay 4; high windows 8..10.67 above; transoms 11..12 between beams.
- Kitchen window above.

## North range partitions (oak boards)
- Bedroom east wall x -4, y 43.6..52, sliding door y 40.4..43.6. Bath and utility front y 44, x -4..6, to 8
  with glass above it to the ceiling, so the high sun reaches the back wall. Walls at x 2 and x 6, y 44..52.
  Bedroom south wall x -18..-12 at y 40 with a door x -17..-14.

## Rooms
South range: living x -12..0.5, dining x 3.5..12, kitchen x 12..18 (one room, hearth between).
Gallery x 12..18, y 14..40. North range: bedroom x -18..-4, bath x -4..2, utility x 2..6,
study x 6..18, sun gallery y 40..44 along the glass. Outside: entry slot, loggia x -18..-12 (open),
verandah, court, north terrace, south terrace.

## Earth
The hill rises north at 15%. Earth is banked to the roof on the west, north and east at 1 in 2.5 and
carries over the roofs. Beside the north range it climbs 3 ft more between y 40 and 48; behind the house it comes down
to the natural slope at 1 in 4. The wing walls retain it at the south front.
