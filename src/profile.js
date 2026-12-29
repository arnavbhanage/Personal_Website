// Public portfolio content. Store local documents in public/ and link from /.
export const contact = {
  email: 'abhanage06@gmail.com',
  linkedin: 'https://www.linkedin.com/in/arnav-bhanage-282698330/',
  github: 'https://github.com/arnavbhanage',
  resume: '/Arnav-Bhanage-Resume.pdf',
}

export const experience = {
  company: 'JIO',
  role: 'Intern',
  period: 'Present',
  description:
    'Contributing to an AI-driven operational intelligence tool for automated root cause analysis (RCA) using system logs. Working on intelligent diagnostic workflows to identify system anomalies, investigate failures and recommend corrective actions. Exploring proactive remediation mechanisms to automate issue resolution and reduce manual intervention.',
  goals: [
    ['Log analysis', 'Spot unusual patterns in system logs before they become larger problems.'],
    ['System diagnostics', 'Trace anomalies back to their likely root causes.'],
    ['Automated remediation', 'Initiate corrective actions in response to diagnosed issues.'],
  ],
}

export const papers = [
  {
    title:
      'Unified Generative AI Framework for Climate-Resilient Water-Pest Control and Pre-Harvest Price Prediction for Smallholders',
    domains: ['Generative AI', 'Climate-resilient agriculture', 'Price forecasting'],
    summary:
      'We explore how a single framework could help smallholder farmers make decisions about irrigation and pest control while estimating crop prices before harvest.',
    credit: 'Co-author',
    pdf: '/Agriculture.pdf',
  },
  {
    title: 'Effects of Cryptocurrencies on Global Markets',
    domains: ['Digital assets', 'Financial markets'],
    summary:
      'We examine how changes in cryptocurrency markets can influence the wider financial system across borders.',
    credit: 'Team leader',
    pdf: '/Crypto.pdf',
  },
]

export const about = [
  'I am a third-year Computer Engineering student at Thakur College of Engineering and Technology, currently interning at Jio in the AI domain.',
  'My interests lie at the intersection of artificial intelligence, financial technology and backend engineering, with a particular focus on intelligent financial infrastructure, payment systems and transaction security.',
  'I am passionate about building reliable, scalable systems that address real-world problems through applied machine learning, data-driven decision-making and secure system design.',
]

export const education = {
  institution: 'Thakur College of Engineering and Technology',
  location: 'Mumbai',
  degree: 'Bachelor of Engineering — Computer Engineering',
  status: 'In progress',
}

export const leadership = {
  role: 'Research Head',
  guide: '/TCET-MUN-2026-SPECPOL.pdf',
  organisation: 'TCET Model United Nations',
  description:
    'Led a three-member research team for an 80-delegate conference and approved committee materials. Wrote and reviewed research guides for factual accuracy and compliance with conference procedures.',
}

// Add a credential URL when available. Use status for courses still underway.
export const certifications = [
  { title: 'The Complete Python Developer', provider: 'Udemy · December 2025' },
  {
    title: 'AI in Financial Services: Foundations through Future Trends',
    provider: 'Saïd Business School, University of Oxford · Coursera',
    status: 'In progress',
  },
  {
    title: 'Machine Learning A-Z [2026]: ML, DL, AI with AWS, Python & R',
    provider: 'Udemy',
    status: 'In progress',
  },
]

export const skills = {
  applied: [
    ['Programming', 'Python, SQL, React and Git'],
    ['Applied AI', 'Feature engineering, scikit-learn and learning to rank with LightGBM'],
    ['Backend development', 'FastAPI, Flask, REST APIs, SQLite and testing with pytest'],
  ],
  exploring: [
    ['Intelligent automation', 'AI agents, Model Context Protocol (MCP) and root cause analysis (RCA)'],
    ['Financial infrastructure', 'Banking systems, cash flow forecasting and payment processing'],
    ['Transaction security', 'Post-quantum cryptography and secure financial transactions'],
  ],
}

export const personal = {
  recognition: 'Special Mention · TCET MUN 2024',
  football: 'FC Barcelona supporter since 2015',
  inspiration: 'Lionel Messi',
  prospect: 'Lamine Yamal',
  artists: ['The Weeknd', 'Tame Impala', 'Travis Scott', 'Olivia Dean', 'Don Toliver', 'The Marías'],
  games: ['Life is Strange', 'Detroit: Become Human', 'The Walking Dead'],
  interests: ['Geopolitics', 'Leadership', 'Public speaking', 'Finance', 'Reading', 'Personal growth'],
}
