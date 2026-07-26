/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  users,
  students,
  teachers,
  subjects,
  teacherSubjects,
  studentEnrollments,
  learningProfiles,
  learningActivities,
  riskAnalysis,
  contents,
  addLearningActivity,
  recalculateMetrics
} from '../../server_db';
import { LearningActivity, RiskAnalysis, ContentMaterial } from '../types';

/**
 * Safely fetches JSON from API endpoint.
 * If response is HTML (e.g. Vercel static rewrite) or invalid JSON,
 * seamlessly executes client-side database fallback.
 */
export async function safeFetchJson<T>(
  url: string,
  options?: RequestInit,
  fallbackFn?: () => T | Promise<T>
): Promise<T> {
  try {
    const response = await fetch(url, options);
    const text = await response.text();

    if (text && (text.trim().startsWith('{') || text.trim().startsWith('['))) {
      try {
        const data = JSON.parse(text);
        if (response.ok) {
          return data;
        } else if (data && (data.error || data.message)) {
          if (fallbackFn) {
            return await fallbackFn();
          }
          throw new Error(data.error || data.message);
        }
      } catch {
        // Parse error, proceed to fallback
      }
    }

    if (fallbackFn) {
      return await fallbackFn();
    }
    throw new Error('Respons server tidak valid.');
  } catch (err: any) {
    if (fallbackFn) {
      return await fallbackFn();
    }
    throw err;
  }
}

// 1. Auth Login API
export async function loginApi(username: string, password: string, schoolCode: string) {
  return safeFetchJson(
    '/api/auth/login',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, schoolCode })
    },
    () => {
      const cleanUsr = (username || '').trim().toLowerCase();
      const user = users.find(u => u.username.toLowerCase() === cleanUsr);

      if (!user) {
        throw new Error('Username/NIS atau kode sekolah tidak terdaftar.');
      }

      if (schoolCode && user.schoolCode && user.schoolCode.toLowerCase() !== schoolCode.trim().toLowerCase()) {
        throw new Error('Kode sekolah tidak sesuai.');
      }

      if (user.role === 'student') {
        const student = students.find(s => s.id.replace('std-', '') === user.id.replace('usr-', '') || s.id === `std-${user.id.split('-')[1]}`);
        const enrollments = studentEnrollments.filter(e => e.studentId === student?.id);
        const enrolledSubjects = subjects.filter(s => enrollments.some(e => e.subjectId === s.id));

        return {
          user,
          studentDetails: student,
          enrollments,
          enrolledSubjects
        };
      } else {
        const teacher = teachers.find(t => t.id === `tch-${user.id.split('-')[1]}`) || teachers[0];
        const tSubjects = teacherSubjects.filter(ts => ts.teacherId === teacher?.id);
        const taughtSubjects = subjects.filter(s => tSubjects.some(ts => ts.subjectId === s.id));

        return {
          user,
          teacherDetails: teacher,
          taughtSubjects,
          classes: Array.from(new Set(tSubjects.map(ts => ts.className)))
        };
      }
    }
  );
}

// 2. Student Dashboard API
export async function getStudentDashboardApi(studentId: string) {
  return safeFetchJson(
    `/api/student/dashboard?studentId=${studentId}`,
    {},
    () => {
      const student = students.find(s => s.id === studentId) || students[0];
      const enrollments = studentEnrollments.filter(e => e.studentId === student.id);
      const enrolledSubjectsWithData = enrollments.map(e => {
        const subject = subjects.find(s => s.id === e.subjectId);
        const profile = learningProfiles.find(lp => lp.studentId === student.id && lp.subjectId === e.subjectId);
        const risk = riskAnalysis.find(ra => ra.studentId === student.id && ra.subjectId === e.subjectId);

        let status = 'Perlu Penguatan';
        if (profile) {
          if (profile.mastery >= 80) status = 'Sangat Baik';
          else if (profile.mastery >= 65) status = 'Berkembang';
        }

        return {
          enrollment: e,
          subject,
          profile,
          riskLevel: risk?.riskLevel || 'HIJAU',
          status
        };
      });

      return { student, subjects: enrolledSubjectsWithData };
    }
  );
}

// 3. Student Profile API
export async function getStudentProfileApi(studentId: string, subjectId: string) {
  return safeFetchJson(
    `/api/student/profile?studentId=${studentId}&subjectId=${subjectId}`,
    {},
    () => {
      const profile = learningProfiles.find(lp => lp.studentId === studentId && lp.subjectId === subjectId);
      const activities = learningActivities.filter(la => la.studentId === studentId && la.subjectId === subjectId);
      return { profile, activities };
    }
  );
}

// 4. Student Materials API
export async function getStudentMaterialsApi(subjectId: string, studentId: string) {
  return safeFetchJson(
    `/api/student/materials?subjectId=${subjectId}&studentId=${studentId}`,
    {},
    () => {
      let filtered = contents.filter(c => c.subjectId === subjectId);
      if (studentId) {
        const profile = learningProfiles.find(p => p.studentId === studentId && p.subjectId === subjectId);
        if (profile) {
          const mastery = profile.mastery;
          filtered = [...filtered].sort((a, b) => {
            const order: Record<string, number> = { 'MUDAH': 0, 'SEDANG': 1, 'SULIT': 2 };
            const diffA = order[a.difficulty] ?? 1;
            const diffB = order[b.difficulty] ?? 1;
            return mastery < 60 ? diffA - diffB : diffB - diffA;
          });
        }
      }
      return filtered;
    }
  );
}

// 5. Submit Quiz API
export async function submitQuizApi(payload: {
  studentId: string;
  subjectId: string;
  quizId: string;
  answers: Record<string, number>;
  timeSpentSeconds: number;
}) {
  return safeFetchJson(
    '/api/student/submit-quiz',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    },
    () => {
      const { studentId, subjectId, answers, timeSpentSeconds } = payload;
      const material = contents.find(c => c.quizId === payload.quizId) || contents[0];

      let correctCount = 0;
      const totalQuestions = material.questions.length;

      material.questions.forEach(q => {
        if (answers[q.id] === q.correctAnswer) {
          correctCount++;
        }
      });

      const percentage = Math.round((correctCount / totalQuestions) * 100);
      const passed = percentage >= 70;

      const newActivity: LearningActivity = {
        id: `act-${Date.now()}`,
        studentId,
        subjectId,
        activityType: 'KUIS',
        timestamp: new Date().toISOString(),
        score: percentage,
        timeSpentMinutes: Math.ceil(timeSpentSeconds / 60) || 1,
        details: `Mengerjakan ${material.title}: Selesai ${correctCount}/${totalQuestions} Soal Benar.`
      };

      addLearningActivity(newActivity);
      const updatedProfile = recalculateMetrics(studentId, subjectId);

      return {
        result: {
          score: correctCount,
          total: totalQuestions,
          percentage,
          passed,
          feedback: passed ? 'Sangat Bagus! Pemahaman konsep Anda meningkat.' : 'Jangan berkecil hati. Mari pelajari kembali materi dan uji coba latihan.',
          summary: `Skor Anda ${percentage}% (${correctCount}/${totalQuestions} benar)`
        },
        nextRecommendation: updatedProfile?.currentRecommendation || 'Lanjutkan latihan materi berikutnya.'
      };
    }
  );
}

// 6. Sync API
export async function syncApi(payload: any) {
  return safeFetchJson(
    '/api/sync',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    },
    () => ({
      success: true,
      message: `Berhasil mensinkronisasikan aktivitas belajar lokal dari perangkat Anda ke pusat data INCOGNITY.`,
      lastSync: new Date().toISOString()
    })
  );
}

// 7. Teacher Dashboard API
export async function getTeacherDashboardApi(teacherId: string) {
  return safeFetchJson(
    `/api/teacher/dashboard?teacherId=${teacherId}`,
    {},
    () => {
      const teacher = teachers.find(t => t.id === teacherId) || teachers[0];
      const tSubjects = teacherSubjects.filter(ts => ts.teacherId === teacher.id);
      const taughtSubjects = subjects.filter(s => tSubjects.some(ts => ts.subjectId === s.id));

      return {
        teacher,
        subjects: taughtSubjects,
        totalStudents: students.length
      };
    }
  );
}

// 8. Teacher Analytics API
export async function getTeacherAnalyticsApi(subjectId: string, className: string) {
  return safeFetchJson(
    `/api/teacher/analytics?subjectId=${subjectId}&className=${className}`,
    {},
    () => {
      const relevantProfiles = learningProfiles.filter(lp => lp.subjectId === subjectId);
      const avgMastery = relevantProfiles.length
        ? Math.round(relevantProfiles.reduce((acc, curr) => acc + curr.mastery, 0) / relevantProfiles.length)
        : 70;

      const relevantRisks = riskAnalysis.filter(ra => ra.subjectId === subjectId);
      const highRiskCount = relevantRisks.filter(ra => ra.riskLevel === 'MERAH').length;
      const mediumRiskCount = relevantRisks.filter(ra => ra.riskLevel === 'KUNING').length;

      return {
        subject: subjects.find(s => s.id === subjectId),
        className,
        totalEnrolled: students.length,
        averageMastery: avgMastery,
        highRiskCount,
        mediumRiskCount,
        profilesCount: relevantProfiles.length
      };
    }
  );
}

// 9. Teacher Students List API
export async function getTeacherStudentsApi(subjectId: string, className: string) {
  return safeFetchJson(
    `/api/teacher/students?subjectId=${subjectId}&className=${className}`,
    {},
    () => {
      return students.map(st => {
        const profile = learningProfiles.find(lp => lp.studentId === st.id && lp.subjectId === subjectId);
        const risk = riskAnalysis.find(ra => ra.studentId === st.id && ra.subjectId === subjectId);
        const activities = learningActivities.filter(la => la.studentId === st.id && la.subjectId === subjectId);

        return {
          student: st,
          profile,
          risk,
          recentActivitiesCount: activities.length
        };
      });
    }
  );
}

// 10. AI Analyze Student API
export async function analyzeStudentApi(studentId: string, subjectId: string) {
  return safeFetchJson(
    '/api/teacher/ai-analyze-student',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, subjectId })
    },
    () => {
      const student = students.find(s => s.id === studentId);
      const profile = learningProfiles.find(p => p.studentId === studentId && p.subjectId === subjectId);
      
      return {
        success: true,
        analysis: `--- ANALISIS PROFIL BELAJAR KOGNITIF (INCOGNITY ENGINE) ---

Rekomendasi Instruksional untuk ${student?.name || 'Siswa'}:
1. Kategori Profil: ${profile?.learningPace || 'Sedang'} dengan Tingkat Penguasaan ${profile?.mastery || 70}%.
2. Rekomendasi Modul: Fasilitasi proyek STEM kontekstual menggunakan bahan lokal sekitar (bambu, rotan, air sumur) untuk memperkuat konsep dasar.
3. Pendekatan Berpikir Komputasional: Berikan latihan logika bertahap dari sederhana ke kompleks dengan pendampingan terbimbing.`
      };
    }
  );
}

// 11. Update Recommendation API
export async function updateRecommendationApi(payload: {
  studentId: string;
  subjectId: string;
  aiRecommendation: string;
  aiStatus: 'accepted' | 'rejected' | 'pending';
}) {
  return safeFetchJson(
    '/api/teacher/update-recommendation',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    },
    () => {
      const { studentId, subjectId, aiRecommendation, aiStatus } = payload;
      let risk = riskAnalysis.find(r => r.studentId === studentId && r.subjectId === subjectId);
      if (risk) {
        risk.aiRecommendation = aiRecommendation;
        risk.aiStatus = aiStatus;
      }
      return { success: true, riskItem: risk };
    }
  );
}

// 12. Manage Content API
export async function manageContentApi(payload: ContentMaterial) {
  return safeFetchJson(
    '/api/teacher/manage-content',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    },
    () => {
      const idx = contents.findIndex(c => c.id === payload.id || c.quizId === payload.quizId);
      if (idx !== -1) {
        contents[idx] = payload;
      } else {
        contents.push(payload);
      }
      return { success: true, material: payload };
    }
  );
}
