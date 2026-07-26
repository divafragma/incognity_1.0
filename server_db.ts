/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  User,
  Student,
  Teacher,
  Subject,
  TeacherSubject,
  StudentEnrollment,
  LearningProfile,
  LearningActivity,
  RiskAnalysis,
  ContentMaterial
} from './src/types';

// Mock Databases stored in-memory
export let users: User[] = [
  { id: 'usr-01', username: 'raka', name: 'Raka Septian', role: 'student', schoolCode: 'SMP-01' },
  { id: 'usr-02', username: 'anisa', name: 'Anisa Rahma', role: 'student', schoolCode: 'SMP-01' },
  { id: 'usr-03', username: 'budi', name: 'Budi Hartono', role: 'student', schoolCode: 'SMP-01' },
  { id: 'usr-ani', username: 'ani', name: 'Bu Ani, S.Pd.', role: 'teacher', schoolCode: 'SMP-01' },
  { id: 'usr-budi', username: 'pakbudi', name: 'Pak Budi, M.Si.', role: 'teacher', schoolCode: 'SMP-01' },
  { id: 'usr-citra', username: 'citra', name: 'Bu Citra, S.Kom.', role: 'teacher', schoolCode: 'SMP-01' }
];

export let students: Student[] = [
  { id: 'std-01', name: 'Raka Septian', class: 'VIII A', schoolCode: 'SMP-01' },
  { id: 'std-02', name: 'Anisa Rahma', class: 'VIII A', schoolCode: 'SMP-01' },
  { id: 'std-03', name: 'Budi Hartono', class: 'VIII A', schoolCode: 'SMP-01' }
];

export let teachers: Teacher[] = [
  { id: 'tch-ani', name: 'Bu Ani, S.Pd.', schoolCode: 'SMP-01' },
  { id: 'tch-budi', name: 'Pak Budi, M.Si.', schoolCode: 'SMP-01' },
  { id: 'tch-citra', name: 'Bu Citra, S.Kom.', schoolCode: 'SMP-01' }
];

export let subjects: Subject[] = [
  { id: 'sub-mat', name: 'Matematika', code: 'MAT-VIII', description: 'Pembelajaran aljabar, geometri, dan perbandingan matematika adaptif.' },
  { id: 'sub-ipa', name: 'Ilmu Pengetahuan Alam (IPA)', code: 'IPA-VIII', description: 'Eksplorasi gaya, tekanan, termodinamika, dan ekosistem lokal.' },
  { id: 'sub-inf', name: 'Informatika', code: 'INF-VIII', description: 'Mengembangkan logika algoritma, berpikir komputasional, dan coding unplugged.' }
];

// Relasi Guru dengan Mata Pelajaran dan Kelas
export let teacherSubjects: TeacherSubject[] = [
  { teacherId: 'tch-ani', subjectId: 'sub-mat', className: 'VIII A' },
  { teacherId: 'tch-budi', subjectId: 'sub-ipa', className: 'VIII A' },
  { teacherId: 'tch-citra', subjectId: 'sub-inf', className: 'VIII A' }
];

// Relasi Siswa dengan Mata Pelajaran
export let studentEnrollments: StudentEnrollment[] = [
  // Raka (std-01)
  { studentId: 'std-01', subjectId: 'sub-mat', className: 'VIII A', progress: 75, lastActive: '2026-07-10T10:00:00Z' },
  { studentId: 'std-01', subjectId: 'sub-ipa', className: 'VIII A', progress: 82, lastActive: '2026-07-09T08:30:00Z' },
  { studentId: 'std-01', subjectId: 'sub-inf', className: 'VIII A', progress: 65, lastActive: '2026-07-11T03:00:00Z' },

  // Anisa (std-02)
  { studentId: 'std-02', subjectId: 'sub-mat', className: 'VIII A', progress: 90, lastActive: '2026-07-11T02:30:00Z' },
  { studentId: 'std-02', subjectId: 'sub-ipa', className: 'VIII A', progress: 95, lastActive: '2026-07-10T15:00:00Z' },
  { studentId: 'std-02', subjectId: 'sub-inf', className: 'VIII A', progress: 88, lastActive: '2026-07-11T04:00:00Z' },

  // Budi (std-03)
  { studentId: 'std-03', subjectId: 'sub-mat', className: 'VIII A', progress: 40, lastActive: '2026-07-05T11:00:00Z' },
  { studentId: 'std-03', subjectId: 'sub-ipa', className: 'VIII A', progress: 55, lastActive: '2026-07-08T09:15:00Z' },
  { studentId: 'std-03', subjectId: 'sub-inf', className: 'VIII A', progress: 30, lastActive: '2026-07-06T14:20:00Z' }
];

// Detail Profil Belajar Per Subject per Siswa
export let learningProfiles: LearningProfile[] = [
  // Raka Septian (std-01)
  {
    studentId: 'std-01',
    subjectId: 'sub-mat',
    competency: 'Operasi Aljabar',
    mastery: 78,
    strengths: ['Sangat baik dalam pemecahan persamaan linier satu variabel', 'Memiliki logika substitusi variabel yang konsisten'],
    weaknesses: ['Kesulitan memvisualisasikan bangun ruang 3D (Geometri)', 'Perlu latihan visual pada jaring-jaring prisma'],
    recommendations: ['Gunakan visualisasi balok dari kayu anyaman lokal untuk memahami volume jaring-jaring.', 'Mari coba tantangan latihan interaktif visual di modul Geometri.']
  },
  {
    studentId: 'std-01',
    subjectId: 'sub-ipa',
    competency: 'Tekanan & Fluida',
    mastery: 85,
    strengths: ['Memahami prinsip Archimedes dalam perahu kayu tradisional', 'Sangat antusias dengan eksperimen tekanan air sumur timba'],
    weaknesses: ['Perlu penguatan dalam analisis matematis rumus gaya tekanan Pascal'],
    recommendations: ['Lakukan simulasi praktis dengan pompa hidrolik sederhana dari alat suntik bekas.', 'Siswa dapat mengeksplorasi tantangan proyek solar oven.']
  },
  {
    studentId: 'std-01',
    subjectId: 'sub-inf',
    competency: 'Logika Algoritma',
    mastery: 60,
    strengths: ['Logika urutan langkah (sekuensial) sudah runtut', 'Bagus dalam memodelkan langkah anyaman rotan Dayak'],
    weaknesses: ['Mengalami hambatan pada logika percabangan bercabang (nested if)', 'Bingung menentukan kondisi perulangan (loops)'],
    recommendations: ['Gunakan aktivitas fisik Unplugged Coding dengan batu warna-warni untuk menyimulasikan algoritma percabangan.', 'Pelajari ulang modul logika bersyarat dengan studi kasus pembagian aliran irigasi sawah.']
  },

  // Anisa Rahma (std-02)
  {
    studentId: 'std-02',
    subjectId: 'sub-mat',
    competency: 'Aljabar & Perbandingan',
    mastery: 92,
    strengths: ['Luar biasa dalam merumuskan model matematika dari soal cerita lokal', 'Menguasai konsep perbandingan senilai dan berbalik nilai'],
    weaknesses: ['Terkadang terburu-buru pada perhitungan pecahan kompleks'],
    recommendations: ['Berikan materi pengayaan berupa studi kasus STEM kalkulasi efisiensi energi turbin air mikrohidro.', 'Lanjutkan ke tantangan tingkat lanjut.']
  },
  {
    studentId: 'std-02',
    subjectId: 'sub-ipa',
    competency: 'Suhu dan Termodinamika',
    mastery: 94,
    strengths: ['Pemahaman teori termodinamika sangat matang', 'Dapat menghubungkan transfer kalor dengan proses pembuatan garam lokal'],
    weaknesses: ['Tidak ada kelemahan mendasar yang terdeteksi'],
    recommendations: ['Menjadi tutor sebaya untuk materi perpindahan kalor menggunakan metode diskusi kelapa asap.', 'Berikan tantangan desain termoregulasi rumah adat tradisional Dayak.']
  },
  {
    studentId: 'std-02',
    subjectId: 'sub-inf',
    competency: 'Algoritma Percabangan & Loop',
    mastery: 90,
    strengths: ['Sangat cepat memahami algoritma rekursif sederhana', 'Mampu menulis pseudocode kompleks secara mandiri'],
    weaknesses: ['Perlu pengenalan syntax bahasa pemrograman berorientasi objek'],
    recommendations: ['Tantang dengan modul pemrograman visual Scratch luring atau Python dasar pada laptop sekolah.', 'Siswa siap untuk proyek kolaborasi STEM.']
  },

  // Budi Hartono (std-03)
  {
    studentId: 'std-03',
    subjectId: 'sub-mat',
    competency: 'Aljabar & Bilangan',
    mastery: 42,
    strengths: ['Mengenali simbol variabel dasar dengan baik'],
    weaknesses: ['Sangat terhambat pada konsep perbandingan senilai', 'Kesulitan memodelkan persamaan linear dari masalah kontekstual', 'Mengalami kecemasan matematika (math anxiety) saat melihat angka besar'],
    recommendations: ['Gunakan manipulatif konkret (batu, kayu, daun) untuk mendemonstrasikan perbandingan.', 'Berikan bimbingan individual dengan bahasa positif dan latihan bertahap dari level yang sangat mudah.']
  },
  {
    studentId: 'std-03',
    subjectId: 'sub-ipa',
    competency: 'Gaya & Usaha',
    mastery: 48,
    strengths: ['Dapat menyebutkan macam-macam gaya di sekitar rumah dengan baik'],
    weaknesses: ['Sulit menghitung resultan gaya berlawanan arah', 'Mengalami miskonsepsi bahwa benda diam tidak memiliki gaya yang bekerja padanya'],
    recommendations: ['Gunakan simulasi tarik tambang fisik menggunakan bambu untuk memahami resultan gaya.', 'Mari coba latihan interaktif dasar dengan ilustrasi kehidupan nelayan lokal menarik jala.']
  },
  {
    studentId: 'std-03',
    subjectId: 'sub-inf',
    competency: 'Computational Thinking',
    mastery: 35,
    strengths: ['Antusias mengikuti aktivitas unplugged coding berkelompok'],
    weaknesses: ['Sangat bingung menerjemahkan instruksi bahasa lisan ke dalam diagram alir (flowchart)', 'Kurang teliti dalam mengikuti instruksi langkah demi langkah'],
    recommendations: ['Berikan latihan dekomposisi masalah sederhana seperti langkah-langkah membuat kerajinan manik-manik Dayak.', 'Mulailah dengan modul instruksi sekuensial dasar.']
  }
];

// Riwayat Latihan / Aktivitas STEM
export let learningActivities: LearningActivity[] = [
  // Raka (std-01)
  { id: 'act-01', studentId: 'std-01', subjectId: 'sub-mat', topic: 'Persamaan Linear Satu Variabel', type: 'Latihan', score: 80, timestamp: '2026-07-10T10:00:00Z' },
  { id: 'act-02', studentId: 'std-01', subjectId: 'sub-mat', topic: 'Bangun Ruang Prisma', type: 'Proyek STEM', score: 65, timestamp: '2026-07-08T04:20:00Z' },
  { id: 'act-03', studentId: 'std-01', subjectId: 'sub-ipa', topic: 'Tekanan Cairan', type: 'Proyek STEM', score: 85, timestamp: '2026-07-09T08:30:00Z' },
  { id: 'act-04', studentId: 'std-01', subjectId: 'sub-inf', topic: 'Urutan Logika Anyaman', type: 'Refleksi', score: 75, timestamp: '2026-07-11T03:00:00Z' },

  // Anisa (std-02)
  { id: 'act-05', studentId: 'std-02', subjectId: 'sub-mat', topic: 'Persamaan Linear Satu Variabel', type: 'Latihan', score: 95, timestamp: '2026-07-10T11:00:00Z' },
  { id: 'act-06', studentId: 'std-02', subjectId: 'sub-mat', topic: 'Perbandingan Senilai', type: 'Latihan', score: 90, timestamp: '2026-07-11T02:30:00Z' },
  { id: 'act-07', studentId: 'std-02', subjectId: 'sub-ipa', topic: 'Hukum Termodinamika Tradisional', type: 'Proyek STEM', score: 98, timestamp: '2026-07-10T15:00:00Z' },
  { id: 'act-08', studentId: 'std-02', subjectId: 'sub-inf', topic: 'Nested Loops Kerajinan Suku Dayak', type: 'Proyek STEM', score: 92, timestamp: '2026-07-11T04:00:00Z' },

  // Budi (std-03)
  { id: 'act-09', studentId: 'std-03', subjectId: 'sub-mat', topic: 'Persamaan Linear Satu Variabel', type: 'Latihan', score: 45, timestamp: '2026-07-05T11:00:00Z' },
  { id: 'act-10', studentId: 'std-03', subjectId: 'sub-mat', topic: 'Perbandingan Senilai', type: 'Latihan', score: 40, timestamp: '2026-07-04T10:15:00Z' },
  { id: 'act-11', studentId: 'std-03', subjectId: 'sub-ipa', topic: 'Resultan Gaya', type: 'Studi Kasus', score: 50, timestamp: '2026-07-08T09:15:00Z' },
  { id: 'act-12', studentId: 'std-03', subjectId: 'sub-inf', topic: 'Diagram Alir Logika', type: 'Latihan', score: 35, timestamp: '2026-07-06T14:20:00Z' }
];

// Analisis Risiko dan Early Warning System
export let riskAnalysis: RiskAnalysis[] = [
  // Raka Septian (std-01)
  {
    studentId: 'std-01',
    subjectId: 'sub-mat',
    riskLevel: 'KUNING',
    riskScore: 45,
    reasons: ['Skor Proyek STEM Geometri berada di bawah rata-rata kelas (65/100).', 'Membutuhkan bantuan visualisasi bangun ruang tiga dimensi.'],
    aiRecommendation: 'Siswa membutuhkan pendampingan tambahan pada materi jaring-jaring bangun ruang prisma. Disarankan melakukan aktivitas manipulatif sederhana menggunakan bambu tipis atau anyaman kertas berpetak untuk menyusun jaring-jaring prisma.',
    aiStatus: 'pending'
  },
  {
    studentId: 'std-01',
    subjectId: 'sub-ipa',
    riskLevel: 'HIJAU',
    riskScore: 15,
    reasons: ['Perkembangan belajar sangat konsisten dan stabil.', 'Menyelesaikan semua proyek STEM fluida dengan hasil sangat memuaskan.'],
    aiRecommendation: 'Siswa dapat diikutsertakan dalam pengayaan pembuatan proyek solar oven tingkat lanjut atau ditugaskan sebagai asisten tutor sebaya bagi rekan yang memerlukan penguatan konsep gaya.',
    aiStatus: 'accepted'
  },
  {
    studentId: 'std-01',
    subjectId: 'sub-inf',
    riskLevel: 'KUNING',
    riskScore: 52,
    reasons: ['Aktivitas refleksi menunjukkan keraguan dalam struktur logika perulangan (loops).', 'Mengalami hambatan menerjemahkan nested loops ke pseudocode.'],
    aiRecommendation: 'Siswa disarankan mengikuti aktivitas Unplugged Coding menggunakan batu berwarna untuk melatih langkah-langkah loop fisik sebelum beralih ke editor teks pemrograman.',
    aiStatus: 'pending'
  },

  // Anisa Rahma (std-02)
  {
    studentId: 'std-02',
    subjectId: 'sub-mat',
    riskLevel: 'HIJAU',
    riskScore: 10,
    reasons: ['Menunjukkan pemahaman materi aljabar yang sempurna dengan akurasi 95% pada latihan terupdate.'],
    aiRecommendation: 'Berikan proyek kolaboratif pemodelan debit air harian bendungan desa menggunakan model matematika linier.',
    aiStatus: 'accepted'
  },
  {
    studentId: 'std-02',
    subjectId: 'sub-ipa',
    riskLevel: 'HIJAU',
    riskScore: 5,
    reasons: ['Perkembangan belajar istimewa.', 'Berhasil merancang oven surya berkinerja tinggi.'],
    aiRecommendation: 'Dukung partisipasi siswa dalam ajang kompetisi sains regional atau fasilitasi proyek STEM mandiri bertema ketahanan pangan lokal.',
    aiStatus: 'accepted'
  },
  {
    studentId: 'std-02',
    subjectId: 'sub-inf',
    riskLevel: 'HIJAU',
    riskScore: 12,
    reasons: ['Menunjukkan logika algoritma yang sangat kuat pada proyek anyaman Dayak sekuensial.'],
    aiRecommendation: 'Kenalkan pemrograman Python dasar atau beri tantangan logika bersyarat tingkat tinggi.',
    aiStatus: 'accepted'
  },

  // Budi Hartono (std-03)
  {
    studentId: 'std-03',
    subjectId: 'sub-mat',
    riskLevel: 'MERAH',
    riskScore: 82,
    reasons: ['Skor latihan perbandingan senilai sangat rendah (40/100).', 'Tidak aktif belajar selama 6 hari terakhir.', 'Banyak terjadi kesalahan konsep berulang pada persamaan linear.'],
    aiRecommendation: 'Siswa membutuhkan intervensi intensif. Guru disarankan melakukan pertemuan individual untuk mengatasi kecemasan matematika siswa. Gunakan objek fisik di sekitar sekolah (seperti biji karet atau batu kerikil) untuk memodelkan perbandingan pecahan secara konkret.',
    aiStatus: 'pending'
  },
  {
    studentId: 'std-03',
    subjectId: 'sub-ipa',
    riskLevel: 'MERAH',
    riskScore: 75,
    reasons: ['Mengalami miskonsepsi mendasar mengenai resultan gaya.', 'Nilai studi kasus di bawah standar kelulusan minimum sekolah.'],
    aiRecommendation: 'Berikan intervensi berupa aktivitas kinestetik luar ruangan: mintalah siswa mendorong dinding sekolah (tidak bergerak = gaya normal seimbang) dibandingkan mendorong meja ringan (bergerak = gaya tidak seimbang). Hal ini akan memperbaiki miskonsepsi fisikanya secara visual.',
    aiStatus: 'pending'
  },
  {
    studentId: 'std-03',
    subjectId: 'sub-inf',
    riskLevel: 'MERAH',
    riskScore: 85,
    reasons: ['Skor diagram alir logika sangat rendah (35/100).', 'Tidak dapat mengikuti logika pemecahan masalah sederhana (dekomposisi).'],
    aiRecommendation: 'Fasilitasi bimbingan khusus menggunakan metode visual murni. Gambarlah rute peta harta karun sederhana di atas tanah liat, lalu instruksikan siswa menyusun kerikil sebagai instruksi navigasi satu per satu (sekuensial).',
    aiStatus: 'pending'
  }
];

// Konten Pembelajaran Adaptif
export let contents: ContentMaterial[] = [
  // Matematika: Persamaan Linear Satu Variabel
  {
    id: 'mat-01',
    subjectId: 'sub-mat',
    topic: 'Persamaan Linear Satu Variabel',
    title: 'Sistem Keseimbangan Timbangan Bambu',
    learningGoal: 'Siswa mampu memahami konsep persamaan linear satu variabel (PLSV) melalui analogi timbangan bambu tradisional.',
    difficulty: 'MUDAH',
    body: `### Pengantar Keseimbangan

Pernahkah kamu melihat timbangan bambu yang digunakan pedagang di pasar tradisional Malinau? Timbangan tersebut bekerja berdasarkan prinsip keseimbangan. Jika beban di sisi kiri sama dengan beban di sisi kanan, maka timbangan akan berada dalam posisi mendatar (seimbang).

Dalam matematika, keseimbangan ini diwakili oleh tanda sama dengan (=). Pernyataan matematika yang menggunakan tanda sama dengan dan memiliki satu variabel (huruf) berpangkat satu disebut Persamaan Linear Satu Variabel (PLSV).

### Contoh Masalah Nyata

Bayangkan ada sebuah timbangan bambu seimbang.
* Sisi kiri timbangan berisi 1 buah kantong anyaman misterius (berisi buah duku yang belum diketahui jumlahnya, kita sebut saja x) dan 3 buah duku bebas.
* Sisi kanan timbangan berisi 7 buah duku bebas.

Karena timbangan seimbang, kita dapat menulisnya sebagai kalimat matematika:
x + 3 = 7

Berapakah jumlah duku di dalam kantong misterius agar timbangan tetap seimbang?

### Cara Menyelesaikan secara Logis
Untuk mengetahui isi kantong x, kita harus membuang 3 buah duku bebas dari sisi kiri. Agar timbangan tetap seimbang, kita JUGA harus membuang 3 buah duku bebas dari sisi kanan!
* Sisi kiri: (x + 3) - 3 = x
* Sisi kanan: 7 - 3 = 4

Maka, diperoleh x = 4. Jadi, isi kantong anyaman misterius adalah 4 buah duku.`,
    stemActivity: `#### Aktivitas STEM Mandiri (Luring): Membuat Timbangan Bambu Sederhana
1. Rancang: Carilah sebilah bambu atau kayu kecil sepanjang 30 cm, tali rafia/serat kayu, dan dua buah wadah plastik bekas atau anyaman daun kelapa.
2. Uji Coba: Gantung kedua wadah di ujung-ujung bambu, lalu pasang tali di tengah bambu sebagai poros timbangan hingga seimbang.
3. Eksperimen: Masukkan batu kerikil di sisi kiri dan kanan. Tuliskan persamaan matematika yang merepresentasikan jumlah kerikil tersebut jika diletakkan wadah penutup (sebagai variabel x) di salah satu sisinya!`,
    localContext: {
      region: 'Malinau, Kalimantan Utara',
      culture: 'Pedagang Tradisional suku Dayak',
      description: 'Menggunakan anyaman rotan lokal dan timbangan bambu sebagai media konseptual aljabar.'
    },
    questions: [
      {
        id: 'q-mat-11',
        text: 'Jika ada persamaan linear x + 5 = 12, berapakah nilai x yang memenuhi agar persamaan tersebut seimbang?',
        options: ['5', '7', '12', '17'],
        correctAnswerIndex: 1,
        explanation: 'Sesuai prinsip keseimbangan, kurangi kedua sisi dengan 5: (x + 5) - 5 = 12 - 5, sehingga diperoleh x = 7.'
      },
      {
        id: 'q-mat-12',
        text: 'Sebuah timbangan bambu seimbang memiliki 2 kantong misterius yang identik (2x) di sisi kiri, dan 10 buah batu kerikil di sisi kanan. Kalimat matematika yang tepat adalah...',
        options: ['2 + x = 10', 'x - 2 = 10', '2x = 10', '2x + 10 = 0'],
        correctAnswerIndex: 2,
        explanation: 'Dua kantong misterius yang identik dilambangkan sebagai perkalian 2 dengan variabel x, yaitu 2x. Karena seimbang dengan 10 kerikil, maka persamaannya adalah 2x = 10.'
      }
    ]
  },
  // Matematika: Perbandingan Senilai (Tantangan STEM / Sedang)
  {
    id: 'mat-02',
    subjectId: 'sub-mat',
    topic: 'Perbandingan',
    title: 'Perbandingan Debit Aliran Air Irigasi Bambu',
    learningGoal: 'Siswa mampu merumuskan dan memecahkan perbandingan senilai pada sistem distribusi air irigasi pertanian lokal.',
    difficulty: 'SEDANG',
    body: `### Konsep Perbandingan Senilai

Perbandingan senilai adalah hubungan antara dua besaran di mana jika nilai salah satu besaran meningkat, maka nilai besaran lainnya juga akan meningkat dengan perbandingan yang sama (konstan).

### Studi Kasus Irigasi Sawah Desa

Di daerah pedesaan Malinau, para petani menyusun bilah bambu panjang yang dibelah tengahnya sebagai saluran irigasi air menuju petak sawah. 
Misalkan, dari hasil pemantauan pintu air bambu sederhana:
* Dalam waktu 2 menit, air mengalir sebanyak 10 liter ke dalam bak penampungan sawah.
* Jika aliran air konstan, berapa liter air yang mengalir ke dalam bak penampungan tersebut dalam waktu 6 menit?

### Penyusunan Model Matematika
Mari kita susun tabel perbandingan:
* Waktu (t₁) = 2 menit → Volume (V₁) = 10 liter
* Waktu (t₂) = 6 menit → Volume (V₂) = y liter

Karena ini merupakan perbandingan senilai (semakin lama air mengalir, semakin banyak volume air yang ditampung), maka berlaku rumus:
t₁ / t₂ = V₁ / V₂

Masukkan nilai yang diketahui:
2 / 6 = 10 / y

Lakukan perkalian silang:
2 × y = 6 × 10
2y = 60
y = 30

Jadi, dalam waktu 6 menit, air yang mengalir adalah 30 liter.`,
    stemActivity: `#### Aktivitas STEM Mandiri: Eksperimen Botol Air Bocor (Kalibrasi Aliran)
1. Alat: Ambil botol plastik bekas bekas, lubangi kecil di bagian dasarnya dengan paku. Sediakan penggaris dan stopwatch (bisa menggunakan jam dinding/hp sederhana).
2. Ukur: Isi air penuh. Hitung waktu yang dibutuhkan air untuk berkurang setinggi 2 cm.
3. Analisis: Jika waktu berkurangnya air konstan, prediksikan menggunakan konsep perbandingan senilai berapa waktu yang dibutuhkan agar tinggi air berkurang 6 cm! Lakukan pembuktian fisik secara langsung.`,
    localContext: {
      region: 'Daerah Irigasi Sawah Malinau',
      culture: 'Sistem Gotong Royong Petani Lokal',
      description: 'Menghubungkan perbandingan senilai dengan debit air bambu pada kearifan lokal sistem pengairan.'
    },
    questions: [
      {
        id: 'q-mat-21',
        text: 'Sebuah saluran bambu mengalirkan air sebanyak 15 liter dalam 3 menit. Berapa liter air yang mengalir dalam waktu 9 menit?',
        options: ['30 liter', '45 liter', '60 liter', '75 liter'],
        correctAnswerIndex: 1,
        explanation: 'Rasio air adalah 15 liter / 3 menit = 5 liter per menit. Maka untuk 9 menit, volume air = 9 * 5 = 45 liter.'
      },
      {
        id: 'q-mat-22',
        text: 'Pada peta wilayah Malinau berskala 1 : 50.000, jarak rumah Raka ke sekolah pada peta adalah 4 cm. Berapakah jarak sebenarnya?',
        options: ['2 km', '20 km', '200 m', '20 m'],
        correctAnswerIndex: 0,
        explanation: 'Jarak sebenarnya = Jarak peta / Skala = 4 cm / (1 / 50.000) = 4 * 50.000 = 200.000 cm = 2 km.'
      }
    ]
  },
  // IPA: Gaya dan Tekanan (Eksperimen Sumur Timba)
  {
    id: 'ipa-01',
    subjectId: 'sub-ipa',
    topic: 'Gaya dan Tekanan',
    title: 'Mekanisme Sumur Timba Tradisional',
    learningGoal: 'Siswa mampu menganalisis gaya tarik dan konsep tekanan hidrostatis air pada ember sumur timba tradisional.',
    difficulty: 'MUDAH',
    body: `### Gaya Tarik & Katrol Pada Sumur

Di daerah pedalaman yang belum dialiri listrik PLN secara merata, masyarakat memanfaatkan sumur timba tradisional untuk mendapatkan air bersih. Sumur timba menggunakan sistem katrol tetap untuk mempermudah mengangkat ember berisi air dari dasar sumur yang dalam.

Ketika kamu menarik tali ember sumur ke bawah, katrol akan mengubah arah gaya sehingga ember air terangkat ke atas. Gaya yang kamu berikan disebut gaya kuasa, dan berat ember air disebut gaya beban.

### Tekanan Hidrostatis Cairan

Apakah kamu pernah merasa ember terasa lebih ringan saat masih berada di dalam air sumur, dan terasa sangat berat ketika sudah keluar dari permukaan air? Mengapa demikian?
1. Gaya Apung (Archimedes): Ketika ember berada di dalam air, ember mendapatkan gaya ke atas dari air, sehingga berat ember seolah-olah berkurang.
2. Tekanan Hidrostatis: Air di dasar sumur memberikan tekanan ke segala arah. Semakin dalam posisi suatu titik di dalam sumur, maka tekanan hidrostatisnya akan semakin besar karena dipengaruhi oleh gaya gravitasi bumi dan kedalaman cairan tersebut.

Rumus tekanan hidrostatis adalah:
Ph = ρ × g × h
* ρ = massa jenis zat cair
* g = percepatan gravitasi
* h = kedalaman air`,
    stemActivity: `#### Aktivitas STEM Mandiri: Eksperimen Tekanan Hidrostatis Kantong Plastik
1. Bahan: Sediakan kantong plastik bening berisi air penuh dan sebuah jarum/peniti kecil.
2. Langkah: Berikan tiga lubang vertikal pada kantong plastik tersebut (lubang atas, tengah, bawah).
3. Amati: Perhatikan pancaran air dari ketiga lubang tersebut. Lubang manakah yang memancarkan air paling jauh? Mengapa demikian? Hubungkan dengan kedalaman (h) cairan!`,
    localContext: {
      region: 'Kawasan Sanitasi Air Bersih Pedalaman',
      culture: 'Kearifan Lokal Pembuatan Sumur Desa',
      description: 'Menjelaskan fisika gaya katrol dan tekanan hidrostatis cairan lewat interaksi sumur timba harian.'
    },
    questions: [
      {
        id: 'q-ipa-11',
        text: 'Mengapa ember berisi air terasa lebih ringan saat masih berada di dalam air sumur dibandingkan saat sudah diangkat ke udara?',
        options: [
          'Karena air sumur tidak memiliki gaya gravitasi.',
          'Karena ember mendapatkan gaya ke atas (gaya Archimedes) dari air sumur.',
          'Karena tali timba menjadi lebih licin saat basah.',
          'Karena air sumur menekan ember ke arah samping saja.'
        ],
        correctAnswerIndex: 1,
        explanation: 'Hukum Archimedes menyatakan bahwa benda yang tercelup sebagian atau seluruhnya di dalam zat cair akan mendapatkan gaya ke atas seberat zat cair yang dipindahkan, sehingga ember terasa lebih ringan.'
      },
      {
        id: 'q-ipa-12',
        text: 'Berdasarkan rumus Ph = ρ × g × h, faktor yang paling memengaruhi peningkatan tekanan hidrostatis air pada suatu titik di dalam sumur adalah...',
        options: [
          'Volume total air di dalam sumur.',
          'Warna ember timba yang digunakan.',
          'Kedalaman titik tersebut dari permukaan air.',
          'Luas permukaan penampang lubang sumur.'
        ],
        correctAnswerIndex: 2,
        explanation: 'Tekanan hidrostatis berbanding lurus dengan h (kedalaman). Semakin dalam suatu titik dari permukaan air, maka tekanan hidrostatisnya semakin besar.'
      }
    ]
  },
  // Informatika: Logika Algoritma (Anyaman Rotan Dayak)
  {
    id: 'inf-01',
    subjectId: 'sub-inf',
    topic: 'Logika Algoritma',
    title: 'Algoritma Sekuensial Pola Anyaman Rotan Dayak',
    learningGoal: 'Siswa memahami konsep algoritma sekuensial (langkah berurutan) dan dekomposisi instruksi melalui pola kerajinan anyaman tradisional.',
    difficulty: 'SEDANG',
    body: `### Apa itu Algoritma?

Dalam dunia informatika, algoritma adalah urutan langkah-langkah logis dan sistematis yang disusun untuk memecahkan suatu masalah atau menyelesaikan suatu tugas tertentu. Komputer bekerja dengan cara mengikuti algoritma yang dibuat oleh manusia.

Salah satu contoh penerapan algoritma yang luar biasa dalam kearifan lokal kita adalah seni menganyam rotan khas Suku Dayak.

### Algoritma dalam Anyaman

Saat menganyam sebuah tas rotan (Anjat) atau tikar, pengrajin tidak menganyam secara acak. Mereka mengikuti pola berulang yang sangat ketat:
1. Ambil 2 bilah rotan vertikal.
2. Selipkan 1 bilah rotan horizontal di atas bilah vertikal pertama.
3. Selipkan di bawah bilah vertikal kedua.
4. Ulangi langkah tersebut dengan pola pergeseran satu baris ke atas.

Jika salah satu langkah di atas terlewat atau tertukar urutannya, maka pola visual anyaman akan rusak atau tidak terbentuk sempurna. Ini membuktikan bahwa anyaman tradisional adalah bentuk fisik dari algoritma sekuensial!

### Konsep Berpikir Komputasional (Computational Thinking)

Untuk memecahkan algoritma anyaman yang rumit, kita menggunakan teknik Dekomposisi, yaitu memecah masalah besar (membuat satu tikar rotan utuh) menjadi sub-masalah kecil yang lebih mudah dikelola (membuat satu baris pola jalinan rotan terlebih dahulu secara berulang).`,
    stemActivity: `#### Aktivitas STEM Unplugged Coding: Jalinan Kertas Berwarna (Anyaman Algoritmik)
1. Persiapan: Ambil dua lembar kertas bekas berwarna berbeda (misal: kertas buku tulis putih dan daun pisang hijau kering). Gunting menjadi bilah-bilah memanjang selebar 1 cm.
2. Tulis Algoritma: Tulislah instruksi langkah-demi-langkah sederhana di selembar kertas, contoh:
   * "Baris 1: Atas - Bawah - Atas - Bawah"
   * "Baris 2: Bawah - Atas - Bawah - Atas"
3. Eksekusi: Berikan instruksi tertulis tersebut kepada temanmu. Mampukah temanmu menghasilkan pola anyaman yang tepat hanya dengan membaca algoritmamu? Diskusikan apa yang terjadi jika ada instruksi yang salah ketik!`,
    localContext: {
      region: 'Sentra Kerajinan Rotan Malinau',
      culture: 'Kerajinan Seni Anyam Khas Suku Dayak',
      description: 'Mengajarkan computational thinking dan algoritma sekuensial melalui struktur fisik pola anyaman rotan.'
    },
    questions: [
      {
        id: 'q-inf-11',
        text: 'Mengapa urutan langkah-langkah dalam suatu algoritma harus disusun secara logis dan tidak boleh tertukar?',
        options: [
          'Agar komputer terlihat lebih canggih.',
          'Agar hasil akhir dari tugas atau pemecahan masalah tersebut tepat dan tidak mengalami error/kegagalan pola.',
          'Agar proses penulisan kode program membutuhkan waktu lebih lama.',
          'Karena komputer hanya suka membaca instruksi dari kanan ke kiri.'
        ],
        correctAnswerIndex: 1,
        explanation: 'Algoritma yang tidak logis atau tertukar urutannya akan menyebabkan kegagalan eksekusi tugas atau merusak pola hasil akhir (logis sekuensial).'
      },
      {
        id: 'q-inf-12',
        text: 'Teknik Computational Thinking memecah tugas besar membuat tas anjat rotan utuh menjadi langkah-langkah menyusun satu baris anyaman disebut...',
        options: ['Abstraksi', 'Pengenalan Pola', 'Dekomposisi', 'Algoritma Perulangan'],
        correctAnswerIndex: 2,
        explanation: 'Dekomposisi adalah proses memecah masalah kompleks menjadi bagian-bagian kecil yang lebih sederhana dan mudah dikelola.'
      }
    ]
  }
];

// Helper database functions for mutating states
export function addLearningActivity(activity: LearningActivity) {
  learningActivities.push(activity);
  
  // Dynamic learning profile & risk calculation simulator
  recalculateMetrics(activity.studentId, activity.subjectId);
}

export function recalculateMetrics(studentId: string, subjectId: string) {
  // Get all activities of this student for this subject
  const studentActs = learningActivities.filter(a => a.studentId === studentId && a.subjectId === subjectId);
  if (studentActs.length === 0) return;

  // Calculate new average score
  const totalScore = studentActs.reduce((sum, a) => sum + a.score, 0);
  const avgScore = Math.round(totalScore / studentActs.length);

  // Update enrollment progress
  const enrollment = studentEnrollments.find(e => e.studentId === studentId && e.subjectId === subjectId);
  if (enrollment) {
    enrollment.progress = Math.min(100, Math.round(enrollment.progress + 5));
    enrollment.lastActive = new Date().toISOString();
  }

  // Update learning profile mastery
  const profile = learningProfiles.find(p => p.studentId === studentId && p.subjectId === subjectId);
  if (profile) {
    profile.mastery = avgScore;
    if (avgScore >= 80) {
      profile.strengths = Array.from(new Set([...profile.strengths, 'Menunjukkan pemahaman materi baru dengan sangat baik', 'Kemampuan evaluasi mandiri berkembang pesat']));
      profile.recommendations = ['Lanjutkan dengan memberikan tantangan proyek STEM kolaborasi lokal.', 'Berikan pengayaan materi tingkat tinggi.'];
    } else if (avgScore >= 60) {
      profile.weaknesses = profile.weaknesses.filter(w => !w.includes('Sangat terhambat'));
      profile.recommendations = ['Lakukan penguatan mandiri melalui aktivitas STEM mandiri.', 'Mari pelajari kembali contoh kehidupan sehari-hari.'];
    } else {
      profile.weaknesses = Array.from(new Set([...profile.weaknesses, 'Memerlukan latihan tambahan pada sub-topik terupdate', 'Kurang teliti dalam menjawab tipe evaluasi pilihan ganda']));
      profile.recommendations = ['Siswa memerlukan bimbingan personal terarah dari guru.', 'Mari kembali ke contoh yang sangat mendasar dengan media fisik konkret.'];
    }
  }

  // Update Risk analysis
  const risk = riskAnalysis.find(r => r.studentId === studentId && r.subjectId === subjectId);
  if (risk) {
    let level: 'HIJAU' | 'KUNING' | 'MERAH' = 'HIJAU';
    let riskScore = 100 - avgScore;
    
    if (avgScore < 55) {
      level = 'MERAH';
    } else if (avgScore < 75) {
      level = 'KUNING';
    } else {
      level = 'HIJAU';
    }

    risk.riskLevel = level;
    risk.riskScore = riskScore;
    risk.reasons = [
      `Rata-rata skor evaluasi belajar siswa saat ini adalah ${avgScore}/100.`,
      avgScore < 55 ? 'Siswa memerlukan intervensi intensif segera karena nilai di bawah rata-rata kelas.' : 'Siswa berada dalam tren perkembangan yang terpantau.'
    ];
    risk.aiStatus = 'pending';
    risk.aiRecommendation = avgScore < 55 
      ? `Siswa terdeteksi berisiko tinggi (Merah). AI merekomendasikan guru melakukan intervensi dengan media konkret bambu/batu lokal, mereduksi kecemasan belajar siswa, dan memprioritaskan materi adaptif level MUDAH.`
      : `Siswa berada pada perkembangan baik (Hijau/Kuning). Berikan dukungan motivasi positif dan tantangan STEM tingkat lanjut.`;
  }
}
