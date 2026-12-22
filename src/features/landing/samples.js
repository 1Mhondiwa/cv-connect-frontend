// The invented hire that the landing page follows from start to finish.
const day = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString();

export const SAMPLE_CV = {
  first_name: 'Amara',
  last_name: 'Okafor',
  headline: 'Senior Full-Stack Developer',
  years_experience: 8,
  skills: ['React', 'Node.js', 'PostgreSQL', 'TypeScript'].map((name) => ({ name })),
  work_experience: [
    { title: 'Senior Full-Stack Developer', company: 'Lumen Market', start_date: 'March 2022', end_date: 'Present', description: 'Rebuilt the checkout for an online market.' },
    { title: 'Web Developer', company: 'Palmgrove Studio', start_date: 'January 2018', end_date: 'February 2022', description: 'Built booking and payment pages.' },
  ],
  education: [{ degree: 'BSc', field: 'Computer Science', institution: 'University of Lagos', year: '2017' }],
};

export const REQUEST = {
  title: 'Rebuild our checkout flow',
  description: 'Our mobile checkout loses customers at the payment step. We need someone to redesign and rebuild it in React with proper tests.',
  status: 'pending',
  required_skills: ['React', 'TypeScript', 'Node.js'],
  min_experience: 5,
  preferred_location: 'Remote',
  budget_range: 'R75,000 - R150,000',
  urgency_level: 'high',
  created_at: day(-12),
};

export const RECOMMENDED = [
  { recommendation_id: 1, first_name: 'Amara', last_name: 'Okafor', headline: 'Senior Full-Stack Developer', availability_status: 'available', hourly_rate: 650, is_highlighted: true, admin_notes: 'Rebuilt two checkouts in the last three years, both with full test coverage.' },
  { recommendation_id: 2, first_name: 'Chloe', last_name: 'Dubois', headline: 'Frontend Developer', availability_status: 'available', hourly_rate: 480, admin_notes: 'Strong on accessibility and front-end detail.' },
];

export const CONTRACT = {
  project_title: REQUEST.title,
  project_description: 'React checkout with tests, delivered in six weeks.',
  status: 'active',
  agreed_rate: 650,
  rate_type: 'hourly',
  start_date: day(3),
  expected_end_date: day(45),
  signed_contract_pdf_path: 'signed',
  signed_contract_uploaded_at: day(0),
};

export const MESSAGES = [
  { from: 'Naledi', text: 'The signed contract is in. Welcome to the team!' },
  { from: 'Amara', text: 'Thank you! I start on the payment step.', isMine: true },
];
