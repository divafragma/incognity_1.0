/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, BarChart3, ShieldAlert, Sparkles, Plus, Check, X, Edit2, 
  ChevronRight, ArrowLeft, RefreshCw, Layers, Award, LayoutDashboard, 
  Settings, Save, CheckCircle2, AlertTriangle, PlayCircle
} from 'lucide-react';
import { Subject, ContentMaterial } from '../types';

interface TeacherPortalProps {
  loginData: any;
  onLogout: () => void;
}

export default function TeacherPortal({ loginData, onLogout }: TeacherPortalProps) {
  const { user, teacherDetails, taughtSubjects, classes } = loginData;
  const [selectedClass, setSelectedClass] = useState<string>(classes[0] || 'VIII A');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(taughtSubjects[0]?.id || 'sub-mat');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analytics' | 'monitoring' | 'ai-reco' | 'content'>('dashboard');

  // Stats states
  const [dashboardStats, setDashboardStats] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any | null>(null);
  const [studentsList, setStudentsList] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);

  // AI Recommendation State
  const [analyzingStudentId, setAnalyzingStudentId] = useState<string | null>(null);
  const [editingRecoText, setEditingRecoText] = useState<string>('');
  const [editingRecoId, setEditingRecoId] = useState<string | null>(null);

  // Content Builder state
  const [newMaterial, setNewMaterial] = useState({
    title: '',
    topic: '',
    learningGoal: '',
    body: '',
    stemActivity: '',
    difficulty: 'SEDANG' as 'MUDAH' | 'SEDANG' | 'SULIT',
    localRegion: 'Malinau, Kalimantan Utara',
    localCulture: 'Pengrajin Khas Dayak',
    localDesc: 'Kontekstualisasi alam sekitar.',
    q1_text: '', q1_opt1: '', q1_opt2: '', q1_opt3: '', q1_opt4: '', q1_correct: 0, q1_exp: '',
    q2_text: '', q2_opt1: '', q2_opt2: '', q2_opt3: '', q2_opt4: '', q2_correct: 0, q2_exp: ''
  });
  const [contentSaveSuccess, setContentSaveSuccess] = useState(false);

  useEffect(() => {
    if (teacherDetails?.id) {
      fetchDashboardStats();
    }
  }, [teacherDetails?.id]);

  useEffect(() => {
    if (selectedSubjectId && selectedClass) {
      fetchAnalyticsAndStudents();
    }
  }, [selectedSubjectId, selectedClass, activeTab]);

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch(`/api/teacher/dashboard?teacherId=${teacherDetails.id}`);
      if (response.ok) {
        const data = await response.json();
        setDashboardStats(data.classes || []);
      }
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    }
  };

  const fetchAnalyticsAndStudents = async () => {
    try {
      // Fetch analytics
      const analyticsRes = await fetch(`/api/teacher/analytics?subjectId=${selectedSubjectId}&className=${selectedClass}`);
      if (analyticsRes.ok) {
        const data = await analyticsRes.json();
        setAnalyticsData(data);
      }

      // Fetch students list
      const studentsRes = await fetch(`/api/teacher/students?subjectId=${selectedSubjectId}&className=${selectedClass}`);
      if (studentsRes.ok) {
        const data = await studentsRes.json();
        setStudentsList(data);
      }
    } catch (err) {
      console.error('Error fetching analytics / students:', err);
    }
  };

  // Run Real Server-Side Gemini AI Student analysis
  const triggerAiAnalysis = async (studentId: string) => {
    setAnalyzingStudentId(studentId);
    try {
      const response = await fetch('/api/teacher/ai-analyze-student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, subjectId: selectedSubjectId })
      });

      if (response.ok) {
        const data = await response.json();
        // Update local student risk reco
        setStudentsList(prev => prev.map(s => {
          if (s.student.id === studentId) {
            return {
              ...s,
              risk: {
                ...s.risk,
                aiRecommendation: data.recommendation,
                aiStatus: 'pending'
              }
            };
          }
          return s;
        }));
        
        // Refresh selected student if viewing
        if (selectedStudent && selectedStudent.student.id === studentId) {
          setSelectedStudent(prev => ({
            ...prev,
            risk: {
              ...prev.risk,
              aiRecommendation: data.recommendation,
              aiStatus: 'pending'
            }
          }));
        }
      }
    } catch (err) {
      console.error('AI trigger error:', err);
    } finally {
      setAnalyzingStudentId(null);
    }
  };

  const handleUpdateRecommendation = async (studentId: string, status: 'accepted' | 'rejected', customText?: string) => {
    const studentData = studentsList.find(s => s.student.id === studentId);
    const finalRecommendationText = customText !== undefined ? customText : studentData?.risk?.aiRecommendation;

    try {
      const response = await fetch('/api/teacher/update-recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          subjectId: selectedSubjectId,
          aiRecommendation: finalRecommendationText,
          aiStatus: status
        })
      });

      if (response.ok) {
        setEditingRecoId(null);
        fetchAnalyticsAndStudents(); // Refetch
        if (selectedStudent && selectedStudent.student.id === studentId) {
          setSelectedStudent(prev => ({
            ...prev,
            risk: {
              ...prev.risk,
              aiStatus: status,
              aiRecommendation: finalRecommendationText || prev.risk?.aiRecommendation
            }
          }));
        }
      }
    } catch (err) {
      console.error('Update reco error:', err);
    }
  };

  // Submit Content Builder Material
  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setContentSaveSuccess(false);

    const questionsPayload = [
      {
        id: `q-custom-1-${Date.now()}`,
        text: newMaterial.q1_text,
        options: [newMaterial.q1_opt1, newMaterial.q1_opt2, newMaterial.q1_opt3, newMaterial.q1_opt4],
        correctAnswerIndex: Number(newMaterial.q1_correct),
        explanation: newMaterial.q1_exp
      },
      {
        id: `q-custom-2-${Date.now()}`,
        text: newMaterial.q2_text,
        options: [newMaterial.q2_opt1, newMaterial.q2_opt2, newMaterial.q2_opt3, newMaterial.q2_opt4],
        correctAnswerIndex: Number(newMaterial.q2_correct),
        explanation: newMaterial.q2_exp
      }
    ];

    try {
      const response = await fetch('/api/teacher/manage-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: selectedSubjectId,
          topic: newMaterial.topic,
          title: newMaterial.title,
          learningGoal: newMaterial.learningGoal,
          body: newMaterial.body,
          stemActivity: newMaterial.stemActivity,
          difficulty: newMaterial.difficulty,
          questions: questionsPayload,
          localContext: {
            region: newMaterial.localRegion,
            culture: newMaterial.localCulture,
            description: newMaterial.localDesc
          }
        })
      });

      if (response.ok) {
        setContentSaveSuccess(true);
        setNewMaterial({
          title: '',
          topic: '',
          learningGoal: '',
          body: '',
          stemActivity: '',
          difficulty: 'SEDANG',
          localRegion: 'Malinau, Kalimantan Utara',
          localCulture: 'Pengrajin Khas Dayak',
          localDesc: 'Kontekstualisasi alam sekitar.',
          q1_text: '', q1_opt1: '', q1_opt2: '', q1_opt3: '', q1_opt4: '', q1_correct: 0, q1_exp: '',
          q2_text: '', q2_opt1: '', q2_opt2: '', q2_opt3: '', q2_opt4: '', q2_correct: 0, q2_exp: ''
        });

        setTimeout(() => {
          setContentSaveSuccess(false);
        }, 4000);
      }
    } catch (err) {
      console.error('Error saving content:', err);
    }
  };

  const selectedSubjectName = taughtSubjects.find(s => s.id === selectedSubjectId)?.name || 'Mata Pelajaran';

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900 overflow-hidden font-sans">
      
      {/* Sidebar - Professional Polish Design */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-600 rounded flex items-center justify-center font-bold text-white font-display">I</div>
            <div>
              <h1 className="text-sm font-bold tracking-tight">INCOGNITY</h1>
              <p className="text-[9px] text-slate-400 uppercase tracking-widest">Adaptive STEM Learning</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 py-6 overflow-y-auto px-4 space-y-6">
          <div>
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Portal Guru</p>
            <div className="space-y-1">
              <button
                onClick={() => { setActiveTab('dashboard'); setSelectedStudent(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer ${
                  activeTab === 'dashboard' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" />
                Beranda Guru
              </button>
              <button
                onClick={() => { setActiveTab('analytics'); setSelectedStudent(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer ${
                  activeTab === 'analytics' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <BarChart3 className="h-4 w-4 shrink-0" />
                Analitika Kelas
              </button>
              <button
                onClick={() => { setActiveTab('monitoring'); setSelectedStudent(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer ${
                  activeTab === 'monitoring' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Users className="h-4 w-4 shrink-0" />
                Monitoring Siswa
              </button>
              <button
                onClick={() => { setActiveTab('ai-reco'); setSelectedStudent(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer ${
                  activeTab === 'ai-reco' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                Rekomendasi AI (EWS)
              </button>
              <button
                onClick={() => { setActiveTab('content'); setSelectedStudent(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer ${
                  activeTab === 'content' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Layers className="h-4 w-4 shrink-0" />
                Kelola Konten Adaptif
              </button>
            </div>
          </div>
          
          <div className="pt-4 border-t border-slate-800 space-y-4">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Pilih Kelas & Mapel</p>
            
            {/* Subject Selector */}
            <div className="space-y-1">
              <label className="text-[9px] text-slate-400 uppercase tracking-wider block">Mata Pelajaran</label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
              >
                {taughtSubjects.map((sub: Subject) => (
                  <option key={sub.id} value={sub.id}>{sub.name}</option>
                ))}
              </select>
            </div>

            {/* Class Selector */}
            <div className="space-y-1">
              <label className="text-[9px] text-slate-400 uppercase tracking-wider block">Kelas</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
              >
                {classes.map((cls: string) => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>
          </div>
        </nav>

        <div className="p-4 bg-slate-950">
          <div className="flex items-center gap-3 p-2 border border-slate-800 rounded-lg">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] text-slate-300">Offline Status: Sync Aktif</span>
          </div>
        </div>
      </aside>

      {/* Main View Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 shadow-sm z-10">
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Dashboard Analitik: {selectedSubjectName}
            </h2>
            <p className="text-[10px] text-slate-500">
              Monitoring real-time Pendidik untuk Kelas {selectedClass}.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-slate-900">{teacherDetails.name}</p>
              <p className="text-[10px] text-slate-400">Pendidik • {teacherDetails.schoolCode}</p>
            </div>
            <button
              onClick={onLogout}
              className="text-xs font-semibold text-slate-600 hover:text-red-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-red-200 transition-all cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </header>

        {/* Scrollable Main Viewport */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        
        {/* TAB 1: TEACHER DASHBOARD HOME */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            
            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Mata Pelajaran Diajar</span>
                <h3 className="text-2xl font-display font-black text-slate-900">{taughtSubjects.length}</h3>
                <p className="text-[10px] text-slate-500 mt-1">{taughtSubjects.map((s: Subject) => s.name).join(', ')}</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Total Kelas Diampu</span>
                <h3 className="text-2xl font-display font-black text-slate-900">{classes.length}</h3>
                <p className="text-[10px] text-slate-500 mt-1">Kelas VIII</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] uppercase font-bold text-emerald-500 block mb-1">Siswa Berkembang Baik (EWS Hijau)</span>
                <h3 className="text-2xl font-display font-black text-emerald-600">
                  {studentsList.filter(s => s.risk?.riskLevel === 'HIJAU').length}
                </h3>
                <p className="text-[10px] text-slate-500 mt-1">Peningkatan belajar stabil</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] uppercase font-bold text-red-500 block mb-1">Siswa Butuh Intervensi (EWS Merah)</span>
                <h3 className="text-2xl font-display font-black text-red-600">
                  {studentsList.filter(s => s.risk?.riskLevel === 'MERAH').length}
                </h3>
                <p className="text-[10px] text-slate-500 mt-1">Butuh pendampingan segera</p>
              </div>
            </div>

            {/* Class overview panel list */}
            <div className="space-y-4">
              <h3 className="text-sm font-display font-bold text-slate-800 uppercase tracking-wide">
                Ikhtisar Ringkas Kelas ({dashboardStats.length} Kelas Terhubung)
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {dashboardStats.map((stat, i) => (
                  <div key={i} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <span className="px-2.5 py-1 bg-brand-50 text-brand-700 rounded-md font-bold text-xs">
                          {stat.className}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {stat.subject?.code}
                        </span>
                      </div>
                      <h4 className="font-display font-bold text-base text-slate-900 mb-1">
                        {stat.subject?.name}
                      </h4>
                      <p className="text-xs text-slate-500 mb-4">
                        Terdapat {stat.enrolledCount} siswa aktif terdaftar pada mata pelajaran ini di portal luring/daring.
                      </p>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-100">
                      <div>
                        <div className="flex justify-between text-xs text-slate-500 mb-1">
                          <span>Rata-Rata Progress Kurikulum Kelas</span>
                          <span className="font-bold text-slate-800">{stat.avgProgress}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-brand-600 h-full rounded-full" style={{ width: `${stat.avgProgress}%` }} />
                        </div>
                      </div>

                      {/* EWS indicator blocks */}
                      <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
                        <div className="bg-emerald-50 border border-emerald-100/60 p-2 rounded-xl text-emerald-800">
                          <span className="block text-sm">{stat.ews.hijau}</span>
                          Perkembangan Baik
                        </div>
                        <div className="bg-amber-50 border border-amber-100/50 p-2 rounded-xl text-amber-800">
                          <span className="block text-sm">{stat.ews.kuning}</span>
                          Perlu Pendampingan
                        </div>
                        <div className="bg-red-50 border border-red-100 p-2 rounded-xl text-red-800">
                          <span className="block text-sm">{stat.ews.merah}</span>
                          Butuh Intervensi
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedSubjectId(stat.subject.id);
                          setSelectedClass(stat.className);
                          setActiveTab('analytics');
                        }}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        Buka Analitika Kelas
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: CLASS LEARNING ANALYTICS */}
        {activeTab === 'analytics' && analyticsData && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-6">
                <div>
                  <span className="text-xs text-brand-600 font-mono font-bold uppercase">Learning Analytics Engine</span>
                  <h2 className="text-xl font-display font-bold text-slate-900">
                    Analisis Penguasaan Kelas - {selectedClass} ({selectedSubjectName})
                  </h2>
                </div>
                <div className="bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <span>Rerata Penguasaan Kelas:</span>
                  <strong className="text-brand-600 font-mono text-sm">{analyticsData.avgMastery}%</strong>
                </div>
              </div>

              {/* Graphic distribution and score summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Score Distribution Chart simulated */}
                <div className="border border-slate-150 rounded-2xl p-5 space-y-4 col-span-1">
                  <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-500">
                    Distribusi Kemampuan Kelas
                  </h3>
                  
                  <div className="space-y-3.5">
                    <div>
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>Sangat Baik (&ge; 80%)</span>
                        <span className="font-bold font-mono">{analyticsData.scoreDistribution.sangatBaik} Siswa</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-full rounded-full" 
                          style={{ width: `${(analyticsData.scoreDistribution.sangatBaik / analyticsData.totalStudents) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>Berkembang (65% - 79%)</span>
                        <span className="font-bold font-mono">{analyticsData.scoreDistribution.berkembang} Siswa</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-sky-500 h-full rounded-full" 
                          style={{ width: `${(analyticsData.scoreDistribution.berkembang / analyticsData.totalStudents) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>Perlu Penguatan (&lt; 65%)</span>
                        <span className="font-bold font-mono">{analyticsData.scoreDistribution.perluPenguatan} Siswa</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-amber-500 h-full rounded-full" 
                          style={{ width: `${(analyticsData.scoreDistribution.perluPenguatan / analyticsData.totalStudents) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Common struggles / Misconceptions list */}
                <div className="border border-slate-150 rounded-2xl p-5 col-span-2 space-y-4">
                  <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-500">
                    Analisis Pola Hambatan & Miskonsepsi Kelas
                  </h3>

                  <div className="space-y-3">
                    {analyticsData.commonStruggles.map((struggle: any, idx: number) => (
                      <div key={idx} className="p-3 bg-amber-50/20 border border-amber-100/50 rounded-xl space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-800">{struggle.text}</span>
                          <span className="font-bold text-amber-700">{struggle.percentage}% siswa mengalami</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-500 h-full rounded-full" 
                            style={{ width: `${struggle.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                    {analyticsData.commonStruggles.length === 0 && (
                      <div className="text-center p-6 text-xs text-slate-400 italic">
                        Belum terdeteksi adanya miskonsepsi kelompok yang dominan pada kelas ini.
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Classroom intervention tip */}
              <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700 space-y-1">
                  <span className="font-bold text-slate-900 block">Saran Strategi Intervensi Pengajaran (STEM):</span>
                  <p>
                    Mengingat {analyticsData.commonStruggles[0]?.percentage || 'sebagian'} siswa membutuhkan penguatan pada kompetensi "{analyticsData.commonStruggles[0]?.text || 'topik tertentu'}", AI merekomendasikan guru menggunakan **pembelajaran visual bermedia bambu/kayu luring** sebelum memberikan tes tertulis berikutnya. Hubungkan dengan aktivitas STEM manipulatif yang tersedia di menu Kelola Konten.
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: STUDENT MONITORING LIST */}
        {activeTab === 'monitoring' && (
          <div className="space-y-6">
            {!selectedStudent ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                  Pemantauan Individual Siswa
                </h2>
                <p className="text-xs text-slate-500 mb-6">
                  Pilih siswa untuk melihat profil kognitif per-mata pelajaran secara mendalam, riwayat pengerjaan kuis, dan EWS secara personal.
                </p>

                <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-5 bg-slate-50 text-slate-600 font-bold text-xs p-4 border-b border-slate-200">
                    <span className="md:col-span-2">Nama Siswa</span>
                    <span>Tingkat Penguasaan</span>
                    <span>Kategori EWS</span>
                    <span className="text-right">Aksi</span>
                  </div>
                  
                  <div className="divide-y divide-slate-100">
                    {studentsList.map((s) => (
                      <div key={s.student.id} className="grid grid-cols-1 md:grid-cols-5 items-center p-4 text-xs text-slate-700">
                        <div className="md:col-span-2">
                          <span className="font-semibold text-slate-900 block">{s.student.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">NIS: {s.student.id} • {s.student.class}</span>
                        </div>
                        <div className="font-semibold text-slate-800">
                          {s.profile?.mastery || 0}%
                        </div>
                        <div>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            s.risk?.riskLevel === 'HIJAU' 
                              ? 'bg-emerald-50 text-emerald-700' 
                              : s.risk?.riskLevel === 'KUNING'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-red-50 text-red-700 animate-pulse'
                          }`}>
                            {s.risk?.riskLevel === 'HIJAU' ? 'Hijau (Baik)' : s.risk?.riskLevel === 'KUNING' ? 'Kuning (Pendampingan)' : 'Merah (Intervensi)'}
                          </span>
                        </div>
                        <div className="text-right">
                          <button
                            onClick={() => setSelectedStudent(s)}
                            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-[10px] py-1.5 px-3 rounded-lg transition-all cursor-pointer"
                          >
                            Buka Detail Profil
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              // INDIVIDUAL STUDENT MONITORING DETAIL PANEL
              <div className="space-y-6">
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke Daftar Siswa
                </button>

                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-100 pb-4 mb-6 gap-2">
                    <div>
                      <span className="text-xs text-brand-600 font-mono font-bold uppercase">STUDENT INDIVIDUAL FILE</span>
                      <h2 className="text-xl font-display font-bold text-slate-900 mt-0.5">
                        {selectedStudent.student.name} ({selectedStudent.student.class})
                      </h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        selectedStudent.risk?.riskLevel === 'HIJAU' 
                          ? 'bg-emerald-50 text-emerald-700' 
                          : selectedStudent.risk?.riskLevel === 'KUNING'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-red-50 text-red-700'
                      }`}>
                        Status EWS: {selectedStudent.risk?.riskLevel}
                      </span>
                    </div>
                  </div>

                  {/* Split profile views */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Strengths & Weaknesses */}
                    <div className="space-y-4">
                      <div className="p-4 bg-emerald-50/40 border border-emerald-100/50 rounded-2xl">
                        <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wide mb-2">Kekuatan Kognitif:</h4>
                        <ul className="space-y-1.5 text-xs text-slate-700">
                          {selectedStudent.profile?.strengths.map((str: string, i: number) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-emerald-600 font-bold mt-0.5">✓</span>
                              <span>{str}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-4 bg-amber-50/20 border border-amber-100/50 rounded-2xl">
                        <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wide mb-2">Area Perlu Dikembangkan (Positif):</h4>
                        <ul className="space-y-1.5 text-xs text-slate-700">
                          {selectedStudent.profile?.weaknesses.map((weak: string, i: number) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-amber-600 font-bold mt-0.5">•</span>
                              <span>{weak}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* AI Recommendation actions inside detail */}
                    <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Rekomendasi AI Terpilih:</h4>
                          
                          {selectedStudent.risk?.aiStatus && (
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                              selectedStudent.risk.aiStatus === 'accepted' 
                                ? 'bg-emerald-50 text-emerald-700' 
                                : selectedStudent.risk.aiStatus === 'rejected'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}>
                              STATUS: {selectedStudent.risk.aiStatus.toUpperCase()}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed italic mb-4 bg-white p-3 border border-slate-150 rounded-xl">
                          " {selectedStudent.risk?.aiRecommendation || 'Belum ada analisis rekomendasi AI yang dibuat.'} "
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => triggerAiAnalysis(selectedStudent.student.id)}
                          disabled={analyzingStudentId !== null}
                          className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <RefreshCw className={`h-3 w-3 ${analyzingStudentId === selectedStudent.student.id ? 'animate-spin' : ''}`} />
                          {analyzingStudentId === selectedStudent.student.id ? 'Menganalisis...' : 'Re-analisis AI'}
                        </button>
                        
                        {selectedStudent.risk?.aiStatus === 'pending' && (
                          <>
                            <button
                              onClick={() => handleUpdateRecommendation(selectedStudent.student.id, 'accepted')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-xl cursor-pointer"
                              title="Terapkan Rekomendasi"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleUpdateRecommendation(selectedStudent.student.id, 'rejected')}
                              className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-xl cursor-pointer"
                              title="Tolak Rekomendasi"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: EARLY WARNING SYSTEM & AI RECOMMENDATIONS LIST */}
        {activeTab === 'ai-reco' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                Manajemen Rekomendasi AI & Early Warning System
              </h2>
              <p className="text-xs text-slate-500 mb-6">
                Sistem AI INCOGNITY terus memantau aktivitas kuis siswa. Siswa yang mengalami kegagalan pengerjaan berulang atau terdeteksi statis akan dimasukkan dalam pantauan EWS. Keputusan rekomendasi tetap di bawah validasi Anda.
              </p>

              <div className="space-y-6">
                {studentsList.map((s) => {
                  const isEditing = editingRecoId === s.student.id;
                  return (
                    <div 
                      key={s.student.id} 
                      className={`border rounded-2xl p-5 ${
                        s.risk?.riskLevel === 'MERAH' 
                          ? 'border-red-100 bg-red-50/20' 
                          : s.risk?.riskLevel === 'KUNING'
                          ? 'border-amber-100 bg-amber-50/10'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-150 pb-3 mb-4">
                        <div>
                          <span className="text-xs font-semibold text-slate-900">{s.student.name}</span>
                          <span className="text-[10px] text-slate-500 block">EWS: {s.risk?.riskLevel} • Skor Risiko: {s.risk?.riskScore}/100</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            s.risk?.aiStatus === 'accepted' 
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                              : s.risk?.aiStatus === 'rejected'
                              ? 'bg-red-100 text-red-800 border border-red-200'
                              : 'bg-amber-100 text-amber-800 border border-amber-200 animate-pulse'
                          }`}>
                            {s.risk?.aiStatus === 'accepted' ? 'DITERIMA' : s.risk?.aiStatus === 'rejected' ? 'DITOLAK' : 'BUTUH VALIDASI'}
                          </span>
                        </div>
                      </div>

                      {/* Display Alert Reason */}
                      <div className="mb-4">
                        <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                          Penyebab Peringatan / Hambatan Belajar:
                        </span>
                        <ul className="list-disc pl-4 text-[11px] text-slate-700 space-y-0.5">
                          {s.risk?.reasons.map((r: string, i: number) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>

                      {/* AI Recommendation text area */}
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 mb-4 text-xs">
                        <span className="text-[9px] uppercase tracking-wider font-bold text-brand-600 block mb-1 flex items-center gap-1">
                          <Sparkles className="h-3 w-3" />
                          Rekomendasi Instruksional STEM Adaptif (AI):
                        </span>
                        
                        {isEditing ? (
                          <textarea
                            value={editingRecoText}
                            onChange={(e) => setEditingRecoText(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg p-2 mt-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
                            rows={3}
                          />
                        ) : (
                          <p className="text-slate-700 leading-relaxed italic">
                            "{s.risk?.aiRecommendation || 'Belum ada usulan rekomendasi.'}"
                          </p>
                        )}
                      </div>

                      {/* AI Action trigger tools */}
                      <div className="flex justify-between items-center">
                        <button
                          onClick={() => triggerAiAnalysis(s.student.id)}
                          disabled={analyzingStudentId !== null}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-[10px] font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className={`h-3 w-3 ${analyzingStudentId === s.student.id ? 'animate-spin' : ''}`} />
                          Gunakan Analisis Gemini AI
                        </button>

                        <div className="flex gap-2">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => handleUpdateRecommendation(s.student.id, 'accepted', editingRecoText)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Simpan & Terima
                              </button>
                              <button
                                onClick={() => setEditingRecoId(null)}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] px-3 py-1.5 rounded-lg cursor-pointer"
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => {
                                  setEditingRecoId(s.student.id);
                                  setEditingRecoText(s.risk?.aiRecommendation || '');
                                }}
                                className="border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                                Ubah Saran
                              </button>
                              
                              {s.risk?.aiStatus === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleUpdateRecommendation(s.student.id, 'accepted')}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    Terima
                                  </button>
                                  <button
                                    onClick={() => handleUpdateRecommendation(s.student.id, 'rejected')}
                                    className="bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                                  >
                                    Tolak
                                  </button>
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CONTENT BUILDER & ADAPTIVE CONTENT MANAGEMENT */}
        {activeTab === 'content' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h2 className="text-lg font-display font-bold text-slate-900 mb-1">
                Content Management System (Adaptasi Konten)
              </h2>
              <p className="text-xs text-slate-500 mb-6">
                Masukkan materi dan instrumen kuis baru secara dinamis. Anda dapat mengkontekstualisasikan masalah lingkungan atau tradisi suku pedalaman setempat agar materi STEM lebih dipahami murid.
              </p>

              {contentSaveSuccess && (
                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-2 text-emerald-800 text-xs font-semibold mb-6">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  Materi Pembelajaran Adaptive STEM baru berhasil dibuat dan didistribusikan ke database siswa secara luring dan daring!
                </div>
              )}

              <form onSubmit={handleSaveContent} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Left Column: Core Description */}
                  <div className="md:col-span-2 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Judul Materi</label>
                      <input
                        type="text" required
                        value={newMaterial.title}
                        onChange={(e) => setNewMaterial({...newMaterial, title: e.target.value})}
                        placeholder="Contoh: Mengukur Volume Kayu untuk Rak buku"
                        className="mt-1 block w-full px-3 py-2 border border-slate-250 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Sub Topik / Bahasan</label>
                        <input
                          type="text" required
                          value={newMaterial.topic}
                          onChange={(e) => setNewMaterial({...newMaterial, topic: e.target.value})}
                          placeholder="Misal: Aljabar, Geometri, Termodinamika"
                          className="mt-1 block w-full px-3 py-2 border border-slate-250 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Level Kesulitan Adaptif</label>
                        <select
                          value={newMaterial.difficulty}
                          onChange={(e) => setNewMaterial({...newMaterial, difficulty: e.target.value as any})}
                          className="mt-1 block w-full px-3 py-2 border border-slate-250 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                        >
                          <option value="MUDAH">MUDAH (Prasyarat / Pendampingan Visual)</option>
                          <option value="SEDANG">SEDANG (Standar Kurikulum)</option>
                          <option value="SULIT">SULIT (Studi Kasus / Tantangan STEM Proyek)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Tujuan Pembelajaran</label>
                      <input
                        type="text" required
                        value={newMaterial.learningGoal}
                        onChange={(e) => setNewMaterial({...newMaterial, learningGoal: e.target.value})}
                        placeholder="Contoh: Mengembangkan kemampuan memecahkan model matematika..."
                        className="mt-1 block w-full px-3 py-2 border border-slate-250 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Isi Materi Pembelajaran</label>
                      <textarea
                        required
                        value={newMaterial.body}
                        onChange={(e) => setNewMaterial({...newMaterial, body: e.target.value})}
                        placeholder="Tulis materi pembelajaran secara konseptual. Gunakan angka dan simbol matematika biasa."
                        className="mt-1 block w-full px-3 py-2 border border-slate-250 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none font-sans"
                        rows={6}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Panduan Aktivitas STEM Mandiri (Luring)</label>
                      <textarea
                        required
                        value={newMaterial.stemActivity}
                        onChange={(e) => setNewMaterial({...newMaterial, stemActivity: e.target.value})}
                        placeholder="Tuliskan petunjuk aktivitas fisik berbasis rekayasa STEM yang dapat dikerjakan siswa luring."
                        className="mt-1 block w-full px-3 py-2 border border-slate-250 rounded-xl text-xs focus:ring-1 focus:ring-brand-500 focus:outline-none"
                        rows={3}
                      />
                    </div>
                  </div>

                  {/* Right Column: Local Context & Quiz Generation */}
                  <div className="space-y-4">
                    <div className="bg-slate-50 p-4 border border-slate-200 rounded-2xl space-y-3">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-200 pb-1.5">
                        Konteks Lokal & Kebudayaan:
                      </h4>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">Wilayah / Kabupaten</label>
                        <input
                          type="text" required
                          value={newMaterial.localRegion}
                          onChange={(e) => setNewMaterial({...newMaterial, localRegion: e.target.value})}
                          className="mt-1 block w-full px-3 py-1.5 border border-slate-250 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase">Budaya / Tradisi Setempat</label>
                        <input
                          type="text" required
                          value={newMaterial.localCulture}
                          onChange={(e) => setNewMaterial({...newMaterial, localCulture: e.target.value})}
                          className="mt-1 block w-full px-3 py-1.5 border border-slate-250 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    {/* Question Quiz Builders */}
                    <div className="bg-slate-50 p-4 border border-slate-200 rounded-2xl space-y-4">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide border-b border-slate-200 pb-1.5">
                        Draf Pertanyaan Kuis Evaluasi (2 Pertanyaan):
                      </h4>
                      
                      {/* Q1 */}
                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-brand-700 uppercase">Pertanyaan #1</label>
                        <input
                          type="text" required
                          value={newMaterial.q1_text}
                          onChange={(e) => setNewMaterial({...newMaterial, q1_text: e.target.value})}
                          placeholder="Pertanyaan 1"
                          className="block w-full px-2.5 py-1.5 border border-slate-250 rounded-lg text-xs bg-white"
                        />
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <input type="text" required placeholder="A" value={newMaterial.q1_opt1} onChange={(e) => setNewMaterial({...newMaterial, q1_opt1: e.target.value})} className="border border-slate-250 rounded p-1 bg-white" />
                          <input type="text" required placeholder="B (Kunci)" value={newMaterial.q1_opt2} onChange={(e) => setNewMaterial({...newMaterial, q1_opt2: e.target.value})} className="border border-slate-250 rounded p-1 bg-white" />
                          <input type="text" required placeholder="C" value={newMaterial.q1_opt3} onChange={(e) => setNewMaterial({...newMaterial, q1_opt3: e.target.value})} className="border border-slate-250 rounded p-1 bg-white" />
                          <input type="text" required placeholder="D" value={newMaterial.q1_opt4} onChange={(e) => setNewMaterial({...newMaterial, q1_opt4: e.target.value})} className="border border-slate-250 rounded p-1 bg-white" />
                        </div>
                        <input
                          type="text" required
                          value={newMaterial.q1_exp}
                          onChange={(e) => setNewMaterial({...newMaterial, q1_exp: e.target.value})}
                          placeholder="Tulis kalimat pembahasan positif"
                          className="block w-full px-2.5 py-1.5 border border-slate-250 rounded-lg text-[10px] bg-white italic"
                        />
                      </div>
                    </div>
                  </div>

                </div>

                <div className="flex justify-end pt-4 border-t border-slate-200">
                  <button
                    type="submit"
                    className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-2.5 px-6 rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <Save className="h-4 w-4" />
                    Simpan & Distribusikan Materi
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>

      {/* Footer / Bottom Rail */}
      <footer className="h-10 bg-slate-100 border-t border-slate-200 flex items-center justify-between px-8 text-[10px] text-slate-500 font-medium shrink-0">
        <div className="flex gap-6 uppercase tracking-wider">
          <span>SDG 4: Quality Education</span>
          <span>SDG 9: Innovation</span>
          <span>SDG 10: Reduced Inequalities</span>
        </div>
        <div>INCOGNITY Engine v1.0.4 • Optimized Deployment</div>
      </footer>
    </div>
  </div>
);
}
