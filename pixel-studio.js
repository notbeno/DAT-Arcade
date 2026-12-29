/* ==========================================================================
   DEWEY'S ALT-TAB ARCADE — PIXEL STUDIO (pixel-studio.js)
   1. 50-Option Male/Female Student & Professor Creator + Custom Names
   2. First-Person Law School Lecture Hall & 5-Minute Chalkboard Engine
   3. Bottom "Chalk-Line Slam" Rocket Docket Timer Renderer
   4. WarioWare-Style Case-Folder Intermission Cutscene Renderer
   5. Unlockable 0.7-Ink Margin Doodles
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'dewey_alttab_avatars_v1';

  /* ========================================================================
     1. PALETTES & 50-OPTION CATALOGS (STUDENT + PROFESSOR)
     ======================================================================== */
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

  // Helper: combine 10 silhouettes x 5 curated color/style variants = 50 distinct options
  function build50Catalog(silhouettes, variants, shopOverrides) {
    const list = [];
    for (let i = 0; i < 50; i++) {
      const s = silhouettes[i % silhouettes.length];
      const v = variants[Math.floor(i / silhouettes.length) % variants.length];
      const item = {
        idx: i,
        shape: s.shape,
        label: `${v.prefix} ${s.name}`.trim(),
        primary: v.primary,
        secondary: v.secondary,
        shopId: null
      };
      if (shopOverrides && shopOverrides[i]) {
        Object.assign(item, shopOverrides[i]);
      }
      list.push(item);
    }
    return list;
  }

  const HAIR_COLORS = [
    { prefix: 'Jet', primary: '#1e1b18', secondary: '#3b3530' },
    { prefix: 'Espresso', primary: '#472c1c', secondary: '#6b442d' },
    { prefix: 'Chestnut', primary: '#7c4a2a', secondary: '#a4683e' },
    { prefix: 'Golden', primary: '#d9a441', secondary: '#f0c46c' },
    { prefix: 'Silver', primary: '#9ca3af', secondary: '#d1d5db' }
  ];

  const STUDENT_HAIR = build50Catalog(
    [
      { shape: 'messy', name: 'Messy Crop' },
      { shape: 'fade', name: 'Taper Fade' },
      { shape: 'curls', name: 'Curly Top' },
      { shape: 'part', name: 'Side Part' },
      { shape: 'long', name: 'Shoulder Wave' },
      { shape: 'ponytail', name: 'High Pony' },
      { shape: 'bun', name: 'Top Bun' },
      { shape: 'bob', name: 'Layered Bob' },
      { shape: 'locs', name: 'Dreadlocks' },
      { shape: 'spiky', name: 'Spiky Cut' }
    ],
    HAIR_COLORS,
    {
      47: { label: 'Crimson Anime Spikes', shape: 'spiky', primary: '#dc2626', secondary: '#fca5a5', shopId: 'hair_anime' },
      48: { label: 'Neon Teal Wave', shape: 'long', primary: '#14b8a6', secondary: '#99f6e4', shopId: 'hair_teal' },
      49: { label: 'Platinum Super', shape: 'spiky', primary: '#facc15', secondary: '#fef08a', shopId: 'hair_super' }
    }
  );

  const STUDENT_OUTFITS = build50Catalog(
    [
      { shape: 'tee_cargo', name: 'Oversized Tee + Cargo' },
      { shape: 'hoodie', name: 'Pullover Hoodie' },
      { shape: 'crewneck', name: 'Law Crewneck' },
      { shape: 'jersey', name: 'Hoops Jersey' },
      { shape: 'flannel', name: 'Open Flannel' },
      { shape: 'suit', name: 'Hopsack Suit + Tie' },
      { shape: 'bomber', name: 'Varsity Bomber' },
      { shape: 'zip', name: 'Quarter-Zip' },
      { shape: 'track', name: 'Track Jacket' },
      { shape: 'cardigan', name: 'Library Cardigan' }
    ],
    [
      { prefix: 'Charcoal', primary: '#272e3a', secondary: '#57534e' },
      { prefix: 'Navy/Floral', primary: '#1e3a5f', secondary: '#f472b6' },
      { prefix: 'Olive', primary: '#3f5a36', secondary: '#d6c7a1' },
      { prefix: 'WR Blue', primary: '#1d4ed8', secondary: '#eab308' },
      { prefix: 'Crimson', primary: '#991b1b', secondary: '#e2e8f0' }
    ],
    {
      48: { label: 'Champion Ring Fit', shape: 'bomber', primary: '#0f766e', secondary: '#fbbf24', shopId: 'outfit_champ' },
      49: { label: 'Supreme Justice Robe', shape: 'suit', primary: '#111827', secondary: '#f59e0b', shopId: 'outfit_robe' }
    }
  );

  const STUDENT_SHOES = build50Catalog(
    [
      { shape: 'hitop', name: 'Retro Hi-Tops' },
      { shape: 'dunk', name: 'Low Dunks' },
      { shape: 'hoops', name: 'Court Sneakers' },
      { shape: 'runner', name: 'Sprint Runners' },
      { shape: 'loafer', name: 'Dress Loafers' },
      { shape: 'skate', name: 'Canvas Skates' },
      { shape: 'boot', name: 'Work Boots' },
      { shape: 'slide', name: 'Gym Slides' },
      { shape: 'trainer', name: 'Cross Trainers' },
      { shape: 'cleat', name: 'Turf Trainers' }
    ],
    [
      { prefix: 'Lightning', primary: '#facc15', secondary: '#1f2937' },
      { prefix: 'Pine Green', primary: '#15803d', secondary: '#f8fafc' },
      { prefix: 'Biohack', primary: '#0ea5e9', secondary: '#ec4899' },
      { prefix: 'Khaki', primary: '#c2a878', secondary: '#991b1b' },
      { prefix: 'Onyx', primary: '#18181b', secondary: '#94a3b8' }
    ]
  );

  const STUDENT_ACCESSORIES = build50Catalog(
    [
      { shape: 'none', name: 'None' },
      { shape: 'earbuds', name: 'Stealth Earbuds' },
      { shape: 'cap', name: 'Backwards Cap' },
      { shape: 'beanie', name: 'Knit Beanie' },
      { shape: 'shades', name: 'Retro Shades' },
      { shape: 'headphones', name: 'Studio Cans' },
      { shape: 'backpack', name: 'Law Backpack' },
      { shape: 'scarf', name: 'Campus Scarf' },
      { shape: 'chain', name: 'Silver Chain' },
      { shape: 'headband', name: 'Hoops Headband' }
    ],
    [
      { prefix: 'Classic', primary: '#e2e8f0', secondary: '#334155' },
      { prefix: 'Teal', primary: '#2dd4bf', secondary: '#0f766e' },
      { prefix: 'Gold', primary: '#fbbf24', secondary: '#92400e' },
      { prefix: 'Crimson', primary: '#ef4444', secondary: '#7f1d1d' },
      { prefix: 'Midnight', primary: '#1e293b', secondary: '#64748b' }
    ],
    {
      0: { label: 'None', shape: 'none', primary: 'transparent', secondary: 'transparent', shopId: null },
      46: { label: 'Paper Bag Mask', shape: 'paper_bag', primary: '#b48352', secondary: '#3b2412', shopId: 'paper_bag_mask' },
      47: { label: 'Gold Crown', shape: 'crown', primary: '#fbbf24', secondary: '#ef4444', shopId: 'gold_crown' },
      48: { label: 'Pixel Deal-With-It', shape: 'shades', primary: '#09090b', secondary: '#ffffff', shopId: 'pixel_shades' },
      49: { label: 'Powdered Judge Wig', shape: 'judge_wig', primary: '#f1f5f9', secondary: '#cbd5e1', shopId: 'judge_wig' }
    }
  );

  const PROF_HAIR = build50Catalog(
    [
      { shape: 'fringe', name: 'Bald Fringe' },
      { shape: 'part', name: 'Academic Part' },
      { shape: 'slick', name: 'Slicked Back' },
      { shape: 'bun', name: 'Strict Bun' },
      { shape: 'bob', name: 'Dean Bob' },
      { shape: 'wild', name: 'Einstein Tuft' },
      { shape: 'curls', name: 'Silver Curls' },
      { shape: 'long', name: 'Swept Shoulder' },
      { shape: 'buzz', name: 'Short Crop' },
      { shape: 'bald', name: 'Clean Shaven' }
    ],
    [
      { prefix: 'Silver', primary: '#9ca3af', secondary: '#e5e7eb' },
      { prefix: 'Salt-Pepper', primary: '#52525b', secondary: '#d4d4d8' },
      { prefix: 'Auburn', primary: '#7c2d12', secondary: '#b45309' },
      { prefix: 'Espresso', primary: '#3f2314', secondary: '#6b4226' },
      { prefix: 'Snow White', primary: '#e2e8f0', secondary: '#ffffff' }
    ],
    {
      49: { label: 'Powdered Judge Wig', shape: 'judge_wig', primary: '#f8fafc', secondary: '#cbd5e1', shopId: 'judge_wig' }
    }
  );

  const PROF_GLASSES = build50Catalog(
    [
      { shape: 'none', name: 'No Glasses' },
      { shape: 'wire', name: 'Wire-Rim' },
      { shape: 'horn', name: 'Horn-Rimmed' },
      { shape: 'half', name: 'Half-Moon Readers' },
      { shape: 'round', name: 'Scholar Rounds' },
      { shape: 'square', name: 'Heavy Squares' },
      { shape: 'cat', name: 'Cat-Eye Frames' },
      { shape: 'aviator', name: 'Retro Wire' },
      { shape: 'monocle', name: 'Brass Monocle' },
      { shape: 'tinted', name: 'Amber Tints' }
    ],
    [
      { prefix: 'Black', primary: '#18181b', secondary: '#bae6fd' },
      { prefix: 'Gold', primary: '#ca8a04', secondary: '#e0f2fe' },
      { prefix: 'Tortoise', primary: '#78350f', secondary: '#f0f9ff' },
      { prefix: 'Silver', primary: '#64748b', secondary: '#e0f2fe' },
      { prefix: 'Crimson', primary: '#991b1b', secondary: '#fef2f2' }
    ],
    {
      0: { label: 'No Glasses', shape: 'none', primary: 'transparent', secondary: 'transparent', shopId: null }
    }
  );

  const PROF_OUTFITS = build50Catalog(
    [
      { shape: 'tweed', name: 'Tweed Blazer' },
      { shape: 'suit', name: 'Courtroom Suit' },
      { shape: 'cardigan', name: 'Elbow-Patch Cardigan' },
      { shape: 'vest', name: 'Sweater Vest' },
      { shape: 'robe', name: 'Judicial Robe' },
      { shape: 'turtleneck', name: 'Turtleneck + Jacket' },
      { shape: 'bowtie', name: 'Bowtie Formal' },
      { shape: 'blazer_skirt', name: 'Faculty Blazer' },
      { shape: 'oxford', name: 'Rolled Oxford' },
      { shape: 'pinstripe', name: 'Pinstripe Partner' }
    ],
    [
      { prefix: 'Brown', primary: '#785233', secondary: '#3f2a1d' },
      { prefix: 'Charcoal', primary: '#334155', secondary: '#1e293b' },
      { prefix: 'Navy', primary: '#1e3a5f', secondary: '#991b1b' },
      { prefix: 'Forest', primary: '#1f4e3d', secondary: '#d4a373' },
      { prefix: 'Burgundy', primary: '#6b1d2f', secondary: '#e2e8f0' }
    ]
  );

  const PROF_PROPS = build50Catalog(
    [
      { shape: 'chalk', name: 'Chalk Stick' },
      { shape: 'pointer', name: 'Wood Pointer' },
      { shape: 'casebook', name: 'Giant Casebook' },
      { shape: 'mug', name: 'Coffee Mug' },
      { shape: 'gavel', name: 'Oak Gavel' },
      { shape: 'redpen', name: 'Red Grading Pen' },
      { shape: 'roster', name: 'Cold-Call Roster' },
      { shape: 'laser', name: 'Laser Pointer' },
      { shape: 'briefcase', name: 'Leather Satchel' },
      { shape: 'eraser', name: 'Chalk Eraser' }
    ],
    [
      { prefix: 'Classic', primary: '#e2e8f0', secondary: '#78350f' },
      { prefix: 'Faculty', primary: '#fbbf24', secondary: '#1e293b' },
      { prefix: 'Tenure', primary: '#ef4444', secondary: '#450a0a' },
      { prefix: 'Dean', primary: '#2dd4bf', secondary: '#134e4a' },
      { prefix: 'Supreme', primary: '#a855f7', secondary: '#3b0764' }
    ]
  );

  /* ========================================================================
     2. 7-SUBJECT CHALKBOARD CURRICULUM (5-MINUTE ROTATION + ANTI-CHEAT TAGS)
     Each board slide displays ONE subtopic so coldcall-bank.js can ask about
     a DIFFERENT subtopic inside the SAME subject!
     ======================================================================== */
  const CHALKBOARD_SLIDES = [
    // TORTS
    {
      subject: 'Torts',
      subtopic: 'Proximate Cause',
      header: 'TORTS — PROXIMATE CAUSE',
      lines: ['Palsgraf v. L.I.R.R. (Foreseeable Plaintiff)', 'Cardozo Zone of Danger vs. Andrews View']
    },
    {
      subject: 'Torts',
      subtopic: 'Intentional Torts',
      header: 'TORTS — INTENTIONAL TORTS',
      lines: ['Battery: Harmful or Offensive Contact', 'Transferred Intent Across Classic Torts']
    },
    // CONTRACTS
    {
      subject: 'Contracts',
      subtopic: 'Offer & Acceptance',
      header: 'CONTRACTS — FORMATION',
      lines: ['Mailbox Rule: Effective on Dispatch', 'UCC 2-207 Battle of the Forms']
    },
    {
      subject: 'Contracts',
      subtopic: 'Remedies & Breach',
      header: 'CONTRACTS — REMEDIES',
      lines: ['Expectation Damages (Benefit of Bargain)', 'Hadley v. Baxendale Foreseeability Cap']
    },
    // CIVIL PROCEDURE
    {
      subject: 'Civil Procedure',
      subtopic: 'Personal Jurisdiction',
      header: 'CIV PRO — PERSONAL JURIS.',
      lines: ['Int’l Shoe: Minimum Contacts & Fair Play', 'General (At Home) vs. Specific Jurisdiction']
    },
    {
      subject: 'Civil Procedure',
      subtopic: 'Erie Doctrine',
      header: 'CIV PRO — ERIE DOCTRINE',
      lines: ['Diversity: State Substantive / Fed. Procedural', 'Hanna v. Plumer Twin Aims Analysis']
    },
    // CRIMINAL LAW
    {
      subject: 'Criminal Law',
      subtopic: 'Mens Rea',
      header: 'CRIM LAW — MENS REA (MPC)',
      lines: ['Purposely • Knowingly • Recklessly • Negligently', 'Strict Liability: Public Welfare Offenses']
    },
    {
      subject: 'Criminal Law',
      subtopic: 'Homicide Tiers',
      header: 'CRIM LAW — HOMICIDE',
      lines: ['Malice Aforethought & Depraved Heart', 'Adequate Provocation -> Voluntary Manslaughter']
    },
    // PROPERTY
    {
      subject: 'Property',
      subtopic: 'Adverse Possession',
      header: 'PROPERTY — ADVERSE POSS.',
      lines: ['COAH: Continuous, Open, Actual, Hostile', 'Tacking Requires Privity Between Possessors']
    },
    {
      subject: 'Property',
      subtopic: 'Landlord-Tenant',
      header: 'PROPERTY — LEASES',
      lines: ['Implied Warranty of Habitability (Residential)', 'Constructive Eviction: Notice + Vacate']
    },
    // CONSTITUTIONAL LAW
    {
      subject: 'Constitutional Law',
      subtopic: 'Commerce Clause',
      header: 'CON LAW — COMMERCE CLAUSE',
      lines: ['Lopez 3 Channels: Channels, Instrumentalities', 'Substantial Effects on Economic Activity']
    },
    {
      subject: 'Constitutional Law',
      subtopic: 'Equal Protection',
      header: 'CON LAW — EQUAL PROTECTION',
      lines: ['Strict, Intermediate & Rational Basis Tiers', 'Discriminatory Purpose (Washington v. Davis)']
    },
    // EVIDENCE
    {
      subject: 'Evidence',
      subtopic: 'Character & Impeachment',
      header: 'EVIDENCE — CHARACTER & IMP.',
      lines: ['FRE 404(b) MIMIC Non-Propensity Uses', 'FRE 609 Prior Convictions & Dishonesty']
    },
    {
      subject: 'Evidence',
      subtopic: 'Relevance & Policy',
      header: 'EVIDENCE — RELEVANCE',
      lines: ['FRE 401/403 Probative vs. Unfair Prejudice', 'FRE 407 Subsequent Remedial Measures']
    }
  ];

  /* ========================================================================
     3. UNLOCKABLE 0.7 BLACK-INK MARGIN DOODLES
     ======================================================================== */
  const MARGIN_DOODLES = {
    basketball: {
      name: 'Hoops Doodle',
      starter: true,
      svg: `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="#1c1917" stroke-width="1.8"><circle cx="18" cy="18" r="13"/><path d="M5 18h26M18 5v26M9 9c5 4 5 14 0 18M27 9c-5 4-5 14 0 18"/></svg>`
    },
    gavel: {
      name: 'Court Gavel',
      starter: true,
      svg: `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="#1c1917" stroke-width="1.8"><rect x="11" y="6" width="14" height="7" rx="1.5" transform="rotate(-28 18 10)"/><path d="M18 13l9 14M6 30h16" stroke-linecap="round"/></svg>`
    },
    star: {
      name: '5-Star Spark',
      starter: true,
      svg: `<svg viewBox="0 0 36 36" width="30" height="30" fill="none" stroke="#1c1917" stroke-width="1.8"><path d="M18 4l3.8 8.4 9.2 1-6.9 6.2 1.9 9.1L18 24l-8 4.7 1.9-9.1L5 13.4l9.2-1z"/></svg>`
    },
    rally_car: {
      name: 'Blue Rally Coupe',
      shopId: 'doodle_rally',
      svg: `<svg viewBox="0 0 42 26" width="36" height="24" fill="none" stroke="#1c1917" stroke-width="1.7"><path d="M5 17l3-7h14l5 4h9l1 4H5z"/><path d="M4 10l-2-4h6"/><circle cx="12" cy="19" r="3.2" fill="#f7eb9c"/><circle cx="30" cy="19" r="3.2" fill="#f7eb9c"/></svg>`
    },
    paper_bag: {
      name: 'Paper Bag Hero',
      shopId: 'doodle_bag',
      svg: `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="#1c1917" stroke-width="1.8"><path d="M8 7h20v23l-3-2-3 2-4-2-4 2-3-2-3 2z"/><circle cx="14" cy="17" r="2" fill="#1c1917"/><circle cx="22" cy="17" r="2" fill="#1c1917"/></svg>`
    },
    coffee_mug: {
      name: 'Lecture Coffee',
      shopId: 'doodle_coffee',
      svg: `<svg viewBox="0 0 36 36" width="30" height="30" fill="none" stroke="#1c1917" stroke-width="1.8"><rect x="7" y="13" width="16" height="15" rx="2"/><path d="M23 16h4a3 3 0 010 6h-4M11 9c0-2 2-2 2-4M17 9c0-2 2-2 2-4"/></svg>`
    },
    sharpie_pen: {
      name: '0.7 Ink Pen',
      shopId: 'doodle_pen',
      svg: `<svg viewBox="0 0 36 36" width="30" height="30" fill="none" stroke="#1c1917" stroke-width="1.8"><path d="M26 6l4 4-16 16-6 2 2-6z"/><path d="M22 10l4 4"/></svg>`
    }
  };

  /* ========================================================================
     4. STATE & PERSISTENCE
     ======================================================================== */
  const DEFAULT_STATE = {
    student: {
      name: 'DEWEY',
      gender: 'male',
      skin: 2,
      height: 3,
      weight: 1,
      hair: 0,
      outfit: 0,
      shoes: 0,
      accessory: 0
    },
    professor: {
      name: 'PROF. STERLING',
      gender: 'male',
      skin: 1,
      height: 2,
      weight: 2,
      hair: 0,
      glasses: 1,
      outfit: 0,
      prop: 3
    }
  };

  let avatarState = loadAvatarState();
  let unlockedChecker = () => true;
  let onAvatarChangeCb = null;

  function loadAvatarState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneSafe(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        student: Object.assign({}, DEFAULT_STATE.student, parsed.student || {}),
        professor: Object.assign({}, DEFAULT_STATE.professor, parsed.professor || {})
      };
    } catch (e) {
      return structuredCloneSafe(DEFAULT_STATE);
    }
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function saveAvatarState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(avatarState));
    } catch (e) {}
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

    const gdocInit = document.getElementById('gdoc-initial');
    if (gdocInit) gdocInit.textContent = (sName[0] || 'D');

    const padSub = document.getElementById('desk-pad-student-tag');
    if (padSub) {
      const lvlMatch = padSub.textContent.match(/LVL\s*\d+/i);
      padSub.textContent = `${sName} • ${lvlMatch ? lvlMatch[0] : 'LVL 1'}`;
    }
  }

  /* ========================================================================
     5. PROCEDURAL 16-BIT PIXEL CHARACTER RENDERER
     ======================================================================== */
  function pxRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawCharacter(ctx, type, cfg, cx, bottomY, scale, opts) {
    opts = opts || {};
    const mood = opts.mood || 'calm'; // calm | squint | patrol | coldcall | celebrate | duck | turbo | slam
    const frame = opts.frame || 0;
    const isProf = type === 'professor';

    const skin = SKIN_TONES[cfg.skin % SKIN_TONES.length] || SKIN_TONES[2];
    const hTier = HEIGHT_TIERS[cfg.height % HEIGHT_TIERS.length] || HEIGHT_TIERS[2];
    const wTier = WEIGHT_TIERS[cfg.weight % WEIGHT_TIERS.length] || WEIGHT_TIERS[2];

    const sx = scale * wTier.scaleX;
    const sy = scale * hTier.scaleY;

    const hair = (isProf ? PROF_HAIR : STUDENT_HAIR)[cfg.hair % 50];
    const outfit = (isProf ? PROF_OUTFITS : STUDENT_OUTFITS)[cfg.outfit % 50];
    const shoes = isProf ? { primary: '#292524', secondary: '#57534e' } : STUDENT_SHOES[cfg.shoes % 50];
    const accessory = isProf ? null : STUDENT_ACCESSORIES[cfg.accessory % 50];
    const glasses = isProf ? PROF_GLASSES[cfg.glasses % 50] : null;
    const prop = isProf ? PROF_PROPS[cfg.prop % 50] : null;

    const bounce = mood === 'celebrate'
      ? -Math.abs(Math.sin(frame * 0.25)) * 7 * scale
      : mood === 'patrol'
        ? Math.sin(frame * 0.16) * 1.6 * scale
        : 0;

    ctx.save();
    ctx.translate(Math.round(cx), Math.round(bottomY + bounce));

    const u = (v) => v * sx;
    const v = (val) => val * sy;
    const isFemale = cfg.gender === 'female';
    const torsoW = isFemale ? 11 : 13;
    const shoulderOffset = isFemale ? 0.5 : 0;

    // Ground shadow
    if (!opts.noShadow) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(0, -1, u(10), v(2.6), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // --- LEGS & SHOES ---
    const pantsColor = isProf ? '#334155' : (outfit.shape === 'suit' ? outfit.primary : '#3f444c');
    const stepL = mood === 'patrol' ? Math.sin(frame * 0.16) * 2 : 0;
    const stepR = -stepL;

    // Left & Right Legs
    pxRect(ctx, u(-5), v(-13 + stepL * 0.3), u(4), v(10), '#0f172a');
    pxRect(ctx, u(-4.5), v(-12.5 + stepL * 0.3), u(3), v(9), pantsColor);
    pxRect(ctx, u(1), v(-13 + stepR * 0.3), u(4), v(10), '#0f172a');
    pxRect(ctx, u(1.5), v(-12.5 + stepR * 0.3), u(3), v(9), pantsColor);

    // Shoes
    pxRect(ctx, u(-5.6), v(-3.5 + stepL * 0.3), u(5.2), v(3.5), '#0f172a');
    pxRect(ctx, u(-5), v(-3 + stepL * 0.3), u(4.2), v(2.2), shoes.primary);
    pxRect(ctx, u(-5), v(-1.2 + stepL * 0.3), u(4.2), v(0.9), shoes.secondary);

    pxRect(ctx, u(0.4), v(-3.5 + stepR * 0.3), u(5.2), v(3.5), '#0f172a');
    pxRect(ctx, u(0.8), v(-3 + stepR * 0.3), u(4.2), v(2.2), shoes.primary);
    pxRect(ctx, u(0.8), v(-1.2 + stepR * 0.3), u(4.2), v(0.9), shoes.secondary);

    // --- TORSO & OUTFIT ---
    pxRect(ctx, u(-torsoW / 2 - 1), v(-26), u(torsoW + 2), v(14), '#0f172a');
    pxRect(ctx, u(-torsoW / 2), v(-25), u(torsoW), v(12), outfit.primary);

    // Outfit details (tie, lapel, stripe, pocket)
    if (outfit.shape === 'suit' || outfit.shape === 'tweed' || outfit.shape === 'bowtie' || outfit.shape === 'pinstripe') {
      pxRect(ctx, u(-2), v(-25), u(4), v(6), '#f8fafc');
      pxRect(ctx, u(-0.8), v(-24), u(1.6), v(8), outfit.secondary);
    } else if (outfit.shape === 'hoodie' || outfit.shape === 'crewneck') {
      pxRect(ctx, u(-3.5), v(-18), u(7), v(3.5), outfit.secondary);
    } else if (outfit.shape === 'jersey') {
      pxRect(ctx, u(-3), v(-22), u(6), v(4.5), outfit.secondary);
    } else {
      pxRect(ctx, u(-3), v(-23), u(6), v(2), outfit.secondary);
    }

    // --- ARMS & HANDS ---
    const raiseArms = mood === 'celebrate' || mood === 'coldcall' || mood === 'warn';
    const slamArms = mood === 'slam';

    if (raiseArms) {
      // Arms raised high!
      pxRect(ctx, u(-torsoW / 2 - 3.5 + shoulderOffset), v(-33), u(3.5), v(10), outfit.primary);
      pxRect(ctx, u(-torsoW / 2 - 3.2 + shoulderOffset), v(-35), u(3), v(2.8), skin.base);
      pxRect(ctx, u(torsoW / 2 - shoulderOffset), v(-33), u(3.5), v(10), outfit.primary);
      pxRect(ctx, u(torsoW / 2 + 0.2 - shoulderOffset), v(-35), u(3), v(2.8), skin.base);
    } else if (slamArms) {
      // Arms thrust forward onto desk
      pxRect(ctx, u(-torsoW / 2 - 3.2), v(-23), u(3.2), v(9), outfit.primary);
      pxRect(ctx, u(torsoW / 2), v(-23), u(3.2), v(9), outfit.primary);
      pxRect(ctx, u(-torsoW / 2 - 4), v(-15), u(4.2), v(3), skin.base);
      pxRect(ctx, u(torsoW / 2 - 0.2), v(-15), u(4.2), v(3), skin.base);
    } else {
      // Resting arms + pointing/writing animation
      const armWave = opts.writing ? Math.sin(frame * 0.35) * 3 : 0;
      pxRect(ctx, u(-torsoW / 2 - 3.2 + shoulderOffset), v(-24), u(3.2), v(10), outfit.primary);
      pxRect(ctx, u(-torsoW / 2 - 3 + shoulderOffset), v(-15), u(2.8), v(2.5), skin.base);

      pxRect(ctx, u(torsoW / 2 - shoulderOffset), v(-24 + armWave * 0.4), u(3.2), v(10), outfit.primary);
      pxRect(ctx, u(torsoW / 2 + 0.2 - shoulderOffset), v(-15 + armWave * 0.4), u(2.8), v(2.5), skin.base);
    }

    // --- PROFESSOR PROP ---
    if (isProf && prop && !opts.hideProp) {
      const px = u(torsoW / 2 + 1.2);
      const py = v(-16);
      if (prop.shape === 'mug') {
        pxRect(ctx, px, py - v(2), u(3.8), v(4.2), '#f8fafc');
        pxRect(ctx, px + u(0.6), py - v(1.5), u(2.5), v(1), '#78350f');
      } else if (prop.shape === 'chalk' || prop.shape === 'redpen' || prop.shape === 'laser') {
        pxRect(ctx, px, py - v(5), u(1.4), v(5.5), prop.shape === 'chalk' ? '#f8fafc' : '#ef4444');
      } else if (prop.shape === 'pointer') {
        pxRect(ctx, px, py - v(11), u(1.2), v(12), '#d97706');
      } else if (prop.shape === 'casebook' || prop.shape === 'roster') {
        pxRect(ctx, px - u(1), py - v(4), u(5.2), v(6.5), '#991b1b');
        pxRect(ctx, px, py - v(3), u(3.2), v(1.2), '#fbbf24');
      } else if (prop.shape === 'gavel') {
        pxRect(ctx, px, py - v(6), u(1.4), v(7), '#78350f');
        pxRect(ctx, px - u(2), py - v(8), u(5.5), v(2.6), '#92400e');
      } else {
        pxRect(ctx, px, py - v(2), u(4.2), v(3.2), prop.primary);
      }
    }

    // --- NECK & HEAD ---
    pxRect(ctx, u(-2), v(-27.5), u(4), v(3), skin.shade);
    pxRect(ctx, u(-6.5), v(-39.5), u(13), v(13), '#0f172a');
    pxRect(ctx, u(-5.5), v(-38.5), u(11), v(11), skin.base);
    pxRect(ctx, u(-5.5), v(-29), u(11), v(1.5), skin.shade);

    // --- FACE EXPRESSIONS ---
    const isBagMask = accessory && accessory.shape === 'paper_bag';

    if (isBagMask) {
      // Iconic Hand-Drawn Brown Paper Bag Mask with Eye Cutouts!
      pxRect(ctx, u(-6.8), v(-41), u(13.6), v(14), '#3b2412');
      pxRect(ctx, u(-6), v(-40), u(12), v(12.2), accessory.primary);
      pxRect(ctx, u(-6), v(-29.5), u(12), v(1.6), '#8b5e34');
      // Eye cutouts
      pxRect(ctx, u(-3.6), v(-35.2), u(2.4), v(2.4), '#09090b');
      pxRect(ctx, u(1.2), v(-35.2), u(2.4), v(2.4), '#09090b');
      if (mood === 'turbo') {
        pxRect(ctx, u(-3), v(-34.5), u(1.2), v(1.2), '#ef4444');
        pxRect(ctx, u(1.8), v(-34.5), u(1.2), v(1.2), '#ef4444');
      }
    } else {
      // Hair Layer
      drawHair(ctx, hair, isFemale, u, v);

      // Eyes & Eyebrows
      const eyeColor = mood === 'turbo' ? '#ef4444' : '#0f172a';
      if (mood === 'squint' || mood === 'patrol') {
        pxRect(ctx, u(-3.6), v(-34), u(2.4), v(1.1), eyeColor);
        pxRect(ctx, u(1.2), v(-34), u(2.4), v(1.1), eyeColor);
        // Angled suspicious brows
        pxRect(ctx, u(-4), v(-36), u(3), v(1), '#1c1917');
        pxRect(ctx, u(1), v(-36), u(3), v(1), '#1c1917');
      } else if (mood === 'coldcall' || mood === 'slam') {
        pxRect(ctx, u(-3.6), v(-34.5), u(2.3), v(2.3), '#ffffff');
        pxRect(ctx, u(1.3), v(-34.5), u(2.3), v(2.3), '#ffffff');
        pxRect(ctx, u(-2.9), v(-33.9), u(1.2), v(1.2), eyeColor);
        pxRect(ctx, u(1.9), v(-33.9), u(1.2), v(1.2), eyeColor);
        // Furrowed brows
        pxRect(ctx, u(-4.2), v(-36.4), u(3.2), v(1.1), '#1c1917');
        pxRect(ctx, u(1), v(-36.4), u(3.2), v(1.1), '#1c1917');
      } else {
        pxRect(ctx, u(-3.4), v(-34.4), u(1.9), v(2.1), eyeColor);
        pxRect(ctx, u(1.5), v(-34.4), u(1.9), v(2.1), eyeColor);
      }

      // Mouth
      if (mood === 'coldcall' || mood === 'slam') {
        pxRect(ctx, u(-2.2), v(-30.8), u(4.4), v(2.2), '#7f1d1d');
        pxRect(ctx, u(-1.5), v(-30.4), u(3), v(0.8), '#ffffff');
      } else if (mood === 'celebrate') {
        pxRect(ctx, u(-2.2), v(-30.5), u(4.4), v(1.6), '#1c1917');
        pxRect(ctx, u(-1.4), v(-30.2), u(2.8), v(0.9), '#ffffff');
      } else if (mood === 'patrol' || mood === 'squint') {
        pxRect(ctx, u(-2), v(-30.2), u(4), v(1), '#1c1917');
      } else {
        pxRect(ctx, u(-1.6), v(-30.3), u(3.2), v(1), '#7c2d12');
      }

      // Professor Glasses
      if (isProf && glasses && glasses.shape !== 'none') {
        pxRect(ctx, u(-4.6), v(-35.2), u(3.8), v(2.8), glasses.primary);
        pxRect(ctx, u(-3.9), v(-34.6), u(2.4), v(1.6), 'rgba(186,230,253,0.45)');
        if (glasses.shape !== 'monocle') {
          pxRect(ctx, u(0.8), v(-35.2), u(3.8), v(2.8), glasses.primary);
          pxRect(ctx, u(1.5), v(-34.6), u(2.4), v(1.6), 'rgba(186,230,253,0.45)');
          pxRect(ctx, u(-0.8), v(-34.2), u(1.6), v(0.8), glasses.primary);
        }
      }

      // Student Accessories
      if (accessory && accessory.shape !== 'none') {
        drawAccessory(ctx, accessory, u, v);
      }
    }

    ctx.restore();
  }

  function drawHair(ctx, hair, isFemale, u, v) {
    if (!hair || hair.shape === 'bald') return;

    if (hair.shape === 'judge_wig') {
      pxRect(ctx, u(-7.2), v(-41.5), u(14.4), v(5.5), '#f8fafc');
      pxRect(ctx, u(-7.5), v(-36), u(3), v(9), '#e2e8f0');
      pxRect(ctx, u(4.5), v(-36), u(3), v(9), '#e2e8f0');
      return;
    }

    // Main top cap
    if (hair.shape === 'fringe') {
      pxRect(ctx, u(-6.5), v(-37.5), u(2.2), v(4.5), hair.primary);
      pxRect(ctx, u(4.3), v(-37.5), u(2.2), v(4.5), hair.primary);
      return;
    }

    pxRect(ctx, u(-6.2), v(-40.5), u(12.4), v(4), hair.primary);
    pxRect(ctx, u(-5), v(-40), u(8), v(1.5), hair.secondary);

    if (hair.shape === 'messy' || hair.shape === 'spiky' || hair.shape === 'wild') {
      pxRect(ctx, u(-5.5), v(-42), u(2.5), v(2), hair.primary);
      pxRect(ctx, u(-1), v(-42.5), u(3), v(2.5), hair.primary);
      pxRect(ctx, u(3.2), v(-41.8), u(2.5), v(2), hair.primary);
    } else if (hair.shape === 'bun') {
      pxRect(ctx, u(-2.5), v(-43.2), u(5), v(3), hair.primary);
    } else if (hair.shape === 'ponytail') {
      pxRect(ctx, u(5), v(-39), u(3), v(8), hair.primary);
    } else if (hair.shape === 'long' || hair.shape === 'bob' || hair.shape === 'locs' || isFemale) {
      const len = hair.shape === 'bob' ? 7 : 11;
      pxRect(ctx, u(-6.8), v(-37.5), u(2.1), v(len), hair.primary);
      pxRect(ctx, u(4.7), v(-37.5), u(2.1), v(len), hair.primary);
    }
  }

  function drawAccessory(ctx, acc, u, v) {
    if (acc.shape === 'cap') {
      pxRect(ctx, u(-6.5), v(-41.2), u(13), v(3.2), acc.primary);
      pxRect(ctx, u(3.5), v(-39.5), u(5), v(1.5), acc.secondary);
    } else if (acc.shape === 'beanie') {
      pxRect(ctx, u(-6.5), v(-42.2), u(13), v(4.2), acc.primary);
      pxRect(ctx, u(-6.5), v(-39), u(13), v(1.4), acc.secondary);
    } else if (acc.shape === 'shades') {
      pxRect(ctx, u(-4.8), v(-35), u(4.2), v(2.4), acc.primary);
      pxRect(ctx, u(0.6), v(-35), u(4.2), v(2.4), acc.primary);
      pxRect(ctx, u(-0.6), v(-34.4), u(1.2), v(0.9), acc.primary);
      pxRect(ctx, u(-4), v(-34.5), u(1.2), v(0.8), acc.secondary);
    } else if (acc.shape === 'headphones') {
      pxRect(ctx, u(-7.2), v(-36), u(2), v(4.8), acc.primary);
      pxRect(ctx, u(5.2), v(-36), u(2), v(4.8), acc.primary);
      pxRect(ctx, u(-6.2), v(-41.5), u(12.4), v(1.2), acc.secondary);
    } else if (acc.shape === 'earbuds') {
      pxRect(ctx, u(-6), v(-33), u(1.2), v(2.4), '#f8fafc');
      pxRect(ctx, u(4.8), v(-33), u(1.2), v(2.4), '#f8fafc');
    } else if (acc.shape === 'crown') {
      pxRect(ctx, u(-5), v(-43), u(10), v(2.8), acc.primary);
      pxRect(ctx, u(-4.5), v(-44.5), u(2), v(2), acc.primary);
      pxRect(ctx, u(-1), v(-45), u(2), v(2.5), acc.primary);
      pxRect(ctx, u(2.5), v(-44.5), u(2), v(2), acc.primary);
      pxRect(ctx, u(-0.8), v(-42.3), u(1.6), v(1.3), acc.secondary);
    } else if (acc.shape === 'headband') {
      pxRect(ctx, u(-6), v(-37.8), u(12), v(1.6), acc.primary);
    } else if (acc.shape === 'chain') {
      pxRect(ctx, u(-2.5), v(-23.5), u(5), v(1.2), acc.primary);
      pxRect(ctx, u(-0.8), v(-22.3), u(1.6), v(1.6), acc.secondary);
    } else if (acc.shape === 'judge_wig') {
      drawHair(ctx, { shape: 'judge_wig' }, false, u, v);
    }
  }

  function drawPortrait(canvas, type, cfg, mood) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Warm classroom portrait backdrop
    ctx.fillStyle = mood === 'coldcall' ? '#450a0a' : '#1e293b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = mood === 'coldcall' ? '#7f1d1d' : '#334155';
    ctx.fillRect(4, 4, w - 8, h - 8);

    // Draw zoomed upper torso + head
    drawCharacter(ctx, type, cfg, w / 2, h * 1.48, (w / 30), { mood, noShadow: true, hideProp: true });
  }

  /* ========================================================================
     6. DESKTOP FIRST-PERSON LECTURE HALL & 5-MINUTE CHALKBOARD ENGINE
     ======================================================================== */
  const BOARD_CYCLE_SEC = 300; // Exact 5-minute chalkboard rotation

  const hallState = {
    canvas: null,
    ctx: null,
    running: false,
    frame: 0,
    suspicion: 0,
    glancingUp: false,
    frontRowExile: false,
    inClass: true,
    slideIndex: 0,
    boardSecondsLeft: BOARD_CYCLE_SEC,
    phase: 'normal', // 'normal' | 'erasing' | 'writing'
    phaseProgress: 0, // 0..1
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

    // Skip expensive canvas draws on mobile where #lecture-hall is display:none
    if (window.innerWidth > 860 && hallState.ctx) {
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
      hallState.phaseProgress += dt / 2.2; // 2.2s animated felt eraser wipe
      if (Math.random() < 0.7) {
        hallState.dustParticles.push({
          x: 318 + hallState.phaseProgress * 324,
          y: 56 + Math.random() * 88,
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
      hallState.phaseProgress += dt / 3.2; // 3.2s animated chalk writing
      if (Math.random() < 0.45) {
        hallState.dustParticles.push({
          x: 330 + hallState.phaseProgress * 290,
          y: 68 + Math.random() * 68,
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

    // Update chalk dust particles
    for (let i = hallState.dustParticles.length - 1; i >= 0; i--) {
      const p = hallState.dustParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt * 1.4;
      if (p.life <= 0) hallState.dustParticles.splice(i, 1);
    }

    if (timerEl) {
      if (hallState.phase === 'erasing') {
        timerEl.textContent = 'ERASING...';
      } else if (hallState.phase === 'writing') {
        timerEl.textContent = 'WRITING...';
      } else {
        const mins = Math.floor(hallState.boardSecondsLeft / 60);
        const secs = Math.floor(hallState.boardSecondsLeft % 60);
        timerEl.textContent = `BOARD 0${mins}:${secs < 10 ? '0' : ''}${secs}`;
      }
    }

    if (statusEl) {
      if (hallState.suspicion >= 100) statusEl.textContent = hallState.inClass ? 'COLD CALL!' : 'BUSTED!';
      else if (hallState.phase === 'erasing') statusEl.textContent = 'ERASING BOARD';
      else if (hallState.phase === 'writing') statusEl.textContent = 'WRITING NOTES';
      else if (hallState.suspicion >= 70) statusEl.textContent = 'AISLE PATROL';
      else if (hallState.suspicion >= 35) statusEl.textContent = 'SQUINTING';
      else statusEl.textContent = 'LECTURING';
    }
  }

  function renderLectureHallFrame() {
    const ctx = hallState.ctx;
    const W = hallState.canvas.width;
    const H = hallState.canvas.height;
    const s = hallState.suspicion;
    const exileZoom = hallState.frontRowExile ? 1.14 : 1.0;

    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (exileZoom !== 1) {
      ctx.translate(W / 2, H * 0.42);
      ctx.scale(exileZoom, exileZoom);
      ctx.translate(-W / 2, -H * 0.42);
    }

    // Warm Wood-Paneled Lecture Hall Walls
    const wallGrad = ctx.createLinearGradient(0, 0, 0, H);
    wallGrad.addColorStop(0, '#2a1b12');
    wallGrad.addColorStop(0.55, '#472e1e');
    wallGrad.addColorStop(1, '#26180f');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, W, H);

    // Vertical wood wainscot ribs
    ctx.fillStyle = 'rgba(20, 12, 7, 0.35)';
    for (let x = 20; x < W; x += 48) {
      ctx.fillRect(x, 0, 4, H * 0.68);
    }

    // Warm overhead lecture lamps
    [220, 480, 740].forEach((lx) => {
      const glow = ctx.createRadialGradient(lx, 12, 8, lx, 60, 165);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.24)');
      glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 170, 0, 340, 220);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(lx - 18, 0, 36, 5);
    });

    // --- GREEN SLATE CHALKBOARD ---
    const bx = 296, by = 22, bw = 368, bh = 148;
    // Wood frame
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(bx - 10, by - 10, bw + 20, bh + 24);
    ctx.fillStyle = '#3b2313';
    ctx.fillRect(bx - 6, by - 6, bw + 12, bh + 12);
    // Green slate
    ctx.fillStyle = '#1f4232';
    ctx.fillRect(bx, by, bw, bh);
    // Subtle chalk smudge sheen
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fillRect(bx + 12, by + 16, bw - 24, bh - 32);

    // Chalkboard text (supports animated erase & write phases)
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

    ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
    ctx.font = 'bold 16px "Silkscreen", monospace';
    ctx.fillText(slide.header, bx + 18, by + 38);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.fillRect(bx + 18, by + 46, bw - 36, 2);

    ctx.font = '14px "DotGothic16", monospace';
    slide.lines.forEach((line, i) => {
      ctx.fillText(`• ${line}`, bx + 20, by + 78 + i * 28);
    });
    ctx.restore();

    // Animated Felt Chalk Eraser sweeping across slate
    if (hallState.phase === 'erasing') {
      const ex = bx + hallState.phaseProgress * (bw - 24);
      const ey = by + 48 + Math.sin(hallState.frame * 0.45) * 32;
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(ex, ey, 22, 36);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(ex + 3, ey + 3, 16, 30);
    }

    // Chalk tray & sticks
    ctx.fillStyle = '#6f482b';
    ctx.fillRect(bx - 10, by + bh + 6, bw + 20, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(bx + 44, by + bh + 2, 16, 4);
    ctx.fillRect(bx + 70, by + bh + 2, 12, 4);

    // Chalk dust particles
    hallState.dustParticles.forEach((p) => {
      ctx.fillStyle = `rgba(248, 250, 252, ${Math.max(0, p.life * 0.75)})`;
      ctx.fillRect(p.x, p.y, 3, 3);
    });

    // --- LECTERN / PODIUM ---
    ctx.fillStyle = '#4e311d';
    ctx.fillRect(692, 152, 64, 96);
    ctx.fillStyle = '#6a4328';
    ctx.fillRect(684, 144, 80, 12);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(722, 126, 4, 20);

    // --- FLOOR STAGE ---
    ctx.fillStyle = '#2d1c12';
    ctx.fillRect(0, 210, W, H - 210);

    // --- CUSTOMIZED PROFESSOR SPRITE (Position & Mood Follow Suspicion / Board Phase) ---
    let profX = 635;
    let profY = 232;
    let profScale = 2.45;
    let profMood = 'calm';
    let isWriting = false;

    if (hallState.phase === 'erasing' || hallState.phase === 'writing') {
      profX = bx + 40 + hallState.phaseProgress * (bw - 80);
      profY = 224;
      profScale = 2.35;
      profMood = 'calm';
      isWriting = true;
    } else if (s >= 100) {
      profX = 480;
      profY = 285;
      profScale = 3.55;
      profMood = 'coldcall';
    } else if (s >= 70) {
      profX = 520 + Math.sin(hallState.frame * 0.03) * 95;
      profY = 258;
      profScale = 2.95;
      profMood = 'patrol';
    } else if (s >= 35) {
      profX = 585;
      profY = 238;
      profScale = 2.6;
      profMood = 'squint';
    } else {
      profX = 625 + Math.sin(hallState.frame * 0.015) * 35;
      profY = 230;
      profScale = 2.45;
      profMood = 'calm';
    }

    drawCharacter(ctx, 'professor', avatarState.professor, profX, profY, profScale, {
      mood: profMood,
      frame: hallState.frame,
      writing: isWriting
    });

    // Suspicion alert icon over professor head
    if (s >= 70) {
      ctx.fillStyle = s >= 100 ? '#ef4444' : '#fbbf24';
      ctx.font = 'bold 20px "Silkscreen", monospace';
      ctx.fillText(s >= 100 ? '!!' : '!', profX - 6, profY - 43 * profScale);
    }

    // --- TIERED STUDENT DESK ROWS (SILHOUETTE CLASSMATES) ---
    drawStudentRow(ctx, 250, W, [95, 225, 345, 615, 745, 865], 0.85);
    drawStudentRow(ctx, 305, W, [55, 195, 765, 905], 1.15);

    ctx.restore();
  }

  function drawStudentRow(ctx, deskY, W, studentXs, sc) {
    // Desk planks (left and right wings with center aisle)
    ctx.fillStyle = '#52341f';
    ctx.fillRect(0, deskY, 410, 26);
    ctx.fillRect(550, deskY, W - 550, 26);
    ctx.fillStyle = '#382214';
    ctx.fillRect(0, deskY + 22, 410, 8);
    ctx.fillRect(550, deskY + 22, W - 550, 8);

    // Back-of-head classmate silhouettes
    const shirtCols = ['#1e3a5f', '#3f5a36', '#4c1d95', '#7f1d1d', '#334155', '#78350f'];
    const hairCols = ['#1c1917', '#451a03', '#78350f', '#a16207'];

    studentXs.forEach((sx, idx) => {
      const shirt = shirtCols[idx % shirtCols.length];
      const hair = hairCols[idx % hairCols.length];
      // Shoulders
      ctx.fillStyle = shirt;
      ctx.fillRect(sx - 20 * sc, deskY - 22 * sc, 40 * sc, 24 * sc);
      // Head
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(sx - 10 * sc, deskY - 42 * sc, 20 * sc, 20 * sc);
      ctx.fillStyle = hair;
      ctx.fillRect(sx - 11 * sc, deskY - 44 * sc, 22 * sc, 15 * sc);
      // Tiny notebook on desk
      ctx.fillStyle = '#f7eb9c';
      ctx.fillRect(sx - 12 * sc, deskY + 4, 22 * sc, 10);
    });
  }

  /* ========================================================================
     7. BOTTOM-ANCHORED "CHALK-LINE SLAM" TIMER (ROCKET DOCKET / TURBO DOCKET)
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

    // Left Zone (0..78): Counsel Table + Reacting Customized Avatar/Professor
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

    // Mini Counsel Table foreground
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(4, H - 12, 70, 12);
    ctx.fillStyle = '#3f2412';
    ctx.fillRect(4, H - 12, 70, 3);

    // Table crack + impact lines on Slam!
    if (slammed) {
      ctx.strokeStyle = turbo ? '#ef4444' : '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(22, H - 11);
      ctx.lineTo(36, H - 6);
      ctx.lineTo(48, H - 11);
      ctx.stroke();
    }

    // Right Zone (80..W-10): Mini Green Chalkboard Rail + Grinding Chalk Stick
    const railX = 84;
    const railY = 8;
    const railW = W - 96;
    const railH = H - 16;

    // Wood border + green slate
    ctx.fillStyle = turbo ? '#7f1d1d' : '#573a24';
    ctx.fillRect(railX - 3, railY - 3, railW + 6, railH + 6);
    ctx.fillStyle = turbo ? '#281114' : '#1c3b2c';
    ctx.fillRect(railX, railY, railW, railH);

    // Urgency 3 - 2 - 1 tick markers on left side of rail
    const tickLabels = ['1', '2', '3'];
    tickLabels.forEach((lbl, idx) => {
      const tx = railX + (idx + 1) * (railW * 0.11);
      const hot = progress <= (idx + 1) * 0.11 + 0.04;
      ctx.fillStyle = hot ? '#ef4444' : 'rgba(255,255,255,0.22)';
      ctx.fillRect(tx, railY + 2, 2, railH - 4);
      ctx.font = 'bold 10px "Silkscreen", monospace';
      ctx.fillText(lbl, tx + 4, railY + 13);
    });

    // Drawn chalk line trailing from right edge to current chalk tip
    const tipX = railX + progress * (railW - 14);
    const lineY = railY + railH / 2 + 2;

    ctx.fillStyle = turbo ? 'rgba(248, 113, 113, 0.85)' : 'rgba(241, 245, 249, 0.85)';
    ctx.fillRect(tipX, lineY - 2, (railX + railW - 6) - tipX, 4);

    if (!slammed && progress > 0) {
      // Grinding chalk stick (visibly wears shorter as progress drops!)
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

      // Dust / Embers flying off grinding tip
      for (let i = 0; i < (turbo ? 5 : 3); i++) {
        ctx.fillStyle = turbo ? (i % 2 === 0 ? '#ef4444' : '#fbbf24') : '#f8fafc';
        ctx.fillRect(
          tipX + (Math.random() - 0.5) * 14,
          lineY + (Math.random() - 0.5) * 14,
          2.5,
          2.5
        );
      }
    } else {
      // Snapped chalk halves bursting on 0!
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(railX + 6, railY + 5, 9, 4);
      ctx.fillRect(railX + 18, railY + 18, 9, 4);
    }
  }

  /* ========================================================================
     8. WARIOWARE-STYLE CASE-FOLDER INTERMISSION CUTSCENES
     ======================================================================== */
  function renderIntermission(canvas, state) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const kind = state.kind || 'win'; // 'win' | 'loss' | 'speed' | 'boss'
    const turbo = !!state.turbo;
    const t = Math.max(0, Math.min(1, state.t || 0));
    const frame = state.frame || 0;

    // Room backdrop
    if (turbo) {
      ctx.fillStyle = Math.floor(frame / 6) % 2 === 0 ? '#310a0d' : '#1b080a';
    } else if (kind === 'boss') {
      ctx.fillStyle = '#1e1030';
    } else if (kind === 'speed') {
      ctx.fillStyle = '#291b06';
    } else {
      ctx.fillStyle = '#16202e';
    }
    ctx.fillRect(0, 0, W, H);

    // Manila Case Folder Frame
    ctx.fillStyle = turbo ? '#451a1d' : '#d6c186';
    ctx.fillRect(34, 34, W - 68, H - 102);
    ctx.fillStyle = turbo ? '#290d10' : '#f3e5b5';
    ctx.fillRect(42, 42, W - 84, H - 118);

    // Top folder tab with stage counter
    ctx.fillStyle = turbo ? '#991b1b' : '#b89f5d';
    ctx.fillRect(42, 16, 150, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px "Silkscreen", monospace';
    ctx.fillText(`DOCKET #${String(state.stage || 1).padStart(2, '0')}`, 54, 31);

    // Stage speed badge
    ctx.fillStyle = turbo ? '#ef4444' : '#0f172a';
    ctx.fillRect(W - 154, 52, 102, 22);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.fillText(`${(state.speed || 1).toFixed(2)}x SPD`, W - 144, 67);

    // Animated Scene per Cutscene Kind
    if (kind === 'win') {
      // Celebratory gold sparkles + jumping student avatar
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + t * 2;
        const rad = 45 + t * 65;
        ctx.fillStyle = i % 2 === 0 ? '#22c55e' : '#fbbf24';
        ctx.fillRect(W / 2 + Math.cos(ang) * rad, 155 + Math.sin(ang) * rad * 0.5, 6, 6);
      }
      drawCharacter(ctx, 'student', avatarState.student, W / 2, 232, 3.1, {
        mood: 'celebrate',
        frame
      });
    } else if (kind === 'loss') {
      // Student ducks behind casebook while professor glares + ripping Hall Pass ticket!
      drawCharacter(ctx, 'student', avatarState.student, W * 0.34, 240, 2.7, {
        mood: 'squint',
        frame
      });
      // Giant red Casebook shield
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(W * 0.34 - 28, 178, 56, 42);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 9px "Silkscreen", monospace';
      ctx.fillText('TORTS', W * 0.34 - 19, 202);

      drawCharacter(ctx, 'professor', avatarState.professor, W * 0.7, 236, 2.8, {
        mood: 'coldcall',
        frame
      });

      // Ripping Hall Pass ticket fluttering apart
      const split = t * 34;
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(W / 2 - 22 - split, 94 + t * 28, 18, 12);
      ctx.fillRect(W / 2 + 4 + split, 98 + t * 34, 18, 12);
    } else if (kind === 'speed') {
      // Horizontal speed lines + hyped student chugging energy drink!
      ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
      for (let i = 0; i < 14; i++) {
        const lx = ((frame * 24 + i * 73) % (W + 100)) - 100;
        const ly = 56 + (i * 15) % 190;
        ctx.fillRect(lx, ly, 70, 3);
      }
      drawCharacter(ctx, 'student', avatarState.student, W / 2 - 14, 234, 3.15, {
        mood: 'turbo',
        frame
      });
      // Energy Can prop
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(W / 2 + 30, 152 - Math.sin(frame * 0.5) * 6, 14, 24);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(W / 2 + 30, 159 - Math.sin(frame * 0.5) * 6, 14, 6);
    } else if (kind === 'boss') {
      // Heavy courtroom doors + spotlight on customized Professor!
      const doorSlide = Math.max(0, (1 - t * 2.2)) * 90;
      ctx.fillStyle = '#4a2b16';
      ctx.fillRect(42, 42, 70 + doorSlide, H - 118);
      ctx.fillRect(W - 112 - doorSlide, 42, 70 + doorSlide, H - 118);

      const spot = ctx.createRadialGradient(W / 2, 155, 10, W / 2, 155, 110);
      spot.addColorStop(0, 'rgba(251, 191, 36, 0.38)');
      spot.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(42, 42, W - 84, H - 118);

      drawCharacter(ctx, 'professor', avatarState.professor, W / 2, 238, 3.3, {
        mood: 'coldcall',
        frame
      });
    }
  }

  /* ========================================================================
     9. RENDER MARGIN DOODLES INTO YELLOW LEGAL NOTEPAD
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
      const showRally = unlockedChecker('doodle_rally');
      mini.innerHTML = showRally ? MARGIN_DOODLES.rally_car.svg : MARGIN_DOODLES.basketball.svg;
    }
  }

  /* ========================================================================
     10. NOTEPAD [ AVATARS ] TAB — FULL DUAL CHARACTER CREATOR UI
     ======================================================================== */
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
          <div style="display:flex;gap:6px;margin-bottom:10px;">
            <button type="button" class="ink-btn ${avatarState.student.gender === 'male' ? 'active' : ''}" data-gender="student:male">MALE</button>
            <button type="button" class="ink-btn ${avatarState.student.gender === 'female' ? 'active' : ''}" data-gender="student:female">FEMALE</button>
            <button type="button" class="ink-btn" id="btn-rand-student" style="margin-left:auto;">RANDOM</button>
          </div>
          <div style="display:flex;justify-content:center;margin-bottom:10px;">
            <canvas id="preview-student-canvas" width="150" height="150" style="border:2px solid #1c1917;background:#fef9c3;image-rendering:pixelated;"></canvas>
          </div>
          <div id="student-selectors" style="display:flex;flex-direction:column;gap:5px;"></div>
        </div>

        <!-- PROFESSOR AVATAR COLUMN -->
        <div class="ink-box" id="creator-prof-box">
          <h3>PROFESSOR AVATAR</h3>
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;">
            <input id="input-prof-name" class="ink-input" type="text" maxlength="20" value="${escapeAttr(avatarState.professor.name)}" placeholder="Professor Name" aria-label="Professor Avatar Name" />
          </div>
          <div style="display:flex;gap:6px;margin-bottom:10px;">
            <button type="button" class="ink-btn ${avatarState.professor.gender === 'male' ? 'active' : ''}" data-gender="professor:male">MALE</button>
            <button type="button" class="ink-btn ${avatarState.professor.gender === 'female' ? 'active' : ''}" data-gender="professor:female">FEMALE</button>
            <button type="button" class="ink-btn" id="btn-rand-prof" style="margin-left:auto;">RANDOM</button>
          </div>
          <div style="display:flex;justify-content:center;margin-bottom:8px;">
            <canvas id="preview-prof-canvas" width="150" height="150" style="border:2px solid #1c1917;background:#fef9c3;image-rendering:pixelated;"></canvas>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:10px;">
            <div style="text-align:center;"><canvas id="mood-calm" width="52" height="52" style="width:100%;border:1.5px solid #1c1917;image-rendering:pixelated;"></canvas><div style="font-family:var(--font-pixel);font-size:7px;">CALM</div></div>
            <div style="text-align:center;"><canvas id="mood-squint" width="52" height="52" style="width:100%;border:1.5px solid #1c1917;image-rendering:pixelated;"></canvas><div style="font-family:var(--font-pixel);font-size:7px;">SQUINT</div></div>
            <div style="text-align:center;"><canvas id="mood-patrol" width="52" height="52" style="width:100%;border:1.5px solid #1c1917;image-rendering:pixelated;"></canvas><div style="font-family:var(--font-pixel);font-size:7px;">PATROL</div></div>
            <div style="text-align:center;"><canvas id="mood-coldcall" width="52" height="52" style="width:100%;border:1.5px solid #1c1917;image-rendering:pixelated;"></canvas><div style="font-family:var(--font-pixel);font-size:7px;">CALL</div></div>
          </div>
          <div id="prof-selectors" style="display:flex;flex-direction:column;gap:5px;"></div>
        </div>
      </div>
    `;

    // Wire editable name inputs
    const sInput = container.querySelector('#input-student-name');
    const pInput = container.querySelector('#input-prof-name');
    if (sInput) {
      sInput.addEventListener('input', () => {
        avatarState.student.name = sInput.value.slice(0, 18) || 'DEWEY';
        saveAvatarState();
      });
    }
    if (pInput) {
      pInput.addEventListener('input', () => {
        avatarState.professor.name = pInput.value.slice(0, 20) || 'PROF. STERLING';
        saveAvatarState();
      });
    }

    // Wire Male / Female toggles
    container.querySelectorAll('[data-gender]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [who, gen] = btn.getAttribute('data-gender').split(':');
        avatarState[who].gender = gen;
        saveAvatarState();
        mountAvatarCreator(container, opts);
      });
    });

    // Randomizers
    container.querySelector('#btn-rand-student')?.addEventListener('click', () => {
      avatarState.student.skin = randInt(SKIN_TONES.length);
      avatarState.student.height = randInt(HEIGHT_TIERS.length);
      avatarState.student.weight = randInt(WEIGHT_TIERS.length);
      avatarState.student.hair = pickUnlockedIndex(STUDENT_HAIR);
      avatarState.student.outfit = pickUnlockedIndex(STUDENT_OUTFITS);
      avatarState.student.shoes = pickUnlockedIndex(STUDENT_SHOES);
      avatarState.student.accessory = pickUnlockedIndex(STUDENT_ACCESSORIES);
      saveAvatarState();
      renderCreatorControlsAndPreviews(container);
    });

    container.querySelector('#btn-rand-prof')?.addEventListener('click', () => {
      avatarState.professor.skin = randInt(SKIN_TONES.length);
      avatarState.professor.height = randInt(HEIGHT_TIERS.length);
      avatarState.professor.weight = randInt(WEIGHT_TIERS.length);
      avatarState.professor.hair = pickUnlockedIndex(PROF_HAIR);
      avatarState.professor.glasses = pickUnlockedIndex(PROF_GLASSES);
      avatarState.professor.outfit = pickUnlockedIndex(PROF_OUTFITS);
      avatarState.professor.prop = pickUnlockedIndex(PROF_PROPS);
      saveAvatarState();
      renderCreatorControlsAndPreviews(container);
    });

    renderCreatorControlsAndPreviews(container);
  }

  function renderCreatorControlsAndPreviews(container) {
    const sRows = [
      { key: 'skin', label: 'SKIN', list: SKIN_TONES, getText: (i) => `${String(i + 1).padStart(2, '0')}/12 ${SKIN_TONES[i].name}`, swatch: (i) => SKIN_TONES[i].base },
      { key: 'height', label: 'HEIGHT', list: HEIGHT_TIERS, getText: (i) => `${i + 1}/5 ${HEIGHT_TIERS[i].name}` },
      { key: 'weight', label: 'WEIGHT', list: WEIGHT_TIERS, getText: (i) => `${i + 1}/5 ${WEIGHT_TIERS[i].name}` },
      { key: 'hair', label: 'HAIR', list: STUDENT_HAIR, getText: (i) => `${String(i + 1).padStart(2, '0')}/50 ${STUDENT_HAIR[i].label}` },
      { key: 'outfit', label: 'OUTFIT', list: STUDENT_OUTFITS, getText: (i) => `${String(i + 1).padStart(2, '0')}/50 ${STUDENT_OUTFITS[i].label}` },
      { key: 'shoes', label: 'SHOES', list: STUDENT_SHOES, getText: (i) => `${String(i + 1).padStart(2, '0')}/50 ${STUDENT_SHOES[i].label}` },
      { key: 'accessory', label: 'ACCESS.', list: STUDENT_ACCESSORIES, getText: (i) => `${String(i + 1).padStart(2, '0')}/50 ${STUDENT_ACCESSORIES[i].label}` }
    ];

    const pRows = [
      { key: 'skin', label: 'SKIN', list: SKIN_TONES, getText: (i) => `${String(i + 1).padStart(2, '0')}/12 ${SKIN_TONES[i].name}`, swatch: (i) => SKIN_TONES[i].base },
      { key: 'height', label: 'HEIGHT', list: HEIGHT_TIERS, getText: (i) => `${i + 1}/5 ${HEIGHT_TIERS[i].name}` },
      { key: 'weight', label: 'WEIGHT', list: WEIGHT_TIERS, getText: (i) => `${i + 1}/5 ${WEIGHT_TIERS[i].name}` },
      { key: 'hair', label: 'HAIR', list: PROF_HAIR, getText: (i) => `${String(i + 1).padStart(2, '0')}/50 ${PROF_HAIR[i].label}` },
      { key: 'glasses', label: 'GLASSES', list: PROF_GLASSES, getText: (i) => `${String(i + 1).padStart(2, '0')}/50 ${PROF_GLASSES[i].label}` },
      { key: 'outfit', label: 'OUTFIT', list: PROF_OUTFITS, getText: (i) => `${String(i + 1).padStart(2, '0')}/50 ${PROF_OUTFITS[i].label}` },
      { key: 'prop', label: 'PROP', list: PROF_PROPS, getText: (i) => `${String(i + 1).padStart(2, '0')}/50 ${PROF_PROPS[i].label}` }
    ];

    buildSelectorList(container.querySelector('#student-selectors'), 'student', sRows, container);
    buildSelectorList(container.querySelector('#prof-selectors'), 'professor', pRows, container);
    drawCreatorPreviews(container);
  }

  function buildSelectorList(targetEl, who, rows, rootContainer) {
    if (!targetEl) return;
    targetEl.innerHTML = '';
    rows.forEach((row) => {
      const idx = avatarState[who][row.key] % row.list.length;
      const item = row.list[idx];
      const locked = item && item.shopId && !unlockedChecker(item.shopId);

      const line = document.createElement('div');
      line.style.cssText = 'display:flex;align-items:center;gap:5px;font-family:var(--font-pixel);font-size:8px;';

      const lbl = document.createElement('span');
      lbl.style.cssText = 'width:56px;flex-shrink:0;font-weight:700;';
      lbl.textContent = row.label;

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'ink-btn';
      prevBtn.style.padding = '3px 6px';
      prevBtn.textContent = '◀';
      prevBtn.onclick = () => stepOption(who, row, -1, rootContainer);

      const val = document.createElement('span');
      val.style.cssText = 'flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:1.5px solid #1c1917;background:#fffbeb;padding:3px 5px;display:flex;align-items:center;gap:4px;';
      if (row.swatch) {
        const sw = document.createElement('span');
        sw.style.cssText = `width:10px;height:10px;display:inline-block;border:1px solid #1c1917;background:${row.swatch(idx)};flex-shrink:0;`;
        val.appendChild(sw);
      }
      const txt = document.createElement('span');
      txt.textContent = locked ? `🔒 ${row.getText(idx)} (SHOP)` : row.getText(idx);
      val.appendChild(txt);

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'ink-btn';
      nextBtn.style.padding = '3px 6px';
      nextBtn.textContent = '▶';
      nextBtn.onclick = () => stepOption(who, row, 1, rootContainer);

      line.append(lbl, prevBtn, val, nextBtn);
      targetEl.appendChild(line);
    });
  }

  function stepOption(who, row, delta, rootContainer) {
    const len = row.list.length;
    let next = (avatarState[who][row.key] + delta + len) % len;
    // Skip locked shop items smoothly
    let guard = 0;
    while (row.list[next] && row.list[next].shopId && !unlockedChecker(row.list[next].shopId) && guard < len) {
      next = (next + delta + len) % len;
      guard++;
    }
    avatarState[who][row.key] = next;
    saveAvatarState();
    renderCreatorControlsAndPreviews(rootContainer);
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

  function pickUnlockedIndex(list) {
    const valid = list.filter((x) => !x.shopId || unlockedChecker(x.shopId));
    const chosen = valid[randInt(valid.length)] || list[0];
    return chosen.idx;
  }

  function randInt(max) {
    return Math.floor(Math.random() * max);
  }

  function escapeAttr(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  /* ========================================================================
     PUBLIC API -> window.PixelStudio
     ======================================================================== */
  window.PixelStudio = {
    CHALKBOARD_SLIDES,
    MARGIN_DOODLES,

    getState() {
      return avatarState;
    },

    setState(newState) {
      if (!newState) return;
      avatarState = {
        student: Object.assign({}, DEFAULT_STATE.student, newState.student || {}),
        professor: Object.assign({}, DEFAULT_STATE.professor, newState.professor || {})
      };
      saveAvatarState();
    },

    onAvatarChange(cb) {
      onAvatarChangeCb = cb;
    },

    setUnlockChecker(fn) {
      if (typeof fn === 'function') unlockedChecker = fn;
    },

    syncNames: syncNameLabelsToDOM,
    initLectureHall,

    setHallTelemetry(data) {
      if (!data) return;
      if (typeof data.suspicion === 'number') hallState.suspicion = data.suspicion;
      if (typeof data.glancingUp === 'boolean') hallState.glancingUp = data.glancingUp;
      if (typeof data.frontRowExile === 'boolean') hallState.frontRowExile = data.frontRowExile;
      if (typeof data.inClass === 'boolean') hallState.inClass = data.inClass;
    },

    getActiveBoardSlide,
    forceNextBoardSlide: triggerBoardRotation,
    drawCharacter,
    drawPortrait,
    renderBottomTimer,
    renderIntermission,
    renderMarginDoodles,
    mountAvatarCreator
  };
})();
