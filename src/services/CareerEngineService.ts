import { CareerPath, StudySession, Task, Opportunity } from '../types';

export class CareerEngineService {
  static suggestPaths(studySessions: StudySession[], tasks: Task[]): CareerPath[] {
    const subjects = studySessions.map(s => s.subjectId.toLowerCase());
    const hasCode = subjects.some(s => s.includes('code') || s.includes('java') || s.includes('python') || s.includes('cs'));
    const hasMath = subjects.some(s => s.includes('math') || s.includes('calc') || s.includes('stat'));
    
    const paths: CareerPath[] = [];

    if (hasCode && hasMath) {
      paths.push({
        id: 'ds-1',
        name: 'Data Scientist',
        description: 'Build predictive models and extract insights from complex datasets.',
        matchPercentage: 92,
        salaryRange: '₹12L - ₹24L',
        requiredSkills: ['Python', 'SQL', 'Linear Algebra', 'ML Ops'],
        milestones: [
          { id: 'm1', title: 'Pandas Certification', isCompleted: true, type: 'Certificate' },
          { id: 'm2', title: 'Kaggle Competition Top 10%', isCompleted: false, type: 'Project' }
        ]
      });
    }

    if (hasCode) {
      paths.push({
        id: 'swe-1',
        name: 'Full Stack Engineer',
        description: 'Design and implement end-to-end software solutions.',
        matchPercentage: 85,
        salaryRange: '₹8L - ₹18L',
        requiredSkills: ['React', 'Node.js', 'System Design', 'PostgreSQL'],
        milestones: [
          { id: 'm3', title: 'Build Focus-Study App', isCompleted: true, type: 'Project' },
          { id: 'm4', title: 'AWS Cloud Practitioner', isCompleted: false, type: 'Certificate' }
        ]
      });
    }

    paths.push({
      id: 'pm-1',
      name: 'Product Manager',
      description: 'Lead product strategy and cross-functional teams.',
      matchPercentage: 70,
      salaryRange: '₹10L - ₹20L',
      requiredSkills: ['Agile', 'User Research', 'Wireframing', 'Market Analysis'],
      milestones: [
        { id: 'm5', title: 'Internship at Tech Startup', isCompleted: false, type: 'Project' }
      ]
    });

    return paths;
  }

  static findOpportunities(studySessions: StudySession[]): Opportunity[] {
    const subjects = studySessions.map(s => s.subjectId.toLowerCase());
    const codingHours = studySessions
      .filter(s => s.subjectId.toLowerCase().includes('code') || s.subjectId.toLowerCase().includes('cs'))
      .reduce((acc, s) => acc + s.duration, 0) / 60;

    const opportunities: Opportunity[] = [
      {
        id: 'opp-1',
        title: 'Google Generation Scholarship',
        organization: 'Google',
        type: 'Scholarship',
        deadline: '2024-05-15',
        reward: '$10,000',
        matchScore: 95
      }
    ];

    if (codingHours > 10) {
      opportunities.push({
        id: 'opp-2',
        title: 'Global AI Hackathon',
        organization: 'DeepMind',
        type: 'Hackathon',
        deadline: '2024-06-01',
        reward: '$5,000 + Internship',
        matchScore: 88
      });
    }

    return opportunities;
  }
}
