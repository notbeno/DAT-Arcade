/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PIXEL STUDIO (pixel-studio.js)
   1. Item-First + 6-Color Student & Professor Creator (Exact Custom Wardrobe,
      Suit/Dress Pants Lock & Mandatory YUCK! Rival Jersey Check)
   2. Day/Night Lecture Hall with Tall Windows & Unstretched Camera Pan
   3. Angry Cold Call Portrait + Live Shop Cosmetic Thumbnails
   4. Aspect-Locked Mobile-Safe Rocket Docket Intermissions & Chalk-Line Timer
   5. Unlockable 0.7-Ink Margin Doodles
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'dewey_alttab_avatars_v2';

  const COLORS = [
    { key: 'white', label: 'White', hex: '#f8fafc' },
    { key: 'black', label: 'Black', hex: '#18181b' },
    { key: 'red', label: 'Red', hex: '#dc2626' },
    { key: 'green', label: 'Green', hex: '#16a34a' },
    { key: 'blue', label: 'Blue', hex: '#2563eb' },
    { key: 'purple', label: 'Purple', hex: '#9333ea' }
  ];

  const SKIN_TONES = [
    { name: 'Porcelain', base: '#fde2cf', shade: '#e8bfa5' },
    { name: 'Ivory', base: '#f7d3ba', shade: '#deb092' },
    { name: 'Warm Peach', base: '#f0c29e', shade: '#d49d76' },
    { name: 'Light Tan', base: '#e4b087', shade: '#c68d63' },
    { name: 'Golden', base: '#d99e72', shade: '#b97c51' },
    { name: 'Olive', base: '#cfa078', shade: '#af7f58' },
    { name: 'Caramel', base: '#bd8356', shade: '#9b6339' },
    { name: 'Bronze', base: '#a66d46', shade: '#85502d' },
    { name: 'Chestnut', base: '#8e5837', shade: '#6e3f23' },
    { name: 'Mahogany', base: '#754428', shade: '#572f19' },
    { name: 'Espresso', base: '#5c331d', shade: '#402010' },
    { name: 'Deep Ebony', base: '#432314', shade: '#2a1309' }
  ];

  const HEIGHT_TIERS = [
    { name: 'Short', scaleY: 0.90 },
    { name: 'Compact', scaleY: 0.95 },
    { name: 'Average', scaleY: 1.00 },
    { name: 'Tall', scaleY: 1.05 },
    { name: 'Towering', scaleY: 1.10 }
  ];

  const WEIGHT_TIERS = [
    { name: 'Slim', scaleX: 0.88 },
    { name: 'Lean', scaleX: 0.95 },
    { name: 'Athletic', scaleX: 1.00 },
    { name: 'Stocky', scaleX: 1.09 },
    { name: 'Broad', scaleX: 1.18 }
  ];

  /* ========================================================================
     1. EXACT PLAYER TOPS (10 CORE ITEMS + 2 SHOP ITEMS × 6 COLOR PALETTES)
     ======================================================================== */
  const STUDENT_TOPS = [
    {
      id: 'oversized_tee',
      name: 'Oversized Tee',
      style: 'tee',
      colors: {
        white:  { desc: 'White / Black Accent', primary: '#f8fafc', accent: '#18181b', trim: '#18181b' },
        black:  { desc: 'Black / Dark Grey', primary: '#18181b', accent: '#3f3f46', trim: '#52525b' },
        red:    { desc: 'Crimson / Maroon', primary: '#dc2626', accent: '#7f1d1d', trim: '#991b1b' },
        green:  { desc: 'Green / Dark Green', primary: '#16a34a', accent: '#14532d', trim: '#166534' },
        blue:   { desc: 'Blue / Purple Accent', primary: '#2563eb', accent: '#7e22ce', trim: '#9333ea' },
        purple: { desc: 'Purple / Dark Purple', primary: '#9333ea', accent: '#4c1d95', trim: '#581c87' }
      }
    },
    {
      id: 'oversized_hoodie',
      name: 'Oversized Hoodie',
      style: 'hoodie',
      colors: {
        white:  { desc: 'White Camo', primary: '#f1f5f9', accent: '#cbd5e1', trim: '#94a3b8', pattern: 'camo' },
        black:  { desc: 'Jet Black', primary: '#18181b', accent: '#27272a', trim: '#3f3f46' },
        red:    { desc: 'Berry Pink', primary: '#db2777', accent: '#9d174d', trim: '#f472b6' },
        green:  { desc: 'Military Hoodie', primary: '#4d5d38', accent: '#334024', trim: '#6b7b4c', pattern: 'camo' },
        blue:   { desc: 'Dark Periwinkle', primary: '#4f5d95', accent: '#37416e', trim: '#7c8cc4' },
        purple: { desc: 'Light Pastel Purple', primary: '#e9d5ff', accent: '#d8b4fe', trim: '#c084fc' }
      }
    },
    {
      id: 'baseball_jersey',
      name: 'Baseball Jersey',
      style: 'baseball',
      colors: {
        white:  { desc: 'Mariners White / Yellow', primary: '#f8fafc', accent: '#eab308', trim: '#0d9488' },
        black:  { desc: 'Yankees Pinstripe', primary: '#f8fafc', accent: '#0f172a', trim: '#1e293b', pattern: 'pinstripe', yuck: 'Yankees Pinstripe Jersey' },
        red:    { desc: 'Cardinals Red', primary: '#dc2626', accent: '#f8fafc', trim: '#facc15' },
        green:  { desc: 'Athletics Green / Gold', primary: '#15803d', accent: '#facc15', trim: '#f8fafc' },
        blue:   { desc: 'Mariners Navy / Teal', primary: '#0c2340', accent: '#2dd4bf', trim: '#cbd5e1' },
        purple: { desc: 'Rockies Purple / Silver', primary: '#581c87', accent: '#cbd5e1', trim: '#18181b', pattern: 'pinstripe' }
      }
    },
    {
      id: 'football_jersey',
      name: 'Football Jersey',
      style: 'football',
      colors: {
        white:  { desc: 'Seahawks White', primary: '#f8fafc', accent: '#002244', trim: '#69be28', num: '12' },
        black:  { desc: 'Saints Black / Gold', primary: '#111113', accent: '#d4af37', trim: '#f8fafc', num: '9' },
        red:    { desc: '49ers Red', primary: '#aa0000', accent: '#f8fafc', trim: '#b3995d', num: '13', yuck: 'Red 49ers Jersey' },
        green:  { desc: 'Seahawks Action Green', primary: '#69be28', accent: '#002244', trim: '#f8fafc', num: '12' },
        blue:   { desc: 'Seahawks Throwback', primary: '#005596', accent: '#94a3b8', trim: '#22c55e', num: '80' },
        purple: { desc: 'Clemson Purple', primary: '#522d80', accent: '#f56600', trim: '#f8fafc', num: '16' }
      }
    },
    {
      id: 'basketball_jersey',
      name: 'Basketball Jersey',
      style: 'basketball',
      colors: {
        white:  { desc: 'Celtics White / Green', primary: '#f8fafc', accent: '#15803d', trim: '#166534', num: '0' },
        black:  { desc: 'Brooklyn Nets Black', primary: '#18181b', accent: '#f8fafc', trim: '#94a3b8', num: '7' },
        red:    { desc: 'Bulls Jordan #23', primary: '#ce1141', accent: '#18181b', trim: '#f8fafc', num: '23' },
        green:  { desc: 'SuperSonics Green / Gold', primary: '#00653a', accent: '#ffc200', trim: '#f8fafc', num: '40' },
        blue:   { desc: 'Gonzaga Zags Blue', primary: '#041e42', accent: '#c8102e', trim: '#f8fafc', num: '2' },
        purple: { desc: 'Lakers Kobe #24', primary: '#552583', accent: '#fdb927', trim: '#f8fafc', num: '24' }
      }
    },
    {
      id: 'graphic_tee',
      name: 'Graphic Tee',
      style: 'graphic_tee',
      colors: {
        white:  { desc: 'White / Purple Graphic', primary: '#f8fafc', accent: '#9333ea', trim: '#6b21a8', graphic: 'crest' },
        black:  { desc: 'Black / Dark Grey', primary: '#18181b', accent: '#52525b', trim: '#3f3f46', graphic: 'crest' },
        red:    { desc: 'Red / White Box Logo', primary: '#dc2626', accent: '#ffffff', trim: '#991b1b', graphic: 'boxlogo' },
        green:  { desc: 'Green / White Graphic', primary: '#15803d', accent: '#ffffff', trim: '#14532d', graphic: 'crest' },
        blue:   { desc: 'Blue / White Baseball', primary: '#1d4ed8', accent: '#ffffff', trim: '#ef4444', graphic: 'baseball' },
        purple: { desc: 'Purple / Black Graphic', primary: '#7e22ce', accent: '#09090b', trim: '#3b0764', graphic: 'crest' }
      }
    },
    {
      id: 'graphic_hoodie',
      name: 'Graphic Hoodie',
      style: 'graphic_hoodie',
      colors: {
        white:  { desc: 'White / Supreme Red Logo', primary: '#f8fafc', accent: '#dc2626', trim: '#ffffff', graphic: 'boxlogo' },
        black:  { desc: 'Black / Purple-Pink-Cyan', primary: '#18181b', accent: '#ec4899', trim: '#22d3ee', graphic: 'tricolor' },
        red:    { desc: 'Red / Blue Graphic', primary: '#dc2626', accent: '#2563eb', trim: '#93c5fd', graphic: 'crest' },
        green:  { desc: 'Green / White Graphic', primary: '#15803d', accent: '#ffffff', trim: '#bbf7d0', graphic: 'crest' },
        blue:   { desc: 'Blue / Green Vines', primary: '#1d4ed8', accent: '#22c55e', trim: '#4ade80', graphic: 'vines' },
        purple: { desc: 'Purple / Black Branches', primary: '#7e22ce', accent: '#09090b', trim: '#18181b', graphic: 'vines' }
      }
    },
    {
      id: 'formal_suit_dress',
      name: 'Suit / Dress',
      maleName: 'Suit',
      femaleName: 'Dress',
      style: 'formal',
      locksPants: true,
      colors: {
        white:  { desc: 'White / Black Accent', primary: '#f8fafc', accent: '#18181b', trim: '#334155', dressDesc: 'Classic White Dress' },
        black:  { desc: 'Black / Red Accent', primary: '#18181b', accent: '#dc2626', trim: '#ef4444', dressDesc: 'Black Evening Dress' },
        red:    { desc: 'Red / Black Accent', primary: '#b91c1c', accent: '#18181b', trim: '#09090b', dressDesc: 'Crimson Gown' },
        green:  { desc: 'Navy-Green & Gold / Pink', primary: '#12382c', accent: '#f472b6', trim: '#eab308', dressDesc: 'Emerald Dress' },
        blue:   { desc: 'Navy / Dark Blue Tie', primary: '#1e3a5f', accent: '#172554', trim: '#3b82f6', dressDesc: 'Royal Blue Dress' },
        purple: { desc: 'Purple / Green Accent', primary: '#581c87', accent: '#22c55e', trim: '#4ade80', dressDesc: 'Violet Dress' }
      }
    },
    {
      id: 'winter_jacket',
      name: 'Winter Jacket',
      style: 'puffer',
      colors: {
        white:  { desc: 'Arctic White Puffer', primary: '#f1f5f9', accent: '#cbd5e1', trim: '#64748b' },
        black:  { desc: 'Obsidian Puffer', primary: '#18181b', accent: '#3f3f46', trim: '#71717a' },
        red:    { desc: 'Alpine Red Puffer', primary: '#dc2626', accent: '#991b1b', trim: '#18181b' },
        green:  { desc: 'Spruce Green Puffer', primary: '#15803d', accent: '#14532d', trim: '#d97706' },
        blue:   { desc: 'Glacier Blue Puffer', primary: '#1d4ed8', accent: '#1e3a8a', trim: '#e2e8f0' },
        purple: { desc: 'Plum Winter Puffer', primary: '#7e22ce', accent: '#4c1d95', trim: '#f8fafc' }
      }
    },
    {
      id: 'varsity_jacket',
      name: 'Varsity Jacket',
      style: 'varsity',
      colors: {
        white:  { desc: 'White / Pink Accent', primary: '#f8fafc', accent: '#f472b6', trim: '#ec4899' },
        black:  { desc: 'Black / Green Accent', primary: '#18181b', accent: '#22c55e', trim: '#15803d' },
        red:    { desc: 'Red / Blue Accent', primary: '#dc2626', accent: '#2563eb', trim: '#1d4ed8' },
        green:  { desc: 'Green / White Accent', primary: '#15803d', accent: '#f8fafc', trim: '#e2e8f0' },
        blue:   { desc: 'Blue / Red Accent', primary: '#1d4ed8', accent: '#ef4444', trim: '#dc2626' },
        purple: { desc: 'Purple / Orange Accent', primary: '#7e22ce', accent: '#f97316', trim: '#ea580c' }
      }
    },
    // SHOP UNLOCKABLES
    {
      id: 'champ_bomber',
      name: 'Champion Ring Bomber',
      style: 'varsity',
      shopId: 'outfit_champ',
      colors: {
        white:  { desc: 'White / Gold Champ', primary: '#f8fafc', accent: '#facc15', trim: '#0f766e' },
        black:  { desc: 'Black / Gold Champ', primary: '#111827', accent: '#facc15', trim: '#14b8a6' },
        red:    { desc: 'Crimson / Gold Champ', primary: '#991b1b', accent: '#facc15', trim: '#f8fafc' },
        green:  { desc: 'Teal / Gold Champ', primary: '#0f766e', accent: '#facc15', trim: '#2dd4bf' },
        blue:   { desc: 'Royal / Gold Champ', primary: '#1e3a8a', accent: '#facc15', trim: '#38bdf8' },
        purple: { desc: 'Violet / Gold Champ', primary: '#581c87', accent: '#facc15', trim: '#e9d5ff' }
      }
    },
    {
      id: 'justice_robe',
      name: 'Supreme Justice Robe',
      style: 'robe',
      locksPants: true,
      shopId: 'outfit_robe',
      colors: {
        white:  { desc: 'Ivory Justice Robe', primary: '#f1f5f9', accent: '#f59e0b', trim: '#0f172a' },
        black:  { desc: 'Supreme Black Robe', primary: '#111827', accent: '#f59e0b', trim: '#facc15' },
        red:    { desc: 'Scarlet Bench Robe', primary: '#7f1d1d', accent: '#facc15', trim: '#fca5a5' },
        green:  { desc: 'Emerald Bench Robe', primary: '#064e3b', accent: '#facc15', trim: '#34d399' },
        blue:   { desc: 'Navy Judicial Robe', primary: '#172554', accent: '#facc15', trim: '#60a5fa' },
        purple: { desc: 'Imperial Court Robe', primary: '#3b0764', accent: '#facc15', trim: '#c084fc' }
      }
    }
  ];

  /* ========================================================================
     2. CREATIVE PANTS, SHOES, HAIR & ACCESSORIES (ITEM-FIRST + 6 COLORS)
     ======================================================================== */
  const STUDENT_PANTS = [
    {
      id: 'baggy_cargo', name: 'Baggy Cargo Pants', style: 'cargo',
      colors: {
        white:  { primary: '#e7e5e4', accent: '#a8a29e' },
        black:  { primary: '#1c1917', accent: '#44403c' },
        red:    { primary: '#7f1d1d', accent: '#450a0a' },
        green:  { primary: '#4d5d38', accent: '#2e3820' },
        blue:   { primary: '#1e3a5f', accent: '#0f172a' },
        purple: { primary: '#4c1d95', accent: '#2e1065' }
      }
    },
    {
      id: 'relaxed_denim', name: 'Relaxed Denim Jeans', style: 'jeans',
      colors: {
        white:  { primary: '#f1f5f9', accent: '#cbd5e1' },
        black:  { primary: '#27272a', accent: '#52525b' },
        red:    { primary: '#991b1b', accent: '#fca5a5' },
        green:  { primary: '#166534', accent: '#86efac' },
        blue:   { primary: '#2563eb', accent: '#93c5fd' },
        purple: { primary: '#6b21a8', accent: '#d8b4fe' }
      }
    },
    {
      id: 'track_joggers', name: 'Striped Track Joggers', style: 'joggers',
      colors: {
        white:  { primary: '#f8fafc', accent: '#18181b' },
        black:  { primary: '#18181b', accent: '#facc15' },
        red:    { primary: '#dc2626', accent: '#ffffff' },
        green:  { primary: '#15803d', accent: '#facc15' },
        blue:   { primary: '#1d4ed8', accent: '#38bdf8' },
        purple: { primary: '#7e22ce', accent: '#f472b6' }
      }
    },
    {
      id: 'hoops_shorts', name: 'Mesh Hoops Shorts', style: 'shorts',
      colors: {
        white:  { primary: '#f8fafc', accent: '#2563eb' },
        black:  { primary: '#18181b', accent: '#ef4444' },
        red:    { primary: '#ce1141', accent: '#18181b' },
        green:  { primary: '#00653a', accent: '#ffc200' },
        blue:   { primary: '#041e42', accent: '#c8102e' },
        purple: { primary: '#552583', accent: '#fdb927' }
      }
    },
    {
      id: 'tailored_chinos', name: 'Tailored Chinos', style: 'chinos',
      colors: {
        white:  { primary: '#e8dcc4', accent: '#b89f74' },
        black:  { primary: '#272e3a', accent: '#475569' },
        red:    { primary: '#881337', accent: '#be123c' },
        green:  { primary: '#14532d', accent: '#166534' },
        blue:   { primary: '#1e3a8a', accent: '#3b82f6' },
        purple: { primary: '#3b0764', accent: '#7e22ce' }
      }
    },
    {
      id: 'corduroy', name: 'Wide Corduroys', style: 'corduroy',
      colors: {
        white:  { primary: '#e7dfd1', accent: '#c9bba3' },
        black:  { primary: '#23201e', accent: '#3f3a36' },
        red:    { primary: '#9a3412', accent: '#7c2d12' },
        green:  { primary: '#365314', accent: '#4d7c0f' },
        blue:   { primary: '#1e40af', accent: '#1e3a8a' },
        purple: { primary: '#581c87', accent: '#3b0764' }
      }
    },
    {
      id: 'tech_pants', name: 'Ripstop Tech Pants', style: 'cargo',
      colors: {
        white:  { primary: '#e2e8f0', accent: '#38bdf8' },
        black:  { primary: '#0f172a', accent: '#2dd4bf' },
        red:    { primary: '#7f1d1d', accent: '#f87171' },
        green:  { primary: '#1e3a2f', accent: '#4ade80' },
        blue:   { primary: '#0f294a', accent: '#38bdf8' },
        purple: { primary: '#2e1065', accent: '#c084fc' }
      }
    },
    {
      id: 'carpenter', name: 'Double-Knee Carpenter', style: 'jeans',
      colors: {
        white:  { primary: '#d6c7a1', accent: '#a89060' },
        black:  { primary: '#1f1d1c', accent: '#78716c' },
        red:    { primary: '#7c2d12', accent: '#c2410c' },
        green:  { primary: '#3f5a36', accent: '#273a21' },
        blue:   { primary: '#1e3a5f', accent: '#60a5fa' },
        purple: { primary: '#4c1d95', accent: '#a855f7' }
      }
    }
  ];

  const STUDENT_SHOES = [
    { id: 'hitop', name: 'Retro Hi-Tops' },
    { id: 'dunk', name: 'Low Dunks' },
    { id: 'hoops', name: 'Court Sneakers' },
    { id: 'runner', name: 'Sprint Runners' },
    { id: 'loafer', name: 'Dress Loafers' },
    { id: 'skate', name: 'Canvas Skates' },
    { id: 'boot', name: 'Work Boots' },
    { id: 'slide', name: 'Gym Slides' }
  ];

  const SHOE_COLOR_MAP = {
    white:  { primary: '#f8fafc', secondary: '#cbd5e1' },
    black:  { primary: '#18181b', secondary: '#71717a' },
    red:    { primary: '#dc2626', secondary: '#f8fafc' },
    green:  { primary: '#15803d', secondary: '#facc15' },
    blue:   { primary: '#2563eb', secondary: '#38bdf8' },
    purple: { primary: '#7e22ce', secondary: '#f472b6' }
  };

  const HAIR_COLORS_6 = {
    white:  { primary: '#e2e8f0', secondary: '#ffffff' },
    black:  { primary: '#1e1b18', secondary: '#3b3530' },
    red:    { primary: '#9a3412', secondary: '#ea580c' },
    green:  { primary: '#15803d', secondary: '#4ade80' },
    blue:   { primary: '#472c1c', secondary: '#7c4a2a' }, // Classic Dark Brown under Blue swatch or dyed!
    purple: { primary: '#d9a441', secondary: '#f0c46c' }  // Golden Blonde under Purple? Let's keep explicit hair color names cleanly!
  };

  const HAIR_PALETTES = [
    { key: 'black', label: 'Jet Black', hex: '#1e1b18', primary: '#1e1b18', secondary: '#3b3530' },
    { key: 'brown', label: 'Dark Brown', hex: '#472c1c', primary: '#472c1c', secondary: '#6b442d' },
    { key: 'chestnut', label: 'Chestnut', hex: '#854d27', primary: '#854d27', secondary: '#b46936' },
    { key: 'blonde', label: 'Golden', hex: '#d9a441', primary: '#d9a441', secondary: '#f0c46c' },
    { key: 'red', label: 'Auburn Red', hex: '#b91c1c', primary: '#b91c1c', secondary: '#ef4444' },
    { key: 'white', label: 'Silver / White', hex: '#cbd5e1', primary: '#cbd5e1', secondary: '#f8fafc' }
  ];

  const STUDENT_HAIR = [
    { id: 'curls', name: 'Curly Top', shape: 'curls' },
    { id: 'messy', name: 'Messy Crop', shape: 'messy' },
    { id: 'fade', name: 'Taper Fade', shape: 'fade' },
    { id: 'part', name: 'Side Part', shape: 'part' },
    { id: 'long', name: 'Shoulder Wave', shape: 'long' },
    { id: 'ponytail', name: 'High Pony', shape: 'ponytail' },
    { id: 'bun', name: 'Top Bun', shape: 'bun' },
    { id: 'bob', name: 'Layered Bob', shape: 'bob' },
    { id: 'locs', name: 'Dreadlocks', shape: 'locs' },
    { id: 'spiky', name: 'Spiky Cut', shape: 'spiky' },
    { id: 'hair_anime', name: 'Crimson Anime Spikes', shape: 'spiky', fixedCol: { primary: '#dc2626', secondary: '#fca5a5' }, shopId: 'hair_anime' },
    { id: 'hair_teal', name: 'Neon Teal Wave', shape: 'long', fixedCol: { primary: '#14b8a6', secondary: '#99f6e4' }, shopId: 'hair_teal' },
    { id: 'hair_super', name: 'Platinum Super', shape: 'spiky', fixedCol: { primary: '#facc15', secondary: '#fef08a' }, shopId: 'hair_super' }
  ];

  const STUDENT_ACCESSORIES = [
    { id: 'none', name: 'None', shape: 'none' },
    { id: 'earbuds', name: 'Stealth Earbuds', shape: 'earbuds' },
    { id: 'cap', name: 'Backwards Cap', shape: 'cap' },
    { id: 'beanie', name: 'Knit Beanie', shape: 'beanie' },
    { id: 'shades', name: 'Retro Shades', shape: 'shades' },
    { id: 'headphones', name: 'Studio Cans', shape: 'headphones' },
    { id: 'chain', name: 'Chain Necklace', shape: 'chain' },
    { id: 'headband', name: 'Hoops Headband', shape: 'headband' },
    { id: 'paper_bag_mask', name: 'Paper Bag Mask', shape: 'paper_bag', shopId: 'paper_bag_mask' },
    { id: 'gold_crown', name: 'Gold Arcade Crown', shape: 'crown', shopId: 'gold_crown' },
    { id: 'pixel_shades', name: 'Pixel Deal-With-It', shape: 'pixel_shades', shopId: 'pixel_shades' },
    { id: 'judge_wig', name: 'Powdered Judge Wig', shape: 'judge_wig', shopId: 'judge_wig' }
  ];

  /* ========================================================================
     3. EXPANDED PROFESSOR WARDROBE (12 TOPS + 6 PANTS + 8 GLASSES + 10 PROPS)
     ======================================================================== */
  const PROF_TOPS = [
    { id: 'tweed', name: 'Tweed Elbow-Patch Blazer', style: 'tweed' },
    { id: 'suit', name: 'Courtroom 3-Piece Suit', style: 'formal' },
    { id: 'cardigan', name: 'Scholar Cardigan', style: 'cardigan' },
    { id: 'vest', name: 'Argyle Sweater Vest', style: 'vest' },
    { id: 'robe', name: 'Judicial Bench Robe', style: 'robe', locksPants: true },
    { id: 'turtleneck', name: 'Turtleneck + Sport Coat', style: 'turtleneck' },
    { id: 'bowtie', name: 'Bowtie Formal Blazer', style: 'bowtie' },
    { id: 'faculty', name: 'Tailored Faculty Blazer', style: 'tweed' },
    { id: 'oxford', name: 'Rolled-Sleeve Oxford', style: 'oxford' },
    { id: 'pinstripe', name: 'Pinstripe Partner Suit', style: 'pinstripe' },
    { id: 'velvet', name: 'Velvet Smoking Jacket', style: 'tweed' },
    { id: 'dean_gown', name: 'Law Dean Academic Gown', style: 'robe', locksPants: true }
  ];

  const PROF_TOP_COLORS = {
    white:  { primary: '#e7e5e4', accent: '#1c1917', trim: '#78716c' },
    black:  { primary: '#1e293b', accent: '#dc2626', trim: '#475569' },
    red:    { primary: '#7f1d1d', accent: '#facc15', trim: '#f8fafc' },
    green:  { primary: '#14532d', accent: '#d97706', trim: '#f8fafc' },
    blue:   { primary: '#1e3a5f', accent: '#991b1b', trim: '#cbd5e1' },
    purple: { primary: '#4c1d95', accent: '#eab308', trim: '#e9d5ff' }
  };

  const PROF_PANTS = [
    { id: 'slacks', name: 'Pressed Dress Slacks' },
    { id: 'tweed_trouser', name: 'Wool Tweed Trousers' },
    { id: 'pleated', name: 'Pleated Chinos' },
    { id: 'pinstripe_pants', name: 'Pinstripe Suit Pants' },
    { id: 'pencil_skirt', name: 'Faculty Midi Skirt' },
    { id: 'corduroy', name: 'Professor Corduroys' }
  ];

  const PROF_HAIR = [
    { id: 'fringe', name: 'Bald Fringe', shape: 'fringe' },
    { id: 'part', name: 'Academic Part', shape: 'part' },
    { id: 'slick', name: 'Slicked Back', shape: 'slick' },
    { id: 'bun', name: 'Strict Bun', shape: 'bun' },
    { id: 'bob', name: 'Dean Bob', shape: 'bob' },
    { id: 'wild', name: 'Einstein Tuft', shape: 'wild' },
    { id: 'curls', name: 'Silver Curls', shape: 'curls' },
    { id: 'long', name: 'Swept Shoulder', shape: 'long' },
    { id: 'buzz', name: 'Short Crop', shape: 'buzz' },
    { id: 'bald', name: 'Clean Shaven', shape: 'bald' },
    { id: 'judge_wig', name: 'Powdered Judge Wig', shape: 'judge_wig', shopId: 'judge_wig' }
  ];

  const PROF_GLASSES = [
    { id: 'none', name: 'No Glasses', shape: 'none' },
    { id: 'wire', name: 'Wire-Rim', shape: 'wire' },
    { id: 'horn', name: 'Horn-Rimmed', shape: 'horn' },
    { id: 'half', name: 'Half-Moon Readers', shape: 'half' },
    { id: 'round', name: 'Scholar Rounds', shape: 'round' },
    { id: 'square', name: 'Heavy Squares', shape: 'square' },
    { id: 'monocle', name: 'Brass Monocle', shape: 'monocle' },
    { id: 'tinted', name: 'Academic Tints', shape: 'tinted' }
  ];

  const PROF_PROPS = [
    { id: 'mug', name: 'Coffee Mug', shape: 'mug' },
    { id: 'chalk', name: 'Chalk Stick', shape: 'chalk' },
    { id: 'pointer', name: 'Wood Pointer', shape: 'pointer' },
    { id: 'casebook', name: 'Giant Casebook', shape: 'casebook' },
    { id: 'gavel', name: 'Oak Gavel', shape: 'gavel' },
    { id: 'redpen', name: 'Red Grading Pen', shape: 'redpen' },
    { id: 'roster', name: 'Cold-Call Roster', shape: 'roster' },
    { id: 'laser', name: 'Laser Pointer', shape: 'laser' },
    { id: 'briefcase', name: 'Leather Satchel', shape: 'briefcase' },
    { id: 'eraser', name: 'Felt Eraser', shape: 'eraser' }
  ];

  /* ========================================================================
     4. 7-SUBJECT CHALKBOARD CURRICULUM (5-MINUTE ROTATION + ANTI-CHEAT TAGS)
     ======================================================================== */
  const CHALKBOARD_SLIDES = [
    { subject: 'Torts', subtopic: 'Proximate Cause', header: 'TORTS — PROXIMATE CAUSE', lines: ['Palsgraf v. L.I.R.R. (Foreseeable Plaintiff)', 'Cardozo Zone of Danger vs. Andrews View'] },
    { subject: 'Torts', subtopic: 'Intentional Torts', header: 'TORTS — INTENTIONAL TORTS', lines: ['Battery: Harmful or Offensive Contact', 'Transferred Intent Across Classic Torts'] },
    { subject: 'Contracts', subtopic: 'Offer & Acceptance', header: 'CONTRACTS — FORMATION', lines: ['Mailbox Rule: Effective on Dispatch', 'UCC 2-207 Battle of the Forms'] },
    { subject: 'Contracts', subtopic: 'Remedies & Breach', header: 'CONTRACTS — REMEDIES', lines: ['Expectation Damages (Benefit of Bargain)', 'Hadley v. Baxendale Foreseeability Cap'] },
    { subject: 'Civil Procedure', subtopic: 'Personal Jurisdiction', header: 'CIV PRO — PERSONAL JURIS.', lines: ['Int’l Shoe: Minimum Contacts & Fair Play', 'General (At Home) vs. Specific Jurisdiction'] },
    { subject: 'Civil Procedure', subtopic: 'Erie Doctrine', header: 'CIV PRO — ERIE DOCTRINE', lines: ['Diversity: State Substantive / Fed. Procedural', 'Hanna v. Plumer Twin Aims Analysis'] },
    { subject: 'Criminal Law', subtopic: 'Mens Rea', header: 'CRIM LAW — MENS REA (MPC)', lines: ['Purposely • Knowingly • Recklessly • Negligently', 'Strict Liability: Public Welfare Offenses'] },
    { subject: 'Criminal Law', subtopic: 'Homicide Tiers', header: 'CRIM LAW — HOMICIDE', lines: ['Malice Aforethought & Depraved Heart', 'Adequate Provocation -> Voluntary Manslaughter'] },
    { subject: 'Property', subtopic: 'Adverse Possession', header: 'PROPERTY — ADVERSE POSS.', lines: ['COAH: Continuous, Open, Actual, Hostile', 'Tacking Requires Privity Between Possessors'] },
    { subject: 'Property', subtopic: 'Landlord-Tenant', header: 'PROPERTY — LEASES', lines: ['Implied Warranty of Habitability (Residential)', 'Constructive Eviction: Notice + Vacate'] },
    { subject: 'Constitutional Law', subtopic: 'Commerce Clause', header: 'CON LAW — COMMERCE CLAUSE', lines: ['Lopez 3 Channels: Channels, Instrumentalities', 'Substantial Effects on Economic Activity'] },
    { subject: 'Constitutional Law', subtopic: 'Equal Protection', header: 'CON LAW — EQUAL PROTECTION', lines: ['Strict, Intermediate & Rational Basis Tiers', 'Discriminatory Purpose (Washington v. Davis)'] },
    { subject: 'Evidence', subtopic: 'Character & Impeachment', header: 'EVIDENCE — CHARACTER & IMP.', lines: ['FRE 404(b) MIMIC Non-Propensity Uses', 'FRE 609 Prior Convictions & Dishonesty'] },
    { subject: 'Evidence', subtopic: 'Relevance & Policy', header: 'EVIDENCE — RELEVANCE', lines: ['FRE 401/403 Probative vs. Unfair Prejudice', 'FRE 407 Subsequent Remedial Measures'] }
  ];

  const MARGIN_DOODLES = {
    basketball: { name: 'Hoops Doodle', starter: true, svg: `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="#1c1917" stroke-width="1.8"><circle cx="18" cy="18" r="13"/><path d="M5 18h26M18 5v26M9 9c5 4 5 14 0 18M27 9c-5 4-5 14 0 18"/></svg>` },
    gavel: { name: 'Court Gavel', starter: true, svg: `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="#1c1917" stroke-width="1.8"><rect x="11" y="6" width="14" height="7" rx="1.5" transform="rotate(-28 18 10)"/><path d="M18 13l9 14M6 30h16" stroke-linecap="round"/></svg>` },
    star: { name: '5-Star Spark', starter: true, svg: `<svg viewBox="0 0 36 36" width="30" height="30" fill="none" stroke="#1c1917" stroke-width="1.8"><path d="M18 4l3.8 8.4 9.2 1-6.9 6.2 1.9 9.1L18 24l-8 4.7 1.9-9.1L5 13.4l9.2-1z"/></svg>` },
    rally_car: { name: 'Blue Rally Coupe', shopId: 'doodle_rally', svg: `<svg viewBox="0 0 42 26" width="36" height="24" fill="none" stroke="#1c1917" stroke-width="1.7"><path d="M5 17l3-7h14l5 4h9l1 4H5z"/><path d="M4 10l-2-4h6"/><circle cx="12" cy="19" r="3.2" fill="#f7eb9c"/><circle cx="30" cy="19" r="3.2" fill="#f7eb9c"/></svg>` },
    paper_bag: { name: 'Paper Bag Hero', shopId: 'doodle_bag', svg: `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="#1c1917" stroke-width="1.8"><path d="M8 7h20v23l-3-2-3 2-4-2-4 2-3-2-3 2z"/><circle cx="14" cy="17" r="2" fill="#1c1917"/><circle cx="22" cy="17" r="2" fill="#1c1917"/></svg>` },
    coffee_mug: { name: 'Lecture Coffee', shopId: 'doodle_coffee', svg: `<svg viewBox="0 0 36 36" width="30" height="30" fill="none" stroke="#1c1917" stroke-width="1.8"><rect x="7" y="13" width="16" height="15" rx="2"/><path d="M23 16h4a3 3 0 010 6h-4M11 9c0-2 2-2 2-4M17 9c0-2 2-2 2-4"/></svg>` },
    sharpie_pen: { name: '0.7 Ink Pen', shopId: 'doodle_pen', svg: `<svg viewBox="0 0 36 36" width="30" height="30" fill="none" stroke="#1c1917" stroke-width="1.8"><path d="M26 6l4 4-16 16-6 2 2-6z"/><path d="M22 10l4 4"/></svg>` }
  };

  /* ========================================================================
     5. OPTIONAL NANO 3 ASSET PRELOADER (SAFE PROCEDURAL FALLBACK)
     ======================================================================== */
  const customArt = { hallDay: null, hallNight: null, intermissionDesk: null };
  (function preloadOptionalArt() {
    [
      ['hallDay', 'assets/lecture-hall-day.png'],
      ['hallNight', 'assets/lecture-hall-night.png'],
      ['intermissionDesk', 'assets/intermission-desk.png']
    ].forEach(([key, src]) => {
      const img = new Image();
      img.onload = () => { customArt[key] = img; };
      img.src = src;
    });
  })();

  /* ========================================================================
     6. AVATAR STATE & PERSISTENCE (WITH CLEAN V1 MIGRATION)
     ======================================================================== */
  const DEFAULT_STATE = {
    student: {
      name: 'DEWEY',
      gender: 'male',
      skin: 2,
      height: 3,
      weight: 1,
      hair: 0,
      hairColor: 'brown',
      top: 0,
      topColor: 'black',
      pants: 0,
      pantsColor: 'black',
      shoes: 0,
      shoesColor: 'white',
      accessory: 0,
      accessoryColor: 'black'
    },
    professor: {
      name: 'PROF. STERLING',
      gender: 'male',
      skin: 1,
      height: 2,
      weight: 2,
      hair: 0,
      hairColor: 'white',
      glasses: 1,
      glassesColor: 'black',
      top: 0,
      topColor: 'blue',
      pants: 0,
      pantsColor: 'black',
      prop: 0,
      propColor: 'white'
    }
  };

  let avatarState = loadAvatarState();
  let unlockedChecker = () => true;
  let onAvatarChangeCb = null;

  function loadAvatarState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('dewey_alttab_avatars_v1');
      if (!raw) return cloneObj(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch (e) {
      return cloneObj(DEFAULT_STATE);
    }
  }

  function normalizeState(parsed) {
    const s = Object.assign({}, DEFAULT_STATE.student, parsed.student || {});
    const p = Object.assign({}, DEFAULT_STATE.professor, parsed.professor || {});
    s.hair = clampIdx(s.hair, STUDENT_HAIR.length);
    s.top = clampIdx(s.top, STUDENT_TOPS.length);
    s.pants = clampIdx(s.pants, STUDENT_PANTS.length);
    s.shoes = clampIdx(s.shoes, STUDENT_SHOES.length);
    s.accessory = clampIdx(s.accessory, STUDENT_ACCESSORIES.length);
    p.hair = clampIdx(p.hair, PROF_HAIR.length);
    p.glasses = clampIdx(p.glasses, PROF_GLASSES.length);
    p.top = clampIdx(p.top, PROF_TOPS.length);
    p.pants = clampIdx(p.pants, PROF_PANTS.length);
    p.prop = clampIdx(p.prop, PROF_PROPS.length);
    return { student: s, professor: p };
  }

  function clampIdx(n, len) {
    const v = Number.isFinite(n) ? Math.floor(n) : 0;
    return ((v % len) + len) % len;
  }

  function cloneObj(o) { return JSON.parse(JSON.stringify(o)); }

  function saveAvatarState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(avatarState)); } catch (e) {}
    syncNameLabelsToDOM();
    if (typeof onAvatarChangeCb === 'function') {
      try { onAvatarChangeCb(avatarState); } catch (e) {}
    }
  }

  function syncNameLabelsToDOM() {
    const sName = (avatarState.student.name || 'DEWEY').trim().toUpperCase();
    const pName = (avatarState.professor.name || 'PROF. STERLING').trim().toUpperCase();

    const hudProf = document.getElementById('hud-prof-name');
    if (hudProf) hudProf.textContent = pName;

    const ccHead = document.getElementById('cc-prof-heading');
    if (ccHead) ccHead.textContent = `${pName} CALLED ON YOU!`;

    const ccLock = document.getElementById('cc-lockout-prof-line');
    if (ccLock) ccLock.textContent = `${pName} LOCKED YOUR ARCADE — PAY ATTENTION!`;

    const gdocInit = document.getElementById('gdoc-initial');
    if (gdocInit) gdocInit.textContent = (sName[0] || 'D');

    const padSub = document.getElementById('desk-pad-student-tag');
    if (padSub) {
      const lvlMatch = padSub.textContent.match(/LVL\s*\d+/i);
      padSub.textContent = `${sName} • ${lvlMatch ? lvlMatch[0] : 'LVL 1'}`;
    }
  }

  /* ========================================================================
     7. HIGH-DETAIL 16-BIT PIXEL CHARACTER RENDERER (CUSTOM JERSEYS & DETAILS)
     ======================================================================== */
  function pxRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function getColorHex(key) {
    const found = COLORS.find((c) => c.key === key);
    return found ? found.hex : '#18181b';
  }

  function getHairCol(cfg, hairItem) {
    if (hairItem && hairItem.fixedCol) return hairItem.fixedCol;
    const pal = HAIR_PALETTES.find((h) => h.key === cfg.hairColor) || HAIR_PALETTES[1];
    return { primary: pal.primary, secondary: pal.secondary };
  }

  function drawCharacter(ctx, type, cfg, cx, bottomY, scale, opts) {
    opts = opts || {};
    const mood = opts.mood || 'calm';
    const frame = opts.frame || 0;
    const isProf = type === 'professor';

    const skin = SKIN_TONES[clampIdx(cfg.skin, SKIN_TONES.length)];
    const hTier = HEIGHT_TIERS[clampIdx(cfg.height, HEIGHT_TIERS.length)];
    const wTier = WEIGHT_TIERS[clampIdx(cfg.weight, WEIGHT_TIERS.length)];

    const sx = scale * wTier.scaleX;
    const sy = scale * hTier.scaleY;

    const isFemale = cfg.gender === 'female';
    const topItem = (isProf ? PROF_TOPS : STUDENT_TOPS)[clampIdx(cfg.top, isProf ? PROF_TOPS.length : STUDENT_TOPS.length)];
    const topColKey = cfg.topColor || 'black';
    const topPal = isProf
      ? (PROF_TOP_COLORS[topColKey] || PROF_TOP_COLORS.blue)
      : (topItem.colors[topColKey] || topItem.colors.black);

    const pantsItem = (isProf ? PROF_PANTS : STUDENT_PANTS)[clampIdx(cfg.pants, isProf ? PROF_PANTS.length : STUDENT_PANTS.length)];
    const pantsColKey = cfg.pantsColor || 'black';
    const pantsPal = isProf
      ? (STUDENT_PANTS[4].colors[pantsColKey] || STUDENT_PANTS[4].colors.black)
      : (pantsItem.colors[pantsColKey] || pantsItem.colors.black);

    const shoePal = isProf
      ? { primary: '#292524', secondary: '#57534e' }
      : (SHOE_COLOR_MAP[cfg.shoesColor] || SHOE_COLOR_MAP.white);

    const hairItem = (isProf ? PROF_HAIR : STUDENT_HAIR)[clampIdx(cfg.hair, isProf ? PROF_HAIR.length : STUDENT_HAIR.length)];
    const hairCol = getHairCol(cfg, hairItem);

    const accessory = isProf ? null : STUDENT_ACCESSORIES[clampIdx(cfg.accessory, STUDENT_ACCESSORIES.length)];
    const accHex = getColorHex(cfg.accessoryColor || 'black');

    const glasses = isProf ? PROF_GLASSES[clampIdx(cfg.glasses, PROF_GLASSES.length)] : null;
    const glassesHex = getColorHex(cfg.glassesColor || 'black');

    const prop = isProf ? PROF_PROPS[clampIdx(cfg.prop, PROF_PROPS.length)] : null;
    const propHex = getColorHex(cfg.propColor || 'white');

    const bounce = mood === 'celebrate'
      ? -Math.abs(Math.sin(frame * 0.25)) * 6 * scale
      : mood === 'patrol'
        ? Math.sin(frame * 0.16) * 1.5 * scale
        : 0;

    ctx.save();
    ctx.translate(Math.round(cx), Math.round(bottomY + bounce));

    const u = (val) => val * sx;
    const v = (val) => val * sy;
    const torsoW = isFemale ? 11.4 : 13.4;

    if (!opts.noShadow) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(0, -1, u(10), v(2.5), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const stepL = mood === 'patrol' ? Math.sin(frame * 0.16) * 2 : 0;
    const stepR = -stepL;
    const wearingDress = !isProf && topItem.style === 'formal' && isFemale;
    const wearingRobe = topItem.style === 'robe';
    const wearingSuit = topItem.style === 'formal' && !wearingDress;
    const legCol = wearingSuit ? topPal.primary : (pantsItem.style === 'shorts' ? skin.base : pantsPal.primary);

    // --- LEGS & PANTS / DRESS / ROBE ---
    if (wearingDress || wearingRobe) {
      // Lower legs visible below dress/robe hem
      pxRect(ctx, u(-4.5), v(-7 + stepL * 0.2), u(3), v(4.5), wearingRobe ? '#18181b' : skin.base);
      pxRect(ctx, u(1.5), v(-7 + stepR * 0.2), u(3), v(4.5), wearingRobe ? '#18181b' : skin.base);
      // Flowing dress / robe skirt
      pxRect(ctx, u(-torsoW / 2 - 1.5), v(-14.5), u(torsoW + 3), v(9), '#0f172a');
      pxRect(ctx, u(-torsoW / 2 - 0.6), v(-13.8), u(torsoW + 1.2), v(7.6), topPal.primary);
      pxRect(ctx, u(-torsoW / 2 - 0.6), v(-7.6), u(torsoW + 1.2), v(1.4), topPal.accent);
    } else if (isProf && pantsItem.id === 'pencil_skirt') {
      pxRect(ctx, u(-4.5), v(-7 + stepL * 0.2), u(3), v(4.5), skin.base);
      pxRect(ctx, u(1.5), v(-7 + stepR * 0.2), u(3), v(4.5), skin.base);
      pxRect(ctx, u(-5.6), v(-14), u(11.2), v(8.2), '#0f172a');
      pxRect(ctx, u(-4.8), v(-13.3), u(9.6), v(7), pantsPal.primary);
    } else {
      // Left & Right Legs
      pxRect(ctx, u(-5.2), v(-13.5 + stepL * 0.25), u(4.4), v(10.5), '#0f172a');
      pxRect(ctx, u(-4.6), v(-12.8 + stepL * 0.25), u(3.2), v(9.4), legCol);
      pxRect(ctx, u(0.8), v(-13.5 + stepR * 0.25), u(4.4), v(10.5), '#0f172a');
      pxRect(ctx, u(1.4), v(-12.8 + stepR * 0.25), u(3.2), v(9.4), legCol);

      // Shorts upper band / cargo pockets / jogger side stripes
      if (pantsItem.style === 'shorts') {
        pxRect(ctx, u(-5), v(-13.2), u(10), v(5.6), pantsPal.primary);
        pxRect(ctx, u(-5), v(-8.4), u(10), v(1.1), pantsPal.accent);
      } else if (pantsItem.style === 'cargo') {
        pxRect(ctx, u(-4.9), v(-9.4), u(1.5), v(2.8), pantsPal.accent);
        pxRect(ctx, u(3.4), v(-9.4), u(1.5), v(2.8), pantsPal.accent);
      } else if (pantsItem.style === 'joggers') {
        pxRect(ctx, u(-4.7), v(-12.5), u(0.9), v(8.5), pantsPal.accent);
        pxRect(ctx, u(3.8), v(-12.5), u(0.9), v(8.5), pantsPal.accent);
      }
    }

    // --- SHOES ---
    pxRect(ctx, u(-5.8), v(-3.6 + stepL * 0.25), u(5.4), v(3.6), '#0f172a');
    pxRect(ctx, u(-5.2), v(-3.0 + stepL * 0.25), u(4.4), v(2.2), shoePal.primary);
    pxRect(ctx, u(-5.2), v(-1.2 + stepL * 0.25), u(4.4), v(0.9), shoePal.secondary);

    pxRect(ctx, u(0.4), v(-3.6 + stepR * 0.25), u(5.4), v(3.6), '#0f172a');
    pxRect(ctx, u(0.8), v(-3.0 + stepR * 0.25), u(4.4), v(2.2), shoePal.primary);
    pxRect(ctx, u(0.8), v(-1.2 + stepR * 0.25), u(4.4), v(0.9), shoePal.secondary);

    // --- TORSO & CUSTOM TOP PATTERNS ---
    pxRect(ctx, u(-torsoW / 2 - 1), v(-26.2), u(torsoW + 2), v(14), '#0f172a');
    pxRect(ctx, u(-torsoW / 2), v(-25.2), u(torsoW), v(12.2), topPal.primary);

    drawTopDetails(ctx, topItem, topPal, torsoW, wearingDress, u, v);

    // --- ARMS & SLEEVES ---
    const isSleeveless = topItem.style === 'basketball' || wearingDress;
    const sleeveCol = isSleeveless
      ? skin.base
      : (topItem.style === 'varsity' ? topPal.accent : topPal.primary);

    const raiseArms = mood === 'celebrate' || mood === 'coldcall' || mood === 'warn';
    const slamArms = mood === 'slam';

    if (raiseArms) {
      pxRect(ctx, u(-torsoW / 2 - 3.6), v(-33), u(3.6), v(10), sleeveCol);
      pxRect(ctx, u(-torsoW / 2 - 3.3), v(-35.2), u(3), v(2.8), skin.base);
      pxRect(ctx, u(torsoW / 2), v(-33), u(3.6), v(10), sleeveCol);
      pxRect(ctx, u(torsoW / 2 + 0.3), v(-35.2), u(3), v(2.8), skin.base);
    } else if (slamArms) {
      pxRect(ctx, u(-torsoW / 2 - 3.4), v(-23), u(3.4), v(9), sleeveCol);
      pxRect(ctx, u(torsoW / 2), v(-23), u(3.4), v(9), sleeveCol);
      pxRect(ctx, u(-torsoW / 2 - 4.2), v(-15), u(4.2), v(3), skin.base);
      pxRect(ctx, u(torsoW / 2), v(-15), u(4.2), v(3), skin.base);
    } else {
      const armWave = opts.writing ? Math.sin(frame * 0.35) * 3 : 0;
      pxRect(ctx, u(-torsoW / 2 - 3.4), v(-24.2), u(3.4), v(10), sleeveCol);
      pxRect(ctx, u(-torsoW / 2 - 3.2), v(-15), u(2.8), v(2.6), skin.base);

      pxRect(ctx, u(torsoW / 2), v(-24.2 + armWave * 0.4), u(3.4), v(10), sleeveCol);
      pxRect(ctx, u(torsoW / 2 + 0.3), v(-15 + armWave * 0.4), u(2.8), v(2.6), skin.base);
    }

    // --- PROFESSOR PROP ---
    if (isProf && prop && !opts.hideProp) {
      const px = u(torsoW / 2 + 1.4);
      const py = v(-16);
      if (prop.shape === 'mug') {
        pxRect(ctx, px, py - v(2), u(3.8), v(4.2), propHex);
        pxRect(ctx, px + u(0.6), py - v(1.5), u(2.5), v(1), '#78350f');
      } else if (prop.shape === 'chalk' || prop.shape === 'redpen' || prop.shape === 'laser') {
        pxRect(ctx, px, py - v(5.5), u(1.5), v(6), prop.shape === 'chalk' ? '#f8fafc' : propHex);
      } else if (prop.shape === 'pointer') {
        pxRect(ctx, px, py - v(11), u(1.3), v(12), '#d97706');
      } else if (prop.shape === 'casebook' || prop.shape === 'roster') {
        pxRect(ctx, px - u(1), py - v(4.5), u(5.4), v(6.8), propHex === '#f8fafc' ? '#991b1b' : propHex);
        pxRect(ctx, px, py - v(3.3), u(3.2), v(1.2), '#fbbf24');
      } else if (prop.shape === 'gavel') {
        pxRect(ctx, px, py - v(6), u(1.4), v(7), '#78350f');
        pxRect(ctx, px - u(2), py - v(8), u(5.6), v(2.6), '#92400e');
      } else {
        pxRect(ctx, px, py - v(2), u(4.2), v(3.2), propHex);
      }
    }

    // --- NECK & HEAD ---
    pxRect(ctx, u(-2), v(-27.8), u(4), v(3), skin.shade);
    pxRect(ctx, u(-6.5), v(-39.8), u(13), v(13), '#0f172a');
    pxRect(ctx, u(-5.5), v(-38.8), u(11), v(11), skin.base);
    pxRect(ctx, u(-5.5), v(-29.2), u(11), v(1.5), skin.shade);

    // --- FACE EXPRESSIONS ---
    const isBagMask = accessory && accessory.shape === 'paper_bag';

    if (isBagMask) {
      pxRect(ctx, u(-6.8), v(-41.2), u(13.6), v(14), '#3b2412');
      pxRect(ctx, u(-6), v(-40.2), u(12), v(12.2), '#b48352');
      pxRect(ctx, u(-6), v(-29.6), u(12), v(1.6), '#8b5e34');
      pxRect(ctx, u(-3.6), v(-35.4), u(2.4), v(2.4), '#09090b');
      pxRect(ctx, u(1.2), v(-35.4), u(2.4), v(2.4), '#09090b');
      if (mood === 'turbo') {
        pxRect(ctx, u(-3), v(-34.7), u(1.2), v(1.2), '#ef4444');
        pxRect(ctx, u(1.8), v(-34.7), u(1.2), v(1.2), '#ef4444');
      }
    } else {
      drawHair(ctx, hairItem, hairCol, isFemale, u, v);

      const eyeColor = mood === 'turbo' ? '#ef4444' : '#0f172a';
      if (mood === 'squint' || mood === 'patrol') {
        pxRect(ctx, u(-3.6), v(-34.2), u(2.4), v(1.1), eyeColor);
        pxRect(ctx, u(1.2), v(-34.2), u(2.4), v(1.1), eyeColor);
        pxRect(ctx, u(-4.2), v(-36.2), u(3.2), v(1), '#1c1917');
        pxRect(ctx, u(1), v(-36.2), u(3.2), v(1), '#1c1917');
      } else if (mood === 'coldcall' || mood === 'slam') {
        // Intense furious eyes + steep V-shaped angry eyebrows!
        pxRect(ctx, u(-3.8), v(-34.8), u(2.6), v(2.5), '#ffffff');
        pxRect(ctx, u(1.2), v(-34.8), u(2.6), v(2.5), '#ffffff');
        pxRect(ctx, u(-2.9), v(-34.1), u(1.3), v(1.3), '#dc2626');
        pxRect(ctx, u(1.8), v(-34.1), u(1.3), v(1.3), '#dc2626');
        // Steep V-shaped angry brows
        pxRect(ctx, u(-4.5), v(-37.2), u(2.2), v(1.1), '#1c1917');
        pxRect(ctx, u(-2.5), v(-36.2), u(2), v(1.1), '#1c1917');
        pxRect(ctx, u(0.5), v(-36.2), u(2), v(1.1), '#1c1917');
        pxRect(ctx, u(2.3), v(-37.2), u(2.2), v(1.1), '#1c1917');
      } else {
        pxRect(ctx, u(-3.4), v(-34.6), u(1.9), v(2.1), eyeColor);
        pxRect(ctx, u(1.5), v(-34.6), u(1.9), v(2.1), eyeColor);
      }

      // Mouth
      if (mood === 'coldcall' || mood === 'slam') {
        pxRect(ctx, u(-2.8), v(-31.4), u(5.6), v(2.8), '#7f1d1d');
        pxRect(ctx, u(-2.1), v(-31.0), u(4.2), v(0.9), '#ffffff');
        pxRect(ctx, u(-1.8), v(-29.5), u(3.6), v(0.7), '#ffffff');
      } else if (mood === 'celebrate') {
        pxRect(ctx, u(-2.2), v(-30.8), u(4.4), v(1.6), '#1c1917');
        pxRect(ctx, u(-1.4), v(-30.5), u(2.8), v(0.9), '#ffffff');
      } else if (mood === 'patrol' || mood === 'squint') {
        pxRect(ctx, u(-2), v(-30.4), u(4), v(1), '#1c1917');
      } else {
        pxRect(ctx, u(-1.6), v(-30.5), u(3.2), v(1), '#7c2d12');
      }

      // Professor Glasses
      if (isProf && glasses && glasses.shape !== 'none') {
        const gStroke = glassesHex === '#f8fafc' ? '#cbd5e1' : glassesHex;
        pxRect(ctx, u(-4.6), v(-35.4), u(3.8), v(2.8), gStroke);
        pxRect(ctx, u(-3.9), v(-34.8), u(2.4), v(1.6), glasses.shape === 'tinted' ? 'rgba(245,158,11,0.55)' : 'rgba(186,230,253,0.45)');
        if (glasses.shape !== 'monocle') {
          pxRect(ctx, u(0.8), v(-35.4), u(3.8), v(2.8), gStroke);
          pxRect(ctx, u(1.5), v(-34.8), u(2.4), v(1.6), glasses.shape === 'tinted' ? 'rgba(245,158,11,0.55)' : 'rgba(186,230,253,0.45)');
          pxRect(ctx, u(-0.8), v(-34.4), u(1.6), v(0.8), gStroke);
        }
      }

      // Student Accessories
      if (accessory && accessory.shape !== 'none') {
        drawAccessory(ctx, accessory, accHex, u, v);
      }
    }

    ctx.restore();
  }

  function drawTopDetails(ctx, topItem, pal, torsoW, wearingDress, u, v) {
    const st = topItem.style;

    // Camo pattern (White Camo / Military Hoodie)
    if (pal.pattern === 'camo') {
      pxRect(ctx, u(-5), v(-24), u(3.2), v(2.4), pal.accent);
      pxRect(ctx, u(1.2), v(-22), u(3.6), v(2.6), pal.accent);
      pxRect(ctx, u(-3.5), v(-18), u(4.2), v(2.4), pal.trim);
      pxRect(ctx, u(1.8), v(-16), u(3), v(2.2), pal.accent);
    }

    // Baseball Pinstripes (Yankees / Rockies)
    if (pal.pattern === 'pinstripe') {
      for (let x = -torsoW / 2 + 1.5; x < torsoW / 2; x += 2.6) {
        pxRect(ctx, u(x), v(-25), u(0.75), v(12), pal.accent);
      }
    }

    if (st === 'tee') {
      pxRect(ctx, u(-torsoW / 2), v(-25.2), u(torsoW), v(1.6), pal.accent); // collar trim
      pxRect(ctx, u(-3.5), v(-21.5), u(7), v(2.2), pal.accent);
    } else if (st === 'hoodie' || st === 'graphic_hoodie') {
      // Hood & kangaroo pocket
      pxRect(ctx, u(-4.5), v(-26.2), u(9), v(2.2), pal.accent);
      pxRect(ctx, u(-3.8), v(-16.5), u(7.6), v(3), pal.trim);
      if (pal.graphic) drawGraphicEmblem(ctx, pal, u, v);
    } else if (st === 'graphic_tee') {
      drawGraphicEmblem(ctx, pal, u, v);
    } else if (st === 'baseball') {
      // Button placket + chest stripe
      pxRect(ctx, u(-0.6), v(-25.2), u(1.2), v(12), pal.trim);
      pxRect(ctx, u(-torsoW / 2), v(-22), u(torsoW), v(2), pal.accent);
    } else if (st === 'football') {
      // Shoulder stripes + bold chest jersey badge
      pxRect(ctx, u(-torsoW / 2), v(-25), u(torsoW), v(2), pal.trim);
      pxRect(ctx, u(-3.2), v(-22), u(6.4), v(5.4), pal.accent);
      pxRect(ctx, u(-2.2), v(-21), u(4.4), v(3.4), pal.primary);
    } else if (st === 'basketball') {
      // V-neck trim + chest stripe + number block
      pxRect(ctx, u(-3), v(-25.2), u(6), v(1.8), pal.accent);
      pxRect(ctx, u(-torsoW / 2), v(-22), u(torsoW), v(1.8), pal.trim);
      pxRect(ctx, u(-2.4), v(-19.5), u(4.8), v(4.2), pal.accent);
    } else if (st === 'formal' || st === 'tweed' || st === 'bowtie' || st === 'pinstripe' || st === 'oxford') {
      if (wearingDress) {
        pxRect(ctx, u(-torsoW / 2), v(-16.5), u(torsoW), v(1.8), pal.accent);
      } else {
        if (st === 'pinstripe') {
          for (let x = -torsoW / 2 + 1.5; x < torsoW / 2; x += 2.6) {
            pxRect(ctx, u(x), v(-25), u(0.6), v(12), '#94a3b8');
          }
        }
        // Shirt V + Tie / Bowtie
        pxRect(ctx, u(-2.2), v(-25.2), u(4.4), v(6.5), '#f8fafc');
        if (st === 'bowtie') {
          pxRect(ctx, u(-2.4), v(-24.2), u(4.8), v(1.8), pal.accent);
        } else {
          pxRect(ctx, u(-0.9), v(-24.5), u(1.8), v(8.2), pal.accent);
        }
        // Pocket square / gold trim
        pxRect(ctx, u(2.4), v(-22), u(2.4), v(1.2), pal.trim);
      }
    } else if (st === 'puffer') {
      // Horizontal quilted winter puffer baffles!
      pxRect(ctx, u(-torsoW / 2), v(-22), u(torsoW), v(1), pal.accent);
      pxRect(ctx, u(-torsoW / 2), v(-18.5), u(torsoW), v(1), pal.accent);
      pxRect(ctx, u(-torsoW / 2), v(-15.2), u(torsoW), v(1), pal.accent);
      pxRect(ctx, u(-0.6), v(-25.2), u(1.2), v(12), pal.trim);
    } else if (st === 'varsity') {
      // Snaps + letterman chest patch + striped waistband
      pxRect(ctx, u(-0.6), v(-25), u(1.2), v(12), pal.trim);
      pxRect(ctx, u(1.8), v(-23), u(3.2), v(3.4), pal.accent);
      pxRect(ctx, u(-torsoW / 2), v(-14.6), u(torsoW), v(1.6), pal.accent);
    } else if (st === 'robe') {
      // Judicial robe gold sash/stole
      pxRect(ctx, u(-2.4), v(-25.2), u(4.8), v(12.2), pal.accent);
      pxRect(ctx, u(-1.2), v(-25.2), u(2.4), v(12.2), pal.primary);
    } else if (st === 'cardigan' || st === 'vest' || st === 'turtleneck') {
      pxRect(ctx, u(-2.2), v(-25.2), u(4.4), v(12), st === 'turtleneck' ? pal.accent : '#f8fafc');
      pxRect(ctx, u(-0.8), v(-24), u(1.6), v(7), pal.accent);
    }
  }

  function drawGraphicEmblem(ctx, pal, u, v) {
    if (pal.graphic === 'boxlogo') {
      // Iconic Supreme-style horizontal box logo
      pxRect(ctx, u(-4.4), v(-22.4), u(8.8), v(3.4), pal.accent);
      pxRect(ctx, u(-3.2), v(-21.2), u(6.4), v(1.1), pal.trim);
    } else if (pal.graphic === 'tricolor') {
      // Black hoodie with Purple, Pink, Cyan graphic!
      pxRect(ctx, u(-4.4), v(-22.6), u(2.9), v(5.2), '#9333ea');
      pxRect(ctx, u(-1.5), v(-22.6), u(3.0), v(5.2), '#ec4899');
      pxRect(ctx, u(1.5), v(-22.6), u(2.9), v(5.2), '#22d3ee');
    } else if (pal.graphic === 'baseball') {
      // White baseball emblem with red stitch accents
      pxRect(ctx, u(-2.6), v(-22.6), u(5.2), v(5.2), '#ffffff');
      pxRect(ctx, u(-1.8), v(-21.4), u(1), v(2.8), '#ef4444');
      pxRect(ctx, u(0.8), v(-21.4), u(1), v(2.8), '#ef4444');
    } else if (pal.graphic === 'vines') {
      // Branching pixel vines across chest!
      pxRect(ctx, u(-4.6), v(-23.5), u(1.3), v(7.5), pal.accent);
      pxRect(ctx, u(-3.3), v(-20.5), u(4.5), v(1.3), pal.accent);
      pxRect(ctx, u(1.2), v(-23), u(1.3), v(6.5), pal.trim);
      pxRect(ctx, u(2.5), v(-19), u(2.4), v(1.3), pal.accent);
    } else {
      // Bold streetwear crest graphic
      pxRect(ctx, u(-3.6), v(-22.5), u(7.2), v(4.8), pal.accent);
      pxRect(ctx, u(-1.8), v(-21.2), u(3.6), v(2.2), pal.trim);
    }
  }

  function drawHair(ctx, hair, col, isFemale, u, v) {
    if (!hair || hair.shape === 'bald') return;

    if (hair.shape === 'judge_wig') {
      pxRect(ctx, u(-7.2), v(-41.8), u(14.4), v(5.5), '#f8fafc');
      pxRect(ctx, u(-7.5), v(-36.2), u(3), v(9.2), '#e2e8f0');
      pxRect(ctx, u(4.5), v(-36.2), u(3), v(9.2), '#e2e8f0');
      return;
    }

    if (hair.shape === 'fringe') {
      pxRect(ctx, u(-6.5), v(-37.8), u(2.2), v(4.5), col.primary);
      pxRect(ctx, u(4.3), v(-37.8), u(2.2), v(4.5), col.primary);
      return;
    }

    pxRect(ctx, u(-6.2), v(-40.8), u(12.4), v(4.2), col.primary);
    pxRect(ctx, u(-5), v(-40.2), u(8), v(1.5), col.secondary);

    if (hair.shape === 'messy' || hair.shape === 'spiky' || hair.shape === 'wild' || hair.shape === 'curls') {
      pxRect(ctx, u(-5.5), v(-42.4), u(2.5), v(2.2), col.primary);
      pxRect(ctx, u(-1.2), v(-42.9), u(3.2), v(2.6), col.primary);
      pxRect(ctx, u(3.1), v(-42.1), u(2.6), v(2.1), col.primary);
    } else if (hair.shape === 'bun') {
      pxRect(ctx, u(-2.5), v(-43.6), u(5), v(3.2), col.primary);
    } else if (hair.shape === 'ponytail') {
      pxRect(ctx, u(5), v(-39.2), u(3.2), v(8.2), col.primary);
    } else if (hair.shape === 'long' || hair.shape === 'bob' || hair.shape === 'locs' || isFemale) {
      const len = hair.shape === 'bob' ? 7 : 11.5;
      pxRect(ctx, u(-6.8), v(-37.8), u(2.1), v(len), col.primary);
      pxRect(ctx, u(4.7), v(-37.8), u(2.1), v(len), col.primary);
    }
  }

  function drawAccessory(ctx, acc, hex, u, v) {
    if (acc.shape === 'cap') {
      pxRect(ctx, u(-6.5), v(-41.4), u(13), v(3.2), hex);
      pxRect(ctx, u(3.5), v(-39.6), u(5), v(1.5), '#18181b');
    } else if (acc.shape === 'beanie') {
      pxRect(ctx, u(-6.5), v(-42.4), u(13), v(4.2), hex);
      pxRect(ctx, u(-6.5), v(-39.2), u(13), v(1.4), '#18181b');
    } else if (acc.shape === 'shades' || acc.shape === 'pixel_shades') {
      pxRect(ctx, u(-4.9), v(-35.2), u(4.3), v(2.4), acc.shape === 'pixel_shades' ? '#09090b' : hex);
      pxRect(ctx, u(0.6), v(-35.2), u(4.3), v(2.4), acc.shape === 'pixel_shades' ? '#09090b' : hex);
      pxRect(ctx, u(-0.6), v(-34.6), u(1.2), v(0.9), '#09090b');
      pxRect(ctx, u(-4), v(-34.6), u(1.4), v(0.8), '#ffffff');
    } else if (acc.shape === 'headphones') {
      pxRect(ctx, u(-7.3), v(-36.2), u(2.1), v(4.8), hex);
      pxRect(ctx, u(5.2), v(-36.2), u(2.1), v(4.8), hex);
      pxRect(ctx, u(-6.2), v(-41.8), u(12.4), v(1.2), '#334155');
    } else if (acc.shape === 'earbuds') {
      pxRect(ctx, u(-6), v(-33.2), u(1.2), v(2.4), '#f8fafc');
      pxRect(ctx, u(4.8), v(-33.2), u(1.2), v(2.4), '#f8fafc');
    } else if (acc.shape === 'crown') {
      pxRect(ctx, u(-5), v(-43.2), u(10), v(2.8), '#fbbf24');
      pxRect(ctx, u(-4.5), v(-44.8), u(2), v(2), '#fbbf24');
      pxRect(ctx, u(-1), v(-45.4), u(2), v(2.6), '#fbbf24');
      pxRect(ctx, u(2.5), v(-44.8), u(2), v(2), '#fbbf24');
      pxRect(ctx, u(-0.8), v(-42.5), u(1.6), v(1.3), '#ef4444');
    } else if (acc.shape === 'headband') {
      pxRect(ctx, u(-6), v(-38), u(12), v(1.7), hex);
    } else if (acc.shape === 'chain') {
      pxRect(ctx, u(-2.6), v(-23.6), u(5.2), v(1.2), hex === '#18181b' ? '#cbd5e1' : hex);
      pxRect(ctx, u(-0.9), v(-22.4), u(1.8), v(1.6), '#facc15');
    } else if (acc.shape === 'judge_wig') {
      drawHair(ctx, { shape: 'judge_wig' }, { primary: '#f8fafc', secondary: '#e2e8f0' }, false, u, v);
    }
  }

  /* --- ANGRY COLD CALL PORTRAIT & SHOP THUMBNAIL PREVIEWS --- */
  function drawPortrait(canvas, type, cfg, mood) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const angry = mood === 'coldcall';
    ctx.fillStyle = angry ? '#450a0a' : '#1e293b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = angry ? '#7f1d1d' : '#334155';
    ctx.fillRect(4, 4, w - 8, h - 8);

    // Dramatic red rage speedlines on Cold Call angry portrait!
    if (angry) {
      ctx.strokeStyle = 'rgba(254, 202, 202, 0.35)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(a) * 18, h / 2 + Math.sin(a) * 18);
        ctx.lineTo(w / 2 + Math.cos(a) * w, h / 2 + Math.sin(a) * h);
        ctx.stroke();
      }
    }

    drawCharacter(ctx, type, cfg, w / 2, h * 1.62, w / 27, { mood, noShadow: true, hideProp: true });
  }

  function renderShopPreview(canvas, item) {
    if (!canvas || !item) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Warm yellow sketchbook preview backdrop
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(28, 25, 23, 0.08)';
    ctx.fillRect(0, h - 18, w, 18);

    const previewCfg = cloneObj(avatarState.student);
    if (item.previewType === 'accessory') {
      const idx = STUDENT_ACCESSORIES.findIndex((a) => a.shopId === item.previewKey);
      if (idx >= 0) previewCfg.accessory = idx;
      drawCharacter(ctx, 'student', previewCfg, w / 2, h * 1.48, 2.55, { mood: 'celebrate', noShadow: true });
    } else if (item.previewType === 'hair') {
      const idx = STUDENT_HAIR.findIndex((hr) => hr.shopId === item.previewKey);
      if (idx >= 0) previewCfg.hair = idx;
      drawCharacter(ctx, 'student', previewCfg, w / 2, h * 1.52, 2.65, { mood: 'calm', noShadow: true });
    } else if (item.previewType === 'top') {
      const idx = STUDENT_TOPS.findIndex((t) => t.shopId === item.previewKey);
      if (idx >= 0) {
        previewCfg.top = idx;
        previewCfg.topColor = item.previewKey === 'outfit_champ' ? 'green' : 'black';
      }
      drawCharacter(ctx, 'student', previewCfg, w / 2, h * 1.06, 2.05, { mood: 'celebrate', noShadow: true });
    } else {
      drawCharacter(ctx, 'student', previewCfg, w / 2, h * 1.06, 2.0, { mood: 'calm', noShadow: true });
    }
  }

  /* ========================================================================
     8. DAY / NIGHT LECTURE HALL (960×540 UNSTRETCHED CAMERA PAN + WINDOWS!)
     ======================================================================== */
  const BOARD_CYCLE_SEC = 300;

  const hallState = {
    canvas: null,
    ctx: null,
    running: false,
    frame: 0,
    suspicion: 0,
    glancingUp: false,
    inClass: true,
    dayMode: 'day',
    profInRoom: true,
    schoolMode: true,
    slideIndex: 0,
    boardSecondsLeft: BOARD_CYCLE_SEC,
    phase: 'normal',
    phaseProgress: 0,
    dustParticles: [],
    onBoardChange: null,
    lastTs: 0
  };

  function getActiveBoardSlide() {
    return CHALKBOARD_SLIDES[hallState.slideIndex % CHALKBOARD_SLIDES.length];
  }

  function triggerBoardRotation(nextIndex) {
    if (hallState.phase !== 'normal') return;
    hallState.phase = 'erasing';
    hallState.phaseProgress = 0;
    hallState.nextSlideIndex = typeof nextIndex === 'number'
      ? nextIndex % CHALKBOARD_SLIDES.length
      : pickNextDifferentSubjectSlide(hallState.slideIndex);
  }

  function pickNextDifferentSubjectSlide(currIdx) {
    const currSub = CHALKBOARD_SLIDES[currIdx % CHALKBOARD_SLIDES.length].subject;
    const candidates = CHALKBOARD_SLIDES
      .map((s, idx) => ({ s, idx }))
      .filter((item) => item.s.subject !== currSub);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || { idx: (currIdx + 1) % CHALKBOARD_SLIDES.length };
    return chosen.idx;
  }

  function initLectureHall(opts) {
    opts = opts || {};
    hallState.canvas = document.getElementById('hall-canvas');
    if (!hallState.canvas) return;
    hallState.ctx = hallState.canvas.getContext('2d');
    hallState.onBoardChange = opts.onBoardChange || null;
    hallState.slideIndex = Math.floor(Math.random() * CHALKBOARD_SLIDES.length);
    hallState.boardSecondsLeft = BOARD_CYCLE_SEC;
    hallState.running = true;
    hallState.lastTs = performance.now();

    if (typeof hallState.onBoardChange === 'function') {
      hallState.onBoardChange(getActiveBoardSlide());
    }

    syncNameLabelsToDOM();
    requestAnimationFrame(hallTick);
  }

  function hallTick(ts) {
    if (!hallState.running) return;
    const dt = Math.min(0.1, (ts - hallState.lastTs) / 1000);
    hallState.lastTs = ts;
    hallState.frame++;

    // Skip rendering completely on mobile or when leaned-in (zero GPU cost!)
    if (window.innerWidth > 860 && hallState.schoolMode && hallState.profInRoom && hallState.ctx && hallState.canvas.width >= 900) {
      updateBoardCycle(dt);
      renderLectureHallFrame();
    }
    requestAnimationFrame(hallTick);
  }

  function updateBoardCycle(dt) {
    const timerEl = document.getElementById('hud-board-timer');
    const statusEl = document.getElementById('hud-prof-status');

    if (hallState.phase === 'normal') {
      hallState.boardSecondsLeft -= dt;
      if (hallState.boardSecondsLeft <= 0) {
        hallState.boardSecondsLeft = 0;
        triggerBoardRotation();
      }
    } else if (hallState.phase === 'erasing') {
      hallState.phaseProgress += dt / 2.2;
      if (Math.random() < 0.7) {
        hallState.dustParticles.push({
          x: 280 + hallState.phaseProgress * 400,
          y: 220 + Math.random() * 100,
          vx: (Math.random() - 0.5) * 1.4,
          vy: 0.4 + Math.random() * 1.2,
          life: 1
        });
      }
      if (hallState.phaseProgress >= 1) {
        hallState.slideIndex = hallState.nextSlideIndex;
        hallState.phase = 'writing';
        hallState.phaseProgress = 0;
        if (typeof hallState.onBoardChange === 'function') {
          hallState.onBoardChange(getActiveBoardSlide());
        }
      }
    } else if (hallState.phase === 'writing') {
      hallState.phaseProgress += dt / 3.2;
      if (Math.random() < 0.45) {
        hallState.dustParticles.push({
          x: 295 + hallState.phaseProgress * 370,
          y: 235 + Math.random() * 80,
          vx: (Math.random() - 0.5) * 0.8,
          vy: 0.6 + Math.random() * 0.9,
          life: 0.9
        });
      }
      if (hallState.phaseProgress >= 1) {
        hallState.phase = 'normal';
        hallState.phaseProgress = 1;
        hallState.boardSecondsLeft = BOARD_CYCLE_SEC;
      }
    }

    for (let i = hallState.dustParticles.length - 1; i >= 0; i--) {
      const p = hallState.dustParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt * 1.4;
      if (p.life <= 0) hallState.dustParticles.splice(i, 1);
    }

    if (timerEl) {
      if (hallState.phase === 'erasing') timerEl.textContent = 'ERASING...';
      else if (hallState.phase === 'writing') timerEl.textContent = 'WRITING...';
      else {
        const mins = Math.floor(hallState.boardSecondsLeft / 60);
        const secs = Math.floor(hallState.boardSecondsLeft % 60);
        timerEl.textContent = `BOARD 0${mins}:${secs < 10 ? '0' : ''}${secs}`;
      }
    }

    if (statusEl) {
      if (hallState.suspicion >= 100) statusEl.textContent = hallState.inClass ? 'COLD CALL!' : 'CONFISCATED!';
      else if (hallState.phase === 'erasing') statusEl.textContent = 'ERASING BOARD';
      else if (hallState.phase === 'writing') statusEl.textContent = 'WRITING NOTES';
      else if (hallState.suspicion >= 70) statusEl.textContent = 'AISLE PATROL';
      else if (hallState.suspicion >= 35) statusEl.textContent = 'SQUINTING';
      else statusEl.textContent = 'LECTURING';
    }
  }

  function renderLectureHallFrame() {
    const ctx = hallState.ctx;
    const W = hallState.canvas.width;   // 960
    const H = hallState.canvas.height;  // 540
    const s = hallState.suspicion;
    const isNight = hallState.dayMode === 'night';

    ctx.clearRect(0, 0, W, H);

    // Optional Phase 6 Nano 3 Full-Scene Background Layer
    const bgImg = isNight ? customArt.hallNight : customArt.hallDay;
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, W, H);
    } else {
      // Warm Wood-Paneled Lecture Hall Walls (Daylight vs Cozy Evening Night)
      const wallGrad = ctx.createLinearGradient(0, 0, 0, H);
      if (isNight) {
        wallGrad.addColorStop(0, '#140e12');
        wallGrad.addColorStop(0.55, '#251814');
        wallGrad.addColorStop(1, '#120c09');
      } else {
        wallGrad.addColorStop(0, '#3d281a');
        wallGrad.addColorStop(0.55, '#593b25');
        wallGrad.addColorStop(1, '#311f13');
      }
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, W, H);

      // Ceiling Wood Beams (visible clearly when panning up with Shift!)
      ctx.fillStyle = isNight ? '#0c0806' : '#291a10';
      ctx.fillRect(0, 0, W, 38);
      for (let x = 0; x < W; x += 120) {
        ctx.fillRect(x, 0, 14, 54);
      }

      // Vertical wainscoting ribs
      ctx.fillStyle = isNight ? 'rgba(0,0,0,0.4)' : 'rgba(20, 12, 7, 0.25)';
      for (let x = 20; x < W; x += 48) {
        ctx.fillRect(x, 54, 4, H * 0.65);
      }

      // --- TALL LECTURE HALL WINDOWS (LEFT & RIGHT FLANKING CHALKBOARD!) ---
      drawLectureWindow(ctx, 42, 62, 168, 268, isNight, hallState.frame);
      drawLectureWindow(ctx, W - 210, 62, 168, 268, isNight, hallState.frame);

      // Hanging Brass Pendant Lamps
      [280, 480, 680].forEach((lx) => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(lx - 2, 34, 4, 44);
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(lx - 18, 76, 36, 12);
        const glow = ctx.createRadialGradient(lx, 96, 8, lx, 155, isNight ? 210 : 140);
        glow.addColorStop(0, isNight ? 'rgba(254, 240, 138, 0.36)' : 'rgba(254, 240, 138, 0.16)');
        glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(lx - 210, 76, 420, 290);
      });

      // Floor Stage
      ctx.fillStyle = isNight ? '#1b110b' : '#332014';
      ctx.fillRect(0, 362, W, H - 362);

      // Lectern / Podium
      ctx.fillStyle = '#4e311d';
      ctx.fillRect(702, 298, 66, 98);
      ctx.fillStyle = '#6a4328';
      ctx.fillRect(694, 290, 82, 12);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(732, 272, 4, 20);
    }

    // --- GREEN SLATE CHALKBOARD (LIVE 5-MINUTE SUBJECT NOTES) ---
    const bx = 266, by = 188, bw = 428, bh = 158;
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(bx - 10, by - 10, bw + 20, bh + 24);
    ctx.fillStyle = '#3b2313';
    ctx.fillRect(bx - 6, by - 6, bw + 12, bh + 12);
    ctx.fillStyle = isNight ? '#173326' : '#1f4232';
    ctx.fillRect(bx, by, bw, bh);

    const slide = getActiveBoardSlide();
    ctx.save();
    ctx.beginPath();
    if (hallState.phase === 'erasing') {
      const clipX = bx + hallState.phaseProgress * bw;
      ctx.rect(clipX, by, bw - (clipX - bx), bh);
    } else if (hallState.phase === 'writing') {
      ctx.rect(bx, by, hallState.phaseProgress * bw, bh);
    } else {
      ctx.rect(bx, by, bw, bh);
    }
    ctx.clip();

    ctx.fillStyle = 'rgba(241, 245, 249, 0.94)';
    ctx.font = 'bold 17px "Silkscreen", monospace';
    ctx.fillText(slide.header, bx + 20, by + 40);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.fillRect(bx + 20, by + 48, bw - 40, 2);

    ctx.font = '15px "DotGothic16", monospace';
    slide.lines.forEach((line, i) => {
      ctx.fillText(`• ${line}`, bx + 22, by + 82 + i * 32);
    });
    ctx.restore();

    if (hallState.phase === 'erasing') {
      const ex = bx + hallState.phaseProgress * (bw - 24);
      const ey = by + 54 + Math.sin(hallState.frame * 0.45) * 32;
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(ex, ey, 22, 36);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(ex + 3, ey + 3, 16, 30);
    }

    ctx.fillStyle = '#6f482b';
    ctx.fillRect(bx - 10, by + bh + 6, bw + 20, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(bx + 44, by + bh + 2, 16, 4);
    ctx.fillRect(bx + 70, by + bh + 2, 12, 4);

    hallState.dustParticles.forEach((p) => {
      ctx.fillStyle = `rgba(248, 250, 252, ${Math.max(0, p.life * 0.75)})`;
      ctx.fillRect(p.x, p.y, 3, 3);
    });

    // --- CUSTOMIZED PROFESSOR SPRITE ---
    let profX = 635;
    let profY = 398;
    let profScale = 2.65;
    let profMood = 'calm';
    let isWriting = false;

    if (hallState.phase === 'erasing' || hallState.phase === 'writing') {
      profX = bx + 44 + hallState.phaseProgress * (bw - 88);
      profY = 392;
      profScale = 2.55;
      isWriting = true;
    } else if (s >= 100) {
      profX = 480;
      profY = 446;
      profScale = 3.75;
      profMood = 'coldcall';
    } else if (s >= 70) {
      profX = 520 + Math.sin(hallState.frame * 0.03) * 95;
      profY = 424;
      profScale = 3.15;
      profMood = 'patrol';
    } else if (s >= 35) {
      profX = 585;
      profY = 406;
      profScale = 2.8;
      profMood = 'squint';
    } else {
      profX = 625 + Math.sin(hallState.frame * 0.015) * 35;
      profY = 398;
      profScale = 2.65;
    }

    drawCharacter(ctx, 'professor', avatarState.professor, profX, profY, profScale, {
      mood: profMood,
      frame: hallState.frame,
      writing: isWriting
    });

    if (s >= 70) {
      ctx.fillStyle = s >= 100 ? '#ef4444' : '#fbbf24';
      ctx.font = 'bold 22px "Silkscreen", monospace';
      ctx.fillText(s >= 100 ? '!!' : '!', profX - 6, profY - 43 * profScale);
    }

    // --- TIERED STUDENT DESK ROWS ---
    drawStudentRow(ctx, 434, W, [95, 225, 345, 615, 745, 865], 0.9, isNight);
    drawStudentRow(ctx, 496, W, [55, 195, 765, 905], 1.18, isNight);
  }

  function drawLectureWindow(ctx, x, y, w, h, isNight, frame) {
    // Outer wood window casing
    ctx.fillStyle = isNight ? '#241710' : '#4a2e1b';
    ctx.fillRect(x - 10, y - 10, w + 20, h + 20);

    // Sky Backdrop (Crisp Spokane blue daylight vs Moonlit starry night!)
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    if (isNight) {
      sky.addColorStop(0, '#070b1a');
      sky.addColorStop(1, '#1e294b');
    } else {
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(0.65, '#bae6fd');
      sky.addColorStop(1, '#fef9c3');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    if (isNight) {
      // Twinkling stars & crescent moon
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(x + w * 0.7, y + 48, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0c132a';
      ctx.beginPath(); ctx.arc(x + w * 0.7 + 7, y + 44, 16, 0, Math.PI * 2); ctx.fill();

      for (let i = 0; i < 14; i++) {
        const sx = x + ((i * 47 + 13) % (w - 16)) + 8;
        const sy = y + ((i * 31 + 19) % (h - 90)) + 10;
        const tw = (Math.sin(frame * 0.05 + i) + 1) * 0.4 + 0.2;
        ctx.fillStyle = `rgba(255, 255, 255, ${tw})`;
        ctx.fillRect(sx, sy, 3, 3);
      }
      // Dark campus evergreen silhouettes
      ctx.fillStyle = '#081814';
      ctx.fillRect(x, y + h - 46, w, 46);
    } else {
      // Drifting sunlit clouds & campus evergreens!
      const cloudShift = (frame * 0.14) % (w + 90);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillRect(x - 60 + cloudShift, y + 44, 64, 18);
      ctx.fillRect(x - 48 + cloudShift, y + 34, 38, 12);

      // Campus evergreen pine treeline at bottom of window
      ctx.fillStyle = '#14532d';
      for (let tx = x - 10; tx < x + w + 10; tx += 36) {
        ctx.beginPath();
        ctx.moveTo(tx + 18, y + h - 72);
        ctx.lineTo(tx, y + h);
        ctx.lineTo(tx + 36, y + h);
        ctx.closePath(); ctx.fill();
      }

      // Warm slanted daylight rays pouring across glass
      ctx.fillStyle = 'rgba(254, 249, 195, 0.16)';
      ctx.beginPath();
      ctx.moveTo(x, y + 20); ctx.lineTo(x + w, y + 88);
      ctx.lineTo(x + w, y + 148); ctx.lineTo(x, y + 80);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Classic Wooden Window Mullion Grid
    ctx.fillStyle = isNight ? '#241710' : '#4a2e1b';
    ctx.fillRect(x + w / 2 - 4, y, 8, h);
    ctx.fillRect(x, y + h * 0.34, w, 7);
    ctx.fillRect(x, y + h * 0.68, w, 7);
    // Window sill
    ctx.fillStyle = isNight ? '#342217' : '#6b4226';
    ctx.fillRect(x - 14, y + h + 4, w + 28, 12);
  }

  function drawStudentRow(ctx, deskY, W, studentXs, sc, isNight) {
    ctx.fillStyle = isNight ? '#362114' : '#52341f';
    ctx.fillRect(0, deskY, 410, 26);
    ctx.fillRect(550, deskY, W - 550, 26);
    ctx.fillStyle = isNight ? '#22140b' : '#382214';
    ctx.fillRect(0, deskY + 22, 410, 8);
    ctx.fillRect(550, deskY + 22, W - 550, 8);

    const shirtCols = ['#1e3a5f', '#3f5a36', '#4c1d95', '#7f1d1d', '#334155', '#78350f'];
    const hairCols = ['#1c1917', '#451a03', '#78350f', '#a16207'];

    studentXs.forEach((sx, idx) => {
      ctx.fillStyle = shirtCols[idx % shirtCols.length];
      ctx.fillRect(sx - 20 * sc, deskY - 22 * sc, 40 * sc, 24 * sc);
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(sx - 10 * sc, deskY - 42 * sc, 20 * sc, 20 * sc);
      ctx.fillStyle = hairCols[idx % hairCols.length];
      ctx.fillRect(sx - 11 * sc, deskY - 44 * sc, 22 * sc, 15 * sc);
      ctx.fillStyle = '#f7eb9c';
      ctx.fillRect(sx - 12 * sc, deskY + 4, 22 * sc, 10);
    });
  }

  /* ========================================================================
     9. BOTTOM "CHALK-LINE SLAM" TIMER & ASPECT-LOCKED INTERMISSIONS
     ======================================================================== */
  function renderBottomTimer(canvas, state) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const progress = Math.max(0, Math.min(1, state.progress ?? 1));
    const turbo = !!state.turbo;
    const slammed = !!state.slammed;
    const isBoss = !!state.isBoss;
    const frame = state.frame || 0;

    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = turbo ? '#2c0b0e' : '#121821';
    ctx.fillRect(0, 0, 78, H);

    let charMood = 'calm';
    if (slammed) charMood = 'slam';
    else if (progress <= 0.25) charMood = 'warn';
    else if (turbo) charMood = 'turbo';

    const charType = isBoss ? 'professor' : 'student';
    const charCfg = isBoss ? avatarState.professor : avatarState.student;
    const jitterX = (progress <= 0.25 && !slammed) ? (Math.random() - 0.5) * 3 : 0;

    drawCharacter(ctx, charType, charCfg, 38 + jitterX, H + 12, 1.05, {
      mood: charMood,
      frame,
      noShadow: true,
      hideProp: true
    });

    ctx.fillStyle = '#6b4226';
    ctx.fillRect(4, H - 12, 70, 12);
    ctx.fillStyle = '#3f2412';
    ctx.fillRect(4, H - 12, 70, 3);

    if (slammed) {
      ctx.strokeStyle = turbo ? '#ef4444' : '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(22, H - 11); ctx.lineTo(36, H - 6); ctx.lineTo(48, H - 11);
      ctx.stroke();
    }

    const railX = 84;
    const railY = 8;
    const railW = Math.max(100, W - 96);
    const railH = Math.max(22, H - 16);

    ctx.fillStyle = turbo ? '#7f1d1d' : '#573a24';
    ctx.fillRect(railX - 3, railY - 3, railW + 6, railH + 6);
    ctx.fillStyle = turbo ? '#281114' : '#1c3b2c';
    ctx.fillRect(railX, railY, railW, railH);

    ['1', '2', '3'].forEach((lbl, idx) => {
      const tx = railX + (idx + 1) * (railW * 0.11);
      const hot = progress <= (idx + 1) * 0.11 + 0.04;
      ctx.fillStyle = hot ? '#ef4444' : 'rgba(255,255,255,0.22)';
      ctx.fillRect(tx, railY + 2, 2, railH - 4);
      ctx.font = 'bold 10px "Silkscreen", monospace';
      ctx.fillText(lbl, tx + 4, railY + 13);
    });

    const tipX = railX + progress * (railW - 14);
    const lineY = railY + railH / 2 + 2;

    ctx.fillStyle = turbo ? 'rgba(248, 113, 113, 0.85)' : 'rgba(241, 245, 249, 0.85)';
    ctx.fillRect(tipX, lineY - 2, (railX + railW - 6) - tipX, 4);

    if (!slammed && progress > 0) {
      const stickLen = 10 + progress * 16;
      const shakeY = (progress < 0.28 || turbo) ? Math.sin(frame * 1.3) * 2.2 : 0;

      ctx.save();
      ctx.translate(tipX, lineY + shakeY);
      ctx.rotate(-0.45);
      ctx.fillStyle = turbo ? '#fca5a5' : '#ffffff';
      ctx.fillRect(0, -stickLen, 6, stickLen);
      ctx.fillStyle = turbo ? '#ef4444' : '#cbd5e1';
      ctx.fillRect(0, -4, 6, 4);
      ctx.restore();

      for (let i = 0; i < (turbo ? 5 : 3); i++) {
        ctx.fillStyle = turbo ? (i % 2 === 0 ? '#ef4444' : '#fbbf24') : '#f8fafc';
        ctx.fillRect(tipX + (Math.random() - 0.5) * 14, lineY + (Math.random() - 0.5) * 14, 2.5, 2.5);
      }
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(railX + 6, railY + 5, 9, 4);
      ctx.fillRect(railX + 18, railY + 18, 9, 4);
    }
  }

  /* ASPECT-LOCKED INTERMISSION RENDERER (FIXES MOBILE STRETCHED CHARACTER!) */
  function renderIntermission(canvas, state) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const kind = state.kind || 'win';
    const turbo = !!state.turbo;
    const t = Math.max(0, Math.min(1, state.t || 0));
    const frame = state.frame || 0;

    // Proportional unit scale off shorter dimension -> ZERO stretching on tall phones!
    const minDim = Math.min(W, H);
    const charScale = Math.max(1.8, Math.min(3.4, minDim / 118));

    if (customArt.intermissionDesk && !turbo) {
      ctx.drawImage(customArt.intermissionDesk, 0, 0, W, H);
    } else {
      if (turbo) ctx.fillStyle = Math.floor(frame / 6) % 2 === 0 ? '#310a0d' : '#1b080a';
      else if (kind === 'boss') ctx.fillStyle = '#1e1030';
      else if (kind === 'speed') ctx.fillStyle = '#291b06';
      else ctx.fillStyle = '#16202e';
      ctx.fillRect(0, 0, W, H);
    }

    // Centered Manila Case Folder scaled cleanly to viewport
    const cardW = Math.min(W - 36, minDim * 1.15);
    const cardH = Math.min(H - 180, minDim * 0.72);
    const fx = (W - cardW) / 2;
    const fy = (H - cardH) / 2 - 8;

    ctx.fillStyle = turbo ? '#451a1d' : '#d6c186';
    ctx.fillRect(fx, fy, cardW, cardH);
    ctx.fillStyle = turbo ? '#290d10' : '#f3e5b5';
    ctx.fillRect(fx + 8, fy + 8, cardW - 16, cardH - 16);

    // Folder tab
    ctx.fillStyle = turbo ? '#991b1b' : '#b89f5d';
    ctx.fillRect(fx + 8, fy - 20, 140, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px "Silkscreen", monospace';
    ctx.fillText(`DOCKET #${String(state.stage || 1).padStart(2, '0')}`, fx + 18, fy - 6);

    ctx.fillStyle = turbo ? '#ef4444' : '#0f172a';
    ctx.fillRect(fx + cardW - 110, fy + 16, 94, 22);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillText(`${(state.speed || 1).toFixed(2)}x SPD`, fx + cardW - 102, fy + 31);

    const floorY = fy + cardH - 24;
    const midX = W / 2;

    if (kind === 'win') {
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + t * 2;
        const rad = 36 + t * (minDim * 0.18);
        ctx.fillStyle = i % 2 === 0 ? '#22c55e' : '#fbbf24';
        ctx.fillRect(midX + Math.cos(ang) * rad, fy + cardH * 0.45 + Math.sin(ang) * rad * 0.5, 6, 6);
      }
      drawCharacter(ctx, 'student', avatarState.student, midX, floorY, charScale, { mood: 'celebrate', frame });
    } else if (kind === 'loss') {
      drawCharacter(ctx, 'student', avatarState.student, fx + cardW * 0.3, floorY, charScale * 0.9, { mood: 'squint', frame });
      // Casebook shield
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(fx + cardW * 0.3 - 24, floorY - 54, 48, 36);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 8px "Silkscreen", monospace';
      ctx.fillText('TORTS', fx + cardW * 0.3 - 17, floorY - 34);

      drawCharacter(ctx, 'professor', avatarState.professor, fx + cardW * 0.72, floorY, charScale * 0.92, { mood: 'coldcall', frame });

      // Ripping Hall Pass ticket fluttering apart
      const split = t * 38;
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(midX - 24 - split, fy + 58 + t * 32, 20, 14);
      ctx.fillRect(midX + 4 + split, fy + 62 + t * 36, 20, 14);
    } else if (kind === 'speed') {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
      for (let i = 0; i < 12; i++) {
        const lx = fx + ((frame * 22 + i * 67) % cardW);
        const ly = fy + 24 + (i * 18) % (cardH - 48);
        ctx.fillRect(lx, ly, 48, 3);
      }
      drawCharacter(ctx, 'student', avatarState.student, midX - 10, floorY, charScale, { mood: 'turbo', frame });
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(midX + 28, floorY - 68 - Math.sin(frame * 0.5) * 6, 14, 24);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(midX + 28, floorY - 60 - Math.sin(frame * 0.5) * 6, 14, 6);
    } else if (kind === 'boss') {
      const doorSlide = Math.max(0, (1 - t * 2.2)) * (cardW * 0.25);
      ctx.fillStyle = '#4a2b16';
      ctx.fillRect(fx + 8, fy + 8, 44 + doorSlide, cardH - 16);
      ctx.fillRect(fx + cardW - 52 - doorSlide, fy + 8, 44 + doorSlide, cardH - 16);

      const spot = ctx.createRadialGradient(midX, fy + cardH * 0.45, 10, midX, fy + cardH * 0.45, minDim * 0.32);
      spot.addColorStop(0, 'rgba(251, 191, 36, 0.4)');
      spot.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(fx + 8, fy + 8, cardW - 16, cardH - 16);

      drawCharacter(ctx, 'professor', avatarState.professor, midX, floorY, charScale * 1.05, { mood: 'coldcall', frame });
    }
  }

  /* ========================================================================
     10. MARGIN DOODLES & ITEM-FIRST + 6-COLOR AVATAR CREATOR UI
     ======================================================================== */
  function renderMarginDoodles(isUnlockedFn) {
    if (typeof isUnlockedFn === 'function') unlockedChecker = isUnlockedFn;
    const container = document.getElementById('notepad-margin-doodles');
    if (container) {
      let html = '';
      Object.values(MARGIN_DOODLES).forEach((d) => {
        if (d.starter || unlockedChecker(d.shopId)) {
          html += `<div class="margin-doodle-item" title="${d.name}">${d.svg}</div>`;
        }
      });
      container.innerHTML = html;
    }

    const mini = document.getElementById('desk-pad-mini-doodle');
    if (mini) {
      mini.innerHTML = unlockedChecker('doodle_rally') ? MARGIN_DOODLES.rally_car.svg : MARGIN_DOODLES.basketball.svg;
    }
  }

  /* Mandatory YUCK! Confirmation Modal for Yankees Black & 49ers Red Jerseys */
  function checkYuckJersey() {
    const s = avatarState.student;
    const top = STUDENT_TOPS[clampIdx(s.top, STUDENT_TOPS.length)];
    const pal = top && top.colors ? top.colors[s.topColor] : null;
    return pal && pal.yuck ? pal.yuck : null;
  }

  function showYuckModal(jerseyName, onConfirm) {
    const modal = document.getElementById('yuck-modal');
    const title = document.getElementById('yuck-title');
    const desc = document.getElementById('yuck-desc');
    const btn = document.getElementById('btn-yuck-confirm');
    if (!modal || !btn) {
      if (onConfirm) onConfirm();
      return;
    }
    title.textContent = `REALLY?! ${jerseyName.toUpperCase()}?!`;
    desc.textContent = `You submitted a ${jerseyName}. You MUST press YUCK! to admit your shame before moving on.`;
    modal.classList.remove('hidden');
    btn.onclick = () => {
      modal.classList.add('hidden');
      if (onConfirm) onConfirm();
    };
  }

  function mountAvatarCreator(container, opts) {
    opts = opts || {};
    if (typeof opts.isUnlocked === 'function') unlockedChecker = opts.isUnlocked;

    container.innerHTML = `
      <div class="ink-grid-2">
        <!-- STUDENT AVATAR COLUMN -->
        <div class="ink-box" id="creator-student-box">
          <h3>STUDENT AVATAR</h3>
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;">
            <input id="input-student-name" class="ink-input" type="text" maxlength="18" value="${escapeAttr(avatarState.student.name)}" placeholder="Your Name" aria-label="Student Avatar Name" />
          </div>
          <div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
            <button type="button" class="ink-btn ${avatarState.student.gender === 'male' ? 'active' : ''}" data-gender="student:male">MALE</button>
            <button type="button" class="ink-btn ${avatarState.student.gender === 'female' ? 'active' : ''}" data-gender="student:female">FEMALE</button>
            <button type="button" class="ink-btn" id="btn-rand-student" style="margin-left:auto;">RANDOM</button>
          </div>
          <div style="display:flex;justify-content:center;margin-bottom:8px;">
            <canvas id="preview-student-canvas" width="150" height="150" style="border:2px solid #1c1917;background:#fef9c3;image-rendering:pixelated;"></canvas>
          </div>
          <div id="student-selectors" style="display:flex;flex-direction:column;gap:5px;"></div>
          <div style="margin-top:10px;display:flex;justify-content:center;">
            <button type="button" class="ink-btn active" id="btn-submit-student" style="width:100%;padding:8px;">SUBMIT / SAVE STUDENT LOOK</button>
          </div>
        </div>

        <!-- PROFESSOR AVATAR COLUMN -->
        <div class="ink-box" id="creator-prof-box">
          <h3>PROFESSOR AVATAR</h3>
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;">
            <input id="input-prof-name" class="ink-input" type="text" maxlength="20" value="${escapeAttr(avatarState.professor.name)}" placeholder="Professor Name" aria-label="Professor Avatar Name" />
          </div>
          <div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
            <button type="button" class="ink-btn ${avatarState.professor.gender === 'male' ? 'active' : ''}" data-gender="professor:male">MALE</button>
            <button type="button" class="ink-btn ${avatarState.professor.gender === 'female' ? 'active' : ''}" data-gender="professor:female">FEMALE</button>
            <button type="button" class="ink-btn" id="btn-rand-prof" style="margin-left:auto;">RANDOM</button>
          </div>
          <div style="display:flex;justify-content:center;margin-bottom:6px;">
            <canvas id="preview-prof-canvas" width="150" height="150" style="border:2px solid #1c1917;background:#fef9c3;image-rendering:pixelated;"></canvas>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:8px;">
            <div style="text-align:center;"><canvas id="mood-calm" width="54" height="54" style="width:100%;border:1.5px solid #1c1917;image-rendering:pixelated;"></canvas><div style="font-family:var(--font-pixel);font-size:7px;">CALM</div></div>
            <div style="text-align:center;"><canvas id="mood-squint" width="54" height="54" style="width:100%;border:1.5px solid #1c1917;image-rendering:pixelated;"></canvas><div style="font-family:var(--font-pixel);font-size:7px;">SQUINT</div></div>
            <div style="text-align:center;"><canvas id="mood-patrol" width="54" height="54" style="width:100%;border:1.5px solid #1c1917;image-rendering:pixelated;"></canvas><div style="font-family:var(--font-pixel);font-size:7px;">PATROL</div></div>
            <div style="text-align:center;"><canvas id="mood-coldcall" width="54" height="54" style="width:100%;border:1.5px solid #1c1917;image-rendering:pixelated;"></canvas><div style="font-family:var(--font-pixel);font-size:7px;">ANGRY</div></div>
          </div>
          <div id="prof-selectors" style="display:flex;flex-direction:column;gap:5px;"></div>
        </div>
      </div>
    `;

    // Custom Name Inputs
    container.querySelector('#input-student-name')?.addEventListener('input', (e) => {
      avatarState.student.name = e.target.value.slice(0, 18) || 'DEWEY';
      saveAvatarState();
    });
    container.querySelector('#input-prof-name')?.addEventListener('input', (e) => {
      avatarState.professor.name = e.target.value.slice(0, 20) || 'PROF. STERLING';
      saveAvatarState();
    });

    // Male / Female toggles
    container.querySelectorAll('[data-gender]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [who, gen] = btn.getAttribute('data-gender').split(':');
        avatarState[who].gender = gen;
        saveAvatarState();
        mountAvatarCreator(container, opts);
      });
    });

    // Submit Student Look (Checks mandatory YUCK! button for Yankees Black or 49ers Red!)
    container.querySelector('#btn-submit-student')?.addEventListener('click', () => {
      saveAvatarState();
      const yuckName = checkYuckJersey();
      if (yuckName) {
        showYuckModal(yuckName, () => {
          document.getElementById('btn-close-notepad')?.click();
        });
      } else {
        document.getElementById('btn-close-notepad')?.click();
      }
    });

    // Randomizers
    container.querySelector('#btn-rand-student')?.addEventListener('click', () => {
      const s = avatarState.student;
      s.skin = randInt(SKIN_TONES.length);
      s.height = randInt(HEIGHT_TIERS.length);
      s.weight = randInt(WEIGHT_TIERS.length);
      s.hair = pickUnlockedIdx(STUDENT_HAIR);
      s.hairColor = HAIR_PALETTES[randInt(HAIR_PALETTES.length)].key;
      s.top = pickUnlockedIdx(STUDENT_TOPS);
      s.topColor = COLORS[randInt(COLORS.length)].key;
      s.pants = randInt(STUDENT_PANTS.length);
      s.pantsColor = COLORS[randInt(COLORS.length)].key;
      s.shoes = randInt(STUDENT_SHOES.length);
      s.shoesColor = COLORS[randInt(COLORS.length)].key;
      s.accessory = pickUnlockedIdx(STUDENT_ACCESSORIES);
      s.accessoryColor = COLORS[randInt(COLORS.length)].key;
      saveAvatarState();
      renderCreatorUI(container);
    });

    container.querySelector('#btn-rand-prof')?.addEventListener('click', () => {
      const p = avatarState.professor;
      p.skin = randInt(SKIN_TONES.length);
      p.height = randInt(HEIGHT_TIERS.length);
      p.weight = randInt(WEIGHT_TIERS.length);
      p.hair = pickUnlockedIdx(PROF_HAIR);
      p.hairColor = HAIR_PALETTES[randInt(HAIR_PALETTES.length)].key;
      p.glasses = randInt(PROF_GLASSES.length);
      p.glassesColor = COLORS[randInt(COLORS.length)].key;
      p.top = randInt(PROF_TOPS.length);
      p.topColor = COLORS[randInt(COLORS.length)].key;
      p.pants = randInt(PROF_PANTS.length);
      p.pantsColor = COLORS[randInt(COLORS.length)].key;
      p.prop = randInt(PROF_PROPS.length);
      p.propColor = COLORS[randInt(COLORS.length)].key;
      saveAvatarState();
      renderCreatorUI(container);
    });

    renderCreatorUI(container);
  }

  function renderCreatorUI(container) {
    const s = avatarState.student;
    const p = avatarState.professor;
    const sTop = STUDENT_TOPS[clampIdx(s.top, STUDENT_TOPS.length)];
    const sPantsLocked = !!sTop.locksPants;
    const pTop = PROF_TOPS[clampIdx(p.top, PROF_TOPS.length)];
    const pPantsLocked = !!pTop.locksPants;

    const sRows = [
      { key: 'skin', label: 'SKIN', list: SKIN_TONES, text: (i) => SKIN_TONES[i].name, swatch: (i) => SKIN_TONES[i].base },
      { key: 'height', label: 'HEIGHT', list: HEIGHT_TIERS, text: (i) => HEIGHT_TIERS[i].name },
      { key: 'weight', label: 'WEIGHT', list: WEIGHT_TIERS, text: (i) => WEIGHT_TIERS[i].name },
      {
        key: 'hair', label: 'HAIR', list: STUDENT_HAIR, colorKey: 'hairColor', colorSet: HAIR_PALETTES,
        text: (i) => STUDENT_HAIR[i].name
      },
      {
        key: 'top', label: 'TOP', list: STUDENT_TOPS, colorKey: 'topColor', colorSet: COLORS,
        text: (i) => {
          const item = STUDENT_TOPS[i];
          const itemName = item.style === 'formal' ? (s.gender === 'female' ? item.femaleName : item.maleName) : item.name;
          const pal = item.colors[s.topColor] || item.colors.black;
          const sub = (item.style === 'formal' && s.gender === 'female' && pal.dressDesc) ? pal.dressDesc : pal.desc;
          return `${itemName} — ${sub}`;
        }
      },
      {
        key: 'pants', label: 'PANTS', list: STUDENT_PANTS, colorKey: 'pantsColor', colorSet: COLORS,
        locked: sPantsLocked,
        lockedMsg: s.gender === 'female' ? 'LOCKED (DRESS EQUIPPED)' : 'LOCKED (SUIT / ROBE)',
        text: (i) => STUDENT_PANTS[i].name
      },
      { key: 'shoes', label: 'SHOES', list: STUDENT_SHOES, colorKey: 'shoesColor', colorSet: COLORS, text: (i) => STUDENT_SHOES[i].name },
      { key: 'accessory', label: 'ACCESS.', list: STUDENT_ACCESSORIES, colorKey: 'accessoryColor', colorSet: COLORS, text: (i) => STUDENT_ACCESSORIES[i].name }
    ];

    const pRows = [
      { key: 'skin', label: 'SKIN', list: SKIN_TONES, text: (i) => SKIN_TONES[i].name, swatch: (i) => SKIN_TONES[i].base },
      { key: 'height', label: 'HEIGHT', list: HEIGHT_TIERS, text: (i) => HEIGHT_TIERS[i].name },
      { key: 'weight', label: 'WEIGHT', list: WEIGHT_TIERS, text: (i) => WEIGHT_TIERS[i].name },
      { key: 'hair', label: 'HAIR', list: PROF_HAIR, colorKey: 'hairColor', colorSet: HAIR_PALETTES, text: (i) => PROF_HAIR[i].name },
      { key: 'glasses', label: 'GLASSES', list: PROF_GLASSES, colorKey: 'glassesColor', colorSet: COLORS, text: (i) => PROF_GLASSES[i].name },
      { key: 'top', label: 'ATTIRE', list: PROF_TOPS, colorKey: 'topColor', colorSet: COLORS, text: (i) => PROF_TOPS[i].name },
      {
        key: 'pants', label: 'BOTTOM', list: PROF_PANTS, colorKey: 'pantsColor', colorSet: COLORS,
        locked: pPantsLocked,
        lockedMsg: 'LOCKED (FULL ROBE / GOWN)',
        text: (i) => PROF_PANTS[i].name
      },
      { key: 'prop', label: 'PROP', list: PROF_PROPS, colorKey: 'propColor', colorSet: COLORS, text: (i) => PROF_PROPS[i].name }
    ];

    buildItemColorRows(container.querySelector('#student-selectors'), 'student', sRows, container);
    buildItemColorRows(container.querySelector('#prof-selectors'), 'professor', pRows, container);
    drawCreatorPreviews(container);
  }

  function buildItemColorRows(targetEl, who, rows, rootContainer) {
    if (!targetEl) return;
    targetEl.innerHTML = '';

    rows.forEach((row) => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-direction:column;gap:2px;';

      const line = document.createElement('div');
      line.style.cssText = 'display:flex;align-items:center;gap:5px;font-family:var(--font-pixel);font-size:8px;';

      const lbl = document.createElement('span');
      lbl.style.cssText = 'width:54px;flex-shrink:0;font-weight:700;';
      lbl.textContent = row.label;

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'ink-btn';
      prevBtn.style.padding = '3px 6px';
      prevBtn.textContent = '◀';
      prevBtn.disabled = !!row.locked;
      prevBtn.onclick = () => stepOption(who, row, -1, rootContainer);

      const idx = clampIdx(avatarState[who][row.key], row.list.length);
      const val = document.createElement('span');
      val.style.cssText = `flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:1.5px solid #1c1917;background:${row.locked ? '#e7e5e4' : '#fffbeb'};padding:3px 5px;display:flex;align-items:center;gap:4px;opacity:${row.locked ? 0.65 : 1};`;

      if (row.swatch && !row.locked) {
        const sw = document.createElement('span');
        sw.style.cssText = `width:10px;height:10px;display:inline-block;border:1px solid #1c1917;background:${row.swatch(idx)};flex-shrink:0;`;
        val.appendChild(sw);
      }

      const txt = document.createElement('span');
      txt.textContent = row.locked ? `🔒 ${row.lockedMsg}` : row.text(idx);
      val.appendChild(txt);

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'ink-btn';
      nextBtn.style.padding = '3px 6px';
      nextBtn.textContent = '▶';
      nextBtn.disabled = !!row.locked;
      nextBtn.onclick = () => stepOption(who, row, 1, rootContainer);

      line.append(lbl, prevBtn, val, nextBtn);
      wrap.appendChild(line);

      // Step 2: 6-Color Swatch Bar directly beneath the clothing item!
      const itemObj = row.list[idx];
      const hideSwatches = row.locked || !row.colorKey || (itemObj && (itemObj.shape === 'none' || itemObj.shape === 'bald' || itemObj.fixedCol || itemObj.shape === 'paper_bag' || itemObj.shape === 'judge_wig'));
      if (!hideSwatches && row.colorSet) {
        const swRow = document.createElement('div');
        swRow.className = 'color-swatch-row';
        row.colorSet.forEach((c) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = `color-dot-btn ${avatarState[who][row.colorKey] === c.key ? 'active' : ''}`;
          dot.style.background = c.hex;
          dot.title = c.label;
          dot.onclick = () => {
            avatarState[who][row.colorKey] = c.key;
            saveAvatarState();
            renderCreatorUI(rootContainer);
          };
          swRow.appendChild(dot);
        });
        wrap.appendChild(swRow);
      }

      targetEl.appendChild(wrap);
    });
  }

  function stepOption(who, row, delta, rootContainer) {
    const len = row.list.length;
    let next = (avatarState[who][row.key] + delta + len) % len;
    let guard = 0;
    while (row.list[next] && row.list[next].shopId && !unlockedChecker(row.list[next].shopId) && guard < len) {
      next = (next + delta + len) % len;
      guard++;
    }
    avatarState[who][row.key] = next;
    saveAvatarState();
    renderCreatorUI(rootContainer);
  }

  function drawCreatorPreviews(container) {
    const sCanvas = container.querySelector('#preview-student-canvas');
    if (sCanvas) {
      const sCtx = sCanvas.getContext('2d');
      sCtx.clearRect(0, 0, sCanvas.width, sCanvas.height);
      drawCharacter(sCtx, 'student', avatarState.student, 75, 138, 2.75, { mood: 'calm' });
    }

    const pCanvas = container.querySelector('#preview-prof-canvas');
    if (pCanvas) {
      const pCtx = pCanvas.getContext('2d');
      pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
      drawCharacter(pCtx, 'professor', avatarState.professor, 75, 138, 2.75, { mood: 'calm' });
    }

    drawPortrait(container.querySelector('#mood-calm'), 'professor', avatarState.professor, 'calm');
    drawPortrait(container.querySelector('#mood-squint'), 'professor', avatarState.professor, 'squint');
    drawPortrait(container.querySelector('#mood-patrol'), 'professor', avatarState.professor, 'patrol');
    drawPortrait(container.querySelector('#mood-coldcall'), 'professor', avatarState.professor, 'coldcall');
  }

  function pickUnlockedIdx(list) {
    const valid = [];
    list.forEach((x, i) => { if (!x.shopId || unlockedChecker(x.shopId)) valid.push(i); });
    return valid[randInt(valid.length)] ?? 0;
  }

  function randInt(max) { return Math.floor(Math.random() * max); }
  function escapeAttr(str) { return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  /* ========================================================================
     PUBLIC API -> window.PixelStudio
     ======================================================================== */
  window.PixelStudio = {
    CHALKBOARD_SLIDES,
    MARGIN_DOODLES,

    getState() { return avatarState; },

    setState(newState) {
      if (!newState) return;
      avatarState = normalizeState(newState);
      saveAvatarState();
    },

    onAvatarChange(cb) { onAvatarChangeCb = cb; },
    setUnlockChecker(fn) { if (typeof fn === 'function') unlockedChecker = fn; },
    syncNames: syncNameLabelsToDOM,
    initLectureHall,

    setHallTelemetry(data) {
      if (!data) return;
      if (typeof data.suspicion === 'number') hallState.suspicion = data.suspicion;
      if (typeof data.glancingUp === 'boolean') hallState.glancingUp = data.glancingUp;
      if (typeof data.inClass === 'boolean') hallState.inClass = data.inClass;
      if (typeof data.dayMode === 'string') hallState.dayMode = data.dayMode;
      if (typeof data.profInRoom === 'boolean') hallState.profInRoom = data.profInRoom;
      if (typeof data.schoolMode === 'boolean') hallState.schoolMode = data.schoolMode;
    },

    getActiveBoardSlide,
    forceNextBoardSlide: triggerBoardRotation,
    drawCharacter,
    drawPortrait,
    renderShopPreview,
    renderBottomTimer,
    renderIntermission,
    renderMarginDoodles,
    mountAvatarCreator
  };
})();
