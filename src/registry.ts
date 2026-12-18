export const modules =
  import.meta.env.MODE === "bilibili" || import.meta.env.MODE === "douyin"
    ? import.meta.glob([
        "./games/*.vue",
        "!./games/Tools.vue",
        "!./games/Library.vue",
        "!./games/Essay.vue",
        "!./games/Curse.vue",
        "!./games/DailyWife.vue",
        "!./games/Wish.vue",
        "!./games/WishResult.vue",
        "!./games/Pig.vue",
        "!./games/Posts.vue",
        "!./games/Cards.vue",
        "!./games/Reborn.vue",
        "!./games/Symbols.vue",
      ])
    : import.meta.glob("./games/*.vue");
