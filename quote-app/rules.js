// ════════════════════════════════════════════════════════════════
// Studio One quote builder: options and rules.
//
// Shared by the browser (builder.js) and the server (lib/quotes/*), so a
// quote is always worked out the same way in both places.
//
// THIS FILE IS PUBLIC. Never put a Maven cost, a margin or a markup in it.
// It holds no prices at all: buildLines() takes a price book, and the
// server hands the browser a retail-only book (GET /quote-app/catalog).
// ════════════════════════════════════════════════════════════════

export const PIECES = {
  wig: { label: 'Full wig', image: 'start-wig', text: 'Full coverage, made to your measurements. The right choice for all-over thinning, medical hair loss, or a complete change.' },
  topper: { label: 'Topper', image: 'start-topper', text: 'Adds coverage at the top or crown and blends into your own hair. Needs healthy hair all the way around the thinning area.' },
}

export const LENGTH_NOTES = {
  7: 'Around the chin', 9: 'Along the neck', 11: 'Just above the shoulders',
  13: 'At the shoulders', 15: 'Just past the shoulders', 17: 'Top of the shoulder blades',
  19: 'Middle of the shoulder blades', 21: 'Mid back', 23: 'Below mid back',
  25: 'Just above the waist', 27: 'At the waist',
}
export const WIG_LENGTHS = [13, 15, 17, 19, 21, 23, 25, 27]
export const LACE_LENGTHS = [13, 15, 17, 19, 21, 23, 25]
export const MONO_LENGTHS = [7, 9, 11, 13, 15, 17, 19, 21]

export const COLLECTIONS = {
  dyed: { label: 'Finished shade', image: 'collection-dyed', text: 'Arrives in the finished color you pick, from solid shades to dimensional blends. This hair cannot be lightened later.' },
  reserve: { label: 'Colored by Cat', image: 'collection-reserve', text: 'Maven Reserve hair that Cat colors here in the salon, for an exact tone or highlights made just for you. Salon color is added to your quote.' },
}

// Maven Mane's own shade names. `plan` marks a Signature Color: the highlight
// and face-framing design is fixed, so those two cards are skipped.
export const SHADES = {
  dyed: [
    { id: 'veronica', label: 'Veronica', text: 'Jet black', family: 'Dark' },
    { id: 'jamie', label: 'Jamie', text: 'Darkest natural brown', family: 'Dark' },
    { id: 'lilly', label: 'Lilly', text: 'Natural brown', family: 'Dark' },
    { id: 'marissa', label: 'Marissa', text: 'Chocolate brown', family: 'Brown' },
    { id: 'bri', label: 'Bri', text: 'Warm medium brown', family: 'Brown' },
    { id: 'sara', label: 'Sara', text: 'Warm light brown', family: 'Brown' },
    { id: 'faith', label: 'Faith', text: 'Neutral light brown', family: 'Brown' },
    { id: 'carie', label: 'Carie', text: 'Reddish brown', family: 'Red' },
    { id: 'cat', label: 'Cat', text: 'Brownish red', family: 'Red' },
    { id: 'taeler', label: 'Taeler', text: 'Violet red', family: 'Red' },
    { id: 'kenna', label: 'Kenna', text: 'Medium strawberry blonde', family: 'Blonde' },
    { id: 'karli', label: 'Karli', text: 'Almond blonde', family: 'Blonde' },
    { id: 'chelsea', label: 'Chelsea', text: 'Honey blonde', family: 'Blonde' },
    { id: 'miranda', label: 'Miranda', text: 'Blonde', family: 'Blonde' },
    { id: 'steph', label: 'Steph', text: 'Blonde', family: 'Blonde' },
    { id: 'ruth', label: 'Ruth', text: 'Ash blonde', family: 'Blonde' },
    { id: 'eileen', label: 'Eileen', text: 'Silver blonde', family: 'Blonde' },
    { id: 'lisa', label: 'Lisa', text: 'Platinum blonde', family: 'Blonde' },
    { id: 'amanda', label: 'Amanda', text: 'Platinum blonde', family: 'Blonde' },
    { id: 'bethanie', label: 'Bethanie', text: 'Brown with neutral highlights', family: 'Blends', plan: true },
    { id: 'dre', label: 'Dre', text: 'Deep brunette blend', family: 'Blends', plan: true },
    { id: 'andrea', label: 'Andrea', text: 'Espresso chestnut blend', family: 'Blends', plan: true },
    { id: 'dom', label: 'Dom', text: 'Rooted caramel balayage', family: 'Blends', plan: true },
    { id: 'sam', label: 'Sam', text: 'Caramel blonde blend', family: 'Blends', plan: true },
    { id: 'kristi', label: 'Kristi', text: 'Soft beige blonde blend', family: 'Blends', plan: true },
    { id: 'sierra', label: 'Sierra', text: 'Brown gray blend', family: 'Blends', plan: true },
  ],
  reserve: ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].map((n) => ({
    id: 'r' + n, label: 'Reserve ' + n,
    text: n === '00' ? 'Never dyed' : Number(n) <= 3 ? 'Dark base' : Number(n) <= 9 ? 'Brown base' : 'Blonde base',
    family: Number(n) <= 3 ? 'Dark' : Number(n) <= 9 ? 'Brown' : 'Blonde',
  })),
}

export const HIGHLIGHTS = {
  solid: { label: 'Solid color', image: 'highlight-solid', text: 'One shade from root to ends.' },
  fine: { label: 'Fine highlights', image: 'highlight-fine', text: 'Thin lighter pieces all through the hair.' },
  balayage: { label: 'Balayage', image: 'highlight-balayage', text: 'Soft brightness through the middle and ends.' },
  rooted: { label: 'Rooted', image: 'highlight-rooted', text: 'A deeper root that melts into lighter lengths.' },
}
export const FRAMING = {
  none: { label: 'No face framing', image: 'framing-none', text: 'The same color all the way around.' },
  soft: { label: 'Soft', image: 'framing-soft', text: 'A few lighter pieces around the face.' },
  bright: { label: 'Bright', image: 'framing-bright', text: 'Bold lighter pieces on both sides of the part.' },
}
export const DENSITY = {
  signature: { label: 'Signature', image: 'density-signature', text: 'Natural, everyday fullness.' },
  enhanced: { label: 'Enhanced', image: 'density-enhanced', text: 'Noticeably fuller through the sides and ends.' },
  luxe: { label: 'Luxe', image: 'density-luxe', text: 'The fullest option.' },
}
export const LAYERS = {
  layered: { label: 'Soft layers', image: 'layers-layered', text: 'Lightly layered for movement.' },
  none: { label: 'No layers', image: 'layers-none', text: 'One even length all the way around, like a lob.' },
}
export const CURLS = {
  straight: { label: 'Straight', image: 'curl-straight', text: 'Smooth, with the most freedom to style it yourself.' },
  'soft-wave': { label: 'Soft wave', image: 'curl-soft-wave', text: 'Loose and subtle, with gentle movement.' },
  'beach-wave': { label: 'Beach wave', image: 'curl-beach-wave', text: 'Relaxed waves with visible texture.' },
  'deep-wave': { label: 'Luxe deep wave', image: 'curl-deep-wave', text: 'Deeper, fuller, more glamorous waves.' },
  'kinky-curly': { label: 'Kinky curly', image: 'curl-kinky-curly', text: 'Tight, highly textured curls with the most volume.' },
}
export const EXTRAS = {
  hairline: { label: 'Extra hairline', image: 'extra-hairline', text: 'Adds 1.5 cm to the lace hairline.', wigOnly: true },
  knots: { label: 'Bleached knots', image: 'extra-knots', text: 'Lightens the tiny knots in the lace so the part looks more like scalp.' },
  silk: { label: 'Silk lining', image: 'extra-silk', text: 'A soft silk layer inside the cap.' },
  silicone: { label: 'Silicone lining', image: 'extra-silicone', text: 'Silicone inside the cap.' },
  box: { label: 'Maven Black Box', image: 'extra-box', text: 'Maven Mane presentation packaging.' },
}

export const CAPS = {
  XS: { label: 'XS', around: '20 to 20.5', front: '12 to 12.5', side: '11 to 11.5' },
  S: { label: 'S', around: '21 to 21.5', front: '13 to 13.5', side: '11.5 to 12' },
  M: { label: 'M', around: '22 to 22.5', front: '14 to 14.5', side: '12.5 to 13' },
  L: { label: 'L', around: '23 to 23.5', front: '15 to 15.5', side: '13 to 13.5' },
  XL: { label: 'XL', around: '24 to 24.5', front: '16 to 16.5', side: '13.5 to 14', note: 'Needs a custom order review with Maven Mane.' },
  unsure: { label: 'Measure me', note: 'Cat measures you at your design appointment.' },
}
/** Cap size from the measurement around the head. Between sizes, go larger. */
export function capFromInches(n) {
  if (!(n > 0)) return null
  if (n <= 20.5) return 'XS'
  if (n <= 21.5) return 'S'
  if (n <= 22.5) return 'M'
  if (n <= 23.5) return 'L'
  return 'XL'
}

export const FIT = {
  stable: { label: 'It is in one area and has stayed about the same', text: 'There is healthy hair all the way around it.' },
  shedding: { label: 'I am shedding now, or it may keep spreading', text: 'This includes hair loss during chemotherapy.' },
  unsure: { label: 'I am not sure', text: 'Cat will look at it with you before anything is ordered.' },
}
export const BASES = {
  'lace-front': { label: 'Lace front', image: 'topper-lace-front', text: 'Starts right at your front hairline. Best when the thinning reaches the front.' },
  'closed-lace': { label: 'Closed lace', image: 'topper-closed-lace', text: 'Sits behind your own front hairline and covers a larger area.' },
  mono: { label: 'Mono', image: 'topper-mono', text: 'A smaller base for the part or crown, behind your own hairline.' },
}
export const LACE_SIZES = ['5x5', '6x6', '7x7', '8x8', '9x9', '10x10']
export const MONO_SIZES = ['3x5', '5x6']

export const SALON = {
  color: { label: 'Salon color', text: 'Custom color by Cat' },
  cut: { label: 'Cut and style', text: 'Cut on you, at the salon' },
  fitting: { label: 'Private fitting', text: 'Fitted to you at the salon' },
}

/** Smallest base that reaches 1 inch past the thinning area on every side. */
export function suggestSize(base, w, l) {
  if (!(w > 0) || !(l > 0)) return null
  const need = [Number(w) + 2, Number(l) + 2].sort((a, b) => a - b)
  return sizesFor(base).find((s) => {
    const have = s.split('x').map(Number).sort((a, b) => a - b)
    return have[0] >= need[0] && have[1] >= need[1]
  }) || 'none'
}

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k)
export const sizesFor = (base) => (base === 'mono' ? MONO_SIZES : LACE_SIZES)
export const lengthsFor = (sel) =>
  sel.piece !== 'topper' ? WIG_LENGTHS : sel.base === 'mono' ? MONO_LENGTHS : LACE_LENGTHS
export const shadeOf = (sel) => (SHADES[sel.collection] || []).find((s) => s.id === sel.shade) || null

/** Mono toppers have their own order form, so Maven's upgrade fees do not apply. */
export const canUpgrade = (sel) => !(sel.piece === 'topper' && sel.base === 'mono')
/** Highlights and face framing: not on a Signature Color, whose design is fixed. */
export const canDesignColor = (sel) => {
  const s = shadeOf(sel)
  if (s && s.plan) return false
  return sel.collection === 'reserve' || canUpgrade(sel)
}
export const extrasFor = (sel) =>
  canUpgrade(sel) ? Object.keys(EXTRAS).filter((k) => !(EXTRAS[k].wigOnly && sel.piece !== 'wig')) : []

/** The cards to show, in order, for what has been picked so far. */
export function stepsFor(sel) {
  const color = ['collection', 'shade']
  if (canDesignColor(sel)) color.push('highlight', 'framing')
  const up = canUpgrade(sel) ? ['density', 'layers', 'curl'] : []
  const extras = canUpgrade(sel) ? ['extras'] : []
  return sel.piece === 'topper'
    ? ['piece', 'fit', 'base', 'size', 'length', ...color, ...up, ...extras]
    : ['piece', 'length', ...color, ...up, 'cap', ...extras]
}

const pick = (o, k, d) => (typeof k === 'string' && has(o, k) ? k : d)
const inches = (v) => { const n = Number(v); return n > 0 && n < 40 ? Math.round(n * 100) / 100 : null }

/** Keep only choices that exist and go together. The server runs this on everything it is sent. */
export function normalize(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}
  const s = { piece: pick(PIECES, r.piece, null) }
  if (!s.piece) return s
  if (s.piece === 'topper') {
    s.fit = pick(FIT, r.fit, null)
    s.base = pick(BASES, r.base, null)
    s.size = s.base && sizesFor(s.base).includes(r.size) ? r.size : null
  } else {
    s.cap = pick(CAPS, r.cap, 'unsure')
    const m = r.measure && typeof r.measure === 'object' ? r.measure : {}
    s.measure = { around: inches(m.around), front: inches(m.front), side: inches(m.side) }
  }
  s.length = lengthsFor(s).includes(Number(r.length)) ? Number(r.length) : null
  s.collection = pick(COLLECTIONS, r.collection, null)
  s.shade = null
  s.shade = shadeOf({ collection: s.collection, shade: r.shade }) ? r.shade : null
  const design = canDesignColor(s), up = canUpgrade(s)
  s.highlight = design ? pick(HIGHLIGHTS, r.highlight, 'solid') : 'solid'
  s.framing = design ? pick(FRAMING, r.framing, 'none') : 'none'
  s.density = up ? pick(DENSITY, r.density, 'signature') : 'signature'
  s.layers = up ? pick(LAYERS, r.layers, 'layered') : 'layered'
  s.curl = up ? pick(CURLS, r.curl, 'straight') : 'straight'
  const ex = Array.isArray(r.extras) ? r.extras : []
  s.extras = extrasFor(s).filter((k) => ex.includes(k))
  s.removed = Array.isArray(r.removed) ? [...new Set(r.removed.filter((k) => typeof k === 'string'))].slice(0, 30) : []
  return s
}

/** The first thing still missing, as a step id, or null when the quote can be priced. */
export function missing(sel) {
  const need = sel.piece === 'topper' ? ['piece', 'base', 'size', 'length', 'collection', 'shade'] : ['piece', 'length', 'collection', 'shade']
  return need.find((k) => !sel[k]) || null
}

export function basePrice(sel, book) {
  if (sel.piece === 'topper') {
    const t = book.topper[sel.base === 'mono' ? 'mono' : 'lace']
    return t?.[sel.collection]?.[sel.size]?.[sel.length] ?? null
  }
  return book.wig?.[sel.collection]?.[sel.length] ?? null
}

/**
 * Every line on the quote. `amount` is null when Cat prices it in person.
 * Lines the guest took off stay in the list with removed: true, so the total
 * leaves them out but the portal still shows what they wanted.
 */
export function buildLines(sel, book) {
  const out = []
  const fee = book.addons[sel.piece] || {}
  const add = (key, label, detail, amount, group) =>
    out.push({ key, label, detail: detail || '', amount: amount ?? null, group, removed: group !== 'piece' && sel.removed.includes(key) })
  const shade = shadeOf(sel)
  const name = sel.piece === 'topper' ? `${BASES[sel.base]?.label || ''} topper, ${String(sel.size || '').replace('x', ' x ')} in base` : 'Full wig'
  add('piece', `${name}, ${sel.length} in`, [COLLECTIONS[sel.collection]?.label, shade && `${shade.label} (${shade.text.toLowerCase()})`].filter(Boolean).join(': '), basePrice(sel, book), 'piece')

  const design = [sel.highlight !== 'solid' && HIGHLIGHTS[sel.highlight].label, sel.framing !== 'none' && `${FRAMING[sel.framing].label} face framing`].filter(Boolean)
  // One Highlight Pattern fee covers highlights and face framing together.
  if (sel.collection === 'dyed' && design.length) add('highlight', 'Highlights and face framing', design.join(', '), fee.highlight, 'upgrade')
  if (sel.density !== 'signature') add('density', `${DENSITY[sel.density].label} density`, '', fee['density-' + sel.density], 'upgrade')
  if (sel.layers === 'none') add('layers', 'No layers', 'One even length', fee.nolayers, 'upgrade')
  if (sel.curl !== 'straight') add('curl', 'Curl pattern', CURLS[sel.curl].label, fee.curl, 'upgrade')
  for (const k of sel.extras) add(k, EXTRAS[k].label, '', fee[k], 'upgrade')

  const salon = book.salon || {}
  if (sel.collection === 'reserve') add('salon-color', SALON.color.label, design.length ? design.join(', ') : SALON.color.text, salon.color, 'salon')
  add('salon-cut', SALON.cut.label, SALON.cut.text, salon.cut, 'salon')
  add('salon-fitting', SALON.fitting.label, SALON.fitting.text, salon.fitting, 'salon')
  return out
}

export const totalOf = (lines) => lines.reduce((t, l) => (l.removed || l.amount == null ? t : t + l.amount), 0)
export const money = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })
