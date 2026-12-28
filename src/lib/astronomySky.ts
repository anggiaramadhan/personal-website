import * as Astronomy from 'astronomy-engine';

export interface ObserverLocation {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export const CITY_PRESETS: ObserverLocation[] = [
  { id: 'jakarta', name: 'Jakarta', lat: -6.2088, lon: 106.8456 },
  { id: 'tokyo', name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { id: 'london', name: 'London', lat: 51.5074, lon: -0.1278 },
  { id: 'newyork', name: 'New York', lat: 40.7128, lon: -74.006 },
  { id: 'sydney', name: 'Sydney', lat: -33.8688, lon: 151.2093 },
];

export type CompassDir = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export const COMPASS_AZIMUTH: Record<CompassDir, { az: number; label: string }> = {
  N: { az: 0, label: 'Looking North' },
  NE: { az: 45, label: 'Looking Northeast' },
  E: { az: 90, label: 'Looking East' },
  SE: { az: 135, label: 'Looking Southeast' },
  S: { az: 180, label: 'Looking South' },
  SW: { az: 225, label: 'Looking Southwest' },
  W: { az: 270, label: 'Looking West' },
  NW: { az: 315, label: 'Looking Northwest' },
};

export interface LiveSkyObject {
  id: string;
  label: string;
  fullName: string;
  kind: 'moon' | 'planet' | 'star';
  tag: string;
  constellation?: string;
  color: string;
  mag: number;
  azimuth: number; // 0..360 deg
  altitude: number; // -90..90 deg
  distanceText: string;
  moonPhaseFraction?: number; // 0..1
  moonPhaseDeg?: number; // 0..360
  moonPhaseName?: string;
  headline: string;
  fact: string;
  funNote: string;
  // Screen-space projection inside 0..100 SVG chart (only defined when inside active FOV)
  inView: boolean;
  x: number;
  y: number;
}

export interface SkyLineSegment {
  id: string;
  constellation: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface ComputedSkySnapshot {
  date: Date;
  location: ObserverLocation;
  compass: CompassDir;
  sunAltitude: number;
  skyPhase: 'night' | 'twilight' | 'day';
  objectsInView: LiveSkyObject[];
  allVisibleObjects: LiveSkyObject[];
  constellationLines: SkyLineSegment[];
}

interface CatalogStar {
  id: string;
  label: string;
  fullName: string;
  constellation: string;
  ra: number; // J2000 Right Ascension in decimal hours (0..24)
  dec: number; // J2000 Declination in degrees (-90..+90)
  mag: number;
  color: string;
  tag: string;
  distanceText: string;
  headline: string;
  fact: string;
  funNote: string;
}

/**
 * Curated real J2000 Bright Star Catalog (covering all seasons & both hemispheres)
 */
const STAR_CATALOG: CatalogStar[] = [
  // Orion
  {
    id: 'betelgeuse',
    label: 'Betelgeuse',
    fullName: 'Betelgeuse (α Orionis)',
    constellation: 'Orion',
    ra: 5.9195,
    dec: 7.4071,
    mag: 0.42,
    color: '#fca068',
    tag: 'RED SUPERGIANT',
    distanceText: '~550 light-years away',
    headline: 'A colossal glowing ember on Orion’s shoulder',
    fact: 'Betelgeuse is a gigantic red supergiant hundreds of times wider than our Sun. It actually pulses and dims subtly over months as massive convective bubbles boil across its surface.',
    funNote: 'Its warm orange hue contrasts vividly against blue-white Rigel across Orion.',
  },
  {
    id: 'rigel',
    label: 'Rigel',
    fullName: 'Rigel (β Orionis)',
    constellation: 'Orion',
    ra: 5.2423,
    dec: -8.2016,
    mag: 0.13,
    color: '#cfe4ff',
    tag: 'BLUE SUPERGIANT',
    distanceText: '860 light-years away',
    headline: 'A dazzling blue-white powerhouse shining 120,000× brighter than our Sun',
    fact: 'Even though Rigel is nearly 860 light-years distant, its furious surface temperature (~12,100 K) makes it one of the brightest beacons in Earth’s entire night sky.',
    funNote: 'Its light tonight began traveling toward Earth back in the 12th century!',
  },
  {
    id: 'bellatrix',
    label: 'Bellatrix',
    fullName: 'Bellatrix (γ Orionis)',
    constellation: 'Orion',
    ra: 5.4189,
    dec: 6.3497,
    mag: 1.64,
    color: '#d8e9ff',
    tag: 'BLUE GIANT',
    distanceText: '250 light-years away',
    headline: 'The crisp blue-white left shoulder of Orion',
    fact: 'Known historically as the “Amazon Star,” Bellatrix burns at over 22,000 K — nearly four times hotter than our Sun.',
    funNote: 'Notice how Orion’s two shoulders pair hot blue Bellatrix with cool orange Betelgeuse.',
  },
  {
    id: 'alnitak',
    label: 'Alnitak',
    fullName: 'Alnitak (ζ Orionis)',
    constellation: 'Orion',
    ra: 5.6793,
    dec: -1.9426,
    mag: 1.77,
    color: '#cde3ff',
    tag: 'ORION’S BELT',
    distanceText: '1,260 light-years away',
    headline: 'A triple star system glowing right next to the famous Horsehead Nebula',
    fact: 'Alnitak anchors the eastern end of Orion’s Belt. Its intense ultraviolet radiation lights up nearby clouds of cosmic gas like the Flame Nebula.',
    funNote: 'The three stars of Orion’s Belt form one of humanity’s oldest sky landmarks.',
  },
  {
    id: 'alnilam',
    label: 'Alnilam',
    fullName: 'Alnilam (ε Orionis)',
    constellation: 'Orion',
    ra: 5.6036,
    dec: -1.2019,
    mag: 1.69,
    color: '#d3e7ff',
    tag: 'ORION’S BELT',
    distanceText: '2,000 light-years away',
    headline: 'The luminous center jewel of Orion’s Belt',
    fact: 'Alnilam is farther away than its two Belt neighbors, yet shines just as brightly because it is an extraordinary blue supergiant losing mass in fierce stellar winds.',
    funNote: 'Its name comes from Arabic for “string of pearls.”',
  },
  {
    id: 'mintaka',
    label: 'Mintaka',
    fullName: 'Mintaka (δ Orionis)',
    constellation: 'Orion',
    ra: 5.5334,
    dec: -0.2991,
    mag: 2.23,
    color: '#d8ebff',
    tag: 'ORION’S BELT',
    distanceText: '1,200 light-years away',
    headline: 'Sitting almost dead-on the celestial equator — rising due East everywhere',
    fact: 'Because Mintaka lies at declination −0.3°, it rises almost exactly due East and sets due West from nearly every place on Earth, making it a natural compass in the night sky.',
    funNote: 'Ancient sailors used Mintaka to check their East–West bearings!',
  },
  {
    id: 'saiph',
    label: 'Saiph',
    fullName: 'Saiph (κ Orionis)',
    constellation: 'Orion',
    ra: 5.7959,
    dec: -9.6696,
    mag: 2.09,
    color: '#d6e8ff',
    tag: 'BLUE SUPERGIANT',
    distanceText: '650 light-years away',
    headline: 'Shining mostly in invisible ultraviolet light',
    fact: 'Saiph looks slightly dimmer than Rigel only because most of its massive energy pours out as ultraviolet light that human eyes can’t see.',
    funNote: 'Right between Saiph, Rigel, and the Belt lies the glowing Orion Nebula star nursery.',
  },

  // Canis Major & Carina
  {
    id: 'sirius',
    label: 'Sirius',
    fullName: 'Sirius (α Canis Majoris)',
    constellation: 'Canis Major',
    ra: 6.7525,
    dec: -16.7161,
    mag: -1.46,
    color: '#e5f1ff',
    tag: 'BRIGHTEST STAR',
    distanceText: '8.6 light-years away',
    headline: 'The brightest star in Earth’s entire night sky',
    fact: 'Sirius shines so fiercely because it’s both luminous and right in our cosmic neighborhood — only 8.6 light-years away! Low on the horizon, Earth’s air splits its bright white light into rapid rainbow flashes.',
    funNote: 'Sirius has a tiny super-dense white dwarf partner (Sirius B) the size of Earth!',
  },
  {
    id: 'adhara',
    label: 'Adhara',
    fullName: 'Adhara (ε Canis Majoris)',
    constellation: 'Canis Major',
    ra: 6.9771,
    dec: -28.9721,
    mag: 1.5,
    color: '#d3e5ff',
    tag: 'BRIGHT GIANT',
    distanceText: '430 light-years away',
    headline: '4.7 million years ago, Adhara was the brightest star in Earth’s sky',
    fact: 'Because stars drift through the Milky Way, our night sky slowly changes over eons — millions of years ago Adhara passed much closer to our Sun and outshone Sirius.',
    funNote: 'Follow Orion’s Belt downward to find Sirius and Canis Major.',
  },
  {
    id: 'canopus',
    label: 'Canopus',
    fullName: 'Canopus (α Carinae)',
    constellation: 'Carina',
    ra: 6.3992,
    dec: -52.6957,
    mag: -0.74,
    color: '#fff6e0',
    tag: 'SPACECRAFT GUIDE',
    distanceText: '310 light-years away',
    headline: 'The second-brightest star in the sky — used to navigate interplanetary probes',
    fact: 'Because Canopus sits far south of the solar system plane and shines so brightly, NASA and other space agencies lock spacecraft star-trackers onto it to orient probes traveling to Mars and beyond!',
    funNote: 'Easily spotted in southern skies and from tropical cities like Jakarta.',
  },

  // Taurus & Gemini & Auriga
  {
    id: 'aldebaran',
    label: 'Aldebaran',
    fullName: 'Aldebaran (α Tauri)',
    constellation: 'Taurus',
    ra: 4.5987,
    dec: 16.5093,
    mag: 0.86,
    color: '#f9b37c',
    tag: 'ORANGE GIANT',
    distanceText: '65 light-years away',
    headline: 'The fiery orange eye of Taurus the Bull',
    fact: 'Aldebaran is 44 times wider than our Sun and glows a gentle apricot-orange. Pioneer 10, launched in 1972, is heading in its general direction and will pass near it in about two million years.',
    funNote: 'Follow Orion’s Belt upward to point straight toward Aldebaran and the Pleiades.',
  },
  {
    id: 'pleiades',
    label: 'Pleiades',
    fullName: 'The Pleiades (M45)',
    constellation: 'Taurus',
    ra: 3.79,
    dec: 24.1167,
    mag: 1.6,
    color: '#b8e0ff',
    tag: 'STAR CLUSTER',
    distanceText: '444 light-years away',
    headline: 'A sparkling open cluster of hot young blue stars',
    fact: 'Known as the Seven Sisters (and Subaru in Japan), the Pleiades are sibling stars born together ~100 million years ago — still drifting through a misty blue veil of interstellar dust.',
    funNote: 'Through binoculars or a small telescope, dozens of tiny blue diamonds appear!',
  },
  {
    id: 'capella',
    label: 'Capella',
    fullName: 'Capella (α Aurigae)',
    constellation: 'Auriga',
    ra: 5.2782,
    dec: 45.998,
    mag: 0.08,
    color: '#fff2be',
    tag: 'QUADRUPLE STAR',
    distanceText: '43 light-years away',
    headline: 'Two golden giant stars waltzing together every 104 days',
    fact: 'Capella shines with a warm golden hue similar to our Sun, yet it’s actually two golden giant stars orbiting closely — accompanied by a pair of tiny red dwarfs further out.',
    funNote: 'One of the brightest stars of the northern winter sky.',
  },
  {
    id: 'pollux',
    label: 'Pollux',
    fullName: 'Pollux (β Geminorum)',
    constellation: 'Gemini',
    ra: 7.7553,
    dec: 28.0262,
    mag: 1.14,
    color: '#ffd29d',
    tag: 'EXOPLANET HOST',
    distanceText: '34 light-years away',
    headline: 'The closest giant star to our Sun — with its own giant exoplanet',
    fact: 'Pollux is the brighter of the Gemini twins and hosts a confirmed gas-giant planet (Thestias) more than twice the mass of Jupiter!',
    funNote: 'Compare warm golden Pollux right next to its crisp white twin Castor.',
  },
  {
    id: 'castor',
    label: 'Castor',
    fullName: 'Castor (α Geminorum)',
    constellation: 'Gemini',
    ra: 7.5767,
    dec: 31.8883,
    mag: 1.58,
    color: '#eef6ff',
    tag: 'SIX-STAR SYSTEM',
    distanceText: '51 light-years away',
    headline: 'Not one star, not two — six stars bound together by gravity!',
    fact: 'What looks like a single crisp white twin beside Pollux is actually three separate binary pairs locked in an intricate cosmic dance.',
    funNote: 'A small telescope easily splits Castor into two sparkling bright stars.',
  },
  {
    id: 'procyon',
    label: 'Procyon',
    fullName: 'Procyon (α Canis Minoris)',
    constellation: 'Canis Minor',
    ra: 7.655,
    dec: 5.225,
    mag: 0.34,
    color: '#fff8e3',
    tag: 'NEARBY NEIGHBOR',
    distanceText: '11.4 light-years away',
    headline: 'One of our closest bright neighbors in the Milky Way',
    fact: 'Procyon forms the Winter Triangle alongside Sirius and Betelgeuse. Just like Sirius, it has a faint white-dwarf companion orbiting nearby.',
    funNote: 'Its name means “before the dog,” because it rises just before Sirius in northern skies.',
  },

  // Scorpius & Libra
  {
    id: 'antares',
    label: 'Antares',
    fullName: 'Antares (α Scorpii)',
    constellation: 'Scorpius',
    ra: 16.4901,
    dec: -26.432,
    mag: 0.96,
    color: '#f59e6c',
    tag: 'RED SUPERGIANT',
    distanceText: '550 light-years away',
    headline: 'A fiery orange supergiant 700× wider than our entire Sun',
    fact: 'Antares means “rival of Mars” because of its warm ember-orange glow. If dropped at the center of our solar system, its surface would engulf Mercury, Venus, Earth, and Mars!',
    funNote: 'It marks the beating heart of Scorpius.',
  },
  {
    id: 'beta-sco',
    label: 'β Sco',
    fullName: 'Acrab (β Scorpii)',
    constellation: 'Scorpius',
    ra: 16.0906,
    dec: -19.8055,
    mag: 2.62,
    color: '#dbeafe',
    tag: 'SCORPIUS CROWN',
    distanceText: '404 light-years away',
    headline: 'A dazzling hot blue-white multi-star system',
    fact: 'Beta Scorpii sits at the forehead of Scorpius and splits cleanly into a charming close pair in small backyard telescopes.',
    funNote: 'Look for the gentle curve of three stars crowning Antares.',
  },
  {
    id: 'delta-sco',
    label: 'δ Sco',
    fullName: 'Dschubba (δ Scorpii)',
    constellation: 'Scorpius',
    ra: 16.0056,
    dec: -22.6217,
    mag: 2.32,
    color: '#e0edff',
    tag: 'FAST SPINNER',
    distanceText: '444 light-years away',
    headline: 'Spinning so rapidly it flings a glowing gas disc around its waist',
    fact: 'Dschubba rotates fast enough to flatten its shape and occasionally throw off rings of glowing hydrogen gas — making it unexpectedly brighten in our sky.',
    funNote: 'Its name comes from Arabic for “the forehead.”',
  },
  {
    id: 'shaula',
    label: 'Shaula',
    fullName: 'Shaula (λ Scorpii)',
    constellation: 'Scorpius',
    ra: 17.5601,
    dec: -37.1038,
    mag: 1.62,
    color: '#cfe4ff',
    tag: 'SCORPIUS STINGER',
    distanceText: '570 light-years away',
    headline: 'The sparkling blue stinger at the tail of Scorpius',
    fact: 'Shaula glows brightly right beside the rich star clouds of the Milky Way’s galactic center.',
    funNote: 'In dark skies, the brightest band of the Milky Way sweeps right past Shaula.',
  },
  {
    id: 'alpha-lib',
    label: 'α Lib',
    fullName: 'Zubenelgenubi (α Librae)',
    constellation: 'Libra',
    ra: 14.848,
    dec: -16.0418,
    mag: 2.75,
    color: '#e8f1ff',
    tag: 'DOUBLE STAR',
    distanceText: '75 light-years away',
    headline: 'A famous easy double star sitting right near the ecliptic',
    fact: 'To the unaided eye Alpha Librae is a neat white pinpoint, but binoculars or a small telescope split it cleanly into two distinct companion stars.',
    funNote: 'Because it lies right near the ecliptic, the Moon and planets regularly pass beside it.',
  },

  // Southern Cross & Centaurus (huge treat for Jakarta & Southern Hemisphere!)
  {
    id: 'acrux',
    label: 'Acrux',
    fullName: 'Acrux (α Crucis)',
    constellation: 'Crux',
    ra: 12.4433,
    dec: -63.0991,
    mag: 0.76,
    color: '#cde3ff',
    tag: 'SOUTHERN CROSS',
    distanceText: '320 light-years away',
    headline: 'The bright foot of the iconic Southern Cross',
    fact: 'Acrux is the southernmost first-magnitude star and actually a tight pair of hot blue-white stars. Follow the long axis of Crux 4.5× southward to locate the South Celestial Pole!',
    funNote: 'Crux is the smallest of all 88 constellations yet one of the most famous.',
  },
  {
    id: 'mimosa',
    label: 'Mimosa',
    fullName: 'Mimosa (β Crucis)',
    constellation: 'Crux',
    ra: 12.7953,
    dec: -59.6888,
    mag: 1.25,
    color: '#d4e8ff',
    tag: 'SOUTHERN CROSS',
    distanceText: '280 light-years away',
    headline: 'Glowing right next to the colorful Jewel Box star cluster',
    fact: 'Mimosa is a hot blue giant that pulsates gently every few hours, sitting right beside one of the loveliest telescope star clusters in the southern sky.',
    funNote: 'Together with Acrux and Gacrux, it forms the unmistakable kite shape of Crux.',
  },
  {
    id: 'gacrux',
    label: 'Gacrux',
    fullName: 'Gacrux (γ Crucis)',
    constellation: 'Crux',
    ra: 12.5194,
    dec: -57.1132,
    mag: 1.63,
    color: '#f8b282',
    tag: 'RED GIANT',
    distanceText: '89 light-years away',
    headline: 'The warm amber top star of the Southern Cross',
    fact: 'Gacrux is the nearest red giant star to our Sun! Its warm golden-orange color stands out nicely against the icy blue stars at the bottom of the Cross.',
    funNote: 'Its light takes only 89 years to reach Earth.',
  },
  {
    id: 'alpha-cen',
    label: 'α Cen',
    fullName: 'Alpha Centauri',
    constellation: 'Centaurus',
    ra: 14.6601,
    dec: -60.834,
    mag: -0.01,
    color: '#fff4cb',
    tag: 'CLOSEST STAR SYSTEM',
    distanceText: '4.37 light-years away',
    headline: 'Our Sun’s very nearest stellar neighbor in the entire universe',
    fact: 'Alpha Centauri is a triple star system — two Sun-like stars orbiting each other plus Proxima Centauri, a tiny red dwarf only 4.24 light-years away with an Earth-sized planet in its habitable zone!',
    funNote: 'Together with Hadar, it forms the bright “Pointers” pointing straight to the Southern Cross.',
  },
  {
    id: 'hadar',
    label: 'Hadar',
    fullName: 'Hadar (β Centauri)',
    constellation: 'Centaurus',
    ra: 14.0637,
    dec: -60.373,
    mag: 0.61,
    color: '#cfe4ff',
    tag: 'SOUTHERN POINTER',
    distanceText: '390 light-years away',
    headline: 'A brilliant blue-white beacon almost 90× farther than Alpha Centauri',
    fact: 'Even though Hadar sits right beside Alpha Centauri in our sky, it is actually nearly 90 times farther away — shining tens of thousands of times brighter than our Sun.',
    funNote: 'The sky is a 3D tapestry where near and distant stars sit side by side.',
  },

  // Leo, Virgo, Boötes, Summer Triangle, Piscis Austrinus
  {
    id: 'regulus',
    label: 'Regulus',
    fullName: 'Regulus (α Leonis)',
    constellation: 'Leo',
    ra: 10.1395,
    dec: 11.9672,
    mag: 1.35,
    color: '#dcebff',
    tag: 'HEART OF LEO',
    distanceText: '79 light-years away',
    headline: 'Spinning once every 16 hours — almost fast enough to tear itself apart',
    fact: 'Regulus spins so fast that it bulges noticeably at its equator like a squashed pumpkin! It sits right on the ecliptic, so the Moon and planets often visit it.',
    funNote: 'Its name means “Little King.”',
  },
  {
    id: 'spica',
    label: 'Spica',
    fullName: 'Spica (α Virginis)',
    constellation: 'Virgo',
    ra: 13.4199,
    dec: -11.1613,
    mag: 0.97,
    color: '#cfe3ff',
    tag: 'BINARY BLUE GIANT',
    distanceText: '250 light-years away',
    headline: 'Two giant blue stars orbiting so close they stretch into egg shapes',
    fact: 'Spica’s two stars whirl around each other every 4 days — so close that their mutual gravity pulls both stars into egg-like teardrops!',
    funNote: 'Follow the curve of the Big Dipper’s handle (“arc to Arcturus, speed on to Spica”).',
  },
  {
    id: 'arcturus',
    label: 'Arcturus',
    fullName: 'Arcturus (α Boötis)',
    constellation: 'Boötes',
    ra: 14.261,
    dec: 19.1824,
    mag: -0.05,
    color: '#fbc284',
    tag: 'GOLDEN GIANT',
    distanceText: '37 light-years away',
    headline: 'A fast-moving visitor plunging steeply through our Milky Way disc',
    fact: 'Arcturus is one of the brightest stars in the sky and belongs to an ancient stream of stars from a tiny dwarf galaxy swallowed by our Milky Way billions of years ago!',
    funNote: 'In 1933, light from Arcturus was focused onto a photocell to switch on the Chicago World’s Fair lights.',
  },
  {
    id: 'vega',
    label: 'Vega',
    fullName: 'Vega (α Lyrae)',
    constellation: 'Lyra',
    ra: 18.6156,
    dec: 38.7837,
    mag: 0.03,
    color: '#e5f1ff',
    tag: 'SUMMER TRIANGLE',
    distanceText: '25 light-years away',
    headline: 'The star that will become Earth’s North Star in the year 14,000',
    fact: 'Because Earth’s spin axis slowly wobbles like a spinning top over 26,000 years, bright icy-blue Vega was our North Star in the Ice Age and will wear the crown again!',
    funNote: 'Vega was the very first star other than the Sun ever photographed (in 1850).',
  },
  {
    id: 'altair',
    label: 'Altair',
    fullName: 'Altair (α Aquilae)',
    constellation: 'Aquila',
    ra: 19.8464,
    dec: 8.8683,
    mag: 0.77,
    color: '#eef6ff',
    tag: 'SUMMER TRIANGLE',
    distanceText: '16.7 light-years away',
    headline: 'One of the closest bright stars — completing a full spin in under 9 hours',
    fact: 'Our Sun takes ~25 days to spin once, while nearby Altair whips around in less than 9 hours! In East Asian folklore (Tanabata / Qixi), Altair and Vega are star-crossed lovers across the Milky Way.',
    funNote: 'Look for two dimmer companion stars flanking Altair on either side.',
  },
  {
    id: 'deneb',
    label: 'Deneb',
    fullName: 'Deneb (α Cygni)',
    constellation: 'Cygnus',
    ra: 20.6905,
    dec: 45.2803,
    mag: 1.25,
    color: '#eef6ff',
    tag: 'SUPERGIANT BEACON',
    distanceText: '~2,600 light-years away',
    headline: 'Shining nearly 200,000× brighter than our Sun from across the galaxy',
    fact: 'Deneb is one of the farthest stars easily visible to the naked eye — if it were as close as Sirius, it would shine nearly as brightly as a crescent Moon!',
    funNote: 'Marks the tail of Cygnus the Swan gliding along the Milky Way.',
  },
  {
    id: 'fomalhaut',
    label: 'Fomalhaut',
    fullName: 'Fomalhaut (α Piscis Austrini)',
    constellation: 'Piscis Austrinus',
    ra: 22.9608,
    dec: -29.6222,
    mag: 1.16,
    color: '#eaf3ff',
    tag: 'DUSTY RING STAR',
    distanceText: '25 light-years away',
    headline: 'Surrounded by giant icy debris belts photographed by James Webb',
    fact: 'Often called the “Lonely Star” because few bright stars sit nearby, Fomalhaut is a young star wrapped in nested dusty rings where planets are still sculpting the orbits.',
    funNote: 'Shines brightly in southern and tropical autumn/early-winter evenings.',
  },
];

const CONSTELLATION_EDGES: { constellation: string; a: string; b: string }[] = [
  // Orion
  { constellation: 'Orion', a: 'betelgeuse', b: 'bellatrix' },
  { constellation: 'Orion', a: 'betelgeuse', b: 'alnitak' },
  { constellation: 'Orion', a: 'bellatrix', b: 'mintaka' },
  { constellation: 'Orion', a: 'mintaka', b: 'alnilam' },
  { constellation: 'Orion', a: 'alnilam', b: 'alnitak' },
  { constellation: 'Orion', a: 'mintaka', b: 'rigel' },
  { constellation: 'Orion', a: 'alnitak', b: 'saiph' },
  { constellation: 'Orion', a: 'rigel', b: 'saiph' },
  // Scorpius
  { constellation: 'Scorpius', a: 'beta-sco', b: 'delta-sco' },
  { constellation: 'Scorpius', a: 'delta-sco', b: 'antares' },
  { constellation: 'Scorpius', a: 'antares', b: 'shaula' },
  // Southern Cross & Pointers
  { constellation: 'Crux', a: 'gacrux', b: 'acrux' },
  { constellation: 'Crux', a: 'gacrux', b: 'mimosa' },
  { constellation: 'Crux', a: 'mimosa', b: 'acrux' },
  { constellation: 'Centaurus', a: 'alpha-cen', b: 'hadar' },
  // Canis Major & Gemini & Summer Triangle
  { constellation: 'Canis Major', a: 'sirius', b: 'adhara' },
  { constellation: 'Gemini', a: 'castor', b: 'pollux' },
  { constellation: 'Summer Triangle', a: 'vega', b: 'deneb' },
  { constellation: 'Summer Triangle', a: 'deneb', b: 'altair' },
  { constellation: 'Summer Triangle', a: 'altair', b: 'vega' },
];

const PLANET_META: {
  body: Astronomy.Body;
  id: string;
  label: string;
  fullName: string;
  color: string;
  tag: string;
  headline: string;
  fact: string;
  funNote: string;
}[] = [
  {
    body: Astronomy.Body.Venus,
    id: 'venus',
    label: 'Venus',
    fullName: 'Venus',
    color: '#fff9db',
    tag: 'BRIGHTEST PLANET',
    headline: 'Earth’s dazzling cloud-wrapped sister planet',
    fact: 'Venus reflects over 70% of the sunlight hitting its thick clouds, making it the brightest object in our sky after the Sun and Moon! Even a small telescope reveals it goes through phases just like the Moon.',
    funNote: 'A single day on Venus lasts longer than its entire year.',
  },
  {
    body: Astronomy.Body.Mars,
    id: 'mars',
    label: 'Mars',
    fullName: 'Mars',
    color: '#f5916b',
    tag: 'THE RED PLANET',
    headline: 'A rusty desert world home to the tallest volcano in the solar system',
    fact: 'Mars gets its warm rusty-orange color from iron-oxide dust blanketing its rocky plains and canyons — including Olympus Mons, a volcano three times taller than Mount Everest!',
    funNote: 'Unlike stars, planets usually shine with a steady glow rather than twinkling.',
  },
  {
    body: Astronomy.Body.Jupiter,
    id: 'jupiter',
    label: 'Jupiter',
    fullName: 'Jupiter',
    color: '#fdecc4',
    tag: 'KING OF PLANETS',
    headline: 'A swirling gas giant with four bright moons lined up like tiny pearls',
    fact: 'Jupiter is larger than all the other planets combined! Point almost any small telescope or binoculars at Jupiter and you can spot its four Galilean moons (Io, Europa, Ganymede, Callisto) shifting nightly.',
    funNote: 'Its Great Red Spot is an ancient storm larger than planet Earth.',
  },
  {
    body: Astronomy.Body.Saturn,
    id: 'saturn',
    label: 'Saturn',
    fullName: 'Saturn',
    color: '#fef0a8',
    tag: 'RINGED PLANET',
    headline: 'A steady golden jewel hiding razor-thin icy rings',
    fact: 'Saturn’s rings stretch 282,000 km wide yet are often thinner than a two-story house — made of billions of sparkling ice and rock chunks! Click Eyepiece to see its rings up close.',
    funNote: 'Galileo first saw Saturn’s rings in 1610 and thought the planet had “ears”!',
  },
  {
    body: Astronomy.Body.Mercury,
    id: 'mercury',
    label: 'Mercury',
    fullName: 'Mercury',
    color: '#e5e7eb',
    tag: 'SWIFT PLANET',
    headline: 'The innermost world racing around the Sun every 88 days',
    fact: 'Because Mercury hugs the Sun so closely, it only peeks out briefly low near the horizon just after sunset or just before dawn — spotting it is a fun badge of honor for stargazers!',
    funNote: 'Copernicus supposedly lamented that he rarely caught a glimpse of swift Mercury.',
  },
];

function getMoonPhaseName(phaseDeg: number): string {
  if (phaseDeg < 22.5 || phaseDeg >= 337.5) return 'New Moon';
  if (phaseDeg < 67.5) return 'Waxing Crescent';
  if (phaseDeg < 112.5) return 'First Quarter';
  if (phaseDeg < 157.5) return 'Waxing Gibbous';
  if (phaseDeg < 202.5) return 'Full Moon';
  if (phaseDeg < 247.5) return 'Waning Gibbous';
  if (phaseDeg < 292.5) return 'Last Quarter';
  return 'Waning Crescent';
}

function signedAngleDiff(targetDeg: number, centerDeg: number): number {
  let diff = ((targetDeg - centerDeg + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

function projectToChart(
  azimuth: number,
  altitude: number,
  centerAz: number
): { inView: boolean; x: number; y: number } {
  const halfFovX = 48; // 96° horizontal window
  const dAz = signedAngleDiff(azimuth, centerAz);
  const inView = Math.abs(dAz) <= halfFovX && altitude >= 2 && altitude <= 78;
  // Map dAz [-48..+48] -> x [6..94], altitude [0..78] -> y [88..10]
  const x = 50 + (dAz / halfFovX) * 44;
  const y = 89 - (altitude / 78) * 78;
  return { inView, x, y };
}

/**
 * Computes the REAL astronomical sky (Sun, Moon + phase, 5 planets, 32 bright stars)
 * for any Date, ObserverLocation, and CompassDir using astronomy-engine!
 */
export function computeLiveSky(
  date: Date,
  location: ObserverLocation,
  compass: CompassDir
): ComputedSkySnapshot {
  const observer = new Astronomy.Observer(location.lat, location.lon, 20);
  const centerAz = COMPASS_AZIMUTH[compass].az;

  // 1. Sun altitude determines real sky phase (Day / Twilight / Astronomical Night)
  const sunEq = Astronomy.Equator(Astronomy.Body.Sun, date, observer, true, true);
  const sunHor = Astronomy.Horizon(date, observer, sunEq.ra, sunEq.dec, 'normal');
  const skyPhase: 'night' | 'twilight' | 'day' =
    sunHor.altitude > -1 ? 'day' : sunHor.altitude > -14 ? 'twilight' : 'night';

  const allObjects: LiveSkyObject[] = [];

  // 2. Real-time Moon (position + true phase + true distance in km!)
  const moonEq = Astronomy.Equator(Astronomy.Body.Moon, date, observer, true, true);
  const moonHor = Astronomy.Horizon(date, observer, moonEq.ra, moonEq.dec, 'normal');
  const moonIllum = Astronomy.Illumination(Astronomy.Body.Moon, date);
  const moonPhaseDeg = Astronomy.MoonPhase(date);
  const moonPhaseName = getMoonPhaseName(moonPhaseDeg);
  const moonKm = Math.round(moonEq.dist * 149597870.7);
  const moonProj = projectToChart(moonHor.azimuth, moonHor.altitude, centerAz);

  if (moonHor.altitude > 1.5) {
    allObjects.push({
      id: 'moon',
      label: 'Moon',
      fullName: `${moonPhaseName} Moon`,
      kind: 'moon',
      tag: `${Math.round(moonIllum.phase_fraction * 100)}% LIT`,
      color: '#fff7d1',
      mag: moonIllum.mag,
      azimuth: moonHor.azimuth,
      altitude: moonHor.altitude,
      distanceText: `${moonKm.toLocaleString()} km away`,
      moonPhaseFraction: moonIllum.phase_fraction,
      moonPhaseDeg,
      moonPhaseName,
      headline: `Tonight’s real ${moonPhaseName.toLowerCase()} glowing in the sky`,
      fact: `Right now the Moon is ${Math.round(moonIllum.phase_fraction * 100)}% illuminated and ${moonKm.toLocaleString()} km from Earth. It moves roughly 13° eastward against the stars every single night as it orbits us!`,
      funNote: 'Try stepping +1 Day or +2 Days above to watch the real Moon glide past the stars.',
      ...moonProj,
    });
  }

  // 3. Real-time Naked-Eye Planets
  for (const p of PLANET_META) {
    const eq = Astronomy.Equator(p.body, date, observer, true, true);
    const hor = Astronomy.Horizon(date, observer, eq.ra, eq.dec, 'normal');
    if (hor.altitude <= 2) continue;
    const illum = Astronomy.Illumination(p.body, date);
    const millionKm = Math.round(eq.dist * 149.6);
    const proj = projectToChart(hor.azimuth, hor.altitude, centerAz);

    allObjects.push({
      id: p.id,
      label: p.label,
      fullName: p.fullName,
      kind: 'planet',
      tag: p.tag,
      color: p.color,
      mag: illum.mag,
      azimuth: hor.azimuth,
      altitude: hor.altitude,
      distanceText:
        millionKm >= 1000
          ? `${(millionKm / 1000).toFixed(2)} billion km away`
          : `${millionKm.toLocaleString()} million km away`,
      headline: p.headline,
      fact: p.fact,
      funNote: p.funNote,
      ...proj,
    });
  }

  // 4. Real-time Bright Catalog Stars
  for (const s of STAR_CATALOG) {
    const hor = Astronomy.Horizon(date, observer, s.ra, s.dec, 'normal');
    if (hor.altitude <= 2) continue;
    const proj = projectToChart(hor.azimuth, hor.altitude, centerAz);

    allObjects.push({
      id: s.id,
      label: s.label,
      fullName: s.fullName,
      kind: 'star',
      tag: s.tag,
      constellation: s.constellation,
      color: s.color,
      mag: s.mag,
      azimuth: hor.azimuth,
      altitude: hor.altitude,
      distanceText: s.distanceText,
      headline: s.headline,
      fact: s.fact,
      funNote: s.funNote,
      ...proj,
    });
  }

  const objectsInView = allObjects.filter((o) => o.inView);
  const byId = new Map(objectsInView.map((o) => [o.id, o]));

  // 5. Real Constellation Lines connecting visible catalog stars in view
  const constellationLines: SkyLineSegment[] = [];
  for (const edge of CONSTELLATION_EDGES) {
    const starA = byId.get(edge.a);
    const starB = byId.get(edge.b);
    if (starA && starB) {
      constellationLines.push({
        id: `${edge.a}-${edge.b}`,
        constellation: edge.constellation,
        x1: starA.x,
        y1: starA.y,
        x2: starB.x,
        y2: starB.y,
      });
    }
  }

  return {
    date,
    location,
    compass,
    sunAltitude: sunHor.altitude,
    skyPhase,
    objectsInView,
    allVisibleObjects: allObjects,
    constellationLines,
  };
}

/**
 * Finds the compass heading with the richest concentration of Moon, planets, and bright stars
 * so the telescope opens aimed straight at the best part of tonight's real sky!
 */
export function findBestCompassDirection(date: Date, location: ObserverLocation): CompassDir {
  const dirs: CompassDir[] = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  let bestDir: CompassDir = 'SE';
  let bestScore = -1;

  for (const dir of dirs) {
    const snap = computeLiveSky(date, location, dir);
    let score = 0;
    for (const obj of snap.objectsInView) {
      if (obj.kind === 'moon') score += 8;
      else if (obj.kind === 'planet') score += 5;
      else score += obj.mag < 1 ? 2.5 : 1.2;
    }
    if (score > bestScore) {
      bestScore = score;
      bestDir = dir;
    }
  }
  return bestDir;
}
