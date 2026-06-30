/**
 * Curated cinematic imagery (Unsplash).
 * Images are served from the Unsplash CDN with on-the-fly optimisation params.
 * Each entry keeps photographer attribution to comply with Unsplash guidelines.
 *
 * To refresh this catalog from the Unsplash API at build time, run:
 *   UNSPLASH_ACCESS_KEY=<key> npm run fetch:images
 * (see scripts/fetch-images.js). The app never exposes the key to the browser.
 */

const cdn = (id, w = 2400, q = 80) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;

export const HERO_IMAGES = [
  {
    id: '1451187580459-43490279c0fa',
    url: cdn('1451187580459-43490279c0fa', 2880, 85),
    alt: 'Earth at night with a glowing global network',
    credit: 'NASA',
    creditUrl: 'https://unsplash.com/@nasa',
  },
  {
    id: '1639322537228-f710d846310a',
    url: cdn('1639322537228-f710d846310a', 2880, 85),
    alt: 'Abstract 3D render of flowing data',
    credit: 'Growtika',
    creditUrl: 'https://unsplash.com/@growtika',
  },
  {
    id: '1635070041078-e363dbe005cb',
    url: cdn('1635070041078-e363dbe005cb', 2880, 85),
    alt: 'Cinematic abstract network mesh',
    credit: 'Growtika',
    creditUrl: 'https://unsplash.com/@growtika',
  },
];

export const SECTION_IMAGES = {
  datacenter: {
    url: cdn('1558494949-ef010cbdcc31', 1800),
    alt: 'Server room network cabling',
    credit: 'Taylor Vick',
    creditUrl: 'https://unsplash.com/@tvick',
  },
  circuit: {
    url: cdn('1518770660439-4636190af475', 1800),
    alt: 'Macro shot of a circuit board',
    credit: 'Umberto',
    creditUrl: 'https://unsplash.com/@umby',
  },
  code: {
    url: cdn('1555066931-4365d14bab8c', 1800),
    alt: 'Source code on a dark screen',
    credit: 'Markus Spiske',
    creditUrl: 'https://unsplash.com/@markusspiske',
  },
  chaos: {
    url: cdn('1614064641938-3bbee52942c7', 1800),
    alt: 'Energetic abstract light storm',
    credit: 'Andrew Stutesman',
    creditUrl: 'https://unsplash.com/@drwmrk',
  },
  globe: {
    url: cdn('1446776877081-d282a0f896e2', 1800),
    alt: 'Earth from orbit',
    credit: 'NASA',
    creditUrl: 'https://unsplash.com/@nasa',
  },
  abstract: {
    url: cdn('1620641788421-7a1c342ea42e', 1800),
    alt: 'Soft gradient abstract waves',
    credit: 'Pawel Czerwinski',
    creditUrl: 'https://unsplash.com/@pawel_czerwinski',
  },
};

export const ATTRIBUTION = [
  ...HERO_IMAGES,
  ...Object.values(SECTION_IMAGES),
].map((i) => ({ credit: i.credit, creditUrl: i.creditUrl }));
