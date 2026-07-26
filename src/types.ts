/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'student' | 'teacher';

export interface User {
  id: string;
  username: string;
  name: string;
  role: Role;
  schoolCode: string;
}

export interface Student {
  id: string;
  name: string;
  class: string;
  schoolCode: string;
}

export interface Teacher {
  id: string;
  name: string;
  schoolCode: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  description: string;
}

export interface TeacherSubject {
  teacherId: string;
  subjectId: string;
  className: string;
}

export interface StudentEnrollment {
  studentId: string;
  subjectId: string;
  className: string;
  progress: number; // 0-100
  lastActive: string; // ISO date string
}

export interface LearningProfile {
  studentId: string;
  subjectId: string;
  competency: string; // e.g. "Aljabar", "Geometri", "Logika"
  mastery: number; // 0-100
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export interface LearningActivity {
  id: string;
  studentId: string;
  subjectId: string;
  topic: string;
  type: 'Latihan' | 'Proyek STEM' | 'Studi Kasus' | 'Refleksi';
  score: number; // 0-100
  timestamp: string;
}

export interface RiskAnalysis {
  studentId: string;
  subjectId: string;
  riskLevel: 'HIJAU' | 'KUNING' | 'MERAH';
  riskScore: number; // 0-100
  reasons: string[];
  aiRecommendation: string;
  aiStatus: 'pending' | 'accepted' | 'rejected';
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface ContentMaterial {
  id: string;
  subjectId: string;
  topic: string;
  title: string;
  learningGoal: string;
  body: string; // Markdown supported content
  stemActivity: string; // Explaining the hands-on local project
  difficulty: 'MUDAH' | 'SEDANG' | 'SULIT';
  questions: QuizQuestion[];
  localContext: {
    region: string; // Local Context
    culture: string;
    description: string;
  };
}

export interface SyncStatus {
  lastSync: string | null;
  pendingChangesCount: number;
  isOnline: boolean;
  syncInProgress: boolean;
}
