/**
 * Curated cinematic imagery (Unsplash).
 * The base URLs below were resolved live from the Unsplash API (they include the
 * required `ixid`/`ixlib` delivery params). We append on-the-fly optimisation
 * params for crisp, fast-loading 4K-grade imagery. Each entry keeps photographer
 * attribution to comply with Unsplash guidelines.
 *
 * To refresh this catalog from the Unsplash API at build time, run:
 *   UNSPLASH_ACCESS_KEY=<key> npm run fetch:images
 * (see scripts/fetch-images.js). The app never exposes the key to the browser.
 */

const sized = (base, w = 2400, q = 80) =>
  `${base}&auto=format&fit=crop&w=${w}&q=${q}`;

const RAW = {
  hero1: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixid=M3w5ODkxNDZ8MHwxfHNlYXJjaHwxfHxwbGFuZXQlMjBlYXJ0aCUyMG5ldHdvcmslMjBhdCUyMG5pZ2h0fGVufDF8MHx8fDE3ODI4MzQyOTl8MA&ixlib=rb-4.1.0',
  hero2: 'https://images.unsplash.com/photo-1660165458059-57cfb6cc87e5?ixid=M3w5ODkxNDZ8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGRhdGElMjB0ZWNobm9sb2d5JTIwM2QlMjByZW5kZXJ8ZW58MXwwfHx8MTc4MjgzNDMwMHww&ixlib=rb-4.1.0',
  hero3: 'https://images.unsplash.com/photo-1739054730201-4b6463484e3c?ixid=M3w5ODkxNDZ8MHwxfHNlYXJjaHwxfHxmdXR1cmlzdGljJTIwZGF0YSUyMGNlbnRlciUyMGJsdWV8ZW58MXwwfHx8MTc4MjgzNDMwMHww&ixlib=rb-4.1.0',
  datacenter: 'https://images.unsplash.com/photo-1691435828932-911a7801adfb?ixid=M3w5ODkxNDZ8MHwxfHNlYXJjaHwxfHxzZXJ2ZXIlMjByb29tJTIwZGF0YSUyMGNlbnRlciUyMGNhYmxlc3xlbnwxfDB8fHwxNzgyODM0MzAxfDA&ixlib=rb-4.1.0',
  circuit: 'https://images.unsplash.com/photo-1562408590-e32931084e23?ixid=M3w5ODkxNDZ8MHwxfHNlYXJjaHwxfHxjaXJjdWl0JTIwYm9hcmQlMjBtYWNybyUyMHRlY2hub2xvZ3l8ZW58MXwwfHx8MTc4MjgzNDMwMXww&ixlib=rb-4.1.0',
  code: 'https://images.unsplash.com/photo-1733412505442-36cfa59a4240?ixid=M3w5ODkxNDZ8MHwxfHNlYXJjaHwxfHxwcm9ncmFtbWluZyUyMHNvdXJjZSUyMGNvZGUlMjBkYXJrJTIwc2NyZWVufGVufDF8MHx8fDE3ODI4MzQzMDJ8MA&ixlib=rb-4.1.0',
  chaos: 'https://images.unsplash.com/photo-1504123010103-b1f3fe484a32?ixid=M3w5ODkxNDZ8MHwxfHNlYXJjaHwxfHxsaWdodG5pbmclMjBlbmVyZ3klMjBzdG9ybSUyMGFic3RyYWN0fGVufDF8MHx8fDE3ODI4MzQzMDN8MA&ixlib=rb-4.1.0',
  globe: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?ixid=M3w5ODkxNDZ8MHwxfHNlYXJjaHwxfHxlYXJ0aCUyMGZyb20lMjBzcGFjZSUyMGJsdWUlMjBwbGFuZXR8ZW58MXwwfHx8MTc4MjgzNDMwM3ww&ixlib=rb-4.1.0',
  abstract: 'https://images.unsplash.com/photo-1557683316-973673baf926?ixid=M3w5ODkxNDZ8MHwxfHNlYXJjaHwxfHxwdXJwbGUlMjBibHVlJTIwZ3JhZGllbnQlMjBhYnN0cmFjdHxlbnwxfDB8fHwxNzgyODM0MzA0fDA&ixlib=rb-4.1.0',
};

export const HERO_IMAGES = [
  { url: sized(RAW.hero1, 2880, 85), alt: 'Earth at night with a glowing global network', credit: 'NASA', creditUrl: 'https://unsplash.com/@nasa' },
  { url: sized(RAW.hero2, 2880, 85), alt: 'Cinematic abstract 3D technology render', credit: 'and machines', creditUrl: 'https://unsplash.com/@and_machines' },
  { url: sized(RAW.hero3, 2880, 85), alt: 'Blue and black abstract data lines', credit: 'Logan Voss', creditUrl: 'https://unsplash.com/@loganvoss' },
].map((i, idx) => ({ id: `hero-${idx}`, ...i }));

export const SECTION_IMAGES = {
  datacenter: { url: sized(RAW.datacenter, 1800), alt: 'Server room network cabling', credit: 'Albert Stoynov', creditUrl: 'https://unsplash.com/@albertstoynov' },
  circuit: { url: sized(RAW.circuit, 1800), alt: 'Macro shot of a blue circuit board', credit: 'Umberto', creditUrl: 'https://unsplash.com/@umby' },
  code: { url: sized(RAW.code, 1800), alt: 'Source code running on a dark screen', credit: 'Mohammad Rahmani', creditUrl: 'https://unsplash.com/@afgprogrammer' },
  chaos: { url: sized(RAW.chaos, 1800), alt: 'Time-lapse lightning storm', credit: 'Johannes Plenio', creditUrl: 'https://unsplash.com/@jplenio' },
  globe: { url: sized(RAW.globe, 1800), alt: 'Earth from space with clouds', credit: 'NASA', creditUrl: 'https://unsplash.com/@nasa' },
  abstract: { url: sized(RAW.abstract, 1800), alt: 'Soft blue-to-dark gradient', credit: 'Luke Chesser', creditUrl: 'https://unsplash.com/@lukechesser' },
};

export const ATTRIBUTION = [
  ...HERO_IMAGES,
  ...Object.values(SECTION_IMAGES),
].map((i) => ({ credit: i.credit, creditUrl: i.creditUrl }));
