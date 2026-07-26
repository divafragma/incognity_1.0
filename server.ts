/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import mock database & types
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
} from './server_db';
import { LearningActivity, RiskAnalysis, ContentMaterial } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialization of Gemini API client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === 'MY_GEMINI_API_KEY' || key.trim() === '') {
      console.warn('GEMINI_API_KEY environment variable is not set or has placeholder value. Running AI in simulation mode.');
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// ==========================================
// API ENDPOINTS
// ==========================================

// Auth Endpoint
app.post('/api/auth/login', (req, res) => {
  const { username, password, schoolCode } = req.body;
  
  if (!username) {
    return res.status(400).json({ error: 'Username atau NIS wajib diisi.' });
  }

  // Find user (simple password verification simulation)
  const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
  
  if (!user) {
    return res.status(401).json({ error: 'Username/NIS atau kode sekolah tidak terdaftar.' });
  }

  if (schoolCode && user.schoolCode !== schoolCode) {
    return res.status(401).json({ error: 'Kode sekolah tidak sesuai.' });
  }

  // Return specific details based on role
  if (user.role === 'student') {
    const student = students.find(s => s.id.replace('std-', '') === user.id.replace('usr-', '') || s.id === `std-${user.id.split('-')[1]}`);
    const enrollments = studentEnrollments.filter(e => e.studentId === student?.id);
    const enrolledSubjects = subjects.filter(s => enrollments.some(e => e.subjectId === s.id));

    return res.json({
      user,
      studentDetails: student,
      enrollments,
      enrolledSubjects
    });
  } else {
    const teacher = teachers.find(t => t.id === `tch-${user.id.split('-')[1]}`);
    const tSubjects = teacherSubjects.filter(ts => ts.teacherId === teacher?.id);
    const taughtSubjects = subjects.filter(s => tSubjects.some(ts => ts.subjectId === s.id));

    return res.json({
      user,
      teacherDetails: teacher,
      taughtSubjects,
      classes: Array.from(new Set(tSubjects.map(ts => ts.className)))
    });
  }
});

// Student Dashboard Data
app.get('/api/student/dashboard', (req, res) => {
  const { studentId } = req.query;
  if (!studentId) {
    return res.status(400).json({ error: 'studentId wajib disertakan.' });
  }

  const student = students.find(s => s.id === studentId);
  if (!student) {
    return res.status(404).json({ error: 'Siswa tidak ditemukan.' });
  }

  const enrollments = studentEnrollments.filter(e => e.studentId === studentId);
  const enrolledSubjectsWithData = enrollments.map(e => {
    const subject = subjects.find(s => s.id === e.subjectId);
    const profile = learningProfiles.find(lp => lp.studentId === studentId && lp.subjectId === e.subjectId);
    const risk = riskAnalysis.find(ra => ra.studentId === studentId && ra.subjectId === e.subjectId);
    
    // Status descriptor based on progress and mastery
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

  res.json({
    student,
    subjects: enrolledSubjectsWithData
  });
});

// Specific Learning Profile per Subject
app.get('/api/student/profile', (req, res) => {
  const { studentId, subjectId } = req.query;
  if (!studentId || !subjectId) {
    return res.status(400).json({ error: 'studentId dan subjectId wajib disertakan.' });
  }

  const profile = learningProfiles.find(lp => lp.studentId === studentId && lp.subjectId === subjectId);
  const activities = learningActivities.filter(la => la.studentId === studentId && la.subjectId === subjectId);
  
  if (!profile) {
    return res.status(404).json({ error: 'Profil belajar belum terbuat untuk mata pelajaran ini.' });
  }

  res.json({
    profile,
    activities
  });
});

// Adaptive Materials
app.get('/api/student/materials', (req, res) => {
  const { subjectId, studentId } = req.query;
  if (!subjectId) {
    return res.status(400).json({ error: 'subjectId wajib disertakan.' });
  }

  // If student ID is provided, recommend material based on actual mastery!
  let filtered = contents.filter(c => c.subjectId === subjectId);

  if (studentId) {
    const profile = learningProfiles.find(p => p.studentId === studentId && p.subjectId === subjectId);
    if (profile) {
      // Adaptive Sort: If mastery is high, show SULIT and SEDANG first. If struggling, show MUDAH first.
      const mastery = profile.mastery;
      filtered = [...filtered].sort((a, b) => {
        const order = { 'MUDAH': 0, 'SEDANG': 1, 'SULIT': 2 };
        const diffA = order[a.difficulty];
        const diffB = order[b.difficulty];
        
        if (mastery < 60) {
          // Put easy materials first
          return diffA - diffB;
        } else {
          // Put harder materials first to challenge
          return diffB - diffA;
        }
      });
    }
  }

  res.json(filtered);
});

// Submit Quiz and Re-evaluate Profil Belajar
app.post('/api/student/submit-quiz', (req, res) => {
  const { studentId, subjectId, materialId, answers } = req.body;

  if (!studentId || !subjectId || !materialId || !answers) {
    return res.status(400).json({ error: 'Data pengerjaan tidak lengkap.' });
  }

  const material = contents.find(c => c.id === materialId);
  if (!material) {
    return res.status(404).json({ error: 'Materi / kuis tidak ditemukan.' });
  }

  // Calculate score
  const questions = material.questions;
  let correctCount = 0;
  const results = questions.map(q => {
    const selectedIndex = answers[q.id];
    const isCorrect = selectedIndex === q.correctAnswerIndex;
    if (isCorrect) correctCount++;
    return {
      questionId: q.id,
      text: q.text,
      selected: selectedIndex !== undefined ? q.options[selectedIndex] : 'Tidak dijawab',
      correctAnswer: q.options[q.correctAnswerIndex],
      isCorrect,
      explanation: q.explanation
    };
  });

  const finalScore = Math.round((correctCount / questions.length) * 100);

  // Add learning activity
  const newActivity: LearningActivity = {
    id: `act-${Date.now()}`,
    studentId,
    subjectId,
    topic: material.topic,
    type: material.difficulty === 'MUDAH' ? 'Latihan' : 'Studi Kasus',
    score: finalScore,
    timestamp: new Date().toISOString()
  };

  addLearningActivity(newActivity);

  // Retrieve updated learning profile & risk
  const updatedProfile = learningProfiles.find(p => p.studentId === studentId && p.subjectId === subjectId);
  const updatedRisk = riskAnalysis.find(r => r.studentId === studentId && r.subjectId === subjectId);

  res.json({
    score: finalScore,
    correctCount,
    totalCount: questions.length,
    results,
    positiveFeedback: finalScore >= 80 
      ? 'Hebat sekali! Konsep ini telah berkembang dengan sangat baik di dalam dirimu. Teruslah berkarya!'
      : 'Bagus sekali usahamu! Materi ini masih dapat dikembangkan lebih jauh lagi. Mari terus mencoba aktivitas kreatif berikutnya.',
    updatedProfile,
    updatedRiskLevel: updatedRisk?.riskLevel || 'HIJAU'
  });
});

// Offline Synchronization Simulation
app.post('/api/sync', (req, res) => {
  const { studentId, offlineActivities } = req.body;
  if (!studentId || !offlineActivities || !Array.isArray(offlineActivities)) {
    return res.status(400).json({ error: 'Data sinkronisasi tidak valid.' });
  }

  let mergedCount = 0;
  offlineActivities.forEach((act: any) => {
    const newAct: LearningActivity = {
      id: act.id || `act-sync-${Date.now()}-${Math.random()}`,
      studentId,
      subjectId: act.subjectId,
      topic: act.topic,
      type: act.type,
      score: act.score,
      timestamp: act.timestamp || new Date().toISOString()
    };
    addLearningActivity(newAct);
    mergedCount++;
  });

  res.json({
    success: true,
    message: `Berhasil mensinkronisasikan ${mergedCount} aktivitas belajar lokal dari perangkat Anda ke pusat data INCOGNITY.`,
    lastSync: new Date().toISOString()
  });
});

// Teacher Dashboard
app.get('/api/teacher/dashboard', (req, res) => {
  const { teacherId } = req.query;
  if (!teacherId) {
    return res.status(400).json({ error: 'teacherId wajib disertakan.' });
  }

  const teacher = teachers.find(t => t.id === teacherId);
  if (!teacher) {
    return res.status(404).json({ error: 'Guru tidak ditemukan.' });
  }

  const tSubjects = teacherSubjects.filter(ts => ts.teacherId === teacherId);
  const taughtSubjectsWithStats = tSubjects.map(ts => {
    const subject = subjects.find(s => s.id === ts.subjectId);
    
    // Count student enrollments in this class & subject
    const enrolledCount = studentEnrollments.filter(e => e.subjectId === ts.subjectId && e.className === ts.className).length;
    
    // Calculate average progress
    const enrollments = studentEnrollments.filter(e => e.subjectId === ts.subjectId && e.className === ts.className);
    const avgProgress = enrollments.length > 0
      ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
      : 0;

    // Count EWS numbers
    const studentIds = enrollments.map(e => e.studentId);
    const subjectRisks = riskAnalysis.filter(r => r.subjectId === ts.subjectId && studentIds.includes(r.studentId));
    
    const merahCount = subjectRisks.filter(r => r.riskLevel === 'MERAH').length;
    const kuningCount = subjectRisks.filter(r => r.riskLevel === 'KUNING').length;
    const hijauCount = subjectRisks.filter(r => r.riskLevel === 'HIJAU').length;

    return {
      subject,
      className: ts.className,
      enrolledCount,
      avgProgress,
      ews: {
        merah: merahCount,
        kuning: kuningCount,
        hijau: hijauCount
      }
    };
  });

  res.json({
    teacher,
    classes: taughtSubjectsWithStats
  });
});

// Teacher Class Analytics
app.get('/api/teacher/analytics', (req, res) => {
  const { subjectId, className } = req.query;
  if (!subjectId || !className) {
    return res.status(400).json({ error: 'subjectId dan className wajib disertakan.' });
  }

  const enrollments = studentEnrollments.filter(e => e.subjectId === subjectId && e.className === className);
  const studentIds = enrollments.map(e => e.studentId);

  // Average class mastery
  const classProfiles = learningProfiles.filter(p => p.subjectId === subjectId && studentIds.includes(p.studentId));
  const avgMastery = classProfiles.length > 0
    ? Math.round(classProfiles.reduce((sum, p) => sum + p.mastery, 0) / classProfiles.length)
    : 0;

  // Distribution of scores
  const scoreDistribution = {
    sangatBaik: classProfiles.filter(p => p.mastery >= 80).length,
    berkembang: classProfiles.filter(p => p.mastery >= 65 && p.mastery < 80).length,
    perluPenguatan: classProfiles.filter(p => p.mastery < 65).length
  };

  // Common weaknesses / materials struggling with
  // Let's aggregate weaknesses
  const allWeaknesses: string[] = [];
  classProfiles.forEach(p => allWeaknesses.push(...p.weaknesses));
  
  // Count frequency
  const weaknessFreq: { [key: string]: number } = {};
  allWeaknesses.forEach(w => {
    weaknessFreq[w] = (weaknessFreq[w] || 0) + 1;
  });

  const commonStruggles = Object.keys(weaknessFreq).map(text => ({
    text,
    count: weaknessFreq[text],
    percentage: Math.round((weaknessFreq[text] / enrollments.length) * 100)
  })).sort((a, b) => b.count - a.count);

  res.json({
    avgMastery,
    scoreDistribution,
    commonStruggles,
    totalStudents: enrollments.length
  });
});

// Teacher Monitoring Students list
app.get('/api/teacher/students', (req, res) => {
  const { subjectId, className } = req.query;
  if (!subjectId || !className) {
    return res.status(400).json({ error: 'subjectId dan className wajib disertakan.' });
  }

  const enrollments = studentEnrollments.filter(e => e.subjectId === subjectId && e.className === className);
  
  const studentsWithProfile = enrollments.map(e => {
    const student = students.find(s => s.id === e.studentId);
    const profile = learningProfiles.find(p => p.studentId === e.studentId && p.subjectId === subjectId);
    const risk = riskAnalysis.find(r => r.studentId === e.studentId && r.subjectId === subjectId);
    const activities = learningActivities.filter(la => la.studentId === e.studentId && la.subjectId === subjectId);

    return {
      student,
      enrollment: e,
      profile,
      risk,
      activitiesCount: activities.length,
      latestActivity: activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0] || null
    };
  });

  res.json(studentsWithProfile);
});

// AI Analyze Student using Gemini API
app.post('/api/teacher/ai-analyze-student', async (req, res) => {
  const { studentId, subjectId } = req.body;
  if (!studentId || !subjectId) {
    return res.status(400).json({ error: 'studentId dan subjectId wajib disertakan.' });
  }

  const student = students.find(s => s.id === studentId);
  const subject = subjects.find(s => s.id === subjectId);
  const profile = learningProfiles.find(p => p.studentId === studentId && p.subjectId === subjectId);
  const activities = learningActivities.filter(la => la.studentId === studentId && la.subjectId === subjectId);
  const risk = riskAnalysis.find(r => r.studentId === studentId && r.subjectId === subjectId);

  if (!student || !subject || !profile || !risk) {
    return res.status(404).json({ error: 'Data siswa atau profil tidak lengkap untuk dianalisis.' });
  }

  const gemini = getGeminiClient();

  if (!gemini) {
    // Simulated AI Recommendation
    const fallbackReco = `Berdasarkan analisis logis, siswa ${student.name} pada mata pelajaran ${subject.name} (Tingkat Penguasaan: ${profile.mastery}%) memiliki kelemahan di bagian: ${profile.weaknesses.join(', ')}. Direkomendasikan agar Guru memberikan pembelajaran adaptif modular dengan mengedepankan pendekatan luring (unplugged) berbasis kearifan lokal ${profile.strengths[0] || 'kegiatan konseptual lokal'} untuk memperkuat pemahaman siswa secara konkret.`;
    
    // Update risk recommendation with simulation
    risk.aiRecommendation = fallbackReco;
    risk.aiStatus = 'pending';
    
    return res.json({
      success: true,
      simulated: true,
      recommendation: fallbackReco
    });
  }

  try {
    const prompt = `
      Anda adalah seorang ahli teknologi pendidikan, spesialis Analitika Pembelajaran (Learning Analytics), dan STEM Education Expert di Indonesia.
      Tolong buatkan analisis profil belajar personal yang mendalam, positif, dan konstruktif untuk siswa berikut ini:

      Nama Siswa: ${student.name}
      Kelas: ${student.class}
      Mata Pelajaran: ${subject.name}
      Tingkat Penguasaan (Mastery): ${profile.mastery}%
      Kekuatan Terdeteksi: ${JSON.stringify(profile.strengths)}
      Hal Perlu Dikembangkan (Kelemahan): ${JSON.stringify(profile.weaknesses)}
      Tingkat Risiko Belajar Saat Ini: ${risk.riskLevel} (Skor Risiko: ${risk.riskScore}/100)
      Riwayat Skor Aktivitas Terakhir: ${JSON.stringify(activities.map(a => ({ topik: a.topic, skor: a.score, tipe: a.type })))}

      Aturan Penting:
      1. Gunakan Bahasa Indonesia yang baku, formal, sopan, namun tetap komunikatif, inspiratif, dan ramah untuk guru.
      2. Jangan pernah gunakan istilah bernada negatif seperti "Gagal", "Lemah", "Buruk", "Bodoh". Gunakan frasa positif seperti "Perlu penguatan konsep", "Masih berpotensi dikembangkan", "Menyukai kegiatan fisik".
      3. Berikan rekomendasi instruksional yang sangat konkret dan spesifik, memanfaatkan sumber daya lokal yang murah/mudah didapat di daerah setempat (seperti bambu, rotan, batu kerikil, air sumur, tanah liat, anyaman daun).
      4. Hubungkan rekomendasi dengan kompetensi abad ke-21 (Critical Thinking, Creativity, Collaboration, Communication) dan pendekatan Adaptive STEM Learning.
      5. Keputusan akhir tetap di tangan guru, jadi buat saran ini sebagai rekomendasi kolaboratif sistem AI.

      Format Output: Cukup berikan paragraf rekomendasi langsung (antara 3-4 kalimat padat) tanpa pembukaan basa-basi atau judul berlebihan agar mudah disalin langsung ke sistem dashboard guru.
    `;

    const response = await gemini.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });

    const aiRecommendation = response.text || 'Gagal menghasilkan rekomendasi otomatis dari AI.';
    
    // Update the record in memory
    risk.aiRecommendation = aiRecommendation;
    risk.aiStatus = 'pending';

    res.json({
      success: true,
      simulated: false,
      recommendation: aiRecommendation
    });

  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ error: 'Gagal menghubungi server AI. Menggunakan mode simulasi lokal.', details: error.message });
  }
});

// Update AI Recommendation Status
app.post('/api/teacher/update-recommendation', (req, res) => {
  const { studentId, subjectId, aiRecommendation, aiStatus } = req.body;
  if (!studentId || !subjectId || !aiStatus) {
    return res.status(400).json({ error: 'studentId, subjectId, dan aiStatus wajib diisi.' });
  }

  const risk = riskAnalysis.find(r => r.studentId === studentId && r.subjectId === subjectId);
  if (!risk) {
    return res.status(404).json({ error: 'Analisis risiko tidak ditemukan.' });
  }

  if (aiRecommendation !== undefined) {
    risk.aiRecommendation = aiRecommendation;
  }
  
  risk.aiStatus = aiStatus;

  // If status is accepted, append this recommendation to student's learning profile recommendations!
  if (aiStatus === 'accepted') {
    const profile = learningProfiles.find(p => p.studentId === studentId && p.subjectId === subjectId);
    if (profile) {
      profile.recommendations = Array.from(new Set([risk.aiRecommendation, ...profile.recommendations]));
    }
  }

  res.json({ success: true, risk });
});

// Create/Edit Content Materials (Teacher Management)
app.post('/api/teacher/manage-content', (req, res) => {
  const { id, subjectId, topic, title, learningGoal, body, stemActivity, difficulty, questions, localContext } = req.body;

  if (!subjectId || !topic || !title || !learningGoal || !body || !questions) {
    return res.status(400).json({ error: 'Data konten tidak lengkap.' });
  }

  const idx = contents.findIndex(c => c.id === id);
  const newMaterial: ContentMaterial = {
    id: id || `mat-custom-${Date.now()}`,
    subjectId,
    topic,
    title,
    learningGoal,
    body,
    stemActivity: stemActivity || 'Rancang aktivitas STEM mandiri luring di sekitar pekarangan rumah.',
    difficulty: difficulty || 'SEDANG',
    questions,
    localContext: localContext || {
      region: 'Konteks Lokal',
      culture: 'Kearifan Lokal Daerah',
      description: 'Menyesuaikan media pembelajaran dengan kondisi alam sekitar sekolah.'
    }
  };

  if (idx !== -1) {
    contents[idx] = newMaterial;
  } else {
    contents.push(newMaterial);
  }

  res.json({ success: true, material: newMaterial });
});


// ==========================================
// VITE DEV SERVER & PRODUCTION ROUTING
// ==========================================
// Export Express app for Vercel Serverless Functions
export default app;

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[INCOGNITY Server] Berjalan pada http://localhost:${PORT}`);
  });
}

// Only start standalone server when NOT running inside Vercel serverless environment
if (process.env.VERCEL !== '1' && !process.env.VERCEL_ENV) {
  startServer();
}

