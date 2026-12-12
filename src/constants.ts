import { Book, BookCategory, Department } from './types';
import { resolveMaterialCoverUrl } from './utils/coverUrl';

export const LASU_FACULTIES_AND_SCHOOLS = [
  'Faculty of Computing and Information Technology',
  'Faculty of Science',
  'Faculty of Engineering',
  'Faculty of Management Sciences',
  'Faculty of Social Sciences',
  'Faculty of Arts',
  'Faculty of Education',
  'Faculty of Law',
  'Faculty of Basic Medical Sciences',
  'Faculty of Clinical Sciences',
  'Faculty of Dentistry',
  'Faculty of Allied Health Sciences',
  'Faculty of Environmental Sciences',
  'School of Agriculture',
  'School of Communications',
  'School of Transport',
  'School of Library, Archival and Information Science',
  'School of Creativity, Culture and Tourism Studies',
  'School of Postgraduate Studies',
];

export const DEFAULT_DEPARTMENTS: Department[] = [
  { name: 'Computer Science', slug: 'computer-science', faculty_or_school: 'Faculty of Computing and Information Technology' },
  { name: 'Biochemistry', slug: 'biochemistry', faculty_or_school: 'Faculty of Science' },
  { name: 'Botany', slug: 'botany', faculty_or_school: 'Faculty of Science' },
  { name: 'Chemistry', slug: 'chemistry', faculty_or_school: 'Faculty of Science' },
  { name: 'Fisheries', slug: 'fisheries', faculty_or_school: 'Faculty of Science' },
  { name: 'Mathematics', slug: 'mathematics', faculty_or_school: 'Faculty of Science' },
  { name: 'Microbiology', slug: 'microbiology', faculty_or_school: 'Faculty of Science' },
  { name: 'Physics', slug: 'physics', faculty_or_school: 'Faculty of Science' },
  { name: 'Zoology and Environmental Biology', slug: 'zoology-and-environmental-biology', faculty_or_school: 'Faculty of Science' },
  { name: 'Aeronautical and Astronautical Engineering', slug: 'aeronautical-and-astronautical-engineering', faculty_or_school: 'Faculty of Engineering' },
  { name: 'Chemical and Polymer Engineering', slug: 'chemical-and-polymer-engineering', faculty_or_school: 'Faculty of Engineering' },
  { name: 'Civil Engineering', slug: 'civil-engineering', faculty_or_school: 'Faculty of Engineering' },
  { name: 'Electronics and Computer Engineering', slug: 'electronics-and-computer-engineering', faculty_or_school: 'Faculty of Engineering' },
  { name: 'Industrial and Systems Engineering', slug: 'industrial-and-systems-engineering', faculty_or_school: 'Faculty of Engineering' },
  { name: 'Mechanical Engineering', slug: 'mechanical-engineering', faculty_or_school: 'Faculty of Engineering' },
  { name: 'Accounting', slug: 'accounting', faculty_or_school: 'Faculty of Management Sciences' },
  { name: 'Banking and Finance', slug: 'banking-and-finance', faculty_or_school: 'Faculty of Management Sciences' },
  { name: 'Business Administration', slug: 'business-administration', faculty_or_school: 'Faculty of Management Sciences' },
  { name: 'Industrial Relations and Personnel Management', slug: 'industrial-relations-and-personnel-management', faculty_or_school: 'Faculty of Management Sciences' },
  { name: 'Insurance', slug: 'insurance', faculty_or_school: 'Faculty of Management Sciences' },
  { name: 'Local Government Administration and Development Studies', slug: 'local-government-administration-and-development-studies', faculty_or_school: 'Faculty of Management Sciences' },
  { name: 'Marketing', slug: 'marketing', faculty_or_school: 'Faculty of Management Sciences' },
  { name: 'Project Management Technology', slug: 'project-management-technology', faculty_or_school: 'Faculty of Management Sciences' },
  { name: 'Public Administration', slug: 'public-administration', faculty_or_school: 'Faculty of Management Sciences' },
  { name: 'Criminology and Security Studies', slug: 'criminology-and-security-studies', faculty_or_school: 'Faculty of Social Sciences' },
  { name: 'Economics', slug: 'economics', faculty_or_school: 'Faculty of Social Sciences' },
  { name: 'Geography and Planning', slug: 'geography-and-planning', faculty_or_school: 'Faculty of Social Sciences' },
  { name: 'Political Science', slug: 'political-science', faculty_or_school: 'Faculty of Social Sciences' },
  { name: 'Psychology', slug: 'psychology', faculty_or_school: 'Faculty of Social Sciences' },
  { name: 'Social Work', slug: 'social-work', faculty_or_school: 'Faculty of Social Sciences' },
  { name: 'Sociology', slug: 'sociology', faculty_or_school: 'Faculty of Social Sciences' },
  { name: 'English Language', slug: 'english-language', faculty_or_school: 'Faculty of Arts' },
  { name: 'English Literature', slug: 'english-literature', faculty_or_school: 'Faculty of Arts' },
  { name: 'Foreign Languages (French, Russian, Arabic, Portuguese)', slug: 'foreign-languages-french-russian-arabic-portuguese', faculty_or_school: 'Faculty of Arts' },
  { name: 'History and International Studies', slug: 'history-and-international-studies', faculty_or_school: 'Faculty of Arts' },
  { name: 'Linguistics, African Languages and Communication Arts', slug: 'linguistics-african-languages-and-communication-arts', faculty_or_school: 'Faculty of Arts' },
  { name: 'Music', slug: 'music', faculty_or_school: 'Faculty of Arts' },
  { name: 'Philosophy', slug: 'philosophy', faculty_or_school: 'Faculty of Arts' },
  { name: 'Religions / Religious Studies', slug: 'religions-religious-studies', faculty_or_school: 'Faculty of Arts' },
  { name: 'Theatre Arts', slug: 'theatre-arts', faculty_or_school: 'Faculty of Arts' },
  { name: 'Adult Education', slug: 'adult-education', faculty_or_school: 'Faculty of Education' },
  { name: 'Educational Foundations and Counselling Psychology', slug: 'educational-foundations-and-counselling-psychology', faculty_or_school: 'Faculty of Education' },
  { name: 'Educational Management', slug: 'educational-management', faculty_or_school: 'Faculty of Education' },
  { name: 'Human Kinetics and Health Education', slug: 'human-kinetics-and-health-education', faculty_or_school: 'Faculty of Education' },
  { name: 'Language, Arts and Social Science Education', slug: 'language-arts-and-social-science-education', faculty_or_school: 'Faculty of Education' },
  { name: 'Science and Technology Education', slug: 'science-and-technology-education', faculty_or_school: 'Faculty of Education' },
  { name: 'Business Law', slug: 'business-law', faculty_or_school: 'Faculty of Law' },
  { name: 'Commercial and Industrial Law', slug: 'commercial-and-industrial-law', faculty_or_school: 'Faculty of Law' },
  { name: 'Jurisprudence and International Law', slug: 'jurisprudence-and-international-law', faculty_or_school: 'Faculty of Law' },
  { name: 'Private and Property Law', slug: 'private-and-property-law', faculty_or_school: 'Faculty of Law' },
  { name: 'Public Law', slug: 'public-law', faculty_or_school: 'Faculty of Law' },
  { name: 'Anatomy', slug: 'anatomy', faculty_or_school: 'Faculty of Basic Medical Sciences' },
  { name: 'Biochemistry (Basic Medical Sciences)', slug: 'biochemistry-basic-medical-sciences', faculty_or_school: 'Faculty of Basic Medical Sciences' },
  { name: 'Chemical Pathology', slug: 'chemical-pathology', faculty_or_school: 'Faculty of Basic Medical Sciences' },
  { name: 'Haematology and Blood Transfusion', slug: 'haematology-and-blood-transfusion', faculty_or_school: 'Faculty of Basic Medical Sciences' },
  { name: 'Medical Microbiology and Parasitology', slug: 'medical-microbiology-and-parasitology', faculty_or_school: 'Faculty of Basic Medical Sciences' },
  { name: 'Pathology and Forensic Medicine', slug: 'pathology-and-forensic-medicine', faculty_or_school: 'Faculty of Basic Medical Sciences' },
  { name: 'Pharmacology', slug: 'pharmacology', faculty_or_school: 'Faculty of Basic Medical Sciences' },
  { name: 'Physiology', slug: 'physiology', faculty_or_school: 'Faculty of Basic Medical Sciences' },
  { name: 'Anaesthesia', slug: 'anaesthesia', faculty_or_school: 'Faculty of Clinical Sciences' },
  { name: 'Behavioural Medicine', slug: 'behavioural-medicine', faculty_or_school: 'Faculty of Clinical Sciences' },
  { name: 'Community Health and Primary Care', slug: 'community-health-and-primary-care', faculty_or_school: 'Faculty of Clinical Sciences' },
  { name: 'Medicine and Surgery (MBBS)', slug: 'medicine-and-surgery-mbbs', faculty_or_school: 'Faculty of Clinical Sciences' },
  { name: 'Nursing Science', slug: 'nursing-science', faculty_or_school: 'Faculty of Clinical Sciences' },
  { name: 'Obstetrics and Gynaecology', slug: 'obstetrics-and-gynaecology', faculty_or_school: 'Faculty of Clinical Sciences' },
  { name: 'Paediatrics and Child Health', slug: 'paediatrics-and-child-health', faculty_or_school: 'Faculty of Clinical Sciences' },
  { name: 'Child Dental Health', slug: 'child-dental-health', faculty_or_school: 'Faculty of Dentistry' },
  { name: 'Oral and Maxillofacial Surgery', slug: 'oral-and-maxillofacial-surgery', faculty_or_school: 'Faculty of Dentistry' },
  { name: 'Oral Pathology and Oral Medicine', slug: 'oral-pathology-and-oral-medicine', faculty_or_school: 'Faculty of Dentistry' },
  { name: 'Preventive Dentistry', slug: 'preventive-dentistry', faculty_or_school: 'Faculty of Dentistry' },
  { name: 'Restorative Dentistry', slug: 'restorative-dentistry', faculty_or_school: 'Faculty of Dentistry' },
  { name: 'Medical Laboratory Science', slug: 'medical-laboratory-science', faculty_or_school: 'Faculty of Allied Health Sciences' },
  { name: 'Physiotherapy', slug: 'physiotherapy', faculty_or_school: 'Faculty of Allied Health Sciences' },
  { name: 'Radiography', slug: 'radiography', faculty_or_school: 'Faculty of Allied Health Sciences' },
  { name: 'Agricultural Economics', slug: 'agricultural-economics', faculty_or_school: 'School of Agriculture' },
  { name: 'Agriculture', slug: 'agriculture', faculty_or_school: 'School of Agriculture' },
  { name: 'Broadcasting', slug: 'broadcasting', faculty_or_school: 'School of Communications' },
  { name: 'Journalism', slug: 'journalism', faculty_or_school: 'School of Communications' },
  { name: 'Public Relations and Advertising', slug: 'public-relations-and-advertising', faculty_or_school: 'School of Communications' },
  { name: 'Transport Management and Operations', slug: 'transport-management-and-operations', faculty_or_school: 'School of Transport' },
  { name: 'Transport Planning and Policy', slug: 'transport-planning-and-policy', faculty_or_school: 'School of Transport' },
  { name: 'Transport Technology and Infrastructure', slug: 'transport-technology-and-infrastructure', faculty_or_school: 'School of Transport' },
  { name: 'Library and Information Science', slug: 'library-and-information-science', faculty_or_school: 'School of Library, Archival and Information Science' },
  { name: 'Postgraduate Studies', slug: 'postgraduate-studies', faculty_or_school: 'School of Postgraduate Studies' },
];

export const DEPARTMENTS = DEFAULT_DEPARTMENTS.map(d => d.name);

export const LEVELS = ['100L', '200L', '300L', '400L', '500L', 'Postgraduate'];

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getFallbackCover(
  courseCode?: string,
  title?: string,
  category?: string,
  department?: string,
  seedKey?: string
): string {
  const isNovel = category === 'Christian Novel';
  const code = (courseCode || (isNovel ? 'NOVEL' : 'DLCF')).toUpperCase().trim();
  const rawTitle = title || (isNovel ? 'Christian Novel' : 'Course Material');
  const cleanTitle = rawTitle.replace(/[<>&"]/g, '');
  const cleanDept = (department || (isNovel ? 'Inspirational' : 'LASU E-Library')).replace(/[<>&"]/g, '');

  const academicPalettes = [
    ['#047857', '#064e3b', '#34d399'],
    ['#1d4ed8', '#1e3a8a', '#60a5fa'],
    ['#0f766e', '#134e4a', '#2dd4bf'],
    ['#4338ca', '#312e81', '#818cf8'],
    ['#6d28d9', '#4c1d95', '#a78bfa'],
    ['#0369a1', '#0c4a6e', '#38bdf8'],
    ['#be123c', '#881337', '#fda4af'],
    ['#b45309', '#78350f', '#fbbf24'],
    ['#334155', '#0f172a', '#94a3b8'],
    ['#15803d', '#14532d', '#4ade80'],
  ];
  const novelPalettes = [
    ['#854d0e', '#451a03', '#fde047'],
    ['#9f1239', '#4c0519', '#fda4af'],
    ['#5b21b6', '#2e1065', '#c4b5fd'],
    ['#9a3412', '#431407', '#fdba74'],
  ];

  const seed = hashSeed(seedKey || `${code}|${cleanTitle}|${cleanDept}|${category || ''}`);
  const palettes = isNovel ? novelPalettes : academicPalettes;
  const [primaryGrad1, primaryGrad2, accentColor] = palettes[seed % palettes.length];
  const patternType = (seed >> 4) % 4;
  const angleType = (seed >> 8) % 3;

  const gradCoords =
    angleType === 0
      ? 'x1="0%" y1="0%" x2="100%" y2="100%"'
      : angleType === 1
      ? 'x1="100%" y1="0%" x2="0%" y2="100%"'
      : 'x1="0%" y1="20%" x2="100%" y2="80%"';

  let patternMarkup = '';
  if (patternType === 0) {
    patternMarkup = `<pattern id="pat" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"/></pattern>`;
  } else if (patternType === 1) {
    patternMarkup = `<pattern id="pat" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1.5" fill="rgba(255,255,255,0.12)"/></pattern>`;
  } else if (patternType === 2) {
    patternMarkup = `<pattern id="pat" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="20" stroke="rgba(255,255,255,0.06)" stroke-width="2"/></pattern>`;
  } else {
    patternMarkup = `<pattern id="pat" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/></pattern>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
    <defs>
      <linearGradient id="g" ${gradCoords}>
        <stop offset="0%" stop-color="${primaryGrad1}" />
        <stop offset="100%" stop-color="${primaryGrad2}" />
      </linearGradient>
      ${patternMarkup}
    </defs>
    <rect width="400" height="600" fill="url(#g)" />
    <rect width="400" height="600" fill="url(#pat)" />
    <circle cx="340" cy="110" r="95" fill="rgba(255,255,255,0.05)" />
    <circle cx="80" cy="500" r="110" fill="rgba(0,0,0,0.12)" />
    
    <!-- Spine effect -->
    <rect x="0" y="0" width="24" height="600" fill="rgba(0,0,0,0.3)" />
    <line x1="24" y1="0" x2="24" y2="600" stroke="rgba(255,255,255,0.2)" stroke-width="2" />
    
    <!-- Frame -->
    <rect x="42" y="32" width="326" height="536" rx="10" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.5" />
    <rect x="48" y="38" width="314" height="524" rx="8" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
    
    <!-- DLCF Header Badge -->
    <rect x="65" y="55" width="125" height="26" rx="13" fill="rgba(255,255,255,0.15)" />
    <text x="127" y="72" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="10" font-weight="700" fill="${accentColor}" text-anchor="middle" letter-spacing="1">DLCF LIBRARY</text>
    
    <!-- Center Course Badge -->
    <rect x="65" y="150" width="280" height="100" rx="16" fill="rgba(0,0,0,0.35)" stroke="rgba(255,255,255,0.15)" stroke-width="1.5" />
    <text x="205" y="212" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="36" font-weight="900" fill="#ffffff" text-anchor="middle" letter-spacing="2">${code.slice(0, 10)}</text>
    
    <!-- Title Text (2 lines) -->
    <text x="205" y="295" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="17" font-weight="700" fill="#ffffff" text-anchor="middle">
      <tspan x="205" dy="0">${cleanTitle.slice(0, 24)}</tspan>
      ${cleanTitle.length > 24 ? `<tspan x="205" dy="24">${cleanTitle.slice(24, 48)}</tspan>` : ''}
    </text>
    
    <!-- Divider & Department -->
    <line x1="65" y1="480" x2="345" y2="480" stroke="rgba(255,255,255,0.18)" stroke-width="1.5" />
    <text x="205" y="515" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="12" font-weight="600" fill="rgba(255,255,255,0.8)" text-anchor="middle">${cleanDept.slice(0, 34)}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const INITIAL_BOOKS: Book[] = [
  {
    id: '1',
    title: 'Introduction to Algorithms',
    category: BookCategory.ACADEMIC,
    description: 'A comprehensive guide to algorithms and data structures.',
    coverUrl: resolveMaterialCoverUrl({
      id: '1',
      courseCode: 'CSC 201',
      title: 'Introduction to Algorithms',
      department: 'Computer Science',
      imagekitEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT,
    }),
    downloadUrl: '#',
    department: 'Computer Science',
    courseCode: 'CSC 201',
    courseTitle: 'Data Structures and Algorithms',
    level: '200L',
  },
  {
    id: '2',
    title: 'The Pilgrim\'s Progress',
    category: BookCategory.CHRISTIAN_NOVEL,
    description: 'A classic Christian allegory of the soul\'s journey.',
    coverUrl: resolveMaterialCoverUrl({
      id: '2',
      title: 'The Pilgrim\'s Progress',
      imagekitEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT,
    }),
    downloadUrl: '#',
  },
  {
    id: '3',
    title: 'Calculus: Early Transcendentals',
    category: BookCategory.ACADEMIC,
    description: 'Essential calculus concepts for science and engineering.',
    coverUrl: resolveMaterialCoverUrl({
      id: '3',
      courseCode: 'MTH 101',
      title: 'Calculus: Early Transcendentals',
      department: 'Mathematics',
      imagekitEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT,
    }),
    downloadUrl: '#',
    department: 'Mathematics',
    courseCode: 'MTH 101',
    courseTitle: 'General Mathematics I',
    level: '100L',
  },
  {
    id: '4',
    title: 'In His Steps',
    category: BookCategory.CHRISTIAN_NOVEL,
    description: 'What would Jesus do? A challenge to modern discipleship.',
    coverUrl: resolveMaterialCoverUrl({
      id: '4',
      title: 'In His Steps',
      imagekitEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT,
    }),
    downloadUrl: '#',
  },
  {
    id: '5',
    title: 'Digital Logic Design',
    category: BookCategory.ACADEMIC,
    description: 'Fundamentals of digital systems and logic gates.',
    coverUrl: resolveMaterialCoverUrl({
      id: '5',
      courseCode: 'EEG 202',
      title: 'Digital Logic Design',
      department: 'Mechanical Engineering',
      imagekitEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT,
    }),
    downloadUrl: '#',
    department: 'Mechanical Engineering',
    courseCode: 'EEG 202',
    courseTitle: 'Digital Electronics',
    level: '200L',
  },
  {
    id: '6',
    title: 'The Screwtape Letters',
    category: BookCategory.CHRISTIAN_NOVEL,
    description: 'A satirical look at spiritual warfare through demonic correspondence.',
    coverUrl: resolveMaterialCoverUrl({
      id: '6',
      title: 'The Screwtape Letters',
      imagekitEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT,
    }),
    downloadUrl: '#',
  },
];
