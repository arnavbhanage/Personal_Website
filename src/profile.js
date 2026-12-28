// Public portfolio content. Store local documents in public/ and link from /.
export const contact = {
  email: 'abhanage06@gmail.com',
  linkedin: 'https://www.linkedin.com/in/arnav-bhanage-282698330/',
  github: 'https://github.com/arnavbhanage',
  resume: '/Arnav-Bhanage-Resume.pdf',
}

export const experience = {
  company: 'Reliance Jio',
  role: 'AI Intern',
  period: 'Present',
  description:
    'I’m helping develop an internal AI tool that analyses system logs to automate root cause analysis (RCA). The goal is to improve reliability and reduce the need for manual intervention.',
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
  'I’m a Computer Engineering undergraduate interested in how AI can make financial systems more useful and reliable.',
  'I’m drawn to applied AI engineering because a prediction is only part of the problem. How should a banking system respond when a payment looks unusual? How can it protect the transaction without getting in the way of the person making it?',
  'Those questions guide what I’m learning about banking technology, payment infrastructure and secure transaction processing.',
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
    'I led a three-member research team for an 80-delegate conference. I coordinated the drafting and review of committee materials, and we checked the claims delegates would rely on in debate.',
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
    ['Intelligent automation', 'AI agents, Model Context Protocol (MCP) and root cause analysis'],
    ['Financial infrastructure', 'Banking systems, cash flow forecasting and payment processing'],
    ['Transaction security', 'Post-quantum cryptography and secure financial transactions'],
  ],
}

export const personal = {
  recognition: 'I received a Special Mention at TCET MUN 2024.',
  football: 'FC Barcelona supporter',
}
