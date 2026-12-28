export type Shot = { src: string; alt: string; w: number; h: number }
export type Credit = { what: string; who: string; licence: string; href: string }
export type Project = {
  slug: string; title: string; big: string; blurb: string; tools: string[]
  nums?: { n: number; label: string }[]
  demo: 'film' | 'wipe' | 'poll'
  description: string
  what: string[]; how: { title: string; text: string }[]; problem: { title: string; text: string[] }
  shots: Shot[][]
  live?: string; code?: string; credits?: Credit[]
}

const wide = (src: string, alt: string): Shot => ({ src: `/media/${src}.webp`, alt, w: 1440, h: 900 })
const by4 = 'CC BY-SA 4.0'
const commons = 'https://commons.wikimedia.org/wiki/File:'

export const projects: Project[] = [
  {
    slug: 'globe-journey', title: 'Globe Journey', demo: 'film',
    big: 'One camera flies around a 3D Earth as you scroll.',
    blurb: 'It passes sunrise, eight cities and the night side, then pulls back past the Moon. A design study for a fictional agency, also packaged as a Drupal module.',
    tools: ['Three.js', 'GSAP', 'Drupal'],
    nums: [{ n: 8, label: 'cities on the tour' }, { n: 5, label: 'chapters, one camera move' }],
    description: 'A scroll-driven 3D Earth landing page built with Three.js and GSAP, also packaged as a Drupal module.',
    what: [
      'Globe Journey is a landing page for Meridian Outreach, an agency I made up. The globe turns to face each city as its card reaches the middle of the screen, then arcs spread out from London and the city lights come up.',
      'The same engine runs as a Drupal module. Editors build the journey out of paragraphs, and the page prints the same markup as the standalone version.',
    ],
    how: [
      { title: 'The page is the script', text: 'Chapters, cities and figures are plain HTML. The 3D engine reads them from the page, so changing the content changes the flight.' },
      { title: 'It scales to the device', text: 'Phones and slower machines get smaller textures and fewer stars: 8,000 in place of 20,000. Without WebGL, visitors see a still image.' },
      { title: 'It respects reduced motion', text: 'The camera travel becomes simple fades, and the drifting and counting stop.' },
    ],
    problem: { title: 'Keeping the globe in step with the text', text: [
      'At first the camera followed how far down the whole page you had scrolled. Chapters have different heights, so the scene slowly slid out of step with the words beside it.',
      'Now each chapter measures its own progress, from the middle of the screen. The globe faces a city exactly while that city’s card is centred.',
    ] },
    shots: [[wide('globe-1', 'The opening: sunrise over the edge of the Earth')], [wide('globe-3', 'The globe facing London beside its city card'), wide('globe-2', 'Arcs spreading from London to other cities')]],
    live: 'https://globe-landing.vercel.app/', code: 'https://github.com/alanyurisevic/globe-landing',
    credits: [
      { what: 'Earth by day and ocean depth', who: 'NASA Earth Observatory, Blue Marble', licence: 'Public domain', href: 'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/' },
      { what: 'Earth at night', who: 'NASA Earth Observatory, Black Marble', licence: 'Public domain', href: 'https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/' },
      { what: 'The Moon', who: 'NASA Scientific Visualization Studio', licence: 'Public domain', href: 'https://svs.gsfc.nasa.gov/4720' },
      { what: 'Mexico City', who: 'Juan Carlos Fonseca Mata', licence: by4, href: commons + 'Metro_de_la_Ciudad_de_M%C3%A9xico_23_07.jpg' },
      { what: 'Toronto', who: 'Transportfan70', licence: 'CC BY 4.0', href: commons + 'TTC_streetcar_Lake_Shore_Blvd.jpg' },
      { what: 'New York', who: 'Fixomatic', licence: by4, href: commons + 'Snow_on_a_stoop.JPG' },
      { what: 'London', who: 'Au Morandarte', licence: 'CC BY-SA 2.0', href: commons + 'London_Underground_C_Stock_5516_on_District_Line,_Ealing_Common_(13953435968).jpg' },
      { what: 'Lagos', who: 'Yellowcrunchy', licence: by4, href: commons + 'Balogun_Market,_Lagos_Island.jpg' },
      { what: 'Nairobi', who: 'Victor Njue', licence: by4, href: commons + 'Nairobi_Kenya_Transport_Bicycle_Matatu_Rainy_day.jpg' },
      { what: 'Dubai', who: 'Phil6007', licence: by4, href: commons + 'Abras_in_Dubai_Creek!.jpg' },
      { what: 'Mumbai', who: 'Everhard van Eimeren', licence: by4, href: commons + 'Mumbai_Suburban_Railway_passengers_hanging_off_doors_Mumbai_India_17Aug2006.jpg' },
    ],
  },
  {
    slug: 'pixel-portfolio', title: 'Pixel Portfolio', demo: 'wipe',
    big: 'The same portfolio told twice, in space and on a quest.',
    blurb: 'Every pixel is drawn in code on a small canvas and scaled up by whole numbers, so it stays sharp on any screen.',
    tools: ['React', 'TypeScript', 'Canvas'],
    nums: [{ n: 2, label: 'worlds to scroll through' }, { n: 0, label: 'image files in the scenes' }],
    description: 'A scroll-driven pixel-art portfolio with two worlds, drawn entirely in code with React and Canvas.',
    what: [
      'Scrolling moves a character between five stops, and each stop opens a panel. In one world a ship flies from planet to planet. In the other a knight walks a forest trail to a dragon’s peak.',
      'You can switch worlds at any point and keep your place in the story.',
    ],
    how: [
      { title: 'No sprite sheets', text: 'Planets, terrain and characters are drawn into a small grid of pixels, then scaled up by a whole number so nothing blurs.' },
      { title: 'The words are real text', text: 'The canvas is decoration. Everything you read is ordinary HTML that a screen reader can follow, and reduced motion holds the scenes still.' },
      { title: 'Shape decides the layout', text: 'Wide screens put the panel beside the scene and tall ones dock it at the bottom, from a 360-pixel phone to a 3440-pixel ultrawide.' },
    ],
    problem: { title: 'Drawing a galaxy on every frame', text: [
      'Drawn the simple way, the space scene needed about 115,000 noise calculations per frame for the nebula alone. That is too slow for smooth scrolling.',
      'The parts that don’t change are now drawn once and reused: the sky for each pair of planets, the shading on each sphere and the whole quest map. In my desktop tests, 95% of frames were drawn in about 4 milliseconds or less.',
    ] },
    shots: [[wide('space-2', 'The ship arriving at a red cratered planet'), wide('quest-3', 'The knight reaching the dragon’s snowy peak')], [wide('space-3', 'A purple planet seen from inside the cockpit')]],
    code: 'https://github.com/alanyurisevic/pixel-portfolio',
  },
  {
    slug: 'group-vote', title: 'Group Vote', demo: 'poll',
    big: 'Share a four-letter code and vote together from any phone.',
    blurb: 'The host asks, everyone answers, and the bars move as votes come in. Try it here with a sample poll.',
    tools: ['Node', 'WebSockets', 'plain JavaScript'],
    description: 'A live group voting app: share a four-letter code, vote from any phone and watch the results move.',
    what: [
      'A host starts a room and shares its code. Anyone can open the site, type the code and a name, and vote. There is nothing to install and no account to make.',
      'The host decides whether voters see results as they arrive or only when voting closes.',
    ],
    how: [
      { title: 'Everyone stays in step', text: 'Each vote goes to the server over a live connection, and every screen in the room updates at once.' },
      { title: 'It picks itself back up', text: 'If a phone loses its connection, the page reconnects on its own and keeps that person’s place in the room.' },
      { title: 'One small server', text: 'Rooms live in memory and close after four idle hours. There is no database to look after.' },
    ],
    problem: { title: 'Staying open without being abused', text: [
      'A site anyone can join by typing four letters is easy to flood with guesses, fake voters or oversized messages.',
      'Starting a room needs a host code, and joining, voting and connecting all have limits. The tests send the server malformed and oversized messages, then check that it is still running.',
    ] },
    shots: [[wide('vote', 'The host’s screen: a room code, eight voters and a live bar chart'), { src: '/media/phone.webp', alt: 'The same poll on a voter’s phone', w: 780, h: 1688 }]],
    code: 'https://github.com/alanyurisevic/group-voting',
  },
]

export const pathOf = (p: Project) => `/work/${p.slug}/`
/** The project after this one, going round to the first. */
export const nextOf = (p: Project) => projects[(projects.indexOf(p) + 1) % projects.length]
