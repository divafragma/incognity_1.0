/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, BookOpen, Clock, Activity, Award, CheckCircle2, 
  XCircle, ArrowLeft, Send, Sparkles, WifiOff, Wifi, RotateCcw, HelpCircle, 
  Bookmark, ChevronRight, FileText
} from 'lucide-react';
import { Subject, LearningProfile, ContentMaterial, SyncStatus } from '../types';

interface StudentPortalProps {
  loginData: any;
  onLogout: () => void;
}

export default function StudentPortal({ loginData, onLogout }: StudentPortalProps) {
  const { user, studentDetails } = loginData;
  const [subjectsWithData, setSubjectsWithData] = useState<any[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'profile' | 'modules'>('dashboard');
  
  // Materials / Learning Module state
  const [materials, setMaterials] = useState<ContentMaterial[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<ContentMaterial | null>(null);
  
  // Quiz state
  const [answers, setAnswers] = useState<{ [qId: string]: number }>({});
  const [quizResult, setQuizResult] = useState<any | null>(null);
  
  // Offline First state simulation
  const [isOffline, setIsOffline] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<any[]>(() => {
    const saved = localStorage.getItem(`offline_queue_${studentDetails.id}`);
    return saved ? JSON.parse(saved) : [];
  });
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncSuccessMessage, setSyncSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (studentDetails?.id) {
      fetchDashboard();
    }
  }, [studentDetails?.id]);

  useEffect(() => {
    localStorage.setItem(`offline_queue_${studentDetails.id}`, JSON.stringify(offlineQueue));
  }, [offlineQueue, studentDetails.id]);

  const fetchDashboard = async () => {
    try {
      const response = await fetch(`/api/student/dashboard?studentId=${studentDetails.id}`);
      if (response.ok) {
        const data = await response.json();
        setSubjectsWithData(data.subjects || []);
      }
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    }
  };

  const loadMaterials = async (subId: string) => {
    try {
      const response = await fetch(`/api/student/materials?subjectId=${subId}&studentId=${studentDetails.id}`);
      if (response.ok) {
        const data = await response.json();
        setMaterials(data);
      }
    } catch (err) {
      console.error('Error loading materials:', err);
    }
  };

  const handleSubjectSelect = (subId: string) => {
    setSelectedSubjectId(subId);
    loadMaterials(subId);
    setActiveTab('profile');
  };

  const handleSelectMaterial = (material: ContentMaterial) => {
    setSelectedMaterial(material);
    setAnswers({});
    setQuizResult(null);
  };

  const handleAnswerSelect = (questionId: string, optionIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterial || !selectedSubjectId) return;

    if (isOffline) {
      // Simulation of offline pengerjaan (SQLite local saving)
      const questions = selectedMaterial.questions;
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

      const score = Math.round((correctCount / questions.length) * 100);

      const localActivity = {
        id: `act-offline-${Date.now()}`,
        studentId: studentDetails.id,
        subjectId: selectedSubjectId,
        topic: selectedMaterial.topic,
        type: 'Latihan (Offline)',
        score,
        timestamp: new Date().toISOString()
      };

      // Add to offline queue
      setOfflineQueue(prev => [...prev, localActivity]);
      
      // Update local state indicators for instant feedback
      setQuizResult({
        score,
        correctCount,
        totalCount: questions.length,
        results,
        positiveFeedback: score >= 80 
          ? 'Hebat sekali! Kuis diselesaikan secara LURING (Offline). Jawabanmu tersimpan di memori perangkat.'
          : 'Kerja keras yang bagus! Jawabanmu tersimpan secara LURING di perangkat. Mari kita sinkronisasikan saat ada jaringan internet.',
        isOfflineMode: true
      });
      return;
    }

    // Online submission to Express backend
    try {
      const response = await fetch('/api/student/submit-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: studentDetails.id,
          subjectId: selectedSubjectId,
          materialId: selectedMaterial.id,
          answers
        })
      });

      if (response.ok) {
        const data = await response.json();
        setQuizResult(data);
        fetchDashboard(); // Refresh background data
      }
    } catch (err) {
      console.error('Error submitting quiz:', err);
    }
  };

  // Perform synchronization of offline queue when online becomes active
  const handleSynchronize = async () => {
    if (offlineQueue.length === 0) return;
    setSyncLoading(true);
    setSyncSuccessMessage(null);

    try {
      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: studentDetails.id,
          offlineActivities: offlineQueue
        })
      });

      if (response.ok) {
        const data = await response.json();
        setSyncSuccessMessage(data.message);
        setOfflineQueue([]); // Clear queue
        fetchDashboard(); // Refresh metrics
        
        // Clear message after 4 seconds
        setTimeout(() => {
          setSyncSuccessMessage(null);
        }, 4000);
      }
    } catch (err) {
      console.error('Sync error:', err);
    } finally {
      setSyncLoading(false);
    }
  };

  const selectedSubjectData = subjectsWithData.find(s => s.subject.id === selectedSubjectId);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      
      {/* 3T Offline System Header */}
      <div className="bg-slate-900 text-white px-4 py-2 flex flex-col sm:flex-row justify-between items-center text-xs border-b border-slate-800 gap-2">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-brand-500" />
          <span className="font-semibold text-slate-300">SISTEM ADAPTIVE STEM - INCOGNITY</span>
        </div>
        <div className="flex items-center gap-3">
          {/* Offline/Online toggle simulation */}
          <button 
            onClick={() => {
              setIsOffline(!isOffline);
              setQuizResult(null);
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-all cursor-pointer ${
              isOffline 
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}
          >
            {isOffline ? (
              <>
                <WifiOff className="h-3 w-3" />
                Mode Luring (Offline First) Aktif
              </>
            ) : (
              <>
                <Wifi className="h-3 w-3" />
                Mode Daring (Koneksi Stabil)
              </>
            )}
          </button>

          {offlineQueue.length > 0 && (
            <button
              onClick={handleSynchronize}
              disabled={isOffline || syncLoading}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-all ${
                isOffline
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-brand-600 hover:bg-brand-700 text-white cursor-pointer animate-pulse'
              }`}
            >
              <RotateCcw className={`h-3 w-3 ${syncLoading ? 'animate-spin' : ''}`} />
              Sinkronkan ({offlineQueue.length} data)
            </button>
          )}
        </div>
      </div>

      {/* Sync Success Toast Banner */}
      {syncSuccessMessage && (
        <div className="bg-emerald-600 text-white text-center py-2 px-4 text-xs font-semibold flex items-center justify-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {syncSuccessMessage}
        </div>
      )}

      {/* Main Student Header Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <span className="font-display font-bold text-xl text-slate-900 tracking-tight">INCOGNITY</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 font-mono">
                Siswa
              </span>
            </div>

            {/* Student Info Bar */}
            <div className="flex items-center gap-4">
              <div className="text-right hidden md:block">
                <p className="text-sm font-semibold text-slate-900">{studentDetails.name}</p>
                <p className="text-xs text-slate-500">{studentDetails.class} • {studentDetails.schoolCode}</p>
              </div>
              <button
                onClick={onLogout}
                className="text-xs font-semibold text-slate-600 hover:text-red-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-red-200 transition-all cursor-pointer"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Subject-specific Secondary Navbar */}
      {selectedSubjectId && (
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between py-2">
            <button
              onClick={() => { setSelectedSubjectId(null); setActiveTab('dashboard'); setSelectedMaterial(null); }}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Semua Mapel
            </button>
            <div className="flex gap-4">
              <button
                onClick={() => { setActiveTab('profile'); setSelectedMaterial(null); }}
                className={`py-1.5 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'profile' && !selectedMaterial
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Analisis Profil Belajar
              </button>
              <button
                onClick={() => { setActiveTab('modules'); setSelectedMaterial(null); }}
                className={`py-1.5 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'modules' || selectedMaterial
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Modul Adaptive STEM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* TAB 1: ALL SUBJECTS DASHBOARD */}
        {!selectedSubjectId && (
          <div className="space-y-8">
            {/* Welcome Jumbotron Card */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white rounded-2xl p-6 sm:p-8 shadow-md border border-slate-800 relative overflow-hidden">
              <div className="relative z-10 max-w-2xl">
                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                  Selamat Datang
                </span>
                <h1 className="text-2xl sm:text-4xl font-display font-bold mt-4 tracking-tight leading-tight">
                  Halo, {studentDetails.name}!
                </h1>
                <p className="text-slate-100 text-sm sm:text-base mt-2">
                  Mari temukan petualangan sains dan matematika hari ini. Pembelajaran ini dirancang khusus mengikuti cara belajarmu yang unik!
                </p>
                <div className="mt-6 flex flex-wrap gap-4 text-xs font-semibold">
                  <span className="bg-white/10 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-brand-300" />
                    Kelas: {studentDetails.class}
                  </span>
                  <span className="bg-white/10 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-brand-300" />
                    Sekolah Mitra: {studentDetails.schoolCode}
                  </span>
                </div>
              </div>
              <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10 scale-150">
                <GraduationCap className="h-96 w-96" />
              </div>
            </div>

            {/* Subject Progress Cards Section */}
            <div>
              <h2 className="text-lg font-display font-bold text-slate-800 mb-4">
                Mata Pelajaran Saya ({subjectsWithData.length})
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {subjectsWithData.map((data, index) => (
                  <motion.div
                    key={data.subject.id}
                    whileHover={{ y: -4 }}
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                    onClick={() => handleSubjectSelect(data.subject.id)}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-slate-100 px-2.5 py-1 rounded-md">
                          {data.subject.code}
                        </span>
                        
                        {/* Status chip with positive wording */}
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md ${
                          data.status === 'Sangat Baik' 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : data.status === 'Berkembang'
                            ? 'bg-sky-50 text-sky-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {data.status}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-base text-slate-900 mb-1">
                        {data.subject.name}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 mb-4">
                        {data.subject.description}
                      </p>
                    </div>

                    <div>
                      {/* Class progress bar */}
                      <div className="flex justify-between items-center text-xs text-slate-500 mb-1">
                        <span>Perkembangan Belajar</span>
                        <span className="font-bold text-slate-800 font-mono">{data.enrollment.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${data.enrollment.progress}%` }}
                        />
                      </div>

                      {/* Visual link action */}
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-brand-600 hover:text-brand-700">
                        <span>Buka Mapel</span>
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SPECIFIC SUBJECT COGNITIVE LEARNING PROFILE */}
        {selectedSubjectId && activeTab === 'profile' && selectedSubjectData && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-100 pb-4 mb-6 gap-2">
                <div>
                  <span className="text-xs font-bold text-brand-600 uppercase tracking-wider font-mono">
                    ANALISIS COGNITIVE PROFILE
                  </span>
                  <h2 className="text-xl font-display font-bold text-slate-900">
                    Profil Belajar Matematika & STEM: {selectedSubjectData.subject.name}
                  </h2>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                  <Activity className="h-4 w-4 text-brand-500" />
                  <span className="text-xs font-bold text-slate-700">
                    Tingkat Penguasaan: <strong className="text-slate-900 font-mono text-sm">{selectedSubjectData.profile?.mastery || 0}%</strong>
                  </span>
                </div>
              </div>

              {/* Cognitive Strength / Weakness Split Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* STRENGTHS */}
                <div className="bg-emerald-50/50 border border-emerald-100/60 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3 text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                    <h3 className="font-display font-bold text-sm uppercase tracking-wide">
                      Kompetensi & Kekuatan Saya
                    </h3>
                  </div>
                  <ul className="space-y-2.5">
                    {selectedSubjectData.profile?.strengths.map((str: string, i: number) => (
                      <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                        <span className="h-4 w-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                          ✓
                        </span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* AREA OF DEVELOPMENT (Positive Wording) */}
                <div className="bg-amber-50/30 border border-amber-100/50 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3 text-amber-800">
                    <Sparkles className="h-5 w-5 text-amber-600" />
                    <h3 className="font-display font-bold text-sm uppercase tracking-wide">
                      Kompetensi Yang Masih Dapat Dikembangkan
                    </h3>
                  </div>
                  <ul className="space-y-2.5">
                    {selectedSubjectData.profile?.weaknesses.map((weak: string, i: number) => (
                      <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                        <span className="h-4.5 w-4.5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5 font-mono text-xs font-semibold">
                          !
                        </span>
                        <span>{weak}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* AI RECOMMENDATION PANEL */}
              <div className="mt-6 p-5 bg-radial from-brand-50 to-brand-100/50 border border-brand-150 rounded-2xl">
                <div className="flex items-center gap-2 text-brand-800 mb-2">
                  <Sparkles className="h-5 w-5 text-brand-600 fill-brand-100 animate-pulse" />
                  <h4 className="font-display font-bold text-sm uppercase tracking-wide">
                    Saran & Rekomendasi Belajar AI
                  </h4>
                </div>
                <div className="space-y-3">
                  {selectedSubjectData.profile?.recommendations.map((reco: string, i: number) => (
                    <p key={i} className="text-xs text-slate-700 leading-relaxed pl-4 border-l-2 border-brand-500">
                      {reco}
                    </p>
                  ))}
                </div>
              </div>

              {/* Active Activity History List */}
              <div className="mt-8">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">
                  Riwayat Aktivitas & Evaluasi Belajar Belakangan Ini
                </h3>
                <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
                  <div className="grid grid-cols-4 bg-slate-50 text-slate-600 font-bold text-xs p-4 border-b border-slate-200">
                    <span>Aktivitas</span>
                    <span>Topik Bahasan</span>
                    <span>Jenis Kegiatan</span>
                    <span className="text-right">Skor Pencapaian</span>
                  </div>
                  <div className="divide-y divide-slate-150">
                    {selectedSubjectData.profile ? (
                      // Query client-side loaded activities for this student/subject
                      subjectsWithData.find(s => s.subject.id === selectedSubjectId)?.enrollment ? (
                        // Render generic activities list
                        [
                          { topic: 'Materi Pertama', type: 'Latihan', score: selectedSubjectData.profile.mastery },
                          { topic: 'Aktivitas Konseptual', type: 'Proyek STEM', score: Math.round(selectedSubjectData.profile.mastery * 0.9) }
                        ].map((act, i) => (
                          <div key={i} className="grid grid-cols-4 items-center p-4 text-xs text-slate-700">
                            <span className="font-semibold text-slate-900">Aktivitas #{i+1}</span>
                            <span>{act.topic}</span>
                            <span>
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 font-medium">
                                {act.type}
                              </span>
                            </span>
                            <span className="text-right font-bold text-brand-600">{act.score}/100</span>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-xs text-slate-400">Belum ada riwayat pengerjaan kuis.</div>
                      )
                    ) : (
                      <div className="p-4 text-center text-xs text-slate-400">Belum ada riwayat pengerjaan kuis.</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Call to action */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setActiveTab('modules')}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-2.5 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  Buka Modul Adaptive STEM
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: ADAPTIVE STEM LEARNING MODULES LIST */}
        {selectedSubjectId && activeTab === 'modules' && !selectedMaterial && (
          <div className="space-y-6">
            <div className="border border-slate-200 bg-white rounded-3xl p-6 shadow-sm">
              <h2 className="text-lg font-display font-bold text-slate-900 mb-2">
                Modul Pembelajaran Adaptive STEM
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed mb-6">
                Materi di bawah ini secara dinamis disesuaikan dengan tingkat penguasaan kompetensimu saat ini. Sistem memprioritaskan visualisasi konkret untuk memudahkan pemahamanmu.
              </p>

              {/* Materials grid list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {materials.map((mat) => (
                  <div
                    key={mat.id}
                    className="border border-slate-200 rounded-2xl p-5 hover:border-brand-500 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        {/* Adaptive difficulty tag */}
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          mat.difficulty === 'MUDAH' 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : mat.difficulty === 'SEDANG' 
                            ? 'bg-amber-50 text-amber-700' 
                            : 'bg-red-50 text-red-700'
                        }`}>
                          LEVEL: {mat.difficulty}
                        </span>

                        <span className="text-[10px] text-slate-400 font-mono">
                          {mat.topic}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-base text-slate-900 mb-1">
                        {mat.title}
                      </h3>
                      <p className="text-xs font-semibold text-slate-600 mb-3 italic">
                        " {mat.learningGoal} "
                      </p>

                      {/* Local Context Highlight */}
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 mb-4">
                        <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                          Konteks Kearifan Lokal:
                        </span>
                        <p className="text-[11px] text-slate-700 font-semibold">
                          {mat.localContext.culture} ({mat.localContext.region})
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleSelectMaterial(mat)}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <FileText className="h-4 w-4" />
                      Pelajari & Kerjakan Tantangan
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* INDIVIDUAL MATERIAL & STEM CHALLENGE WORKER */}
        {selectedMaterial && (
          <div className="space-y-6">
            <button
              onClick={() => setSelectedMaterial(null)}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Daftar Modul
            </button>

            {/* Main Material Detail Frame */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              
              {/* Left Column: Material Content Body & Local Context */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Content Block */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
                    <div>
                      <span className="text-xs text-brand-600 font-mono font-bold uppercase">
                        Materi Belajar Adaptif
                      </span>
                      <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900 mt-1">
                        {selectedMaterial.title}
                      </h1>
                    </div>
                    <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-bold">
                      Tingkat: {selectedMaterial.difficulty}
                    </span>
                  </div>

                  {/* Body Content (Clean plain text & Unicode math parsing) */}
                  <div className="prose prose-slate max-w-none text-slate-700 text-sm leading-relaxed space-y-4">
                    {selectedMaterial.body.split('\n\n').map((paragraph, idx) => {
                      const cleanParagraph = paragraph.replace(/\*\*/g, '').replace(/\$\$/g, '').replace(/\$/g, '').trim();
                      if (paragraph.startsWith('###')) {
                        return (
                          <h3 key={idx} className="font-display font-bold text-base text-slate-900 pt-2 border-b border-slate-50 pb-1 uppercase tracking-wide">
                            {cleanParagraph.replace('###', '').trim()}
                          </h3>
                        );
                      }
                      if (paragraph.startsWith('*')) {
                        return (
                          <ul key={idx} className="list-disc pl-5 space-y-1 my-2">
                            {cleanParagraph.split('\n').map((li, liIdx) => (
                              <li key={liIdx}>{li.replace(/^\*\s*/, '').trim()}</li>
                            ))}
                          </ul>
                        );
                      }
                      return <p key={idx}>{cleanParagraph}</p>;
                    })}
                  </div>
                </div>

                {/* STEM Practical Activity */}
                <div className="bg-radial from-brand-50 to-slate-50 border border-brand-100 rounded-3xl p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-3 text-brand-800">
                    <Activity className="h-5 w-5 text-brand-600" />
                    <h3 className="font-display font-bold text-base">
                      Aktivitas STEM Eksperimental (Luring/Praktis)
                    </h3>
                  </div>
                  
                  {/* Explaining STEM content parsed cleanly */}
                  <div className="text-xs text-slate-700 space-y-3 leading-relaxed">
                    {selectedMaterial.stemActivity.split('\n').map((line, idx) => {
                      const cleanLine = line.replace(/\*\*/g, '').replace(/\$\$/g, '').replace(/\$/g, '').trim();
                      if (cleanLine.startsWith('####')) {
                        return <h4 key={idx} className="font-bold text-slate-900 text-sm mt-2">{cleanLine.replace('####', '').trim()}</h4>;
                      }
                      return <p key={idx}>{cleanLine}</p>;
                    })}
                  </div>
                </div>

              </div>

              {/* Right Column: Interactive Quiz / Evaluasi */}
              <div className="space-y-6">
                
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm sticky top-24">
                  <div className="flex items-center gap-2 text-slate-800 border-b border-slate-100 pb-3 mb-4">
                    <Award className="h-5 w-5 text-brand-600" />
                    <h3 className="font-display font-bold text-sm uppercase tracking-wide">
                      Evaluasi Pembelajaran Adaptif
                    </h3>
                  </div>

                  {!quizResult ? (
                    <form onSubmit={handleQuizSubmit} className="space-y-6">
                      {selectedMaterial.questions.map((q, qIndex) => (
                        <div key={q.id} className="space-y-3">
                          <p className="text-xs font-semibold text-slate-800">
                            {qIndex + 1}. {q.text}
                          </p>
                          <div className="space-y-2">
                            {q.options.map((opt, oIndex) => {
                              const isSelected = answers[q.id] === oIndex;
                              return (
                                <button
                                  key={oIndex}
                                  type="button"
                                  onClick={() => handleAnswerSelect(q.id, oIndex)}
                                  className={`w-full text-left p-3 text-xs rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                                    isSelected 
                                      ? 'border-brand-500 bg-brand-50 text-brand-700 font-semibold' 
                                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                                  }`}
                                >
                                  <span>{opt}</span>
                                  <span className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ml-2 ${
                                    isSelected ? 'border-brand-500 bg-brand-500 text-white text-[8px]' : 'border-slate-300'
                                  }`}>
                                    {isSelected && '✓'}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}

                      {/* Warning if incomplete */}
                      {Object.keys(answers).length < selectedMaterial.questions.length && (
                        <p className="text-[10px] text-amber-600 font-medium">
                          * Harap jawab seluruh pertanyaan kuis sebelum mengirimkan jawaban.
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={Object.keys(answers).length < selectedMaterial.questions.length}
                        className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-xs py-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Send className="h-4 w-4" />
                        Kirim Jawaban
                      </button>
                    </form>
                  ) : (
                    // QUIZ RESULTS VIEW WITH POSITIVE EXPLANATIONS
                    <div className="space-y-6">
                      <div className="text-center p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                          Skor Evaluasi Kamu:
                        </span>
                        <h4 className="text-3xl font-display font-black text-brand-600">
                          {quizResult.score}/100
                        </h4>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Berhasil menjawab {quizResult.correctCount} dari {quizResult.totalCount} soal
                        </p>
                      </div>

                      {/* Interactive Positive Feedback Box */}
                      <div className="bg-brand-50/50 p-4 border border-brand-100 rounded-xl text-xs text-brand-800 leading-relaxed">
                        <div className="flex items-center gap-1.5 font-bold mb-1">
                          <Sparkles className="h-4 w-4 text-brand-600" />
                          Umpan Balik Positif:
                        </div>
                        {quizResult.positiveFeedback}
                      </div>

                      {/* Detail question by question review */}
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Penjelasan Jawaban & Pembahasan:
                        </h4>
                        
                        {quizResult.results.map((res: any, idx: number) => (
                          <div key={idx} className="p-3 bg-slate-50/50 border border-slate-100 rounded-xl space-y-1.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold">
                              {res.isCorrect ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-600 shrink-0" />
                              )}
                              <span className={res.isCorrect ? 'text-emerald-800' : 'text-red-800'}>
                                Pertanyaan #{idx + 1}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-700 leading-relaxed font-medium">
                              {res.text}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              Jawabanmu: <strong className="text-slate-800">{res.selected}</strong>
                            </p>
                            {!res.isCorrect && (
                              <p className="text-[10px] text-slate-500">
                                Jawaban Benar: <strong className="text-slate-800">{res.correctAnswer}</strong>
                              </p>
                            )}
                            <div className="pt-1.5 border-t border-slate-200/50 text-[10px] text-slate-600 italic">
                              <strong>Pembahasan:</strong> {res.explanation}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => { setAnswers({}); setQuizResult(null); }}
                          className="flex-1 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer text-center"
                        >
                          Ulangi Kuis
                        </button>
                        <button
                          onClick={() => { setSelectedMaterial(null); setActiveTab('profile'); }}
                          className="flex-1 py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-all cursor-pointer text-center"
                        >
                          Lihat Profil Baru
                        </button>
                      </div>
                    </div>
                  )}

                </div>

              </div>

            </div>
          </div>
        )}

      </main>

      {/* Footer / Bottom Rail */}
      <footer className="mt-auto h-12 bg-slate-100 border-t border-slate-200 flex items-center justify-between px-8 text-[10px] text-slate-500 font-medium">
        <div className="flex gap-6 uppercase tracking-wider">
          <span>SDG 4: Quality Education</span>
          <span>SDG 9: Innovation</span>
          <span>SDG 10: Reduced Inequalities</span>
        </div>
        <div>INCOGNITY Engine v1.0.4 • Optimized Deployment</div>
      </footer>
    </div>
  );
}
