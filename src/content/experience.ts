export type Job = { role: string; company: string; from: string; to: string; note?: string; text: string[]; tools: string[] }

// From Alan's resume, in its own words. The client sites he built at Avoq have their own section.
export const jobs: Job[] = [
  {
    role: 'Drupal Developer', company: 'Avoq', from: 'Apr 2022', to: 'Present',
    note: 'Formerly Subject Matter. Six-month contract through Fortitude Systems, then hired full-time in October 2022.',
    text: [
      'Build and maintain client sites in Drupal, WordPress and Webflow, turning Figma designs into accessible, responsive themes.',
      'Building a reusable library of animated Drupal components with GSAP, with content editable through Paragraphs and support for reduced-motion settings.',
      'Brought AI agents into the team’s workflow for building, debugging and documentation, with review and testing for accuracy and accessibility.',
    ],
    tools: ['Drupal', 'WordPress', 'Webflow', 'GSAP', 'Figma'],
  },
  {
    role: 'Front-End Developer', company: 'World Bank', from: 'Mar 2016', to: 'Apr 2022', note: 'Contract via Mindlance.',
    text: [
      'Led front-end theming and site builds for internal World Bank websites, including upgrades from Drupal 7 and 8 to Drupal 9.',
      'Built responsive, accessible interfaces for enterprise Drupal sites with Twig, SCSS and JavaScript.',
    ],
    tools: ['Drupal', 'Twig', 'SCSS', 'JavaScript', 'Acquia'],
  },
  {
    role: 'Front-End Developer', company: 'Robert Half Technology', from: 'Jun 2015', to: 'Feb 2016', note: 'Contract.',
    text: [
      'Built responsive components for an AngularJS digital classroom app, including HLS video streaming, interactive assessments and Chart.js data visualization.',
      'Helped build most of The Great Courses Plus website from scratch from custom page designs, plus landing pages for The Great Courses.',
    ],
    tools: ['AngularJS', 'Chart.js', 'HLS video'],
  },
  {
    role: 'Web Developer', company: 'Balance Interactive', from: 'Feb 2012', to: 'May 2015',
    text: ['Built Drupal sites across front end and back end, including an interactive map for the National Guard website, tested on desktop, tablet and mobile.'],
    tools: ['Drupal'],
  },
  {
    role: 'Drupal Developer', company: 'Targeted Victory', from: 'Oct 2011', to: 'Jan 2012',
    text: ['Built the mega menu, social media area and donation pages for Mitt Romney’s presidential campaign site.'],
    tools: ['Drupal'],
  },
  {
    role: 'Drupal Developer', company: 'Imageworks Studio', from: 'Dec 2008', to: 'Jul 2011',
    text: ['Ran development at a web design and marketing company, building custom Drupal themes and training clients to use them.'],
    tools: ['Drupal'],
  },
  {
    role: 'Junior Web Developer', company: 'Blue Water Media', from: 'Jun 2008', to: 'Dec 2008',
    text: ['Supported client websites and databases.'],
    tools: [],
  },
]
