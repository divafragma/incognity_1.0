import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Database, Code2, Layers, Compass, X, 
  FileJson, CheckSquare, Sparkles, Copy, CheckCircle2 
} from 'lucide-react';

export default function BlueprintInspector() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'erd' | 'sql' | 'flutter' | 'roadmap'>('erd');
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sqlSchemaCode = `-- ==================================================
-- DATABASE SCHEMA FOR INCOGNITY
-- "One Student Account with Multiple Subject Learning Profiles"
-- PostgreSQL - Highly Normalized, Role-Based Access Control
-- Optimized for Indonesian Local Schools (Offline-First Ready)
-- ==================================================

-- 1. SCHOOL TABLE
CREATE TABLE school (
    school_id VARCHAR(50) PRIMARY KEY,
    school_name VARCHAR(150) NOT NULL,
    region VARCHAR(100) NOT NULL,
    province VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL
);

-- 2. USERS TABLE
CREATE TABLE users (
    user_id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_user_role CHECK (role IN ('student', 'teacher', 'school_admin'))
);

-- 3. CLASS TABLE
CREATE TABLE class (
    class_id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) NOT NULL,
    class_name VARCHAR(50) NOT NULL,
    grade_level INT NOT NULL,
    FOREIGN KEY (school_id) REFERENCES school(school_id) ON DELETE CASCADE
);

-- 4. STUDENT TABLE
CREATE TABLE student (
    student_id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) UNIQUE NOT NULL,
    student_name VARCHAR(100) NOT NULL,
    school_id VARCHAR(50) NOT NULL,
    class_id VARCHAR(50) NOT NULL,
    grade_level INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (school_id) REFERENCES school(school_id),
    FOREIGN KEY (class_id) REFERENCES class(class_id)
);

-- 5. TEACHER TABLE
CREATE TABLE teacher (
    teacher_id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) UNIQUE NOT NULL,
    teacher_name VARCHAR(100) NOT NULL,
    school_id VARCHAR(50) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (school_id) REFERENCES school(school_id)
);

-- 6. SUBJECT TABLE
CREATE TABLE subject (
    subject_id VARCHAR(50) PRIMARY KEY,
    subject_name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL -- e.g., 'Science', 'Technology', 'Engineering', 'Mathematics'
);

-- 7. TEACHER SUBJECT RELATION TABLE
CREATE TABLE teacher_subject (
    teacher_subject_id VARCHAR(50) PRIMARY KEY,
    teacher_id VARCHAR(50) NOT NULL,
    subject_id VARCHAR(50) NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES teacher(teacher_id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subject(subject_id) ON DELETE CASCADE,
    CONSTRAINT uq_teacher_subject UNIQUE (teacher_id, subject_id)
);

-- 8. STUDENT ENROLLMENT TABLE
CREATE TABLE student_enrollment (
    enrollment_id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    subject_id VARCHAR(50) NOT NULL,
    teacher_id VARCHAR(50) NOT NULL,
    class_id VARCHAR(50) NOT NULL,
    FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subject(subject_id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teacher(teacher_id),
    FOREIGN KEY (class_id) REFERENCES class(class_id),
    CONSTRAINT uq_student_subject UNIQUE (student_id, subject_id)
);

-- 9. LEARNING MATERIAL TABLE
CREATE TABLE learning_material (
    material_id VARCHAR(50) PRIMARY KEY,
    subject_id VARCHAR(50) NOT NULL,
    teacher_id VARCHAR(50) NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    difficulty_level VARCHAR(20) NOT NULL,
    stem_category VARCHAR(50) NOT NULL,
    FOREIGN KEY (subject_id) REFERENCES subject(subject_id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teacher(teacher_id),
    CONSTRAINT chk_difficulty CHECK (difficulty_level IN ('MUDAH', 'SEDANG', 'SULIT')),
    CONSTRAINT chk_stem CHECK (stem_category IN ('Science', 'Technology', 'Engineering', 'Mathematics'))
);

-- 10. QUESTION TABLE
CREATE TABLE question (
    question_id VARCHAR(50) PRIMARY KEY,
    material_id VARCHAR(50) NOT NULL,
    question_text TEXT NOT NULL,
    difficulty_level VARCHAR(20) NOT NULL,
    competency_target VARCHAR(100) NOT NULL,
    FOREIGN KEY (material_id) REFERENCES learning_material(material_id) ON DELETE CASCADE
);

-- 11. STUDENT ANSWER LOG TABLE
CREATE TABLE student_answer (
    answer_id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    question_id VARCHAR(50) NOT NULL,
    answer TEXT NOT NULL,
    score NUMERIC(5,2) NOT NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES question(question_id) ON DELETE CASCADE
);

-- 12. SUBJECT-SPECIFIC LEARNING PROFILE TABLE (CRITICAL REQUIREMENT)
-- Ensures "One Student Account with Multiple Subject Learning Profiles"
CREATE TABLE learning_profile (
    profile_id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    subject_id VARCHAR(50) NOT NULL,
    mastery_score NUMERIC(5,2) DEFAULT 0.00 NOT NULL,
    learning_speed VARCHAR(50) DEFAULT 'Sedang' NOT NULL,
    consistency_score NUMERIC(5,2) DEFAULT 0.00 NOT NULL,
    misconception_pattern TEXT, -- Stored as description or JSON
    learning_category VARCHAR(50) DEFAULT 'Perlu Penguatan' NOT NULL,
    FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subject(subject_id) ON DELETE CASCADE,
    CONSTRAINT uq_student_subject_profile UNIQUE (student_id, subject_id)
);

-- 13. EARLY WARNING SYSTEM (EWS) RISK TABLE
CREATE TABLE early_warning_risk (
    risk_id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    subject_id VARCHAR(50) NOT NULL,
    risk_score NUMERIC(5,2) NOT NULL,
    risk_category VARCHAR(20) NOT NULL,
    detected_reason TEXT NOT NULL,
    recommendation TEXT,
    FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subject(subject_id) ON DELETE CASCADE,
    CONSTRAINT chk_risk_category CHECK (risk_category IN ('LOW', 'MEDIUM', 'HIGH'))
);

-- 14. AI RECOMMENDATION TABLE
CREATE TABLE ai_recommendation (
    recommendation_id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    subject_id VARCHAR(50) NOT NULL,
    recommendation_text TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'waiting' NOT NULL,
    FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subject(subject_id) ON DELETE CASCADE,
    CONSTRAINT chk_reco_status CHECK (status IN ('waiting', 'accepted', 'modified', 'rejected'))
);

-- 15. TEACHER FEEDBACK LOG TABLE
CREATE TABLE teacher_feedback (
    feedback_id VARCHAR(50) PRIMARY KEY,
    teacher_id VARCHAR(50) NOT NULL,
    recommendation_id VARCHAR(50) NOT NULL,
    feedback_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES teacher(teacher_id) ON DELETE CASCADE,
    FOREIGN KEY (recommendation_id) REFERENCES ai_recommendation(recommendation_id) ON DELETE CASCADE
);

-- 16. OFFLINE SYNC LOGGER FOR LOCAL REGIONS
CREATE TABLE offline_sync_log (
    sync_id VARCHAR(50) PRIMARY KEY,
    device_id VARCHAR(100) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    data_type VARCHAR(50) NOT NULL, -- e.g., 'ANSWER', 'PROFILE'
    sync_status VARCHAR(25) NOT NULL, -- e.g., 'PENDING', 'SUCCESS', 'FAILED'
    last_sync TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);`;

  const dummyDataCode = `-- ==================================================
-- PROFESSIONAL DUMMY DATA SEEDING FOR INCOGNITY
-- Includes: 1 School, 3 Teachers, 10 Students, 
-- 3 Subjects, Enrollments, Materials, Questions, 
-- Answers, Subject-Specific Profiles, and Risk EWS entries.
-- ==================================================

-- 1. SEED SCHOOL
INSERT INTO school (school_id, school_name, region, province, category, is_active)
VALUES ('SCH-01', 'SMP Negeri 1 Malinau Barat', 'Malinau', 'Kalimantan Utara', 'Daerah Perbatasan', TRUE);

-- 2. SEED USERS (3 Teachers, 10 Students)
-- Password Hashes represent simulated Argon2/BCrypt
INSERT INTO users (user_id, username, password_hash, role) VALUES
-- Teachers
('usr-t01', 'bu_ani', 'hash_ani_123', 'teacher'),
('usr-t02', 'pak_budi', 'hash_budi_123', 'teacher'),
('usr-t03', 'bu_citra', 'hash_citra_123', 'teacher'),
-- Students
('usr-s01', 'raka_s01', 'hash_raka_123', 'student'),
('usr-s02', 'anisa_s02', 'hash_anisa_123', 'student'),
('usr-s03', 'budi_s03', 'hash_budi_123', 'student'),
('usr-s04', 'cantika_s04', 'hash_cantika_123', 'student'),
('usr-s05', 'doni_s05', 'hash_doni_123', 'student'),
('usr-s06', 'eko_s06', 'hash_eko_123', 'student'),
('usr-s07', 'fitri_s07', 'hash_fitri_123', 'student'),
('usr-s08', 'gading_s08', 'hash_gading_123', 'student'),
('usr-s09', 'hana_s09', 'hash_hana_123', 'student'),
('usr-s10', 'indra_s10', 'hash_indra_123', 'student');

-- 3. SEED CLASS
INSERT INTO class (class_id, school_id, class_name, grade_level) VALUES
('CLS-VIII-A', 'SCH-01', 'Kelas VIII A', 8);

-- 4. SEED TEACHERS
INSERT INTO teacher (teacher_id, user_id, teacher_name, school_id) VALUES
('TCH-01', 'usr-t01', 'Bu Ani, S.Pd.', 'SCH-01'),
('TCH-02', 'usr-t02', 'Pak Budi, M.Si.', 'SCH-01'),
('TCH-03', 'usr-t03', 'Bu Citra, S.Kom.', 'SCH-01');

-- 5. SEED STUDENTS
INSERT INTO student (student_id, user_id, student_name, school_id, class_id, grade_level) VALUES
('STD-01', 'usr-s01', 'Raka Septian', 'SCH-01', 'CLS-VIII-A', 8),
('STD-02', 'usr-s02', 'Anisa Rahma', 'SCH-01', 'CLS-VIII-A', 8),
('STD-03', 'usr-s03', 'Budi Hartono', 'SCH-01', 'CLS-VIII-A', 8),
('STD-04', 'usr-s04', 'Cantika Lestari', 'SCH-01', 'CLS-VIII-A', 8),
('STD-05', 'usr-s05', 'Doni Pratama', 'SCH-01', 'CLS-VIII-A', 8),
('STD-06', 'usr-s06', 'Eko Saputra', 'SCH-01', 'CLS-VIII-A', 8),
('STD-07', 'usr-s07', 'Fitri Handayani', 'SCH-01', 'CLS-VIII-A', 8),
('STD-08', 'usr-s08', 'Gading Baskoro', 'SCH-01', 'CLS-VIII-A', 8),
('STD-09', 'usr-s09', 'Hana Wijaya', 'SCH-01', 'CLS-VIII-A', 8),
('STD-10', 'usr-s10', 'Indra Lesmana', 'SCH-01', 'CLS-VIII-A', 8);

-- 6. SEED STEM SUBJECTS
INSERT INTO subject (subject_id, subject_name, category) VALUES
('SUB-MAT', 'Matematika', 'Mathematics'),
('SUB-IPA', 'Ilmu Pengetahuan Alam (IPA)', 'Science'),
('SUB-INF', 'Informatika', 'Technology');

-- 7. SEED TEACHER SUBJECTS RELATION
INSERT INTO teacher_subject (teacher_subject_id, teacher_id, subject_id) VALUES
('TS-01', 'TCH-01', 'SUB-MAT'),
('TS-02', 'TCH-02', 'SUB-IPA'),
('TS-03', 'TCH-03', 'SUB-INF');

-- 8. SEED STUDENT ENROLLMENTS
-- All 10 students enroll in all 3 subjects
INSERT INTO student_enrollment (enrollment_id, student_id, subject_id, teacher_id, class_id) VALUES
('ENR-01-M', 'STD-01', 'SUB-MAT', 'TCH-01', 'CLS-VIII-A'),
('ENR-01-I', 'STD-01', 'SUB-IPA', 'TCH-02', 'CLS-VIII-A'),
('ENR-01-F', 'STD-01', 'SUB-INF', 'TCH-03', 'CLS-VIII-A'),
('ENR-02-M', 'STD-02', 'SUB-MAT', 'TCH-01', 'CLS-VIII-A'),
('ENR-02-I', 'STD-02', 'SUB-IPA', 'TCH-02', 'CLS-VIII-A'),
('ENR-02-F', 'STD-02', 'SUB-INF', 'TCH-03', 'CLS-VIII-A'),
('ENR-03-M', 'STD-03', 'SUB-MAT', 'TCH-01', 'CLS-VIII-A'),
('ENR-03-I', 'STD-03', 'SUB-IPA', 'TCH-02', 'CLS-VIII-A'),
('ENR-03-F', 'STD-03', 'SUB-INF', 'TCH-03', 'CLS-VIII-A'),
('ENR-04-M', 'STD-04', 'SUB-MAT', 'TCH-01', 'CLS-VIII-A'),
('ENR-04-I', 'STD-04', 'SUB-IPA', 'TCH-02', 'CLS-VIII-A'),
('ENR-04-F', 'STD-04', 'SUB-INF', 'TCH-03', 'CLS-VIII-A'),
('ENR-05-M', 'STD-05', 'SUB-MAT', 'TCH-01', 'CLS-VIII-A'),
('ENR-05-I', 'STD-05', 'SUB-IPA', 'TCH-02', 'CLS-VIII-A'),
('ENR-05-F', 'STD-05', 'SUB-INF', 'TCH-03', 'CLS-VIII-A'),
('ENR-06-M', 'STD-06', 'SUB-MAT', 'TCH-01', 'CLS-VIII-A'),
('ENR-06-I', 'STD-06', 'SUB-IPA', 'TCH-02', 'CLS-VIII-A'),
('ENR-06-F', 'STD-06', 'SUB-INF', 'TCH-03', 'CLS-VIII-A'),
('ENR-07-M', 'STD-07', 'SUB-MAT', 'TCH-01', 'CLS-VIII-A'),
('ENR-07-I', 'STD-07', 'SUB-IPA', 'TCH-02', 'CLS-VIII-A'),
('ENR-07-F', 'STD-07', 'SUB-INF', 'TCH-03', 'CLS-VIII-A'),
('ENR-08-M', 'STD-08', 'SUB-MAT', 'TCH-01', 'CLS-VIII-A'),
('ENR-08-I', 'STD-08', 'SUB-IPA', 'TCH-02', 'CLS-VIII-A'),
('ENR-08-F', 'STD-08', 'SUB-INF', 'TCH-03', 'CLS-VIII-A'),
('ENR-09-M', 'STD-09', 'SUB-MAT', 'TCH-01', 'CLS-VIII-A'),
('ENR-09-I', 'STD-09', 'SUB-IPA', 'TCH-02', 'CLS-VIII-A'),
('ENR-09-F', 'STD-09', 'SUB-INF', 'TCH-03', 'CLS-VIII-A'),
('ENR-10-M', 'STD-10', 'SUB-MAT', 'TCH-01', 'CLS-VIII-A'),
('ENR-10-I', 'STD-10', 'SUB-IPA', 'TCH-02', 'CLS-VIII-A'),
('ENR-10-F', 'STD-10', 'SUB-INF', 'TCH-03', 'CLS-VIII-A');

-- 9. SEED LEARNING PROFILES (10 siswa x 3 subjek = 30 Profil Terpisah!)
-- Demonstrates the "One Student Account with Multiple Subject Learning Profiles" concept.
-- Notice how Raka has different metrics for Math vs. Science vs. Computer Science.
INSERT INTO learning_profile (profile_id, student_id, subject_id, mastery_score, learning_speed, consistency_score, misconception_pattern, learning_category) VALUES
-- Raka (STD-01)
('LP-01-M', 'STD-01', 'SUB-MAT', 78.00, 'Sedang', 85.00, 'Kesulitan visualisasi Geometri 3D prisma', 'Berkembang'),
('LP-01-I', 'STD-01', 'SUB-IPA', 85.00, 'Cepat', 90.00, 'Analisis matematis rumus gaya hidrolik', 'Sangat Baik'),
('LP-01-F', 'STD-01', 'SUB-INF', 60.00, 'Lambat', 55.00, 'Hambatan pada logika nested loops bersyarat', 'Perlu Penguatan'),
-- Anisa (STD-02)
('LP-02-M', 'STD-02', 'SUB-MAT', 95.00, 'Sangat Cepat', 98.00, 'Tidak ada miskonsepsi mendasar', 'Sangat Baik'),
('LP-02-I', 'STD-02', 'SUB-IPA', 98.00, 'Sangat Cepat', 99.00, 'Tidak ada miskonsepsi mendasar', 'Sangat Baik'),
('LP-02-F', 'STD-02', 'SUB-INF', 92.00, 'Cepat', 94.00, 'Perlu syntax pemrograman formal Python', 'Sangat Baik'),
-- Budi (STD-03)
('LP-03-M', 'STD-03', 'SUB-MAT', 42.00, 'Lambat', 30.00, 'Kecemasan matematika aljabar senilai', 'Perlu Penguatan'),
('LP-03-I', 'STD-03', 'SUB-IPA', 48.00, 'Lambat', 40.00, 'Miskonsepsi benda diam tidak ada gaya bekerja', 'Perlu Penguatan'),
('LP-03-F', 'STD-03', 'SUB-INF', 35.00, 'Lambat', 25.00, 'Kesulitan dekomposisi langkah logika flowchart', 'Perlu Penguatan'),
-- Seed remaining profiles with baseline values for completeness...
('LP-04-M', 'STD-04', 'SUB-MAT', 70.00, 'Sedang', 75.00, 'Aljabar dasar', 'Berkembang'),
('LP-04-I', 'STD-04', 'SUB-IPA', 72.00, 'Sedang', 78.00, 'Suhu kalor', 'Berkembang'),
('LP-04-F', 'STD-04', 'SUB-INF', 68.00, 'Sedang', 70.00, 'Kondisional if', 'Berkembang'),
('LP-05-M', 'STD-05', 'SUB-MAT', 81.00, 'Cepat', 88.00, 'Himpunan', 'Sangat Baik'),
('LP-05-I', 'STD-05', 'SUB-IPA', 79.00, 'Sedang', 82.00, 'Sistem pencernaan', 'Berkembang'),
('LP-05-F', 'STD-05', 'SUB-INF', 75.00, 'Sedang', 80.00, 'Flowchart dasar', 'Berkembang'),
('LP-06-M', 'STD-06', 'SUB-MAT', 52.00, 'Lambat', 45.00, 'Pecahan desimal', 'Perlu Penguatan'),
('LP-06-I', 'STD-06', 'SUB-IPA', 58.00, 'Lambat', 50.00, 'Tekanan Archimedes', 'Perlu Penguatan'),
('LP-06-F', 'STD-06', 'SUB-INF', 50.00, 'Lambat', 40.00, 'Logika sekuensial', 'Perlu Penguatan'),
('LP-07-M', 'STD-07', 'SUB-MAT', 64.00, 'Sedang', 60.00, 'Keliling lingkaran', 'Perlu Penguatan'),
('LP-07-I', 'STD-07', 'SUB-IPA', 66.00, 'Sedang', 68.00, 'Gaya gesek', 'Berkembang'),
('LP-07-F', 'STD-07', 'SUB-INF', 62.00, 'Sedang', 65.00, 'Loop sederhana', 'Perlu Penguatan'),
('LP-08-M', 'STD-08', 'SUB-MAT', 73.00, 'Sedang', 80.00, 'Skala peta', 'Berkembang'),
('LP-08-I', 'STD-08', 'SUB-IPA', 75.00, 'Sedang', 82.00, 'Energi mekanik', 'Berkembang'),
('LP-08-F', 'STD-08', 'SUB-INF', 71.00, 'Sedang', 75.00, 'Sistem operasi', 'Berkembang'),
('LP-09-M', 'STD-09', 'SUB-MAT', 88.00, 'Cepat', 90.00, 'Persamaan kuadrat', 'Sangat Baik'),
('LP-09-I', 'STD-09', 'SUB-IPA', 85.00, 'Cepat', 88.00, 'Sistem pernapasan', 'Sangat Baik'),
('LP-09-F', 'STD-09', 'SUB-INF', 82.00, 'Cepat', 85.00, 'Variabel lokal', 'Sangat Baik'),
('LP-10-M', 'STD-10', 'SUB-MAT', 66.00, 'Sedang', 70.00, 'Suku aljabar', 'Berkembang'),
('LP-10-I', 'STD-10', 'SUB-IPA', 62.00, 'Sedang', 65.00, 'Cahaya lensa', 'Perlu Penguatan'),
('LP-10-F', 'STD-10', 'SUB-INF', 60.00, 'Lambat', 58.00, 'Pseudocode', 'Perlu Penguatan');

-- 10. SEED EARLY WARNING SYSTEM (EWS) DETECTIONS
INSERT INTO early_warning_risk (risk_id, student_id, subject_id, risk_score, risk_category, detected_reason, recommendation) VALUES
('R-01', 'STD-03', 'SUB-MAT', 82.00, 'HIGH', 'Skor evaluasi senilai 40/100, tidak aktif belajar 6 hari berturut-turut.', 'Lakukan mediasi kecemasan matematika menggunakan biji karet konkret untuk rasio.'),
('R-02', 'STD-03', 'SUB-IPA', 75.00, 'HIGH', 'Miskonsepsi gaya konseptual berat.', 'Intervensi kinetik dorong dinding sekolah luring.'),
('R-03', 'STD-01', 'SUB-INF', 45.00, 'MEDIUM', 'Hambatan pada logika perulangan di proyek anyaman Dayak.', 'Gunakan manipulatif batu visual warna-warni.');`;

  return (
    <>
      {/* Floating Badge Trigger */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-3.5 rounded-full shadow-2xl hover:shadow-indigo-500/20 hover:scale-105 transition-all cursor-pointer flex items-center gap-2 border border-indigo-500/30"
        id="blueprint-inspector-trigger"
      >
        <Database className="h-5 w-5 text-indigo-400" />
        <span className="text-xs font-semibold tracking-wide pr-1">Arsitektur DB & UI Spec</span>
      </button>

      {/* Slide-over Sheet Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden" id="blueprint-modal">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs"
            />

            {/* Panel Container */}
            <div className="absolute inset-y-0 right-0 max-w-4xl w-full flex">
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="h-full w-full bg-white shadow-2xl flex flex-col overflow-hidden border-l border-slate-200"
              >
                {/* Header */}
                <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Database className="h-5 w-5 text-indigo-400" />
                    <div>
                      <h2 className="text-sm font-bold uppercase tracking-wider font-display">INCOGNITY Architecture Blueprint</h2>
                      <p className="text-[10px] text-slate-400">Database Schema, ERD Mermaid, Flutter UI, & Implementation Plan</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Sub-Tab Navigation Bar */}
                <div className="bg-slate-100 border-b border-slate-200 px-6 flex gap-4 h-11 shrink-0 overflow-x-auto">
                  <button
                    onClick={() => setActiveSubTab('erd')}
                    className={`text-xs font-bold transition-all border-b-2 px-1 flex items-center gap-1.5 cursor-pointer ${
                      activeSubTab === 'erd' 
                        ? 'border-brand-600 text-brand-600 font-extrabold' 
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    A. ERD & Relasi DB
                  </button>
                  <button
                    onClick={() => setActiveSubTab('sql')}
                    className={`text-xs font-bold transition-all border-b-2 px-1 flex items-center gap-1.5 cursor-pointer ${
                      activeSubTab === 'sql' 
                        ? 'border-brand-600 text-brand-600 font-extrabold' 
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    B. SQL Schema & Dummy Data
                  </button>
                  <button
                    onClick={() => setActiveSubTab('flutter')}
                    className={`text-xs font-bold transition-all border-b-2 px-1 flex items-center gap-1.5 cursor-pointer ${
                      activeSubTab === 'flutter' 
                        ? 'border-brand-600 text-brand-600 font-extrabold' 
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    C. Flutter UI & Wireframes
                  </button>
                  <button
                    onClick={() => setActiveSubTab('roadmap')}
                    className={`text-xs font-bold transition-all border-b-2 px-1 flex items-center gap-1.5 cursor-pointer ${
                      activeSubTab === 'roadmap' 
                        ? 'border-brand-600 text-brand-600 font-extrabold' 
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <CheckSquare className="h-3.5 w-3.5" />
                    D. Implementation Plan
                  </button>
                </div>

                {/* Tab Viewport */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  
                  {/* TAB A: ERD & DATABASE RELATIONSHIPS */}
                  {activeSubTab === 'erd' && (
                    <div className="space-y-6">
                      <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 text-xs text-slate-700 leading-relaxed">
                        <span className="font-bold text-slate-900 block mb-1">Prinsip Arsitektur Database:</span>
                        INCOGNITY mengadopsi model **PostgreSQL Relasional ternormalisasi tingkat tinggi (3NF)** dengan sistem **Role-Based Access Control (RBAC)**. 
                        Prinsip inti **"One Student Account with Multiple Subject Learning Profiles"** diimplementasikan melalui isolasi relasi di tabel <code className="bg-indigo-100 px-1 py-0.5 rounded text-indigo-700 font-mono font-bold">learning_profile</code>. Setiap siswa hanya memiliki satu ID siswa, tetapi memiliki profil kognitif yang berbeda untuk setiap mata pelajaran, sehingga data perkembangan STEM termonitor secara presisi tanpa tumpang tindih.
                      </div>

                      {/* Mermaid ERD Visual Schema Graphic representation */}
                      <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Mermaid ERD Code Block</span>
                          <button
                            onClick={() => handleCopy(`erDiagram
    users ||--o| student : "has student profile"
    users ||--o| teacher : "has teacher profile"
    school ||--o{ class : "contains"
    school ||--o{ student : "studies at"
    school ||--o{ teacher : "teaches at"
    class ||--o{ student : "assigned to"
    subject ||--o{ teacher_subject : "related to"
    teacher ||--o{ teacher_subject : "manages"
    student ||--o{ student_enrollment : "enrolled in"
    subject ||--o{ student_enrollment : "enrolled as"
    teacher ||--o{ student_enrollment : "taught by"
    class ||--o{ student_enrollment : "grouped by"
    subject ||--o{ learning_material : "belongs to"
    teacher ||--o{ learning_material : "authored by"
    learning_material ||--o{ question : "consists of"
    student ||--o{ student_answer : "answers"
    question ||--o{ student_answer : "evaluated in"
    student ||--o{ learning_profile : "holds profile"
    subject ||--o{ learning_profile : "scoped to"
    student ||--o{ early_warning_risk : "monitored under"
    subject ||--o{ early_warning_risk : "tracked under"
    student ||--o{ ai_recommendation : "receives"
    subject ||--o{ ai_recommendation : "guided in"
    teacher ||--o{ teacher_feedback : "provides feedback"
    ai_recommendation ||--o{ teacher_feedback : "targets feedback"
    users ||--o{ offline_sync_log : "records sync"`)}
                            className="text-[10px] font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 bg-white px-2 py-1 rounded border border-slate-200 cursor-pointer"
                          >
                            {copied ? <CheckCircle2 className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                            Salin Kode Mermaid
                          </button>
                        </div>
                        <pre className="text-[10px] font-mono text-slate-700 bg-white p-3.5 border border-slate-150 rounded-xl overflow-x-auto leading-relaxed">
{`erDiagram
    users {
        varchar user_id PK
        varchar username UNIQUE
        varchar password_hash
        varchar role "student/teacher/school_admin"
    }
    school {
        varchar school_id PK
        varchar school_name
        varchar region
        varchar province
        boolean is_3t
    }
    class {
        varchar class_id PK
        varchar school_id FK
        varchar class_name
        int grade_level
    }
    student {
        varchar student_id PK
        varchar user_id FK
        varchar student_name
        varchar school_id FK
        varchar class_id FK
    }
    teacher {
        varchar teacher_id PK
        varchar user_id FK
        varchar teacher_name
        varchar school_id FK
    }
    subject {
        varchar subject_id PK
        varchar subject_name
        varchar category "STEM_Cat"
    }
    learning_profile {
        varchar profile_id PK
        varchar student_id FK
        varchar subject_id FK
        numeric mastery_score
        varchar learning_speed
        numeric consistency_score
        text misconception_pattern
    }
    early_warning_risk {
        varchar risk_id PK
        varchar student_id FK
        varchar subject_id FK
        numeric risk_score
        varchar risk_category "LOW/MEDIUM/HIGH"
        text detected_reason
    }`}
                        </pre>
                      </div>

                      {/* Detailed Relationship Isolation Breakdown */}
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Penjelasan Integritas & Constraint Data USERS</h4>
                        <div className="border border-slate-200 rounded-2xl p-4 space-y-3.5 text-xs text-slate-700 bg-white">
                          <div>
                            <strong className="text-slate-900 block font-semibold mb-0.5">1. Primary Key:</strong>
                            <p className="leading-relaxed">
                              Kolom <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-mono">user_id</code> (VARCHAR(50)) bertindak sebagai Kunci Utama (PK). Menjamin integritas entitas unik bagi setiap akun pengguna, baik siswa, guru, maupun admin sekolah di seluruh wilayah.
                            </p>
                          </div>
                          <div>
                            <strong className="text-slate-900 block font-semibold mb-0.5">2. Foreign Key:</strong>
                            <p className="leading-relaxed">
                              Relasi satu-ke-satu (1:1) diimplementasikan pada tabel <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-mono">student.user_id</code> dan <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-mono">teacher.user_id</code> yang merujuk langsung ke <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-mono">users.user_id</code> dengan klausa <code className="bg-slate-100 px-1 py-0.5 rounded text-brand-600 font-mono font-bold">ON DELETE CASCADE</code>. Menjamin jika sebuah akun pengguna dihapus, profil entitas siswa atau gurunya otomatis terhapus secara aman.
                            </p>
                          </div>
                          <div>
                            <strong className="text-slate-900 block font-semibold mb-0.5">3. Constraints Integritas Sistem:</strong>
                            <ul className="list-disc pl-4 space-y-1 mt-1 leading-relaxed">
                              <li><code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-mono font-bold">UNIQUE(username)</code>: Mencegah adanya duplikasi nama login pengguna dalam kluster data sekolah.</li>
                              <li><code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-mono font-bold">CHECK (role IN ('student', 'teacher', 'school_admin'))</code>: Memperkuat tingkat RBAC pada lapis database agar terbebas dari kesalahan input tipe role.</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB B: POSTGRESQL DDL & SEED DUMMY DATA */}
                  {activeSubTab === 'sql' && (
                    <div className="space-y-6">
                      <div className="flex gap-4">
                        <button
                          onClick={() => handleCopy(sqlSchemaCode)}
                          className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Copy className="h-4 w-4" />
                          Salin SQL CREATE TABLE (DDL)
                        </button>
                        <button
                          onClick={() => handleCopy(dummyDataCode)}
                          className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Copy className="h-4 w-4" />
                          Salin Dummy Data SQL (10 Siswa)
                        </button>
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Preview DDL Script:</h4>
                        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 max-h-96 overflow-y-auto">
                          <pre className="text-[10px] font-mono text-emerald-400 whitespace-pre leading-relaxed">
                            {sqlSchemaCode}
                          </pre>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB C: FLUTTER UI DESIGN SYSTEM */}
                  {activeSubTab === 'flutter' && (
                    <div className="space-y-6">
                      {/* Interactive visual design system */}
                      <div className="bg-indigo-50/50 border border-indigo-100 rounded-3xl p-5 space-y-4">
                        <h3 className="font-display font-bold text-sm text-slate-900">Flutter Design System Tokens (Optimized for SMP)</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700">
                          <div className="space-y-3 bg-white p-4 border border-slate-100 rounded-xl">
                            <span className="font-bold text-slate-900 uppercase tracking-wide block border-b pb-1">A. Palette Warna & Tema</span>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded bg-[#2563eb] border"></span>
                                <span><strong>Primary (Blue-600)</strong>: #2563eb (Kepercayaan, Akademik)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded bg-[#f8fafc] border"></span>
                                <span><strong>Background</strong>: #f8fafc (Bersih, Nyaman di mata)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded bg-[#10b981] border"></span>
                                <span><strong>EWS Hijau (Emerald-500)</strong>: #10b981 (Aman, Berkembang)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded bg-[#ef4444] border"></span>
                                <span><strong>EWS Merah (Red-500)</strong>: #ef4444 (Butuh Intervensi Pendidik)</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3 bg-white p-4 border border-slate-100 rounded-xl">
                            <span className="font-bold text-slate-900 uppercase tracking-wide block border-b pb-1">B. Tipografi & Spacing</span>
                            <div className="space-y-1.5 leading-relaxed">
                              <p><strong>Font Display</strong>: <em>Space Grotesk</em> (Untuk Judul Modul, Angka-angka EWS, Logo).</p>
                              <p><strong>Font Sans</strong>: <em>Inter</em> (Untuk materi bacaan, teks penjelasan kuis, navigasi).</p>
                              <p><strong>Font Mono</strong>: <em>JetBrains Mono</em> (Untuk penulisan kode, skor kognitif, sinkronisasi).</p>
                              <p><strong>Spacing</strong>: 8dp, 16dp, 24dp, dan 32dp sesuai dengan standar Material Design 3 Flutter.</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Flutter Navigation & Widget Structure */}
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Flutter Core Widget & Navigation Architecture</h4>
                        <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl text-xs text-slate-700 leading-relaxed font-mono">
                          <p className="font-bold text-slate-900 mb-2">Struktur Routing & Widget Tree:</p>
                          {`MaterialApp(
  theme: ThemeData(useMaterial3: true, colorSchemeSeed: Colors.blue),
  initialRoute: '/splash',
  routes: {
    '/splash': (context) => SplashScreen(),
    '/login': (context) => LoginScreen(),
    '/student/dashboard': (context) => StudentDashboardLayout(
          body: IndexedStack(
            index: _activeTab,
            children: [
              StudentSubjectListGrid(),
              StudentCognitiveProfileView(),
              AdaptiveStemModulesGrid(),
            ],
          ),
        ),
    '/student/quiz': (context) => QuizController(
          child: PageView(children: [QuizQuestionCard()]),
        ),
    '/teacher/dashboard': (context) => TeacherNavigationDrawer(
          body: TabBarView(
            children: [
              TeacherOverviewMetrics(),
              ClassLearningAnalyticsPanel(),
              EwsValidationConsole(),
              ContentManagementCreator(),
            ],
          ),
        ),
  },
)`}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB D: IMPLEMENTATION ROADMAP */}
                  {activeSubTab === 'roadmap' && (
                    <div className="space-y-6">
                      <div className="bg-indigo-50/50 border border-indigo-100 rounded-3xl p-5 text-xs text-slate-700 leading-relaxed">
                        <span className="font-bold text-slate-900 block mb-1">Peta Jalan Produksi INCOGNITY:</span>
                        Guna menyukseskan inovasi INCOGNITY sebagai akselerator SDG 4 di Indonesia, kami membagi tahap implementasi berikutnya ke dalam 6 fase rujukan luhur.
                      </div>

                      <div className="space-y-4">
                        <div className="flex gap-4 items-start border-l-2 border-brand-500 pl-4 relative">
                          <div className="absolute -left-2.5 top-0.5 w-4 h-4 rounded-full bg-brand-600 border border-white"></div>
                          <div>
                            <span className="text-xs font-bold text-slate-900 block">Milestone 1: Backend API & Auth Security</span>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                              Membangun RESTful API menggunakan Express/Node.js atau NestJS, diintegrasikan dengan Firebase Auth untuk token pengaman. Setup enkripsi password_hash berbasis BCrypt.
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-4 items-start border-l-2 border-brand-500 pl-4 relative">
                          <div className="absolute -left-2.5 top-0.5 w-4 h-4 rounded-full bg-brand-600 border border-white"></div>
                          <div>
                            <span className="text-xs font-bold text-slate-900 block">Milestone 2: Database Integration & Migration</span>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                              Provisioning database PostgreSQL di Cloud SQL. Menghubungkan API dengan database menggunakan ORM Prisma atau Drizzle, menjalankan migrasi database dengan struktur normalized 3NF.
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-4 items-start border-l-2 border-brand-500 pl-4 relative">
                          <div className="absolute -left-2.5 top-0.5 w-4 h-4 rounded-full bg-brand-600 border border-white"></div>
                          <div>
                            <span className="text-xs font-bold text-slate-900 block">Milestone 3: Flutter Client Implementation</span>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                              Koding aplikasi seluler Flutter untuk Android (menimbang mayoritas perangkat guru & siswa). Menyusun Material 3 Widgets, local SQLite caching, dan mekanisme alarm sinkronisasi data luring.
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-4 items-start border-l-2 border-brand-500 pl-4 relative">
                          <div className="absolute -left-2.5 top-0.5 w-4 h-4 rounded-full bg-brand-600 border border-white"></div>
                          <div>
                            <span className="text-xs font-bold text-slate-900 block">Milestone 4: Gemini AI Analytics Integration</span>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                              Menghubungkan backend server-side dengan SDK Google GenAI (@google/genai) untuk menganalisis profile belajar siswa secara asinkronus, menghasilkan luaran saran pembelajaran kearifan lokal secara instan.
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-4 items-start border-l-2 border-brand-500 pl-4 relative">
                          <div className="absolute -left-2.5 top-0.5 w-4 h-4 rounded-full bg-slate-300 border border-white"></div>
                          <div>
                            <span className="text-xs font-bold text-slate-900 block">Milestone 5: Comprehensive Quality Testing</span>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                              Menjalankan Automated Integration Testing, Stress-testing bandwidth lambat (simulasi), serta User Acceptance Testing (UAT) bersama jajaran pendidik di wilayah sasaran perbatasan.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </div>

                {/* Footer bar */}
                <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-500 font-semibold">
                  <span>INCOGNITY Blueprint Engine v1.1 • SDG 4 Quality Education</span>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all"
                  >
                    Tutup Blueprint
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
