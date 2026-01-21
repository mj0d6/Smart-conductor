
export const TARGET_COUNT = 22431;
export const MONTHLY_TARGET = 350000;
export const INCENTIVE_THRESHOLD = 0.60; // 60%

export enum CollectionStatus {
  PROMISED = 'وعد سداد',
  NO_ANSWER = 'بدون اجابه',
  WRONG_DATA = 'بيانات خاطئة',
  CALLBACK = 'Call Back',
  DECEASED = 'متوفي',
  HOPELESS = 'ميؤوس',
  SETTLED = 'تم السداد',
  REFUSED = 'رافض الدفع'
}

export type FixationOption = 'KEEP' | 'Rotation 1' | 'Rotation 2' | 'Rotation 3' | 'NEW';

export interface User {
  collectorName: string;
  username: string;
  password: string;
  isAdmin?: boolean;
  supervisorName?: string;
}

export interface Customer {
  id: string;
  name: string; // 1
  accountNumber: string; // 2
  amount: number; // 3 (المديونية)
  fixation: FixationOption; // 4
  status: CollectionStatus; // 5 (الاكشن)
  followUpDate?: string; // 6
  idNumber: string; // 7
  mobile: string; // 8
  collectorName: string; // 10
  collectorId: string; // 11
  supervisorName: string; // 12
  product: 'PF' | 'AL' | 'CC'; // 13
  debtAge: string; // 14 (أيام التعثر أو الشريحة)
  businessEvaluation: 'Yes' | 'No'; // 15
  freezeDate: string; // 16
  ageOver60: 'Yes' | 'No'; // 17
  salaryClient: 'Yes' | 'No'; // 18
  isDeceased: 'Yes' | 'No'; // 19
  unarchivedBond: 'Yes' | 'No'; // 20
  frozenAmount: number; // 21
  caseNumber: string; // 22
  executiveReferenceNumber: string; // 23
  courtName: string; // 24
  sabilOrderNumber: string; // 25
  orderNotes: string; // 26
  discountRate: number; // 27
  settlementAmount: number; // 28
  paymentAmount: number; // 29
}

// واجهة لتحليل أداء الموظف بناءً على "مؤشرات العدالة" في المستند
export interface EmployeeFairnessStats {
  collectorName: string;
  totalBalance: number;
  accountCount: number;
  earlyDelinquencyCount: number; // 0-2 months
  deceasedCount: number;
  legalCount: number;
  salaryCount: number;
  collectedAmount: number;
  operationalCollected: number; // بدون المتوفين
  realRecoveryPotentialScore: number; // المؤشر الذكي (RRPS)
  achievementRate: number;
  isIncentiveEligible: boolean;
}
