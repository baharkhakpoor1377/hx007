// Vercel serverless function: creates a Stripe Checkout Session.
// Needs the STRIPE_SECRET_KEY environment variable in Vercel.
// Prices live here (server side) so nobody can change them in the browser.
const PRODUCTS = {
  t2: { name: "H\u00f8nt\u00e9rx Ember Paw II Oversized Tee", price: 45 },
  t4: { name: "H\u00f8nt\u00e9rx Wild Paw Oversized Tee", price: 45 },
  t8: { name: "H\u00f8nt\u00e9rx Liberty Paw Oversized Tee", price: 45 },
  t10: { name: "H\u00f8nt\u00e9rx Crimson Paw Oversized Tee", price: 45 },
  h1: { name: "H\u00f8nt\u00e9rx Midnight Blue Paw Hoodie", price: 85 },
  h2: { name: "H\u00f8nt\u00e9rx Crimson Paw Hoodie", price: 85 },
  h3: { name: "H\u00f8nt\u00e9rx Carolina Blue Paw Hoodie", price: 85 },
  h4: { name: "H\u00f8nt\u00e9rx Forest Green Paw Hoodie", price: 85 },
  h6: { name: "H\u00f8nt\u00e9rx Burgundy Paw Hoodie", price: 85 },
  h7: { name: "H\u00f8nt\u00e9rx Cobalt Paw Hoodie", price: 85 },
  h10: { name: "H\u00f8nt\u00e9rx Bronze Paw Hoodie", price: 85 },
  h11: { name: "H\u00f8nt\u00e9rx Ember Paw Hoodie", price: 85 },
  h12: { name: "H\u00f8nt\u00e9rx Prism Paw Hoodie", price: 85 },
  t13: { name: "H\u00f8nt\u00e9rx Ice Paw Oversized Tee", price: 45 },
  h16: { name: "H\u00f8nt\u00e9rx Military Green Paw Hoodie", price: 85 },
  h17: { name: "H\u00f8nt\u00e9rx Sky Paw Hoodie", price: 85 },
  h18: { name: "H\u00f8nt\u00e9rx Royal Gold Paw Hoodie", price: 85 },
  t14: { name: "H\u00f8nt\u00e9rx Signature Oversized Tee", price: 45 },
  t7: { name: "H\u00f8nt\u00e9rx Phantom Oversized Tee (Black)", price: 45 },
  t15: { name: "H\u00f8nt\u00e9rx Phantom Oversized Tee (White)", price: 45 },
  t16: { name: "H\u00f8nt\u00e9rx Havoc Oversized Tee", price: 45 },
  t17: { name: "H\u00f8nt\u00e9rx Beast Oversized Tee", price: 45 },
  t18: { name: "H\u00f8nt\u00e9rx Warrior Oversized Tee", price: 45 },
  t19: { name: "H\u00f8nt\u00e9rx Fang Oversized Tee (Black)", price: 45 },
  t20: { name: "H\u00f8nt\u00e9rx Outlaw Oversized Tee", price: 45 },
  t21: { name: "H\u00f8nt\u00e9rx Sentinel Oversized Tee", price: 45 },
  t22: { name: "H\u00f8nt\u00e9rx Reign Oversized Tee", price: 45 },
  t23: { name: "H\u00f8nt\u00e9rx Vanguard Oversized Tee", price: 45 },
  t25: { name: "H\u00f8nt\u00e9rx Breaker Oversized Tee", price: 45 },
  t27: { name: "H\u00f8nt\u00e9rx Archangel Oversized Tee", price: 45 },
  h19: { name: "H\u00f8nt\u00e9rx Midnight Raglan Hoodie", price: 85 },
  j1: { name: "H\u00f8nt\u00e9rx Sherpa Paw Jacket", price: 120 },
  j2: { name: "H\u00f8nt\u00e9rx Sherpa Paw Jacket (Navy)", price: 120 },
  j3: { name: "H\u00f8nt\u00e9rx Sherpa Paw Jacket (Khaki)", price: 120 },
  j4: { name: "H\u00f8nt\u00e9rx Sherpa Paw Jacket (Red Brown)", price: 120 },
  s6: { name: "H\u00f8nt\u00e9rx Crest Raglan Sweatshirt", price: 65 },
  c8: { name: "H\u00f8nt\u00e9rx Crest Cap (Khaki)", price: 35 },
  s5: { name: "H\u00f8nt\u00e9rx Verdant Raglan Sweatshirt", price: 65 },
  s4: { name: "H\u00f8nt\u00e9rx Aurum Paw Raglan Sweatshirt", price: 65 },
  s1: { name: "H\u00f8nt\u00e9rx Midnight Paw Raglan Sweatshirt", price: 65 },
  s2: { name: "H\u00f8nt\u00e9rx Ivory Paw Raglan Sweatshirt", price: 65 },
  c1: { name: "H\u00f8nt\u00e9rx Azure Paw Cap", price: 35 },
  c2: { name: "H\u00f8nt\u00e9rx Lime Paw Cap", price: 35 },
  c3: { name: "H\u00f8nt\u00e9rx Gold Paw Cap (Royal)", price: 35 },
  c4: { name: "H\u00f8nt\u00e9rx Gold Paw Cap (Camo)", price: 35 },
  c5: { name: "H\u00f8nt\u00e9rx Bronze Paw Cap (Dark Grey)", price: 35 },
  c7: { name: "H\u00f8nt\u00e9rx Aurum Paw Cap (Black)", price: 35 },
  c6: { name: "H\u00f8nt\u00e9rx Ember Paw Cap (Black)", price: 35 }
};
const FREE_SHIPPING_OVER = 150; // free shipping over this subtotal
const FLAT_SHIPPING = 12;       // otherwise this flat rate

const { findCode } = require('./_stripe');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) { res.status(500).json({ error: 'Stripe key is missing in Vercel settings.' }); return; }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const cur = body.currency === 'USD' ? 'usd' : 'cad';
    const items = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
    const p = new URLSearchParams();
    let subtotal = 0, n = 0;
    const BUNDLES = [{ a: 's4', b: 'c7', off: 10 }, { a: 's6', b: 'c8', off: 10 }]; // sweatshirt + cap bundles: each pair saves `off`
    const tot = id => items.filter(it => it.id === id).reduce((k, it) => k + Math.max(1, Math.min(20, parseInt(it.qty, 10) || 1)), 0);
    const left = {}, offOf = {};
    let hasBundle = false;
    for (const B of BUNDLES) { const k = Math.min(tot(B.a), tot(B.b)); left[B.a] = k; left[B.b] = k; offOf[B.a] = B.off; offOf[B.b] = B.off; if (k > 0) hasBundle = true; }
    const addLine = (name, qty, price) => {
      p.append(`line_items[${n}][quantity]`, String(qty));
      p.append(`line_items[${n}][price_data][currency]`, cur);
      p.append(`line_items[${n}][price_data][unit_amount]`, String(Math.round(price * 100)));
      p.append(`line_items[${n}][price_data][product_data][name]`, name);
      subtotal += price * qty;
      n++;
    };
    for (const it of items) {
      const prod = PRODUCTS[it.id];
      const qty = Math.max(1, Math.min(20, parseInt(it.qty, 10) || 1));
      if (!prod) continue;
      const label = [it.color, it.size].filter(Boolean).join(' / ');
      const name = label ? `${prod.name} — ${label}` : prod.name;
      const b = Math.min(qty, left[it.id] || 0);
      if (b > 0) { left[it.id] -= b; addLine(`${name} (bundle)`, b, prod.price - offOf[it.id] / 2); }
      if (qty - b > 0) addLine(name, qty - b, prod.price);
    }
    if (!n) { res.status(400).json({ error: 'Your cart is empty.' }); return; }
    const origin = process.env.SITE_URL || `https://${req.headers.host}`;
    p.append('mode', 'payment');
    p.append('phone_number_collection[enabled]', 'true');
    if (body.code && hasBundle) {
      res.status(400).json({ error: 'Discount codes can\u2019t be used with bundle savings. Remove the code to keep your bundle price.' }); return;
    }
    if (body.code) {
      const hit = await findCode(body.code);
      if (!hit) { res.status(400).json({ error: 'That discount code is no longer valid. Remove it and try again.' }); return; }
      p.append('discounts[0][promotion_code]', hit.id); // welcome code (percent or fixed amount)
    } else if (!hasBundle) {
      p.append('allow_promotion_codes', 'true');
    }
    p.append('success_url', `${origin}/success.html`);
    p.append('cancel_url', `${origin}/#shop`);
    p.append('shipping_address_collection[allowed_countries][0]', 'CA');
    p.append('shipping_address_collection[allowed_countries][1]', 'US');
    const free = subtotal >= FREE_SHIPPING_OVER;
    p.append('shipping_options[0][shipping_rate_data][type]', 'fixed_amount');
    p.append('shipping_options[0][shipping_rate_data][display_name]', free ? 'Free shipping' : 'Standard shipping');
    p.append('shipping_options[0][shipping_rate_data][fixed_amount][amount]', free ? '0' : String(FLAT_SHIPPING * 100));
    p.append('shipping_options[0][shipping_rate_data][fixed_amount][currency]', cur);
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: p.toString()
    });
    const j = await r.json();
    if (!r.ok) { res.status(400).json({ error: (j.error && j.error.message) || 'Stripe error.' }); return; }
    res.status(200).json({ url: j.url });
  } catch (e) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
};
