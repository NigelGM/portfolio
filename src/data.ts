// All the words on the site live here. Wrap text in ==double equals== to highlight it.
import type { IconName } from './icons'

export const github = 'https://github.com/NigelGM'
export const linkedin = 'https://www.linkedin.com/in/nigelmorais'
export const rallyUrl = 'https://rally-sg.vercel.app'
export const resume = './Nigel-Gabriel-Morais-Resume.pdf'
export const lookingFor = 'July to December 2027 Internship or Full-Time Software Engineer Role'

export const sections = [
  { id: 'top', label: 'Identity' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'work', label: 'Work' },
  { id: 'education', label: 'Education' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'contact', label: 'Contact' },
] as const

/* ---------- Identity ---------- */

export const greeting = 'Hi, I’m Nigel!'
export const headline = 'Software Engineer who builds secure products people use'
export const introduction = [
  'I combine ==Cybersecurity, Software Engineering and AI== to build technology that does good.',
  'I co-founded Rally and led its technology ==from founding to a live pilot in under a year==. At the National Volunteer and Philanthropy Centre, my automation has ==cut manual administrative work by 30%==.',
  'I study Information Security at NUS, researched Windows security at CSIT, and volunteer with seniors and children.',
]
export const looking = 'I am currently looking for a July to December 2027 internship or a full-time Software Engineer role.'
export const typed = ['Building Rally, so plans leave the group chat', 'Looking for an internship or full-time role']

export const stats = [
  { figure: '<1 Year', text: 'From founding Rally to a live pilot' },
  { figure: '75+', text: 'Security checks on a mobile app in under 45 seconds, with Securify' },
  { figure: '<100 ms', text: 'To show caregivers live patient readings at PneuRelief' },
  { figure: '2nd', text: 'In my whole diploma, earning a Cisco Systems Silver Medal' },
]

/* ---------- Projects ---------- */

export type Project = { id: string; name: string; meta: string; tagline?: string; intro: string; why?: { figure: string; text: string; source: string; url: string }; points: string[]; links?: { label: string; url: string }[] }
export const projects: Record<'rally' | 'clinic' | 'securify', Project> = {
  rally: {
    id: 'rally',
    name: 'Rally',
    meta: 'Co-Founder and CTO, January 2026 to Present. Live in Pilot',
    tagline: 'Make plans, not small talk.',
    intro: 'Too many plans die in the group chat. Rally turns them into real ones: small groups in Singapore, doing something they already like, in person.',
    why: {
      figure: '56%',
      text: 'of people aged 21 to 34 in a Singapore poll said they sometimes feel anxious talking to others in person. Rally makes the first step smaller: a small group, a clear plan and something to do together.',
      source: 'IPS Poll, 2023',
      url: 'https://mothership.sg/2024/01/ips-poll-young-singaporeans-loneliness/',
    },
    points: [
      '==No guesswork.== See the place, time, cost and group size before you sign up.',
      '==Easy to host.== Describe a plan in one line, and Rally fills in the form.',
      '==More than one good evening.== Say who you’d happily see again, then plan round two.',
      '==Vibe-Shielding.== Report or block anyone from a quest page. They aren’t told who reported them.',
      '==The 24-Hour Vault.== Quest chats are hidden after 24 hours, then deleted after about 30 days.',
    ],
    links: [{ label: 'See Rally Live', url: rallyUrl }],
  },
  clinic: {
    id: 'clinicconnect',
    name: 'ClinicConnect',
    meta: 'Software Engineer, January to April 2026',
    intro: 'Triage coordinators shouldn’t have to hunt through menus. ClinicConnect lets them type a command or click, and keeps both in step. Built in a student team.',
    points: [
      '==An estimated 30% faster== at entering patient data.',
      '==90% accurate== at sorting symptoms into 10 medical fields, with an AI assistant.',
      '==Built to be relied on,== with more than 50 automated tests covering over 85% of the code.',
    ],
    links: [{ label: 'See the Code', url: 'https://github.com/AY2526S2-CS2103-F11-4/tp' }, { label: 'Project Site', url: 'https://ay2526s2-cs2103-f11-4.github.io/tp/' }],
  },
  securify: {
    id: 'securify',
    name: 'Securify',
    meta: 'Core Developer, January 2026 to Present',
    intro: 'One overlooked setting can put everyone who uses an app at risk. Securify checks Android and iOS apps, so problems get fixed before attackers find them.',
    points: [
      '==Fast enough for every build.== All the checks finish in under 45 seconds.',
      '==Clear on what matters.== Findings fall into eight areas, each with a risk score and proof.',
      '==40% less time spent fixing== for developers, and a plain summary for decision-makers.',
    ],
  },
}

// Sample quests for the island. Names and plans are made up, and the page says so.
export type Quest = { tag: string; title: string; when: string; where: string; cost: string; people: string[] }
export const groupSize = 4
export const quests: Quest[] = [
  { tag: 'Picnic', title: 'Sunset Picnic by the Sea', when: 'Saturday, 5.30 pm', where: 'East Coast Park', cost: 'Free', people: ['Mei', 'Arjun', 'Farah'] },
  { tag: 'Board Games', title: 'Board Games and Kopi', when: 'Sunday, 2 pm', where: 'A kopitiam in Tiong Bahru', cost: 'About $6', people: ['Jun Wei', 'Priya'] },
  { tag: 'Supper', title: 'Hawker Supper Crawl', when: 'Friday, 8 pm', where: 'Old Airport Road', cost: 'About $12', people: ['Siti', 'Daniel', 'Kai'] },
]

/* ---------- Skills ---------- */

// Each skill says where it was used, or what for. Add one here, and its logo in icons.ts.
export type Skill = { icon: IconName; name: string; used?: string; purpose?: string }
export const skillNote = (s: Skill) => (s.used ? `Used in ${s.used}` : `For ${s.purpose}`)
export const skillGroups: { name: string; skills: Skill[] }[] = [
  {
    name: 'Code and Interfaces',
    skills: [
      { icon: 'python', name: 'Python', used: 'Securify, PneuRelief and SystemEngineer360' },
      { icon: 'typescript', name: 'TypeScript', used: 'Rally and PneuRelief' },
      { icon: 'java', name: 'Java', used: 'ClinicConnect' },
      { icon: 'react', name: 'React and React Native', used: 'Rally, PneuRelief and SystemEngineer360' },
    ],
  },
  {
    name: 'Apps and Data',
    skills: [
      { icon: 'nextjs', name: 'Next.js', used: 'Rally' },
      { icon: 'fastapi', name: 'FastAPI', used: 'PneuRelief' },
      { icon: 'postgresql', name: 'PostgreSQL', used: 'Rally and PneuRelief' },
      { icon: 'neo4j', name: 'Neo4j', used: 'SystemEngineer360' },
    ],
  },
  {
    name: 'AI and Automation',
    skills: [
      { icon: 'openai', name: 'OpenAI API', used: 'Securify and ClinicConnect' },
      { icon: 'powerautomate', name: 'Power Automate', used: 'internship work' },
      { icon: 'sharepoint', name: 'SharePoint', used: 'internship work' },
      { icon: 'githubactions', name: 'GitHub Actions', used: 'Securify' },
    ],
  },
  {
    name: 'Security and Systems',
    skills: [
      { icon: 'owasp', name: 'OWASP Mobile and Web Security', used: 'Securify' },
      { icon: 'cisco', name: 'Cisco Networking', used: 'SystemEngineer360 and Cisco NetAcad Riders' },
      { icon: 'windows', name: 'Windows Security', used: 'CSIT' },
      { icon: 'git', name: 'Git', used: 'every project here' },
    ],
  },
  {
    name: 'Security Tools',
    skills: [
      { icon: 'burpsuite', name: 'Burp Suite', purpose: 'testing the security of web apps' },
      { icon: 'kalilinux', name: 'Kali Linux', purpose: 'penetration testing' },
      { icon: 'wireshark', name: 'Wireshark', purpose: 'inspecting network traffic' },
      { icon: 'splunk', name: 'Splunk', purpose: 'searching logs and spotting threats' },
    ],
  },
]

/* ---------- Stems: newest first, so the stem grows upwards ---------- */

export type Leaf = { name: string; why?: string }
export type Shoot = { id: string; dates: string; title: string; sub: string; points?: string[]; leaves?: Leaf[]; note?: string; now?: boolean }

export const work: Shoot[] = [
  {
    id: 'nvpc', now: true, dates: 'Jun 2026 to Present',
    title: 'National Volunteer and Philanthropy Centre', sub: 'Software Engineering & Automation Intern',
    points: [
      'Cut ==manual administrative work by 30%== by extending the central contract repository.',
      'Made internal workflows ==40% more reliable and efficient== through automation and careful testing.',
      'Helped raise ==productivity by 30%== by working with teams to introduce secure automation and AI.',
    ],
  },
  {
    id: 'rallytheworld', now: true, dates: 'Jan 2026 to Present',
    title: 'RallyTheWorld', sub: 'Co-Founder and CTO',
    points: [
      'Co-founded the startup behind Rally, and lead its technology.',
      'Took it from ==founding to a live pilot in under a year==.',
      'Built safety in from the start, with Vibe-Shielding and The 24-Hour Vault.',
    ],
  },
  {
    id: 'commit', dates: 'Sep 2025 to Apr 2026',
    title: 'NUSSU CommIT', sub: 'Software Engineer, Technical Cell',
    points: ['Back-end web development and project management for the NUS Students’ Union’s IT Committee.'],
  },
  {
    id: 'pneurelief', dates: 'Aug 2025 to Feb 2026',
    title: 'PneuRelief', sub: 'Full-Stack Software Engineer',
    points: [
      'Helped a ==hackathon project become a startup== that aims to prevent pressure ulcers in high-risk patients.',
      'Cut ==caregiver navigation time by 40%== by turning complex pressure data into clear insights.',
      'Built the caregiver app with four other engineers, and kept patient data available even offline.',
    ],
  },
  {
    id: 'research', dates: 'Jul 2025 to Jan 2026',
    title: 'NUS Computing', sub: 'Research Assistant',
    points: ['Researched ==machine learning and 5G security== under an NUS professor.'],
  },
  {
    id: 'csit', dates: 'Sep 2023 to Feb 2024',
    title: 'Centre for Strategic Infocomm Technologies', sub: 'Cybersecurity Software Researcher Intern',
    leaves: [{ name: 'Internship Grade: A' }],
    points: [
      'Led research into ==Windows security==, to help defend against attacks.',
      'Compared how Windows protections have improved across versions.',
      'Cut ==false positives by 40%== using feedback from a 200-person pilot, and had releases ready two weeks early.',
    ],
  },
  {
    id: 'se360', dates: 'Jun to Jul 2022',
    title: 'SystemEngineer360', sub: 'Software Engineer Intern',
    points: [
      'Improved ==team time management by 40%== with a project-tracking platform and interactive dashboards.',
      'Cut ==device setup time by 60%== while modernising more than 50 workstations.',
      'Set up network devices for company projects at different sites.',
    ],
  },
]

export const education: Shoot[] = [
  {
    id: 'nus', now: true, dates: 'Aug 2024 to Present',
    title: 'National University of Singapore', sub: 'Bachelor of Computing in Information Security with Honours',
    leaves: [
      { name: 'SoC Student Award, Bronze (Leadership)', why: 'School of Computing, 2026' },
      { name: 'University Engineering Scholarship', why: 'Ministry of Education, 2024' },
    ],
    note: 'Software Engineering, Computer Security, Systems Security, Software Security, Penetration Testing',
  },
  {
    id: 'sp', dates: 'Apr 2021 to Apr 2024',
    title: 'Singapore Polytechnic', sub: 'Diploma with Merit in Computer Engineering (Cybersecurity)',
    leaves: [
      { name: 'Cisco Systems Silver Medal and Book Prize', why: 'Second in the whole diploma, 2024' },
      { name: 'Diploma with Merit', why: 'Top 10% of the graduating cohort, 2024' },
      { name: 'CSIT Diploma Scholarship', why: 'Centre for Strategic Infocomm Technologies, 2022 to 2024' },
      { name: 'Edusave Skills Award', why: 'For at most 10% of each course, 2024' },
      { name: 'Director’s Honours Roll', why: 'Top 10% of the cohort in Year 2, 2023' },
      { name: 'Huawei Book Prize', why: 'Top two students in the course, 2023' },
      { name: 'Cisco NetAcad Riders, Silver', why: 'Top 15% in Asia Pacific, Japan and China, 2023' },
      { name: 'Edusave Certificate of Achievement', why: 'Top 25% of the cohort, 2023 and 2024' },
    ],
    note: 'Computer Networks, Firewall Technologies, Network Hacking, AI in Cybersecurity',
  },
]

/* ---------- Leadership and volunteering ---------- */

export type Kind = 'Leadership' | 'Volunteering' | 'Communities'
// Each span is [first month, last month]. Leave out the last month if it is still going.
// Roles marked top are shown first. The rest appear with Show All, or when a group is pressed.
export type Role = { kind: Kind; top?: boolean; role: string; org: string; spans: [string, string?][]; extra?: string }
export const community: Role[] = [
  { kind: 'Leadership', top: true, role: 'Operations Director, SoC Computing Day', org: 'NUS Students’ Computing Club', spans: [['2025-11']] },
  { kind: 'Leadership', top: true, role: 'Finance Secretary, Three Student Events', org: 'NUS Students’ Computing Club', spans: [['2024-11', '2025-07'], ['2025-11', '2026-05']], extra: 'Computing Bash, LifeHack and Youth Engagement' },
  { kind: 'Leadership', role: 'Programmes Head, Freshmen Orientation Week', org: 'NUS Students’ Computing Club', spans: [['2024-11', '2025-07']], extra: 'Also an Orientation Group Leader' },
  { kind: 'Leadership', top: true, role: 'Project Director, SoC Meliorium and Exam Welfare Packs', org: 'NUS Students’ Computing Club', spans: [['2024-11', '2025-04']] },
  { kind: 'Leadership', role: 'Exco Member, EEE Student Ambassadors', org: 'Singapore Polytechnic', spans: [['2023-01', '2024-02']] },
  { kind: 'Leadership', role: 'Student Leader, Peer Tutoring Committee', org: 'Singapore Polytechnic', spans: [['2022-11', '2023-11']], extra: 'One of Five' },
  { kind: 'Leadership', role: 'Treasurer, Strength Athletics', org: 'Singapore Polytechnic', spans: [['2022-03', '2023-03']] },
  { kind: 'Volunteering', top: true, role: 'Silver Generation Ambassador', org: 'Agency for Integrated Care', spans: [['2026-08']] },
  { kind: 'Volunteering', top: true, role: 'Assistant-in-Charge, PH Programming for Kids', org: 'National University of Singapore', spans: [['2025-09', '2026-07'], ['2026-09']] },
  { kind: 'Volunteering', role: 'Senior Volunteer Feeder', org: 'NUS Catcafe', spans: [['2024-12']], extra: 'Senior since Jan 2026' },
  { kind: 'Volunteering', role: 'Laptop Stocktaking Volunteer', org: 'Engineering Good', spans: [['2022-12', '2024-09']] },
  { kind: 'Volunteering', role: 'Peer Tutor', org: 'Singapore Polytechnic', spans: [['2022-05', '2023-11']] },
  { kind: 'Communities', role: 'Youth Wing Member', org: 'ISC2 Singapore Chapter', spans: [['2024-08', '2025-08']] },
  { kind: 'Communities', role: 'Member', org: 'NUS Hackers', spans: [['2024-06', '2025-06']] },
]

/* ---------- Places the AI assistant can point to ---------- */

export const places: { id: string; name: string }[] = [
  ...Object.values(projects).map((p) => ({ id: p.id, name: p.name })),
  ...[...work, ...education].map((s) => ({ id: s.id, name: s.title })),
  { id: 'skills', name: 'Skills' },
  { id: 'leadership', name: 'Leadership and Volunteering' },
  { id: 'contact', name: 'Contact' },
]
