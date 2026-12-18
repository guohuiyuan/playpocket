import cards from "./packs/wish.json";

export const pool = cards.map((path) => {
  const [, type, file] = path.split("/");
  const [kind, ...name] = file.slice(0, -4).split("_");
  return {
    path,
    type,
    kind,
    name: name.join("_"),
    stars: type.startsWith("five") ? 5 : type.startsWith("four") ? 4 : 3,
    role: type === "four" || type === "five",
  };
});
export const picture = (path: string) => "Genshin/Genshin.zip#" + path;
export type WishCard = (typeof pool)[number];
export type WishState = {
  round: number;
  owned: Record<string, number>;
  last: string[];
  gold?: boolean;
};

// ys.go groups characters before weapons, preserving the draw order within each group.
const order = ["five", "four", "five2", "four2", "Three"];
const buckets = order.map((type) => pool.filter((card) => card.type === type));
export function restoredHand(paths: string[]) {
  return paths.length === 10
    ? paths
        .map((p) => pool.find((card) => card.path === p))
        .filter((card): card is WishCard => !!card)
        .sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type))
    : [];
}
export function ten(round: number, gold: boolean, random = Math.random) {
  const hand: WishCard[][] = order.map(() => []);
  const roll = (n: number) => Math.floor(random() * n);
  const give = (index: number) =>
    hand[index].push(buckets[index][roll(buckets[index].length)]);
  const guaranteed = round % 9 === 0;
  if (guaranteed) give(roll(2) * 2);
  for (let i = guaranteed ? 1 : 0; i < 10; i++) {
    if (gold) {
      give(roll(2) * 2);
      continue;
    }
    const n = roll(1000);
    give(n <= 800 ? 4 : n <= 885 ? 1 : n <= 970 ? 3 : n <= 985 ? 0 : 2);
  }
  if (!gold && !hand[1].length && !hand[3].length && hand[4].length) {
    hand[4].pop();
    give(1 + roll(2) * 2);
  }
  return hand.flat();
}
export function drawTen(state: WishState) {
  const cards = ten(state.round, !!state.gold);
  if (!state.gold) state.round++;
  state.last = cards.map((c) => c.path);
  for (const c of cards) state.owned[c.path] = (state.owned[c.path] || 0) + 1;
}
export function wishReply(cards: WishCard[]) {
  const lines = [];
  for (const type of ["five", "five2"]) {
    const names = cards.filter((c) => c.type === type).map((c) => c.name);
    if (names.length)
      lines.push(
        type === "five" ? "★五星角色★" : "★五星武器★",
        names.join(" * "),
      );
  }
  return lines.length ? ["恭喜你抽到了:", ...lines] : ["十连成功~"];
}
export const wishWidth = 1920,
  wishHeight = 1080,
  stripStart = 230,
  stripWidth = 146;
// The PNGs already contain their own transparent margins. Each layer is placed
// at the strip origin without cropping or a second aspect-ratio adjustment.
export function wishLayers(cards: WishCard[]) {
  const layers = [
    { path: "Genshin/bg0.jpg", x: 0, y: 0, w: wishWidth, h: wishHeight },
  ];
  cards.forEach((c, i) => {
    const name = c.stars === 5 ? "Five" : c.stars === 4 ? "Four" : "Three";
    for (const path of [
      "Genshin/" + name.toLowerCase() + "_bg.jpg",
      c.path,
      "Genshin/gacha/" + name + "Star.png",
      "Genshin/" + c.kind + ".png",
    ]) {
      layers.push({
        path,
        x: stripStart + i * stripWidth,
        y: 0,
        w: stripWidth,
        h: wishHeight,
      });
    }
  });
  layers.push({ path: "Genshin/Reply.png", x: 1270, y: 945, w: 650, h: 135 });
  return layers;
}
export function paintWish(
  ctx: CanvasRenderingContext2D,
  cards: WishCard[],
  getImage: (path: string) => CanvasImageSource | undefined,
  left = 0,
  top = 0,
  width = wishWidth,
) {
  const layers = wishLayers(cards).map((layer) => ({
    ...layer,
    img: getImage(layer.path),
  }));
  if (layers.some((layer) => !layer.img)) return false;
  const scale = width / wishWidth;
  for (const { x, y, w, h, img } of layers) {
    ctx.drawImage(
      img!,
      left + x * scale,
      top + y * scale,
      w * scale,
      h * scale,
    );
  }
  return true;
}

export function poolPreview(gold: boolean) {
  const types = gold
    ? [0, 0, 0, 0, 0, 2, 2, 2, 2, 2]
    : [0, 1, 1, 2, 3, 3, 4, 4, 4, 4];
  return types.map(
    (type, i) => buckets[type][(i * 3 + 1) % buckets[type].length],
  );
}
