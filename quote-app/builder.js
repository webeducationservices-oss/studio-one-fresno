// Studio One quote builder: one card per choice, with a running total.
//
// mode 'guest'  studioonefresno.com/wig-quote. The last step asks for contact
//               details, hides every price and emails the quote.
// mode 'staff'  the admin portal, used by Cat with a guest beside her. Adds
//               notes, suggestions, her own service prices, and saving.
//
// The price book is passed in and holds retail only. The server works the
// price out again from the choices, so nothing here can set a price.
import * as R from './rules.js'

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const DEFAULTS = { highlight: 'solid', framing: 'none', density: 'signature', layers: 'layered', curl: 'straight', cap: 'unsure', extras: [], removed: [], measure: {} }
/** Choosing again on a card puts back a line that was taken off. */
const LINE_OF = { highlight: 'highlight', framing: 'highlight', density: 'density', layers: 'layers', curl: 'curl' }

const TITLES = {
  piece: ['What are you looking for?', 'Pick the one that sounds closest. You can change it at any time.'],
  fit: ['How is your hair loss behaving?', 'A topper needs healthy hair all the way around it to hold on to.'],
  base: ['Where do you need coverage?', 'The outlined area is where the topper sits.'],
  size: ['How big is the area?', 'The base should reach at least 1 inch past the thinning area on every side. Between sizes, go larger.'],
  length: ['How long would you like it?', 'Measured from the top of the head. The photos are cut to scale on the same person.'],
  collection: ['How should the color be made?', 'Both are real human hair from Maven Mane.'],
  shade: ['Pick a shade', 'Screens change color a little, so Cat matches your shade in person with a color ring.'],
  highlight: ['Would you like highlights?', 'Pick the look you like best. Cat confirms the exact tones with you.'],
  framing: ['And around the face?', 'Lighter pieces at the front brighten your face.'],
  density: ['How full should it be?', 'Same length and color in every photo. Only the fullness changes.'],
  layers: ['Layers or one length?', ''],
  curl: ['What texture do you want?', 'Any pattern other than straight adds about 5 to 7 business days.'],
  cap: ['Cap size', 'The cap has to fit you exactly, so Cat measures you before anything is ordered.'],
  extras: ['Any finishing touches?', 'All optional. Pick as many as you like, or none.'],
  review: ['Your piece', 'Every item is listed. Take off anything you do not need.'],
  send: ['Where should we send your quote?', 'We will email you the full list with every price, so you can keep it and share it.'],
}

export function mountQuoteBuilder(root, opts) {
  const { mode, book, onSubmit } = opts
  const staff = mode === 'staff'
  const img = (n) => `${opts.images || '/quote-app/img/'}${n}.webp`
  const key = opts.storageKey
  let saved = null
  try { saved = key && JSON.parse(localStorage.getItem(key) || 'null') } catch {}
  const init = opts.initial || {}
  const st = {
    sel: { ...DEFAULTS, ...(init.selections || saved?.sel || {}) },
    salon: { ...(init.salon || {}) },
    contact: { first_name: '', last_name: '', email: '', phone: '', ...(init.contact || {}) },
    suggestions: init.suggestions || '', notes: init.notes || '',
    at: init.selections ? 'review' : saved?.at || 'piece',
    family: '', area: {}, asking: false, busy: false, error: '', done: null,
  }
  if (st.at === 'send') st.at = 'review'
  root.classList.add('qb', staff ? 'qb-staff' : 'qb-guest')

  const priceBook = () => ({ ...book, salon: { ...book.salon, ...Object.fromEntries(Object.entries(st.salon).map(([k, v]) => [k, v === '' || v == null ? null : Number(v)])) } })
  const steps = () => R.stepsFor(st.sel.piece ? st.sel : { piece: 'wig' }).concat(['review'], staff ? [] : ['send'])
  const clean = () => R.normalize(st.sel)
  const lines = () => R.buildLines(clean(), priceBook())
  /** Running total. Before the color is chosen it is a "from" price. */
  function total() {
    const s = clean()
    if (!s.piece || !s.length || (s.piece === 'topper' && (!s.base || !s.size))) return null
    const from = !s.collection
    const ls = R.buildLines({ ...s, collection: s.collection || 'reserve' }, priceBook())
    return ls[0].amount == null ? { ask: true } : { from, n: R.totalOf(ls), open: ls.some((l) => !l.removed && l.amount == null) }
  }
  const fee = (k) => book.addons[st.sel.piece]?.[k]
  const plus = (n) => (n == null ? '' : `+${R.money(n)}`)

  function persist() {
    if (!key) return
    try { localStorage.setItem(key, JSON.stringify({ sel: st.sel, at: st.at })) } catch {}
  }

  // ── Cards ────────────────────────────────────────────────────
  const card = (field, id, o, tag, on, cls = '') => `
    <button type="button" class="qb-card ${cls}${on ? ' is-on' : ''}" data-set="${field}" data-val="${esc(id)}" aria-pressed="${on}">
      ${o.image ? `<span class="qb-pic"><img src="${img(o.image)}" alt="" loading="lazy" width="600" height="804"></span>` : ''}
      <span class="qb-cap"><strong>${esc(o.label)}</strong>${tag ? `<em>${esc(tag)}</em>` : ''}${o.text ? `<span>${esc(o.text)}</span>` : ''}</span>
    </button>`
  const grid = (field, set, tagOf, cls = '') =>
    `<div class="qb-grid ${cls}">${Object.entries(set).map(([id, o]) => card(field, id, o, tagOf ? tagOf(id) : '', st.sel[field] === id)).join('')}</div>`

  const priceOfLength = (l) => {
    const s = clean()
    const at = (c) => R.basePrice({ ...s, length: l, collection: c }, book)
    if (s.collection) return at(s.collection)
    return at('reserve')
  }

  const body = {
    piece: () => grid('piece', R.PIECES, null, 'qb-2'),
    fit: () => `<div class="qb-list">${Object.entries(R.FIT).map(([id, o]) => card('fit', id, o, '', st.sel.fit === id, 'qb-row')).join('')}</div>
      ${st.sel.fit === 'shedding' ? `<div class="qb-note"><p>A full wig is usually the better choice here. A topper needs steady hair around it, and it can stop fitting if the thinning spreads.</p><button type="button" class="qb-btn qb-ghost" data-act="to-wig">Switch to a full wig</button></div>` : ''}`,
    base: () => grid('base', R.BASES, null, 'qb-3'),
    size: () => {
      const pickd = R.suggestSize(st.sel.base, st.area.w, st.area.l)
      return `<div class="qb-measure"><label>Width of the area (in)<input inputmode="decimal" data-area="w" value="${esc(st.area.w || '')}"></label><label>Length of the area (in)<input inputmode="decimal" data-area="l" value="${esc(st.area.l || '')}"></label>
        <p class="qb-hint" data-hint>${sizeHint(pickd)}</p></div>
        <div class="qb-grid qb-sizes">${R.sizesFor(st.sel.base).map((s) => {
          const [w, h] = s.split('x').map(Number), p = R.basePrice({ ...clean(), size: s, length: st.sel.length || R.lengthsFor(st.sel)[0], collection: st.sel.collection || 'reserve' }, book)
          return `<button type="button" class="qb-card${st.sel.size === s ? ' is-on' : ''}" data-set="size" data-val="${s}" aria-pressed="${st.sel.size === s}"><span class="qb-scale"><i style="width:${w * 11}px;height:${h * 11}px"></i></span><span class="qb-cap"><strong>${w} x ${h} in</strong>${p != null ? `<em>From ${R.money(p)}</em>` : ''}</span></button>`
        }).join('')}</div>`
    },
    length: () => `<div class="qb-grid qb-4">${R.lengthsFor(st.sel).map((l) => {
      const p = priceOfLength(l)
      return card('length', l, { label: `${l} inches`, image: `length-${l}`, text: R.LENGTH_NOTES[l] }, p == null ? '' : (st.sel.collection ? '' : 'From ') + R.money(p), Number(st.sel.length) === l)
    }).join('')}</div>`,
    collection: () => grid('collection', R.COLLECTIONS, (id) => {
      const s = clean(), a = R.basePrice({ ...s, collection: id }, book)
      return a == null ? '' : R.money(a) + (id === 'reserve' ? ' plus salon color' : '')
    }, 'qb-2 qb-square'),
    shade: () => {
      const all = R.SHADES[st.sel.collection] || [], fams = [...new Set(all.map((s) => s.family))]
      return `<div class="qb-chips"><button type="button" data-fam="" class="${st.family ? '' : 'is-on'}">All</button>${fams.map((f) => `<button type="button" data-fam="${f}" class="${st.family === f ? 'is-on' : ''}">${f}</button>`).join('')}</div>
        <div class="qb-grid qb-shades">${all.filter((s) => !st.family || s.family === st.family).map((s) => card('shade', s.id, { label: s.label, text: s.text, image: `shade-${s.id}` }, s.plan ? 'Highlights included' : '', st.sel.shade === s.id)).join('')}</div>
        <p class="qb-fine">Shade photos by Maven Mane.</p>`
    },
    highlight: () => grid('highlight', R.HIGHLIGHTS, (id) => (id === 'solid' ? 'Included' : st.sel.collection === 'reserve' ? 'Part of your salon color' : plus(fee('highlight'))), 'qb-4'),
    framing: () => grid('framing', R.FRAMING, (id) => (id === 'none' ? 'Included' : st.sel.collection === 'reserve' ? 'Part of your salon color' : st.sel.highlight !== 'solid' ? 'Included with your highlights' : plus(fee('highlight'))), 'qb-3'),
    density: () => grid('density', R.DENSITY, (id) => (id === 'signature' ? 'Included' : plus(fee('density-' + id))), 'qb-3'),
    layers: () => grid('layers', R.LAYERS, (id) => (id === 'layered' ? 'Included' : plus(fee('nolayers'))), 'qb-2'),
    curl: () => grid('curl', R.CURLS, (id) => (id === 'straight' ? 'Included' : plus(fee('curl'))), 'qb-5'),
    cap: () => {
      const m = st.sel.measure || {}
      const box = (f, i, t, d) => `<label class="qb-tape"><img src="${img(i)}" alt="" loading="lazy" width="600" height="804"><strong>${t}</strong><span>${d}</span><input inputmode="decimal" placeholder="inches" data-measure="${f}" value="${esc(m[f] ?? '')}"></label>`
      return `<div class="qb-caps">${Object.entries(R.CAPS).map(([id, o]) => `<button type="button" class="${st.sel.cap === id ? 'is-on' : ''}" data-set="cap" data-val="${id}" aria-pressed="${st.sel.cap === id}"><strong>${o.label}</strong><span>${o.around ? `${o.around} in around` : esc(o.note)}</span></button>`).join('')}</div>
        ${st.sel.cap === 'XL' ? `<p class="qb-hint">${esc(R.CAPS.XL.note)}</p>` : ''}
        <h3>${staff ? 'Measurements' : 'Have a soft tape measure? Add your numbers.'}</h3>
        <div class="qb-grid qb-3">${box('around', 'measure-around', 'Around', 'Along the hairline, behind the ears, to the nape')}${box('front', 'measure-front', 'Front to back', 'Front hairline over the top to the nape')}${box('side', 'measure-side', 'Side to side', 'Ear to ear over the top')}</div>`
    },
    extras: () => `<div class="qb-grid qb-5">${R.extrasFor(clean()).map((k) => card('extras', k, R.EXTRAS[k], plus(fee(k)), st.sel.extras.includes(k) && !st.sel.removed.includes(k))).join('')}</div>`,
    review: () => {
      const gap = R.missing(clean())
      if (gap) return `<div class="qb-note"><p>There is one more choice to make first.</p><button type="button" class="qb-btn" data-go="${gap}">${esc(TITLES[gap][0])}</button></div>`
      return `<div class="qb-review">${itemList(true)}${staff ? staffForm() : ''}</div>`
    },
    send: () => `<form class="qb-form" data-form novalidate>
        <div class="qb-two"><label>First name<input name="first_name" autocomplete="given-name" required value="${esc(st.contact.first_name)}"></label>
        <label>Last name<input name="last_name" autocomplete="family-name" value="${esc(st.contact.last_name)}"></label></div>
        <label>Email<input name="email" type="email" autocomplete="email" required value="${esc(st.contact.email)}"></label>
        <label>Phone<input name="phone" type="tel" autocomplete="tel" required value="${esc(st.contact.phone)}"></label>
        <label class="qb-hp" aria-hidden="true">Company<input name="company" tabindex="-1" autocomplete="off"></label>
        <button type="submit" class="qb-btn qb-big"${st.busy ? ' disabled' : ''}>${st.busy ? 'Sending' : 'Email my quote'}</button>
        <p class="qb-err" role="alert">${esc(st.error)}</p>
        <p class="qb-fine">Studio One may call or email you about this quote. We do not share your details.</p>
      </form>
      ${st.asking
        ? `<div class="qb-note"><p>Your choices are saved, and your quote is ready to send. Want it in your inbox before you make changes?</p><div class="qb-acts"><button type="button" class="qb-btn" data-act="stay">Yes, email it first</button><button type="button" class="qb-link" data-act="leave">No, take me back</button></div></div>`
        : `<button type="button" class="qb-link" data-act="ask">Go back and change something</button>`}`,
  }

  const sizeHint = (s) => (s === 'none' ? 'That area is larger than this base covers. A larger topper or a full wig would be a better fit.' : s ? `A ${s.replace('x', ' x ')} in base or larger covers that area.` : 'Not sure? Skip this and Cat will measure you.')

  function itemList(big) {
    const ls = lines(), t = R.totalOf(ls), open = ls.some((l) => !l.removed && l.amount == null)
    const ask = ls[0].amount == null
    const row = (l) => {
      const price = l.group === 'salon' && staff
        ? `<span class="qb-money">$<input inputmode="decimal" aria-label="Price for ${esc(l.label)}" data-salon="${l.key.replace('salon-', '')}" value="${esc(st.salon[l.key.replace('salon-', '')] ?? l.amount ?? '')}" placeholder="0"></span>`
        : `<span>${l.amount != null ? R.money(l.amount) : l.group === 'salon' ? 'Priced at your consultation' : 'Cat will confirm'}</span>`
      return `<li class="${l.removed ? 'is-off' : ''}"><div><strong>${esc(l.label)}</strong>${l.detail ? `<small>${esc(l.detail)}</small>` : ''}</div>${price}${l.group === 'piece' ? '<i></i>' : `<button type="button" class="qb-link" data-toggle="${l.key}">${l.removed ? 'Add back' : 'Remove'}</button>`}</li>`
    }
    return `<div class="qb-items${big ? ' qb-items-big' : ''}"><ul>${ls.map(row).join('')}</ul>
      <p class="qb-sum"><strong>Estimated total</strong><b data-total>${ask ? 'Cat will confirm' : R.money(t)}</b></p>
      <p class="qb-fine">${open && !ask ? 'Items without a price are not in the total yet. ' : ''}Sales tax is not included. Cat confirms everything with you before anything is ordered.</p></div>`
  }

  const staffForm = () => `<form class="qb-form" data-form novalidate>
      <h3>Who is this for?</h3>
      <div class="qb-two"><label>First name<input name="first_name" value="${esc(st.contact.first_name)}"></label><label>Last name<input name="last_name" value="${esc(st.contact.last_name)}"></label></div>
      <div class="qb-two"><label>Email<input name="email" type="email" value="${esc(st.contact.email)}"></label><label>Phone<input name="phone" type="tel" value="${esc(st.contact.phone)}"></label></div>
      <label>Your suggestions, printed on the quote<textarea name="suggestions" rows="4">${esc(st.suggestions)}</textarea></label>
      <button type="submit" class="qb-btn qb-big"${st.busy ? ' disabled' : ''}>${st.busy ? 'Saving' : 'Save quote'}</button>
      <p class="qb-err" role="alert">${esc(st.error)}</p>
    </form>`

  // ── Drawing ──────────────────────────────────────────────────
  function render(focus) {
    const list = steps()
    if (!list.includes(st.at)) st.at = list[0]
    if (st.done) return renderDone()
    const i = list.indexOf(st.at), [h, sub] = TITLES[st.at]
    const last = st.at === 'send' || (staff && st.at === 'review')
    root.innerHTML = `
      <div class="qb-top"><div class="qb-prog" role="progressbar" aria-valuemin="1" aria-valuemax="${list.length}" aria-valuenow="${i + 1}" aria-label="Progress"><i style="width:${((i + 1) / list.length) * 100}%"></i></div>
        ${staff ? `<div class="qb-tools"><button type="button" class="qb-link" data-act="notes">Notes${st.notes || st.suggestions ? ' (added)' : ''}</button><a class="qb-link" href="${esc(opts.exitUrl || '/quotes')}">Close</a></div>` : ''}</div>
      <div class="qb-head"><h2 tabindex="-1">${esc(h)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
      <div class="qb-body">${body[st.at]()}</div>
      ${st.at === 'send' ? '' : `<div class="qb-bar"><div class="qb-tot">${totalHtml()}</div><div class="qb-nav">${i > 0 ? '<button type="button" class="qb-btn qb-ghost" data-act="back">Back</button>' : ''}${last ? '' : `<button type="button" class="qb-btn" data-act="next">${st.at === 'review' ? 'Get my quote' : 'Next'}</button>`}</div></div>`}
      <dialog class="qb-dialog" data-items aria-label="Price by item"></dialog>
      ${staff ? `<dialog class="qb-dialog" data-notes aria-label="Notes"><h3>Notes</h3><label>Private notes, never on the quote<textarea rows="5" data-note="notes">${esc(st.notes)}</textarea></label><label>Your suggestions, printed on the quote<textarea rows="5" data-note="suggestions">${esc(st.suggestions)}</textarea></label><button type="button" class="qb-btn" data-act="close">Done</button></dialog>` : ''}`
    sync()
    persist()
    if (focus) {
      root.querySelector('h2').focus({ preventScroll: true })
      const y = root.getBoundingClientRect().top + window.scrollY - (opts.offset || 0)
      window.scrollTo({ top: Math.max(0, y), behavior: 'auto' })
    }
  }

  function totalHtml() {
    const t = total(), full = !R.missing(clean())
    // Topper prices can be held back from the public page: say so up front.
    const held = st.sel.piece === 'topper' && !Object.keys(opts.book.topper.lace).length
    if (!t) return held ? '<span>Cat will confirm your price.</span>' : '<span>Your price appears here once you pick a length.</span>'
    if (t.ask) return `<span>Cat will confirm your price.</span>${full ? '<button type="button" class="qb-link" data-act="items">See every item</button>' : ''}`
    return `<b>${t.from ? 'From ' : ''}${R.money(t.n)}</b>${full ? '<button type="button" class="qb-link" data-act="items">See the price by item</button>' : '<span>Updates as you choose</span>'}`
  }

  /** Next stays off until this card has an answer. */
  function sync() {
    const n = root.querySelector('[data-act="next"]')
    if (n) n.disabled = st.at === 'review' ? !!R.missing(clean()) : ['piece', 'base', 'size', 'length', 'collection', 'shade', 'fit'].includes(st.at) && !st.sel[st.at]
  }
  const refreshBar = () => { const t = root.querySelector('.qb-tot'); if (t) t.innerHTML = totalHtml(); sync(); persist() }

  function renderDone() {
    root.innerHTML = `<div class="qb-head qb-done"><h2 tabindex="-1">${st.done.emailed ? 'Your quote is on its way' : 'We have your quote'}</h2>
      <p>${st.done.emailed ? `We sent it to ${esc(st.contact.email)}. If you do not see it in a few minutes, check your junk folder.` : 'We could not send the email just now, so Cat will send it to you herself.'}</p>
      ${opts.doneHtml || ''}</div>`
    root.querySelector('h2').focus({ preventScroll: true })
    window.scrollTo({ top: Math.max(0, root.getBoundingClientRect().top + window.scrollY - (opts.offset || 0)) })
  }

  function go(to) { st.at = to; st.error = ''; st.asking = false; render(true) }
  function move(d) { const l = steps(), i = l.indexOf(st.at) + d; if (l[i]) go(l[i]) }
  function putBack(k) { st.sel.removed = st.sel.removed.filter((x) => x !== k) }

  function choose(field, val) {
    const s = st.sel
    if (field === 'extras') {
      const on = s.extras.includes(val) && !s.removed.includes(val)
      s.extras = on ? s.extras.filter((x) => x !== val) : [...new Set([...s.extras, val])]
      putBack(val)
    } else {
      s[field] = field === 'length' ? Number(val) : val
      if (LINE_OF[field]) putBack(LINE_OF[field])
      if (field === 'piece' || field === 'base') { if (!R.lengthsFor(s).includes(s.length)) s.length = null }
      if (field === 'base' && !R.sizesFor(val).includes(s.size)) s.size = null
      if (field === 'collection') { s.shade = R.shadeOf(s) ? s.shade : null; st.family = '' }
    }
    // Only the card changes, so the page never jumps while comparing photos.
    if (['fit', 'cap'].includes(field)) return render()
    root.querySelectorAll(`[data-set="${field}"]`).forEach((b) => {
      const on = field === 'extras' ? s.extras.includes(b.dataset.val) : String(s[field]) === b.dataset.val
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on)
    })
    refreshBar()
  }

  function drawItems() { const d = root.querySelector('[data-items]'); d.innerHTML = `<h3>Price by item</h3>${itemList()}<button type="button" class="qb-btn" data-act="close">Done</button>` }

  async function submit(form) {
    if (st.busy) return
    const f = Object.fromEntries(new FormData(form))
    for (const k of ['first_name', 'last_name', 'email', 'phone']) st.contact[k] = String(f[k] || '').trim()
    if (staff) st.suggestions = String(f.suggestions || '')
    const c = st.contact, digits = c.phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '')
    const mail = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(c.email)
    st.error = !c.first_name ? 'Please add a first name.'
      : staff ? (c.email && !mail ? 'That email address does not look right.' : !c.email && digits.length !== 10 ? 'Add an email or a 10-digit phone number so the quote can be saved to them.' : '')
      : !mail ? 'Please check your email address.' : digits.length !== 10 ? 'Please enter a 10-digit phone number.' : ''
    if (st.error) { root.querySelector('.qb-err').textContent = st.error; return }
    st.busy = true
    const b = form.querySelector('[type="submit"]'); b.disabled = true; b.textContent = staff ? 'Saving' : 'Sending'
    let r
    try {
      r = await onSubmit({ selections: clean(), salon: st.salon, contact: c, suggestions: st.suggestions, notes: st.notes, company: f.company || '' })
    } catch { r = { ok: false } }
    st.busy = false
    if (r?.ok) {
      if (key) try { localStorage.removeItem(key) } catch {}
      if (!staff) { st.done = r; renderDone() }
      return
    }
    st.error = r?.error || opts.failText || 'That did not save. Please try again.'
    b.disabled = false; b.textContent = staff ? 'Save quote' : 'Email my quote'
    root.querySelector('.qb-err').textContent = st.error
  }

  // ── Events ───────────────────────────────────────────────────
  const keepForm = () => {
    const f = root.querySelector('[data-form]'); if (!f) return
    for (const [k, v] of new FormData(f)) { if (k in st.contact) st.contact[k] = v; else if (k === 'suggestions') st.suggestions = v }
  }
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) { if (e.target.matches?.('dialog')) e.target.close(); return }
    const d = t.dataset
    if (d.set) return choose(d.set, d.val)
    if (d.go) return go(d.go)
    if ('fam' in d) { st.family = d.fam; return render() }
    if (d.toggle) {
      keepForm()
      st.sel.removed = st.sel.removed.includes(d.toggle) ? st.sel.removed.filter((x) => x !== d.toggle) : [...st.sel.removed, d.toggle]
      const inDialog = t.closest('dialog')
      if (inDialog) { drawItems(); refreshBar() } else render()
      root.querySelector(`${inDialog ? '[data-items] ' : '.qb-body '}[data-toggle="${d.toggle}"]`)?.focus()
      return
    }
    switch (d.act) {
      case 'next': return move(1)
      case 'back': keepForm(); return move(-1)
      case 'items': keepForm(); drawItems(); return root.querySelector('[data-items]').showModal()
      case 'notes': keepForm(); root.querySelector('[data-note="suggestions"]').value = st.suggestions; return root.querySelector('[data-notes]').showModal()
      case 'close': { t.closest('dialog').close(); return }
      case 'to-wig': st.sel.piece = 'wig'; if (!R.lengthsFor(st.sel).includes(st.sel.length)) st.sel.length = null; return go('length')
      case 'ask': keepForm(); st.asking = true; return render()
      case 'stay': st.asking = false; render(); return root.querySelector('[name="first_name"]').focus()
      case 'leave': return go('review')
    }
  })
  // Dialog edits (Esc included) are drawn on the card behind it once it closes.
  root.addEventListener('close', () => { if (!st.done) render() }, true)
  root.addEventListener('input', (e) => {
    const t = e.target, d = t.dataset
    if (d.measure) {
      st.sel.measure = { ...st.sel.measure, [d.measure]: t.value }
      if (d.measure === 'around') {
        const c = Number(t.value) >= 18 && R.capFromInches(Number(t.value))
        if (c) { st.sel.cap = c; root.querySelectorAll('[data-set="cap"]').forEach((b) => { b.classList.toggle('is-on', b.dataset.val === c); b.setAttribute('aria-pressed', b.dataset.val === c) }) }
      }
      return persist()
    }
    if (d.area) { st.area[d.area] = t.value; root.querySelector('[data-hint]').textContent = sizeHint(R.suggestSize(st.sel.base, st.area.w, st.area.l)); return }
    if (d.note) { st[d.note] = t.value; return }
    if (d.salon) {
      const v = t.value.replace(/[^\d.]/g, ''); if (v !== t.value) t.value = v
      st.salon[d.salon] = v
      const n = R.money(R.totalOf(lines()))
      root.querySelectorAll('[data-total]').forEach((x) => { x.textContent = n }); refreshBar(); return
    }
    if (t.name === 'phone') {
      const n = t.value.replace(/\D/g, '').replace(/^1/, '').slice(0, 10)
      if (t.selectionStart === t.value.length) t.value = n.length > 6 ? `(${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}` : n.length > 3 ? `(${n.slice(0, 3)}) ${n.slice(3)}` : n
    }
  })
  root.addEventListener('submit', (e) => { e.preventDefault(); submit(e.target) })
  render()
}
