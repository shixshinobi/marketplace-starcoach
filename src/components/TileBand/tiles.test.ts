import { expect, it } from "vitest";
import { TILES } from "./tiles";

/* A motif is drawn from the outside in, so each colour touches the one drawn before it. */
it.each(TILES.map((tile, id) => ({ id, ...tile })))(
  "tile $id never puts main right next to second, because they are equally dark",
  ({ ground, shapes }) => {
    const colours = [ground, ...shapes.map((shape) => shape.colour)];
    const pairs = colours.slice(1).map((colour, i) => [colours[i], colour].sort().join(" "));
    expect(pairs).not.toContain("main second");
  },
);
