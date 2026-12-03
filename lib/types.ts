export interface ResearchProject {
  title: string;
  description: string;
  tags: string[];
  link?: string;
  mentor?: string;
}

export interface ProfileLinks {
  github?: string;
  linkedin?: string;
  website?: string;
  paper?: string;
}

export interface PrivacySettings {
  hideSchool: boolean;
  hideEmail: boolean;
}

export interface StudentProfile {
  id: string;
  slug: string;
  email: string;
  name: string;
  school: string;
  grade: string;
  headline: string;
  bio: string;
  subjects: string[];
  skills: string[];
  researchAndProjects: ResearchProject[];
  links: ProfileLinks;
  isBuildemicsResearcher: boolean;
  cohort?: string;
  consentPublic: boolean;
  privacy: PrivacySettings;
  updatedAt: string;
}

export interface SessionUser {
  email: string;
  name: string;
  isAdmin?: boolean;
}
