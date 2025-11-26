export enum Severity {
  CRITICAL = 'Critical',
  SERIOUS = 'Serious',
  MODERATE = 'Moderate',
  MINOR = 'Minor'
}

export interface Violation {
  id: string;
  impact: Severity;
  title: string;
  description: string;
  remediation: string;
  affectedCode: string;
  wcagCriterion: string; // e.g., "1.1.1 Non-text Content"
}

export interface AuditReport {
  score: number;
  timestamp: string;
  violations: Violation[];
  summary: string;
}

export interface TestScript {
  framework: 'Playwright' | 'Cypress' | 'Jest';
  code: string;
  description: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  AUDIT = 'AUDIT',
  GENERATOR = 'GENERATOR'
}