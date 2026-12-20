// What the kanji components that aren't kanji themselves mean (亻 person, 氵 water…), so "Hvorfor?" can say what
// sets two look-alikes apart. Components that are kanji (土, 寸, 日…) take their meaning from the data instead.
// Traditional radical names; a few obscure components are left out and show as the bare glyph.
export const RADICALS: Record<"da" | "en", Record<string, string>> = {
  en: {
    "丶": "dot", "囗": "enclosure", "ノ": "slash", "｜": "line", "凵": "open box", "彳": "step", "儿": "legs",
    "夂": "slow walk", "幺": "thread", "丷": "horns", "刂": "knife", "卜": "divination", "𠆢": "person", "ハ": "eight",
    "冖": "cover", "⺌": "small", "亠": "lid", "冂": "frame", "气": "steam", "匕": "spoon", "爿": "split wood",
    "聿": "brush", "亅": "hook", "亻": "person", "毋": "mother", "厶": "private", "ヨ": "hand", "礻": "altar",
    "癶": "footsteps", "耂": "old", "耒": "plough", "勿": "not", "廾": "two hands", "弋": "arrow", "辶": "road",
    "疋": "foot", "頁": "head", "广": "building", "扌": "hand", "宀": "roof", "豕": "pig", "阝": "hill or village",
    "攵": "strike", "勹": "wrap", "氵": "water", "隹": "bird", "歹": "death", "禾": "grain", "廴": "long stride",
    "冫": "ice", "疒": "sickness", "艮": "stopping", "灬": "fire", "艹": "grass", "匚": "box", "罒": "net",
    "几": "table", "尸": "body", "巴": "snake", "卩": "seal", "厂": "cliff", "戈": "halberd", "忄": "heart",
    "衤": "clothing", "彡": "hair", "殳": "weapon", "韋": "leather", "釆": "distinguish", "酉": "wine jar",
    "舛": "opposite", "犭": "animal", "彑": "snout", "髟": "long hair", "禸": "track", "辰": "dragon", "虍": "tiger",
    "屮": "sprout", "尢": "lame", "鬲": "cauldron", "而": "beard", "巛": "river", "豸": "beast", "瓜": "melon",
    "爻": "cross", "鬯": "herbs",
  },
  da: {
    "丶": "prik", "囗": "indhegning", "ノ": "skråstreg", "｜": "streg", "凵": "åben kasse", "彳": "skridt", "儿": "ben",
    "夂": "langsom gang", "幺": "tråd", "丷": "horn", "刂": "kniv", "卜": "spådom", "𠆢": "person", "ハ": "otte",
    "冖": "låg", "⺌": "lille", "亠": "låg", "冂": "ramme", "气": "damp", "匕": "ske", "爿": "kløvet træ",
    "聿": "pensel", "亅": "krog", "亻": "person", "毋": "mor", "厶": "privat", "ヨ": "hånd", "礻": "alter",
    "癶": "fodspor", "耂": "gammel", "耒": "plov", "勿": "ikke", "廾": "to hænder", "弋": "pil", "辶": "vej",
    "疋": "fod", "頁": "hoved", "广": "bygning", "扌": "hånd", "宀": "tag", "豕": "gris", "阝": "bakke eller landsby",
    "攵": "slag", "勹": "omslutte", "氵": "vand", "隹": "fugl", "歹": "død", "禾": "korn", "廴": "langt skridt",
    "冫": "is", "疒": "sygdom", "艮": "standse", "灬": "ild", "艹": "græs", "匚": "kasse", "罒": "net",
    "几": "bord", "尸": "krop", "巴": "slange", "卩": "segl", "厂": "klippe", "戈": "hellebard", "忄": "hjerte",
    "衤": "tøj", "彡": "hår", "殳": "våben", "韋": "læder", "釆": "skelne", "酉": "vinkrukke",
    "舛": "modsat", "犭": "dyr", "彑": "tryne", "髟": "langt hår", "禸": "spor", "辰": "drage", "虍": "tiger",
    "屮": "spire", "尢": "halt", "鬲": "gryde", "而": "skæg", "巛": "flod", "豸": "rovdyr", "瓜": "melon",
    "爻": "kryds", "鬯": "urter",
  },
};
