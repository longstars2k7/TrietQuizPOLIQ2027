(() => {
  'use strict';

  const STORAGE_KEY = 'triet_quiz_web_v2';
  const ALL_QUESTIONS = Array.isArray(window.TRIET_QUESTIONS) ? window.TRIET_QUESTIONS : [];
  const QUESTIONS_BY_ID = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.id, q]));
  const ESSAY_TOPICS = Array.isArray(window.TRIET_ESSAYS) ? window.TRIET_ESSAYS : [];
  const ESSAY_NOTICE = window.TRIET_ESSAYS_NOTICE || null;
  const ESSAY_FLASHCARDS = Array.isArray(window.TRIET_ESSAY_FLASHCARDS) ? window.TRIET_ESSAY_FLASHCARDS : [];
  const ESSAY_CLOZE = Array.isArray(window.TRIET_ESSAY_CLOZE) ? window.TRIET_ESSAY_CLOZE : [];
  const ESSAY_QUIZ = Array.isArray(window.TRIET_ESSAY_QUIZ) ? window.TRIET_ESSAY_QUIZ : [];

  // =========================================================================
  // DOMAIN MODELS (Exact parity with QuestionModels.kt)
  // =========================================================================
  const PHILOSOPHY_TOPICS = [
    { id: 0, shortTitle: 'Tất cả', fullTitle: 'Toàn bộ chương trình', subtitle: 'Tổng hợp đủ 300 câu ôn thi' },
    { id: 1, shortTitle: 'Chương I', fullTitle: 'Ôn luyện Chương I', subtitle: 'Khái luận về Triết học & Triết học Mác - Lênin' },
    { id: 2, shortTitle: 'Chương II', fullTitle: 'Ôn luyện Chương II', subtitle: 'Chủ nghĩa duy vật biện chứng' },
    { id: 3, shortTitle: 'Chương III', fullTitle: 'Ôn luyện Chương III', subtitle: 'Chủ nghĩa duy vật lịch sử' }
  ];

  const CH1_BASICS_IDS = new Set([5, 12, 20, 31, 42, 46, 54, 69, 74, 82, 87, 94, 125, 131, 135, 151, 184, 194, 233, 248, 281, 285, 289]);
  const CH1_BIRTH_IDS = new Set([35, 58, 73, 108, 109, 255]);
  const CH1_LENIN_ROLE_IDS = new Set([61, 127, 226]);
  const CH2_MATTER_IDS = new Set([1, 24, 28, 39, 50, 70, 89, 97, 104, 106, 117, 122, 129, 136, 144, 171, 176, 178, 185, 186, 192, 206, 211, 227, 231, 238, 239, 240, 250, 260, 266, 268, 271, 275, 283, 296]);
  const CH2_EPISTEMOLOGY_IDS = new Set([4, 19, 41, 44, 62, 92, 101, 103, 114, 154, 209, 214, 270, 300]);
  const CH3_PART_3_4_IDS = new Set([6, 29, 32, 33, 38, 65, 84, 88, 91, 96, 99, 105, 120, 121, 126, 128, 132, 138, 143, 149, 161, 172, 174, 187, 200, 216, 220, 222, 245, 249, 253, 267, 290]);
  const CH3_PART_5_SYNTHESIS_IDS = new Set([3, 9, 16, 18, 21, 23, 43, 47, 48, 51, 67, 68, 72, 77, 81, 86, 93, 95, 112, 113, 134, 146, 152, 153, 155, 156, 163, 168, 191, 193, 196, 197, 198, 202, 204, 208, 212, 215, 225, 230, 235, 237, 258, 259, 263, 269, 287, 292, 294]);

  const CHAPTER_UNITS = [
    { id: 1, chapterId: 1, title: 'Chương I: Triết học và vấn đề cơ bản của triết học', shortSubtitle: 'Khái niệm, nguồn gốc, bản thể luận, nhận thức luận & các trường phái' },
    { id: 2, chapterId: 1, title: 'Chương I: Sự ra đời và phát triển của triết học Mác', shortSubtitle: 'Điều kiện lịch sử, nguồn gốc lý luận, tiền đề KHTN & bước ngoặt' },
    { id: 3, chapterId: 1, title: 'Chương I: Giai đoạn V.I.Lênin, Đối tượng, Chức năng & Vai trò', shortSubtitle: 'Đối tượng nghiên cứu, thế giới quan duy vật & phương pháp luận' },
    { id: 4, chapterId: 2, title: 'Chương II: Vật chất và Ý thức (Phần I)', shortSubtitle: 'Định nghĩa vật chất của Lênin, vận động, nguồn gốc & bản chất ý thức' },
    { id: 5, chapterId: 2, title: 'Chương II: Phép biện chứng duy vật (Phần II)', shortSubtitle: '2 nguyên lý, 3 quy luật cơ bản & 6 cặp phạm trù phép biện chứng' },
    { id: 6, chapterId: 2, title: 'Chương II: Lý luận nhận thức (Phần III)', shortSubtitle: 'Thực tiễn, các giai đoạn nhận thức & chân lý khách quan' },
    { id: 7, chapterId: 3, title: 'Chương III: Chủ nghĩa duy vật lịch sử (Phần I & II)', shortSubtitle: 'Hình thái KT-XH, LLSX–QHSX, CSHT–KTTT, Giai cấp & Dân tộc' },
    { id: 8, chapterId: 3, title: 'Chương III: Chủ nghĩa duy vật lịch sử (Phần III & IV)', shortSubtitle: 'Nhà nước, Cách mạng xã hội, Tồn tại xã hội & Ý thức xã hội' },
    { id: 9, chapterId: 3, title: 'Chương III: Chủ nghĩa duy vật lịch sử (Tổng hợp & Phần V)', shortSubtitle: 'Triết học về con người, quần chúng nhân dân & vận dụng thực tiễn VN' }
  ];

  function unitForQuestion(q) {
    if (q.topic === 1) {
      if (CH1_LENIN_ROLE_IDS.has(q.id)) return CHAPTER_UNITS[2];
      if (CH1_BIRTH_IDS.has(q.id)) return CHAPTER_UNITS[1];
      return CHAPTER_UNITS[0];
    }
    if (q.topic === 2) {
      if (CH2_EPISTEMOLOGY_IDS.has(q.id)) return CHAPTER_UNITS[5];
      if (CH2_MATTER_IDS.has(q.id)) return CHAPTER_UNITS[3];
      return CHAPTER_UNITS[4];
    }
    if (CH3_PART_5_SYNTHESIS_IDS.has(q.id)) return CHAPTER_UNITS[8];
    if (CH3_PART_3_4_IDS.has(q.id)) return CHAPTER_UNITS[7];
    return CHAPTER_UNITS[6];
  }

  const QUIZ_MODES = {
    PRACTICE: { id: 'PRACTICE', title: 'Chế độ Thực hành', subtitle: 'Thực hành độc lập đủ 300 câu, gỡ điểm mỗi chặng 10 câu để hiểu sâu hơn.' },
    CORRECT_MASTERY: { id: 'CORRECT_MASTERY', title: 'Chế độ Câu đúng', subtitle: 'Trả lời đủ 300 câu; câu sai sẽ vòng lại đến khi đúng để đạt mục tiêu' },
    TEST_EXAM: { id: 'TEST_EXAM', title: 'Chế độ Kiểm tra', subtitle: '16 câu ngẫu nhiên (60s/câu) trong môi trường tập trung nghiêm ngặt' },
    RETRY_WRONG: { id: 'RETRY_WRONG', title: 'Chế độ Thử lại', subtitle: 'Làm lại các câu đã sai; sai sẽ vòng lại đến khi trả lời đúng' },
    BOOKMARKED: { id: 'BOOKMARKED', title: 'Bộ Câu Đã Lưu', subtitle: 'Ôn lại các câu trọng tâm bạn đã đánh dấu' },
    TOPIC_PRACTICE: { id: 'TOPIC_PRACTICE', title: 'Ôn Luyện Theo Chương', subtitle: 'Luyện tập theo từng chương & đơn vị kiến thức (gỡ điểm mỗi 10 câu)' }
  };

  const BANK_FILTERS = [
    { id: 'ALL', label: 'Tất cả' },
    { id: 'UNSEEN', label: 'Chưa làm' },
    { id: 'WRONG', label: 'Hay sai' },
    { id: 'MASTERED', label: 'Đã thuộc' },
    { id: 'BOOKMARKED', label: 'Đã lưu ★' }
  ];

  const HO_CHI_MINH_QUOTES = [
    '"Thanh niên là người chủ tương lai của nước nhà. Thật vậy, nước nhà thịnh hay suy, yếu hay mạnh một phần lớn là do các thanh niên." – Hồ Chí Minh',
    '"Học hỏi là một việc phải tiếp tục suốt đời. Suốt đời phải gắn liền lý luận với công tác thực tế." – Hồ Chí Minh',
    '"Không có việc gì khó, chỉ sợ lòng không bền, đào núi và lấp biển, quyết chí ắt làm nên." – Hồ Chí Minh',
    '"Học để làm việc, làm người, làm cán bộ. Học để phụng sự đoàn thể, giai cấp và nhân dân, Tổ quốc và nhân loại." – Hồ Chí Minh',
    '"Đường đời là một chiếc thang không có nấc chót, việc học là một quyển vở không có trang cuối cùng." – Hồ Chí Minh',
    '"Lấy tự học làm cốt. Phải nâng cao trình độ văn hóa, lý luận để làm tốt công việc của mình." – Hồ Chí Minh',
    '"Một dân tộc dốt là một dân tộc yếu. Vì vậy tôi đề nghị mở một chiến dịch để chống nạn mù chữ." – Hồ Chí Minh',
    '"Lý luận phải liên hệ với thực tế. Học mà không hành thì học vô ích, hành mà không học thì hành không trôi." – Hồ Chí Minh',
    '"Học tập không bao giờ là muộn. Có quyết tâm tự học thì việc gì cũng tiến bộ." – Hồ Chí Minh',
    '"Tuổi trẻ là mùa xuân của xã hội. Học tập tốt, lao động tốt là thiết thực xây dựng Tổ quốc." – Hồ Chí Minh'
  ];

  const STUDY_DAY_LABELS = { 1: 'T2', 2: 'T3', 3: 'T4', 4: 'T5', 5: 'T6', 6: 'T7', 7: 'CN' };
  const STUDY_DAY_FULL = { 1: 'Thứ 2', 2: 'Thứ 3', 3: 'Thứ 4', 4: 'Thứ 5', 5: 'Thứ 6', 6: 'Thứ 7', 7: 'Chủ nhật' };

  const FACULTY_OPTIONS = [
    'Khoa Du lịch',
    'Khoa Ngoại ngữ',
    'Khoa Sư phạm',
    'Khoa Công nghệ thông tin',
    'Khoa Văn hóa',
    'Khoa Môi trường',
    'Khoa Thủy sản',
    'Khoa Nghệ thuật',
    'Khoa Khoa học cơ bản',
    'Bộ môn Kinh tế - Luật'
  ];

  const PHP_SYNC_API_URL = 'https://atusss.id.vn/triet2/api.php';

  // =========================================================================
  // STATE & PERSISTENCE
  // =========================================================================
  function currentLocalDateKey() {
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  function currentStudyDayOfWeek() {
    const d = new Date().getDay();
    return d === 0 ? 7 : d;
  }

  function defaultStore() {
    return {
      profile: {
        fullName: '',
        faculty: '',
        className: '',
        avatarDataUrl: '',
        isOnboarded: false
      },
      settings: {
        timerEnabled: false,
        secondsPerQuestion: 25,
        shuffleQuestions: true,
        shuffleOptions: true,
        autoShowExplanation: true,
        autoNextEnabled: false,
        hapticFeedback: true,
        soundEnabled: true,
        themeMode: 1 // 0=System, 1=Light(default), 2=Dark
      },
      progressMap: {},
      sessions: [],
      gamification: {
        totalXp: 0,
        bestStreakAllTime: 0,
        dailyStreak: 0,
        lastPracticeEpochDay: -1
      },
      studyGoal: {
        dailyTargetMinutes: 90,
        selectedDaysOfWeek: [currentStudyDayOfWeek()],
        notificationsEnabled: false,
        reminderHour: 20,
        reminderMinute: 0,
        lastNotifiedDateKey: 0
      },
      studyTime: {
        totalStudySeconds: 0,
        todayStudySeconds: 0,
        lastStudyDateKey: currentLocalDateKey()
      },
      syncConfig: {
        serverUrl: '',
        syncCode: '',
        autoSync: false,
        lastSyncAt: 0
      },
      essayProgress: {
        masteredTopics: [],
        rememberedCards: [],
        completedCloze: [],
        quizCorrectIds: [],
        topicSessions: {},
        lastAskedIds: {},
        drafts: {}
      }
    };
  }

  function loadStore() {
    const base = defaultStore();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      const todayKey = currentLocalDateKey();
      const mergedStudyTime = { ...base.studyTime, ...(parsed.studyTime || {}) };
      if (mergedStudyTime.lastStudyDateKey !== todayKey) {
        mergedStudyTime.todayStudySeconds = 0;
        mergedStudyTime.lastStudyDateKey = todayKey;
      }
      const parsedProfile = parsed.profile || {};
      return {
        profile: {
          ...base.profile,
          ...parsedProfile,
          faculty: parsedProfile.faculty || '',
          className: parsedProfile.className || ''
        },
        settings: { ...base.settings, ...(parsed.settings || {}), shuffleQuestions: true, shuffleOptions: true },
        progressMap: parsed.progressMap || {},
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        gamification: { ...base.gamification, ...(parsed.gamification || {}) },
        studyGoal: (() => {
          const mergedGoal = { ...base.studyGoal, ...(parsed.studyGoal || {}) };
          if (![60, 90, 120].includes(mergedGoal.dailyTargetMinutes)) mergedGoal.dailyTargetMinutes = 90;
          return mergedGoal;
        })(),
        studyTime: mergedStudyTime,
        syncConfig: { ...base.syncConfig, ...(parsed.syncConfig || {}) },
        essayProgress: {
          ...base.essayProgress,
          ...(parsed.essayProgress || {}),
          masteredTopics: Array.isArray(parsed.essayProgress?.masteredTopics) ? parsed.essayProgress.masteredTopics : [],
          rememberedCards: Array.isArray(parsed.essayProgress?.rememberedCards) ? parsed.essayProgress.rememberedCards : [],
          completedCloze: Array.isArray(parsed.essayProgress?.completedCloze) ? parsed.essayProgress.completedCloze : [],
          quizCorrectIds: Array.isArray(parsed.essayProgress?.quizCorrectIds) ? parsed.essayProgress.quizCorrectIds : [],
          topicSessions: parsed.essayProgress?.topicSessions && typeof parsed.essayProgress.topicSessions === 'object' ? parsed.essayProgress.topicSessions : {},
          lastAskedIds: parsed.essayProgress?.lastAskedIds && typeof parsed.essayProgress.lastAskedIds === 'object' ? parsed.essayProgress.lastAskedIds : {},
          drafts: parsed.essayProgress?.drafts && typeof parsed.essayProgress.drafts === 'object' ? parsed.essayProgress.drafts : {}
        }
      };
    } catch {
      return base;
    }
  }

  let store = loadStore();

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota errors
    }
  }

  // Runtime UI state
  const ui = {
    splashDone: false,
    route: 'home', // 'home' | 'essay' | 'stats' | 'settings' | 'arena'
    essayMode: 'outline', // 'outline' | 'flashcard' | 'cloze' | 'practice'
    essayExpandedId: null,
    essayFlashTopicId: 0,
    essayFlashIdx: 0,
    essayFlashFlipped: false,
    essayClozeIdx: 0,
    essayClozeBlanks: [],
    essayClozeChecked: false,
    essayQuizTypeFilter: 'ALL',
    essayQuizIdx: 0,
    essayQuizAnswers: {},
    essayQuizChecked: {},
    essayPracticeId: 1,
    essayShowRubric: false,
    essayRubricChecked: {},
    essayArena: null,
    syncBusy: false,
    syncStatusText: '',
    arena: null,
    lastQuizRequest: { mode: 'PRACTICE', topicId: 0, masteryTargetPercent: 80, chapterUnitId: 0 }
  };

  // =========================================================================
  // AUDIO ENGINE (Exact Web parity with QuizSoundManager.kt)
  // =========================================================================
  const sound = {
    bgm: null,
    sfx: {},
    init() {
      try {
        this.bgm = new Audio('assets/audio/bgm_quizizz.mp3');
        this.bgm.loop = true;
        this.bgm.volume = 0.42;
        this.sfx.correct = new Audio('assets/audio/sfx_correct.wav');
        this.sfx.wrong = new Audio('assets/audio/sfx_wrong.wav');
        this.sfx.alert = new Audio('assets/audio/sfx_alert.wav');
        this.sfx.celebration = new Audio('assets/audio/sfx_celebration.wav');
      } catch {
        // Safe fallback
      }
    },
    playSfx(name, force = false) {
      if (!force && !store.settings.soundEnabled) return;
      const baseAudio = this.sfx[name];
      if (!baseAudio) return;
      try {
        const clone = baseAudio.cloneNode();
        clone.volume = name === 'alert' ? 1.0 : 0.92;
        clone.play().catch(() => {});
      } catch {}
    },
    updateBgm() {
      if (!this.bgm) return;
      const a = ui.arena;
      const ea = ui.essayArena;
      const inMainArena = ui.route === 'arena' && a && !a.isFinished && !a.isEmptySet;
      const inEssayArena = ui.route === 'essayArena' && ea && !ea.isFinished;
      const shouldPlay =
        (inMainArena || inEssayArena) &&
        !document.hidden &&
        store.settings.soundEnabled;

      if (shouldPlay) {
        this.bgm.play().catch(() => {});
      } else if (!inMainArena && !inEssayArena) {
        this.bgm.pause();
        this.bgm.currentTime = 0;
      } else {
        this.bgm.pause();
      }
    }
  };
  sound.init();

  // =========================================================================
  // UTILITIES & SVG ICONS
  // =========================================================================
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatCompactDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (h > 0) return `${h}g ${m}p`;
    if (m > 0) return `${m}p ${rem}s`;
    return `${rem} giây`;
  }

  function formatDetailedDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (h > 0) return `${h} giờ ${m} phút`;
    if (m > 0) return `${m} phút ${rem} giây`;
    return `${rem} giây`;
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function svgIcon(name, size = 22) {
    const paths = {
      home: '<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>',
      essay: '<path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>',
      bank: '<path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/>',
      stats: '<path d="M4 9h4v11H4zm12 4h4v7h-4zm-6-9h4v16h-4z"/>',
      settings: '<path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>',
      volumeOn: '<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>',
      volumeOff: '<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>',
      star: '<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>',
      flame: '<path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67z"/>',
      bookmark: '<path d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z"/>',
      bookmarkOutline: '<path d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z"/>',
      play: '<path d="M8 5v14l11-7z"/>',
      arrowRight: '<path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/>',
      close: '<path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>',
      camera: '<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>',
      addPhoto: '<path d="M3 4V1h2v3h3v2H5v3H3V6H0V4h3zm3 6V7h3V4h7l1.83 2H21c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V10h3zm7 9c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-3.2-5c0 1.77 1.43 3.2 3.2 3.2s3.2-1.43 3.2-3.2-1.43-3.2-3.2-3.2-3.2 1.43-3.2 3.2z"/>',
      lock: '<path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>',
      bell: '<path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>',
      flag: '<path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z"/>',
      clock: '<path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>',
      trophy: '<path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>',
      replay: '<path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>',
      verified: '<path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>',
      quote: '<path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z"/>',
      check: '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>'
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${paths[name] || ''}</svg>`;
  }

  function renderAutoNextIconHtml(sec = 5) {
    const label = `${sec > 0 ? sec : 5}s`;
    return `
      <span style="display:inline-flex;align-items:center;gap:3px;font-family:var(--font-mono);font-weight:800;font-size:12px;line-height:1;">
        <span>${label}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 12h12"/>
          <path d="M13 6l6 6-6 6"/>
        </svg>
      </span>
    `;
  }

  function renderExplanationHtml(explanation) {
    const raw = String(explanation || '');
    const match = raw.match(/([\s\S]*?)(?:\nNguồn:\s*|\[Tham khảo POLIQ (?:&|\\u0026)\s*)([\s\S]*?)\]?$/);
    if (match) {
      const body = match[1].trim();
      const source = match[2].trim();
      return `
        <div>${escapeHtml(body)}</div>
        <div class="explanation-source">Nguồn: ${escapeHtml(source)}</div>
      `;
    }
    return `<div>${escapeHtml(raw)}</div>`;
  }

  function renderAvatarHtml(avatarDataUrl, fullName, sizePx = 46) {
    const initial = (fullName || 'SV').trim().charAt(0).toUpperCase() || 'S';
    if (avatarDataUrl) {
      return `<div class="avatar-circle" style="width:${sizePx}px;height:${sizePx}px;"><img src="${escapeHtml(avatarDataUrl)}" alt="Ảnh đại diện" /></div>`;
    }
    return `<div class="avatar-circle" style="width:${sizePx}px;height:${sizePx}px;font-size:${Math.round(sizePx * 0.42)}px;">${escapeHtml(initial)}</div>`;
  }

  function renderMasteryRingSvg(ratio, sizePx, strokePx, ringColor, centerHtml) {
    const r = (sizePx - strokePx) / 2;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(1, ratio));
    const offset = c * (1 - clamped);
    return `
      <div style="position:relative;width:${sizePx}px;height:${sizePx}px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
        <svg width="${sizePx}" height="${sizePx}" style="transform:rotate(-90deg);">
          <circle cx="${sizePx / 2}" cy="${sizePx / 2}" r="${r}" fill="none" stroke="rgba(185,166,219,0.32)" stroke-width="${strokePx}"></circle>
          <circle cx="${sizePx / 2}" cy="${sizePx / 2}" r="${r}" fill="none" stroke="${ringColor}" stroke-width="${strokePx}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${offset}"></circle>
        </svg>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
          ${centerHtml}
        </div>
      </div>
    `;
  }

  function textbookWavesSvg() {
    return `
      <svg class="textbook-waves-svg" viewBox="0 0 1200 900" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,128 Q102,128 150,86 Q174,70 264,70 L1200,70 L1200,128 Z" fill="rgba(185,166,219,0.28)" />
        <path d="M0,630 Q408,765 912,720 Q1080,702 1200,675 L1200,900 L0,900 Z" fill="rgba(213,198,238,0.45)" />
        <path d="M0,702 Q528,828 1200,729 L1200,900 L0,900 Z" fill="rgba(185,166,219,0.52)" />
        <path d="M144,900 Q744,774 1200,801 L1200,900 Z" fill="rgba(167,144,209,0.42)" />
        <path d="M0,612 Q312,819 936,900" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="2" />
      </svg>
    `;
  }

  // =========================================================================
  // THEME & AVATAR PICKER
  // =========================================================================
  function applyTheme() {
    const mode = store.settings.themeMode;
    let dark = false;
    if (mode === 2) dark = true;
    else if (mode === 0 && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) dark = true;
    document.body.setAttribute('data-theme', dark ? 'dark' : 'light');
  }

  function triggerAvatarUpload() {
    const input = document.getElementById('avatar-file-input');
    if (!input) return;
    input.value = '';
    input.onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 256;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          store.profile.avatarDataUrl = canvas.toDataURL('image/jpeg', 0.84);
          saveStore();
          render();
          showToast('Đã cập nhật ảnh đại diện');
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  function handleAvatarClick() {
    if (!store.profile.avatarDataUrl) {
      triggerAvatarUpload();
      return;
    }
    openModal(`
      <h3 class="h-title" style="font-size:20px;">Ảnh đại diện</h3>
      <p style="margin:0;color:var(--on-surface-muted);font-size:14px;">Bạn muốn đổi sang ảnh khác hay xóa ảnh đại diện hiện tại?</p>
      <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:6px;">
        <button class="btn btn-outline" id="m-avatar-cancel">Hủy</button>
        <button class="btn btn-danger-outline" id="m-avatar-clear">Xóa ảnh</button>
        <button class="btn btn-primary" id="m-avatar-change">Đổi ảnh mới</button>
      </div>
    `, () => {
      document.getElementById('m-avatar-cancel').onclick = closeModal;
      document.getElementById('m-avatar-clear').onclick = () => {
        store.profile.avatarDataUrl = '';
        saveStore();
        closeModal();
        render();
        showToast('Đã xóa ảnh đại diện');
      };
      document.getElementById('m-avatar-change').onclick = () => {
        closeModal();
        triggerAvatarUpload();
      };
    });
  }

  // =========================================================================
  // MODALS
  // =========================================================================
  function openModal(html, bindFn, wide = false) {
    const portal = document.getElementById('modal-root');
    portal.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-card ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">
          ${html}
        </div>
      </div>
    `;
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });
    if (bindFn) bindFn();
  }

  function closeModal() {
    const portal = document.getElementById('modal-root');
    if (portal) portal.innerHTML = '';
  }

  // =========================================================================
  // COMPUTED DASHBOARD STATS
  // =========================================================================
  function computeStats() {
    const progVals = Object.values(store.progressMap);
    const masteredCount = progVals.filter((p) => p.isMastered).length;
    const attemptedCount = progVals.filter((p) => p.attempts > 0).length;
    const wrongReviewCount = progVals.filter((p) => p.wrongCount > 0 && !p.isMastered).length;
    const bookmarkedCount = progVals.filter((p) => p.isBookmarked).length;

    const totalAttempts = progVals.reduce((s, p) => s + p.attempts, 0);
    const totalCorrect = progVals.reduce((s, p) => s + p.correctCount, 0);
    const overallAccuracyPercent = totalAttempts > 0 ? Math.round((totalCorrect * 100) / totalAttempts) : 0;

    const topicStats = [1, 2, 3].map((topicId) => {
      const topic = PHILOSOPHY_TOPICS.find((t) => t.id === topicId);
      const qs = ALL_QUESTIONS.filter((q) => q.topic === topicId);
      const units = CHAPTER_UNITS.filter((u) => u.chapterId === topicId).map((unit) => {
        const uqs = qs.filter((q) => unitForQuestion(q).id === unit.id);
        return {
          unit,
          totalCount: uqs.length,
          masteredCount: uqs.filter((q) => store.progressMap[q.id]?.isMastered).length
        };
      });
      return {
        topic,
        totalCount: qs.length,
        masteredCount: qs.filter((q) => store.progressMap[q.id]?.isMastered).length,
        wrongCount: qs.filter((q) => {
          const p = store.progressMap[q.id];
          return p && p.wrongCount > 0 && !p.isMastered;
        }).length,
        unitStats: units
      };
    });

    return {
      totalQuestions: ALL_QUESTIONS.length,
      masteredCount,
      attemptedCount,
      wrongReviewCount,
      bookmarkedCount,
      overallAccuracyPercent,
      topicStats
    };
  }

  function recordAnswerProgress(questionId, isCorrect) {
    const prev = store.progressMap[questionId] || {
      attempts: 0,
      correctCount: 0,
      wrongCount: 0,
      isMastered: false,
      isBookmarked: false,
      lastAnsweredAt: 0,
      lastWasCorrect: false
    };
    const newCorrect = prev.correctCount + (isCorrect ? 1 : 0);
    const newWrong = prev.wrongCount + (isCorrect ? 0 : 1);
    store.progressMap[questionId] = {
      ...prev,
      attempts: prev.attempts + 1,
      correctCount: newCorrect,
      wrongCount: newWrong,
      isMastered: isCorrect && newCorrect >= newWrong,
      lastAnsweredAt: Date.now(),
      lastWasCorrect: isCorrect
    };
    saveStore();
  }

  function completeSession(modeName, topicId, totalQuestions, correctAnswers, score, maxStreak, durationSeconds, records) {
    store.sessions.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      modeName,
      topicId,
      totalQuestions,
      correctAnswers,
      score,
      maxStreak,
      durationSeconds,
      completedAt: Date.now(),
      records: records.map((r) => ({
        qId: r.question.id,
        selectedOriginalIndex: r.selectedOriginalIndex,
        isCorrect: r.isCorrect,
        wasRedeemed: !!r.wasRedeemed,
        attemptsOnQuestion: r.attemptsOnQuestion || 1,
        timeSpentSeconds: r.timeSpentSeconds || 0
      }))
    });
    if (store.sessions.length > 50) store.sessions.length = 50;

    const xpEarned = correctAnswers * 15 + maxStreak * 5 + 10;
    store.gamification.totalXp += xpEarned;
    if (maxStreak > store.gamification.bestStreakAllTime) {
      store.gamification.bestStreakAllTime = maxStreak;
    }

    const todayEpochDay = Math.floor(Date.now() / 86400000);
    const lastDay = store.gamification.lastPracticeEpochDay;
    if (lastDay === todayEpochDay - 1) {
      store.gamification.dailyStreak += 1;
      store.gamification.lastPracticeEpochDay = todayEpochDay;
    } else if (lastDay !== todayEpochDay) {
      store.gamification.dailyStreak = 1;
      store.gamification.lastPracticeEpochDay = todayEpochDay;
    }
    saveStore();
    syncProgressToServer();
  }

  // =========================================================================
  // AUTOMATIC PHP SERVER PROGRESS SYNC (https://atusss.id.vn/triet2/api.php)
  // =========================================================================
  function ensureSyncCode() {
    if (store.syncConfig.syncCode && /^[a-zA-Z0-9_-]{3,64}$/.test(store.syncConfig.syncCode)) {
      return store.syncConfig.syncCode;
    }
    const rand = Math.random().toString(36).slice(2, 10);
    const cls = (store.profile.className || 'UHL').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || 'UHL';
    const code = `${cls}_${rand}_${Date.now().toString(36)}`;
    store.syncConfig.syncCode = code.slice(0, 64);
    saveStore();
    return store.syncConfig.syncCode;
  }

  async function syncProgressToServer() {
    if (!store.profile.isOnboarded) return;
    const syncCode = ensureSyncCode();
    try {
      const payload = {
        profile: { ...store.profile, avatarDataUrl: '' },
        settings: store.settings,
        progressMap: store.progressMap,
        sessions: store.sessions,
        gamification: store.gamification,
        studyGoal: store.studyGoal,
        studyTime: store.studyTime
      };
      const res = await fetch(`${PHP_SYNC_API_URL}?action=save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sync_code: syncCode, payload }),
        keepalive: true
      });
      const data = await res.json();
      if (res.ok && data && data.ok) {
        store.syncConfig.lastSyncAt = data.updated_at || Date.now();
        saveStore();
      }
    } catch {
      // Silent background sync
    }
  }

  // =========================================================================
  // STUDY NOTIFICATIONS (Web Notification API)
  // =========================================================================
  function sendStudyNotification(isManualTest = false) {
    const goal = store.studyGoal;
    const studiedMin = Math.floor(store.studyTime.todayStudySeconds / 60);
    const remainingMin = Math.max(0, goal.dailyTargetMinutes - studiedMin);
    const title = 'Đến giờ học Triết học Mác - Lênin!';
    const body = remainingMin > 0
      ? `Mục tiêu hôm nay: ${goal.dailyTargetMinutes} phút (đã học ${studiedMin} phút, còn ${remainingMin} phút). Hãy ôn tập ngay!`
      : `Bạn đã hoàn thành mục tiêu ${goal.dailyTargetMinutes} phút hôm nay (${studiedMin} phút). Tiếp tục duy trì phong độ nhé!`;

    if (typeof Notification === 'undefined') {
      if (isManualTest) showToast('Trình duyệt này không hỗ trợ Notification API. ' + body);
      return false;
    }
    if (Notification.permission !== 'granted') {
      if (isManualTest) showToast('Hãy cấp quyền Thông báo cho trình duyệt để nhận nhắc nhở.');
      return false;
    }
    try {
      new Notification(title, { body });
      if (isManualTest) showToast('Đã gửi thông báo nhắc học!');
      return true;
    } catch {
      if (isManualTest) showToast('Đã kích hoạt nhắc học (trình duyệt chặn popup nền khi mở file cục bộ).');
      return false;
    }
  }

  function checkScheduledReminderTick() {
    const goal = store.studyGoal;
    if (!goal.notificationsEnabled || !goal.selectedDaysOfWeek.length) return;
    const now = new Date();
    const jsDay = now.getDay(); // 0=Sun..6=Sat
    const isoDay = jsDay === 0 ? 7 : jsDay;
    if (!goal.selectedDaysOfWeek.includes(isoDay)) return;

    const todayKey = currentLocalDateKey();
    if (goal.lastNotifiedDateKey === todayKey) return;

    if (now.getHours() > goal.reminderHour || (now.getHours() === goal.reminderHour && now.getMinutes() >= goal.reminderMinute)) {
      goal.lastNotifiedDateKey = todayKey;
      saveStore();
      sendStudyNotification(false);
    }
  }

  // =========================================================================
  // QUIZ ENGINE (Exact parity with QuizViewModel.kt)
  // =========================================================================
  let arenaTimerHandle = null;
  let autoNextTimerHandle = null;

  function clearAutoNextTimer() {
    clearInterval(autoNextTimerHandle);
    autoNextTimerHandle = null;
    if (ui.arena) ui.arena.autoNextSeconds = 0;
  }

  function startAutoNextCountdownIfNeeded() {
    clearAutoNextTimer();
    const a = ui.arena;
    if (!a || !a.isAnswered || a.isFinished || !store.settings.autoNextEnabled) return;
    a.autoNextSeconds = 5;
    autoNextTimerHandle = setInterval(() => {
      const cur = ui.arena;
      if (!cur || !cur.isAnswered || cur.isFinished || !store.settings.autoNextEnabled) {
        clearAutoNextTimer();
        return;
      }
      cur.autoNextSeconds -= 1;
      if (cur.autoNextSeconds <= 0) {
        clearAutoNextTimer();
        nextArenaQuestion();
      } else {
        const pill = document.getElementById('btn-arena-autonext');
        if (pill) pill.innerHTML = renderAutoNextIconHtml(cur.autoNextSeconds);
        const nextBtn = document.getElementById('btn-arena-next');
        if (nextBtn) nextBtn.innerHTML = `Tiếp tục (${cur.autoNextSeconds}s) ${svgIcon('arrowRight', 18)}`;
      }
    }, 1000);
  }

  function buildDisplayOptions(question) {
    const labels = ['A', 'B', 'C', 'D'];
    const indexed = question.options.map((text, idx) => ({ originalIndex: idx, text }));
    const ordered = shuffleArray(indexed);
    return ordered.map((item, dispIdx) => ({
      originalIndex: item.originalIndex,
      label: labels[dispIdx] || '?',
      text: item.text
    }));
  }

  function startQuiz(modeId, topicId = 0, masteryTargetPercent = 80, chapterUnitId = 0, sessionAttempt = 1) {
    clearInterval(arenaTimerHandle);
    clearAutoNextTimer();
    ui.lastQuizRequest = { mode: modeId, topicId, masteryTargetPercent, chapterUnitId };

    let selected = [];
    if (modeId === 'PRACTICE' || modeId === 'CORRECT_MASTERY') {
      selected = shuffleArray(ALL_QUESTIONS);
    } else if (modeId === 'TEST_EXAM') {
      const t1 = shuffleArray(ALL_QUESTIONS.filter((q) => q.topic === 1)).slice(0, 4);
      const t2 = shuffleArray(ALL_QUESTIONS.filter((q) => q.topic === 2)).slice(0, 6);
      const t3 = shuffleArray(ALL_QUESTIONS.filter((q) => q.topic === 3)).slice(0, 6);
      selected = shuffleArray([...t1, ...t2, ...t3]);
    } else if (modeId === 'RETRY_WRONG') {
      selected = shuffleArray(ALL_QUESTIONS.filter((q) => {
        const p = store.progressMap[q.id];
        return p && p.wrongCount > 0 && !p.isMastered;
      }));
    } else if (modeId === 'BOOKMARKED') {
      selected = shuffleArray(ALL_QUESTIONS.filter((q) => store.progressMap[q.id]?.isBookmarked));
    } else if (modeId === 'TOPIC_PRACTICE') {
      const unit = CHAPTER_UNITS.find((u) => u.id === chapterUnitId);
      if (unit) selected = shuffleArray(ALL_QUESTIONS.filter((q) => unitForQuestion(q).id === unit.id));
      else if (topicId !== 0) selected = shuffleArray(ALL_QUESTIONS.filter((q) => q.topic === topicId));
      else selected = shuffleArray(ALL_QUESTIONS);
    }

    if (selected.length === 0) {
      ui.arena = { isEmptySet: true, mode: modeId, topicId, chapterUnitId };
      ui.route = 'arena';
      sound.updateBgm();
      render();
      return;
    }

    const timerEnabled = modeId === 'TEST_EXAM'
      ? true
      : (modeId === 'BOOKMARKED' ? store.settings.timerEnabled : false);
    const totalMs = modeId === 'TEST_EXAM' ? 60000 : store.settings.secondsPerQuestion * 1000;

    ui.arena = {
      isEmptySet: false,
      mode: modeId,
      topicId,
      chapterUnitId,
      masteryTargetPercent,
      sessionAttempt,
      questions: selected,
      totalUniqueQuestions: selected.length,
      currentIndex: 0,
      currentOptions: buildDisplayOptions(selected[0]),
      selectedOriginalIndex: null,
      isAnswered: false,
      isCorrect: false,
      showExplanationSheet: false,
      score: 0,
      streak: 0,
      maxStreak: 0,
      correctCount: 0,
      firstTryCorrectCount: 0,
      completedUniqueIds: new Set(),
      attemptedQuestionCounts: {},
      loopedWrongIds: new Set(),
      currentQuestionAttempts: 1,
      lastLoopBackNotice: null,
      pendingBlockWrongQuestions: [],
      isRedemptionPhase: false,
      redemptionQuestions: [],
      redemptionIndex: 0,
      redeemedSuccessCount: 0,
      examLeaveCount: 0,
      isExamViolationActive: false,
      examLeaveWarningMessage: null,
      timerEnabled,
      totalMillisPerQuestion: totalMs,
      remainingMillis: totalMs,
      records: [],
      isFinished: false,
      terminatedByLeavingApp: false,
      sessionStartMillis: Date.now(),
      questionStartedAt: Date.now(),
      autoNextSeconds: 0,
      sessionDurationSeconds: 0,
      hasSavedSession: false,
      summaryFilter: 'ALL'
    };

    ui.route = 'arena';
    sound.updateBgm();
    render();
    startArenaTimerIfNeeded();
  }

  function currentArenaQuestion(a) {
    if (!a) return null;
    return a.isRedemptionPhase ? a.redemptionQuestions[a.redemptionIndex] : a.questions[a.currentIndex];
  }

  function startArenaTimerIfNeeded() {
    clearInterval(arenaTimerHandle);
    const a = ui.arena;
    if (!a || !a.timerEnabled || a.isAnswered || a.isFinished || a.examLeaveWarningMessage) return;

    arenaTimerHandle = setInterval(() => {
      const cur = ui.arena;
      if (!cur || cur.isAnswered || cur.isFinished || cur.examLeaveWarningMessage) {
        clearInterval(arenaTimerHandle);
        return;
      }
      cur.remainingMillis = Math.max(0, cur.remainingMillis - 100);
      const bar = document.getElementById('arena-timer-fill');
      const lbl = document.getElementById('arena-timer-label');
      if (bar && lbl) {
        const pct = (cur.remainingMillis / cur.totalMillisPerQuestion) * 100;
        const sec = Math.ceil(cur.remainingMillis / 1000);
        bar.style.width = pct + '%';
        bar.style.backgroundColor = sec <= 5 ? 'var(--wrong)' : (sec <= 15 ? 'var(--gold)' : 'var(--emerald)');
        lbl.textContent = sec + 's';
      }
      if (cur.remainingMillis <= 0) {
        clearInterval(arenaTimerHandle);
        submitArenaAnswer(null);
      }
    }, 100);
  }

  function submitArenaAnswer(selectedOriginalIndex) {
    const a = ui.arena;
    if (!a || a.isAnswered || a.isFinished || a.examLeaveWarningMessage) return;
    const question = currentArenaQuestion(a);
    if (!question) return;
    clearInterval(arenaTimerHandle);

    const isCorrect = selectedOriginalIndex !== null && selectedOriginalIndex === question.correctIndex;
    if (selectedOriginalIndex !== null) {
      sound.playSfx(isCorrect ? 'correct' : 'wrong');
      if (store.settings.hapticFeedback && navigator.vibrate) {
        try { navigator.vibrate(isCorrect ? 22 : [30, 30, 30]); } catch {}
      }
    }

    // 1. Redemption Phase (PRACTICE & TOPIC_PRACTICE)
    if (a.isRedemptionPhase) {
      if (isCorrect) {
        a.records = a.records.map((rec) =>
          rec.question.id === question.id
            ? { ...rec, selectedOriginalIndex, isCorrect: true, wasRedeemed: true, attemptsOnQuestion: (rec.attemptsOnQuestion || 1) + 1 }
            : rec
        );
        a.score += 100;
        a.correctCount += 1;
        a.redeemedSuccessCount += 1;
      }
      a.selectedOriginalIndex = selectedOriginalIndex;
      a.isAnswered = true;
      a.isCorrect = isCorrect;
      a.showExplanationSheet = store.settings.autoShowExplanation || !isCorrect;
      recordAnswerProgress(question.id, isCorrect);
      render();
      startAutoNextCountdownIfNeeded();
      return;
    }

    // 2. Loop-until-correct (CORRECT_MASTERY & RETRY_WRONG)
    if (a.mode === 'CORRECT_MASTERY' || a.mode === 'RETRY_WRONG') {
      const attemptNum = (a.attemptedQuestionCounts[question.id] || 0) + 1;
      a.attemptedQuestionCounts[question.id] = attemptNum;
      const firstTry = attemptNum === 1;

      a.streak = isCorrect ? a.streak + 1 : 0;
      a.maxStreak = Math.max(a.maxStreak, a.streak);
      const mult = a.streak >= 6 ? 2.0 : a.streak >= 4 ? 1.5 : a.streak >= 2 ? 1.25 : 1.0;
      const pts = isCorrect ? (firstTry ? Math.round(120 * mult) : 50) : 0;
      a.score += pts;

      if (isCorrect) {
        a.completedUniqueIds.add(question.id);
        a.loopedWrongIds.delete(question.id);
        a.correctCount = a.completedUniqueIds.size;
        if (firstTry) a.firstTryCorrectCount += 1;
        a.lastLoopBackNotice = null;
      } else {
        a.loopedWrongIds.add(question.id);
        const remainingAhead = a.questions.length - 1 - a.currentIndex;
        const insertIdx = remainingAhead >= 6
          ? Math.min(a.questions.length, a.currentIndex + 4 + Math.floor(Math.random() * 4))
          : a.questions.length;
        a.questions.splice(insertIdx, 0, question);
        a.lastLoopBackNotice = `Chưa đúng (Lần ${attemptNum}) — Câu hỏi này sẽ vòng lại để bạn trả lời đến khi đúng!`;
      }

      const timeSpentSeconds = Math.max(1, Math.round((Date.now() - (a.questionStartedAt || Date.now())) / 1000));
      const newRec = { question, selectedOriginalIndex, isCorrect, attemptsOnQuestion: attemptNum, timeSpentSeconds };
      const existingIdx = a.records.findIndex((r) => r.question.id === question.id);
      if (existingIdx >= 0) a.records[existingIdx] = newRec;
      else a.records.push(newRec);

      a.selectedOriginalIndex = selectedOriginalIndex;
      a.isAnswered = true;
      a.isCorrect = isCorrect;
      a.currentQuestionAttempts = attemptNum;
      a.showExplanationSheet = store.settings.autoShowExplanation || !isCorrect;
      recordAnswerProgress(question.id, isCorrect);
      render();
      startAutoNextCountdownIfNeeded();
      return;
    }

    // 3. Standard single-attempt (PRACTICE, TOPIC_PRACTICE, TEST_EXAM, BOOKMARKED)
    a.streak = isCorrect ? a.streak + 1 : 0;
    a.maxStreak = Math.max(a.maxStreak, a.streak);
    const mult = a.streak >= 6 ? 2.0 : a.streak >= 4 ? 1.5 : a.streak >= 2 ? 1.25 : 1.0;
    const speedBonus = a.timerEnabled && a.totalMillisPerQuestion > 0
      ? Math.round((a.remainingMillis / a.totalMillisPerQuestion) * 50)
      : 20;
    const pts = isCorrect ? Math.round((100 + speedBonus) * mult) : 0;
    a.score += pts;
    if (isCorrect) {
      a.correctCount += 1;
      a.firstTryCorrectCount += 1;
    } else if (a.mode === 'PRACTICE' || a.mode === 'TOPIC_PRACTICE') {
      if (!a.pendingBlockWrongQuestions.some((q) => q.id === question.id)) {
        a.pendingBlockWrongQuestions.push(question);
      }
    }

    const timeSpentSeconds = Math.max(1, Math.round((Date.now() - (a.questionStartedAt || Date.now())) / 1000));
    a.records.push({ question, selectedOriginalIndex, isCorrect, attemptsOnQuestion: 1, timeSpentSeconds });
    a.selectedOriginalIndex = selectedOriginalIndex;
    a.isAnswered = true;
    a.isCorrect = isCorrect;
    a.showExplanationSheet = a.mode === 'TEST_EXAM' ? true : (store.settings.autoShowExplanation || !isCorrect);
    recordAnswerProgress(question.id, isCorrect);
    render();
    startAutoNextCountdownIfNeeded();
  }

  function nextArenaQuestion() {
    clearAutoNextTimer();
    const a = ui.arena;
    if (!a || !a.isAnswered) return;

    if (a.isRedemptionPhase) {
      const nextRedIdx = a.redemptionIndex + 1;
      if (nextRedIdx < a.redemptionQuestions.length) {
        a.redemptionIndex = nextRedIdx;
        a.currentOptions = buildDisplayOptions(a.redemptionQuestions[nextRedIdx]);
        a.selectedOriginalIndex = null;
        a.isAnswered = false;
        a.isCorrect = false;
        a.showExplanationSheet = false;
        render();
        return;
      } else {
        advanceAfterRedemption();
        return;
      }
    }

    const supportsRedemption = a.mode === 'PRACTICE' || a.mode === 'TOPIC_PRACTICE';
    const completedBlock = ((a.currentIndex + 1) % 10 === 0) || (a.currentIndex === a.questions.length - 1);
    if (supportsRedemption && completedBlock && a.pendingBlockWrongQuestions.length > 0) {
      const batch = shuffleArray(a.pendingBlockWrongQuestions);
      a.isRedemptionPhase = true;
      a.redemptionQuestions = batch;
      a.redemptionIndex = 0;
      a.pendingBlockWrongQuestions = [];
      a.currentOptions = buildDisplayOptions(batch[0]);
      a.selectedOriginalIndex = null;
      a.isAnswered = false;
      a.isCorrect = false;
      a.showExplanationSheet = false;
      render();
      return;
    }

    const nextIdx = a.currentIndex + 1;
    if (nextIdx >= a.questions.length) {
      finishArenaQuiz();
    } else {
      const nextQ = a.questions[nextIdx];
      a.currentIndex = nextIdx;
      a.currentOptions = buildDisplayOptions(nextQ);
      a.selectedOriginalIndex = null;
      a.isAnswered = false;
      a.isCorrect = false;
      a.showExplanationSheet = false;
      a.remainingMillis = a.totalMillisPerQuestion;
      a.questionStartedAt = Date.now();
      a.currentQuestionAttempts = (a.attemptedQuestionCounts[nextQ.id] || 0) + 1;
      a.lastLoopBackNotice = null;
      render();
      startArenaTimerIfNeeded();
    }
  }

  function advanceAfterRedemption() {
    const a = ui.arena;
    if (!a) return;
    a.isRedemptionPhase = false;
    a.redemptionQuestions = [];
    a.redemptionIndex = 0;
    const nextIdx = a.currentIndex + 1;
    if (nextIdx >= a.questions.length) {
      finishArenaQuiz();
    } else {
      const nextQ = a.questions[nextIdx];
      a.currentIndex = nextIdx;
      a.currentOptions = buildDisplayOptions(nextQ);
      a.selectedOriginalIndex = null;
      a.isAnswered = false;
      a.isCorrect = false;
      a.showExplanationSheet = false;
      a.remainingMillis = a.totalMillisPerQuestion;
      a.questionStartedAt = Date.now();
      a.currentQuestionAttempts = 1;
      a.lastLoopBackNotice = null;
      render();
      startArenaTimerIfNeeded();
    }
  }

  function resolveSessionModeName(a) {
    if (a.mode === 'TOPIC_PRACTICE') {
      const unit = CHAPTER_UNITS.find((u) => u.id === a.chapterUnitId);
      if (unit) return unit.title;
      const topic = PHILOSOPHY_TOPICS.find((t) => t.id === a.topicId);
      if (topic && topic.id !== 0) return topic.fullTitle;
    }
    return QUIZ_MODES[a.mode]?.title || 'Ôn luyện';
  }

  function finishArenaQuiz() {
    clearAutoNextTimer();
    const a = ui.arena;
    if (!a || a.isFinished) return;
    clearInterval(arenaTimerHandle);
    a.isFinished = true;
    a.sessionDurationSeconds = Math.max(1, Math.floor((Date.now() - a.sessionStartMillis) / 1000));
    sound.updateBgm();
    sound.playSfx('celebration');

    if (!a.hasSavedSession) {
      a.hasSavedSession = true;
      completeSession(
        resolveSessionModeName(a),
        a.topicId,
        Math.max(1, a.records.length),
        a.correctCount,
        a.score,
        a.maxStreak,
        a.sessionDurationSeconds,
        a.records
      );
    }
    render();
    launchFireworks();
  }

  // =========================================================================
  // EXAM PROCTORING (Chế độ Kiểm tra - 3 violations)
  // =========================================================================
  function isExamLocked() {
    const a = ui.arena;
    return ui.route === 'arena' && a && a.mode === 'TEST_EXAM' && !a.isFinished && !a.isEmptySet;
  }

  function triggerExamViolation(reason) {
    const a = ui.arena;
    if (!isExamLocked() || a.isExamViolationActive) return;
    clearInterval(arenaTimerHandle);
    a.examLeaveCount += 1;
    a.isExamViolationActive = true;
    sound.playSfx('alert', true);

    if (a.examLeaveCount === 1) {
      a.examLeaveWarningMessage = `Cảnh báo lần 1/3: Phát hiện bạn vừa rời màn hình làm bài (${reason}). Chuyển tab, thu nhỏ cửa sổ hoặc mở đa nhiệm đều bị tính là vi phạm. Quá 2 lần sẽ phát âm thanh cảnh báo, đến lần thứ 3 bài thi sẽ dừng ngay lập tức!`;
      render();
    } else if (a.examLeaveCount === 2) {
      a.examLeaveWarningMessage = `CẢNH BÁO LẦN 2/3! Bạn đã vi phạm rời màn hình kiểm tra 2 lần (${reason}). Nếu tiếp tục rời màn hình lần thứ 3, bài thi sẽ dừng ngay lập tức và chốt kết quả!`;
      render();
    } else {
      const answeredIds = new Set(a.records.map((r) => r.question.id));
      const remaining = a.questions
        .filter((q) => !answeredIds.has(q.id))
        .map((q) => ({ question: q, selectedOriginalIndex: null, isCorrect: false, attemptsOnQuestion: 1 }));
      a.records = [...a.records, ...remaining];
      a.isFinished = true;
      a.terminatedByLeavingApp = true;
      a.examLeaveWarningMessage = null;
      a.sessionDurationSeconds = Math.max(1, Math.floor((Date.now() - a.sessionStartMillis) / 1000));
      sound.updateBgm();
      if (!a.hasSavedSession) {
        a.hasSavedSession = true;
        completeSession(
          `${QUIZ_MODES.TEST_EXAM.title} (Dừng do vi phạm ${a.examLeaveCount} lần)`,
          a.topicId,
          Math.max(1, a.records.length),
          a.correctCount,
          a.score,
          a.maxStreak,
          a.sessionDurationSeconds,
          a.records
        );
      }
      render();
    }
  }

  function isEssayExamLocked() {
    const ea = ui.essayArena;
    return ui.route === 'essayArena' && ea && !ea.isFinished;
  }

  function triggerEssayExamViolation(reason) {
    const ea = ui.essayArena;
    if (!isEssayExamLocked() || ea.isExamViolationActive) return;
    clearEssayAutoNextTimer();
    ea.examLeaveCount += 1;
    ea.isExamViolationActive = true;
    sound.playSfx('alert', true);

    if (ea.examLeaveCount === 1) {
      ea.examLeaveWarningMessage = `Cảnh báo lần 1/3: Phát hiện bạn vừa rời màn hình làm bài (${reason}). Chuyển tab, thu nhỏ cửa sổ hoặc mở đa nhiệm đều bị tính là vi phạm. Quá 2 lần sẽ phát âm thanh cảnh báo, đến lần thứ 3 bài làm sẽ dừng ngay lập tức!`;
      render();
    } else if (ea.examLeaveCount === 2) {
      ea.examLeaveWarningMessage = `CẢNH BÁO LẦN 2/3! Bạn đã vi phạm rời màn hình 2 lần (${reason}). Nếu tiếp tục rời màn hình lần thứ 3, bài làm sẽ dừng ngay lập tức và chốt kết quả!`;
      render();
    } else {
      const answeredIds = new Set(ea.records.map((r) => r.question.id));
      const remaining = ea.questions
        .filter((q) => !answeredIds.has(q.id))
        .map((q) => ({ question: q, userAnswer: null, isCorrect: false, timeSpentSeconds: 0 }));
      ea.records = [...ea.records, ...remaining];
      ea.terminatedByLeavingApp = true;
      ea.examLeaveWarningMessage = null;
      finishEssayArena();
    }
  }

  document.addEventListener('visibilitychange', () => {
    sound.updateBgm();
    if (document.hidden && isExamLocked()) {
      triggerExamViolation('chuyển tab / ẩn trình duyệt');
    } else if (document.hidden && isEssayExamLocked()) {
      triggerEssayExamViolation('chuyển tab / ẩn trình duyệt');
    }
  });

  window.addEventListener('blur', () => {
    if (isExamLocked()) {
      triggerExamViolation('rời khỏi cửa sổ kiểm tra');
    } else if (isEssayExamLocked()) {
      triggerEssayExamViolation('rời khỏi cửa sổ làm bài');
    }
  });

  window.addEventListener('beforeunload', (e) => {
    if (isExamLocked() || isEssayExamLocked()) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  // =========================================================================
  // FIREWORKS ANIMATION (Canvas)
  // =========================================================================
  function launchFireworks() {
    const canvas = document.getElementById('fireworks-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const colors = ['#F5A623', '#00C47D', '#FF6B2C', '#B9A6DB', '#2D6CB4', '#E12D48', '#FFFFFF'];
    const particles = [];

    function spawnBurst(cx, cy) {
      for (let i = 0; i < 42; i++) {
        const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.25;
        const speed = 2.2 + Math.random() * 5.2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          size: 2.5 + Math.random() * 3.5
        });
      }
    }

    spawnBurst(canvas.width * 0.28, canvas.height * 0.26);
    setTimeout(() => spawnBurst(canvas.width * 0.72, canvas.height * 0.24), 260);
    setTimeout(() => spawnBurst(canvas.width * 0.5, canvas.height * 0.34), 560);
    setTimeout(() => spawnBurst(canvas.width * 0.35, canvas.height * 0.42), 920);
    setTimeout(() => spawnBurst(canvas.width * 0.68, canvas.height * 0.38), 1240);

    const startTime = performance.now();
    function frame(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.09;
        p.alpha -= 0.013;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (elapsed < 3400 && (particles.length > 0 || elapsed < 1500)) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(frame);
  }

  // =========================================================================
  // RENDERERS: SPLASH & ONBOARDING
  // =========================================================================
  function renderSplash() {
    return `
      <div class="textbook-screen">
        ${textbookWavesSvg()}
        <div class="splash-content">
          <div class="splash-ministry">BỘ GIÁO DỤC VÀ ĐÀO TẠO</div>
          <div class="splash-emblem">${svgIcon('bank', 42)}</div>
          <div class="ribbon-tag">GIÁO TRÌNH</div>
          <h1 class="splash-title">Triết học Mác - Lênin</h1>
          <p style="margin:0;color:var(--on-surface-muted);font-size:15px;max-width:460px;">Hỗ trợ ôn luyện thi cuối kì học phần Triết học Mác - Lênin cho sinh viên trường Đại học Hạ Long</p>
          <div class="splash-progress-track"><div class="splash-progress-fill"></div></div>
          <div style="font-weight:700;font-size:13px;color:var(--primary);">Đang mở website...</div>
        </div>
      </div>
    `;
  }

  function renderOnboarding() {
    const p = store.profile;
    return `
      <div class="textbook-screen">
        ${textbookWavesSvg()}
        <div class="onboarding-wrap">
          <div class="ribbon-tag">GIÁO TRÌNH CHUẨN • THÔNG TIN</div>
          <h1 class="h-display" style="font-size:28px;color:var(--title-red);text-align:center;margin:4px 0;">Triết học Mác - Lênin</h1>
          <p style="margin:0;color:var(--on-surface-muted);font-size:14px;text-align:center;">
            Nhập thông tin cá nhân để cá nhân hóa lộ trình ôn tập của bạn
          </p>

          <form class="onboarding-card" id="onboarding-form" novalidate>
            <div class="avatar-picker-wrap" id="onboarding-avatar-btn" title="Chạm vào hình tròn để thêm hoặc xóa ảnh">
              ${renderAvatarHtml(p.avatarDataUrl, p.fullName, 92)}
              <div class="avatar-cam-badge">${svgIcon('addPhoto', 16)}</div>
            </div>
            <div style="font-size:12.5px;color:var(--on-surface-muted);text-align:center;">
              ${p.avatarDataUrl ? 'Chạm vào hình tròn để đổi hoặc xóa ảnh' : 'Chạm vào hình tròn để thêm ảnh đại diện'}
            </div>

            <div class="field-group">
              <label class="field-label" for="ob-name">Họ và tên *</label>
              <input id="ob-name" class="input-box" type="text" placeholder="VD: Nguyễn Văn A" value="${escapeHtml(p.fullName)}" />
              <div class="field-error-text" id="ob-name-err" style="display:none;">Vui lòng nhập họ và tên của bạn</div>
            </div>

            <div class="field-group">
              <label class="field-label" for="ob-faculty">Khoa / Bộ môn *</label>
              <select id="ob-faculty" class="input-box">
                <option value="" ${!p.faculty ? 'selected' : ''}>-- Chọn Khoa / Bộ môn --</option>
                ${FACULTY_OPTIONS.map((fac) => `
                  <option value="${escapeHtml(fac)}" ${fac === p.faculty ? 'selected' : ''}>${escapeHtml(fac)}</option>
                `).join('')}
              </select>
              <div class="field-error-text" id="ob-faculty-err" style="display:none;">Vui lòng chọn Khoa / Bộ môn của bạn</div>
            </div>

            <div class="field-group">
              <label class="field-label" for="ob-class">Lớp</label>
              <input id="ob-class" class="input-box" type="text" placeholder="VD: DH11TT03A" value="${escapeHtml(p.className)}" />
            </div>

            <button type="submit" class="btn btn-crimson" style="width:100%;height:52px;font-size:15px;">
              Lưu thông tin &amp; Truy cập website ${svgIcon('arrowRight', 18)}
            </button>

            <div class="local-privacy-note">
              <span style="color:var(--primary);display:inline-flex;flex-shrink:0;margin-top:1px;">${svgIcon('lock', 16)}</span>
              <span>Dữ liệu chỉ lưu cục bộ trên trình duyệt của bạn để tự động ghi nhớ cho các lần truy cập sau, hoàn toàn bảo mật và không cần đăng nhập.</span>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // RENDERER: HOME (ÔN LUYỆN)
  // =========================================================================
  function getDailyQuote() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now - start) / 86400000);
    const seed = now.getFullYear() * 366 + dayOfYear;
    return HO_CHI_MINH_QUOTES[seed % HO_CHI_MINH_QUOTES.length];
  }

  function renderHome(stats) {
    const p = store.profile;
    const g = store.gamification;
    const level = Math.floor(g.totalXp / 250) + 1;
    const rankTitle = stats.masteredCount >= 240
      ? 'Bậc thầy Triết học'
      : stats.masteredCount >= 120
        ? 'Chiến binh Biện chứng'
        : stats.masteredCount >= 40
          ? 'Học giả Duy vật'
          : 'Tân binh Ôn thi';
    const progressRatio = stats.totalQuestions > 0 ? stats.masteredCount / stats.totalQuestions : 0;
    const soundOn = store.settings.soundEnabled;

    return `
      <div class="page-container">
        ${p.fullName ? `
          <div class="greeting-row">
            ${renderAvatarHtml(p.avatarDataUrl, p.fullName, 46)}
            <div style="min-width:0;flex:1;">
              <div class="h-title" style="font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                Xin chào, ${escapeHtml(p.fullName)}
              </div>
              <div style="font-size:12.5px;color:var(--on-surface-muted);">
                ${escapeHtml(p.faculty)}${p.className ? ` • ${escapeHtml(p.className)}` : ''}
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Textbook Hero Banner -->
        <div class="hero-banner">
          <div class="hero-banner-inner">
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                <span class="pill" style="background:var(--lavender);color:var(--indigo);">GIÁO TRÌNH</span>
                <span class="pill" style="background:var(--primary);color:var(--on-primary);">Cấp ${level} • ${g.totalXp} XP</span>
                <span class="pill" style="background:rgba(158,20,20,0.12);color:var(--title-red);">
                  <span style="display:inline-flex;">${svgIcon('flame', 14)}</span>
                  ${g.dailyStreak}d
                </span>
              </div>
              <h2 class="h-display" style="font-size:25px;color:var(--title-red);margin-bottom:4px;">Triết học Mác - Lênin</h2>
              <div style="font-size:13.5px;font-weight:600;color:var(--indigo);">
                ${rankTitle} • Chính xác ${stats.overallAccuracyPercent}%
              </div>
            </div>
            ${renderMasteryRingSvg(
              progressRatio,
              86,
              9,
              'var(--crimson)',
              `<span class="mono" style="font-size:18px;font-weight:800;color:var(--indigo);">${stats.masteredCount}</span>
               <span style="font-size:11px;color:var(--on-surface-muted);">/${stats.totalQuestions}</span>`
            )}
          </div>
        </div>

        <!-- Section Header: Ôn luyện 300 câu trắc nghiệm -->
        <div class="section-header-row">
          <h2 class="h-title" style="font-size:21px;">Ôn luyện 300 câu trắc nghiệm</h2>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="pill" style="background:var(--primary-container);color:var(--on-primary-container);">
              ${stats.totalQuestions} câu chuẩn
            </span>
            <button class="icon-btn ${soundOn ? 'active' : ''}" id="home-sound-btn" title="${soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}">
              ${svgIcon(soundOn ? 'volumeOn' : 'volumeOff', 22)}
            </button>
          </div>
        </div>

        <!-- Featured Practice Mode -->
        <button class="featured-practice-card" id="btn-mode-practice">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;width:100%;">
            <span class="pill" style="background:var(--crimson);color:#FFFFFF;">
              <span style="color:var(--gold);display:inline-flex;">${svgIcon('star', 14)}</span>
              KHUYÊN DÙNG
            </span>
            <span class="pill" style="background:var(--lavender-soft);color:var(--indigo);">300 câu • Gỡ điểm mỗi 10 câu</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px;width:100%;">
            <div class="mode-icon-box" style="background:var(--indigo);color:#FFFFFF;width:48px;height:48px;">
              ${svgIcon('bank', 24)}
            </div>
            <div style="flex:1;min-width:0;">
              <div class="h-title" style="font-size:19px;color:var(--primary);">${QUIZ_MODES.PRACTICE.title}</div>
              <div style="font-size:13px;color:var(--on-surface-muted);margin-top:2px;">${QUIZ_MODES.PRACTICE.subtitle}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;">
            <span style="font-size:12px;font-weight:600;color:var(--indigo-mid);">Xáo trộn ngẫu nhiên • Không giới hạn thời gian</span>
            <span class="pill" style="background:var(--indigo);color:#FFFFFF;padding:6px 12px;">
              Luyện ngay ${svgIcon('arrowRight', 15)}
            </span>
          </div>
        </button>

        <!-- 2 Core Modes Grid -->
        <div class="mode-grid-2">
          <button class="mode-card" id="btn-mode-correct">
            <div style="display:flex;align-items:center;justify-content:space-between;width:100%;">
              <div class="mode-icon-box" style="background:rgba(45,108,180,0.16);color:var(--opt-a);">${svgIcon('verified', 24)}</div>
              <span class="pill" style="background:rgba(45,108,180,0.14);color:var(--opt-a);">300 câu • 80–100%</span>
            </div>
            <div class="h-title" style="font-size:16px;">${QUIZ_MODES.CORRECT_MASTERY.title}</div>
            <div style="font-size:12.5px;color:var(--on-surface-muted);line-height:1.45;">${QUIZ_MODES.CORRECT_MASTERY.subtitle}</div>
          </button>

          <button class="mode-card" id="btn-mode-test">
            <div style="display:flex;align-items:center;justify-content:space-between;width:100%;">
              <div class="mode-icon-box" style="background:rgba(158,20,20,0.14);color:var(--crimson);">${svgIcon('lock', 24)}</div>
              <span class="pill" style="background:rgba(158,20,20,0.14);color:var(--crimson);">16 câu • 60s/câu</span>
            </div>
            <div class="h-title" style="font-size:16px;">${QUIZ_MODES.TEST_EXAM.title}</div>
            <div style="font-size:12.5px;color:var(--on-surface-muted);line-height:1.45;">${QUIZ_MODES.TEST_EXAM.subtitle}</div>
          </button>
        </div>

        <!-- Retry Wrong Wide Card -->
        <button class="wide-mode-card" id="btn-mode-retry">
          <div class="mode-icon-box" style="background:${stats.wrongReviewCount > 0 ? 'rgba(217,139,0,0.16)' : 'rgba(0,196,125,0.16)'};color:${stats.wrongReviewCount > 0 ? 'var(--opt-c)' : 'var(--emerald)'};">
            ${svgIcon('replay', 24)}
          </div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="h-title" style="font-size:16px;">${QUIZ_MODES.RETRY_WRONG.title}</span>
              <span class="pill" style="background:${stats.wrongReviewCount > 0 ? 'rgba(217,139,0,0.14)' : 'rgba(0,196,125,0.14)'};color:${stats.wrongReviewCount > 0 ? 'var(--opt-c)' : 'var(--emerald-dark)'};">
                ${stats.wrongReviewCount} câu sai
              </span>
            </div>
            <div style="font-size:12.5px;color:var(--on-surface-muted);margin-top:2px;">${QUIZ_MODES.RETRY_WRONG.subtitle}</div>
          </div>
          ${svgIcon('arrowRight', 20)}
        </button>

        ${stats.bookmarkedCount > 0 ? `
          <button class="wide-mode-card" id="btn-mode-bookmarked" style="background:var(--secondary-container);border-color:rgba(245,166,35,0.4);">
            <div class="mode-icon-box" style="background:var(--gold);color:#FFFFFF;">${svgIcon('bookmark', 22)}</div>
            <div style="flex:1;min-width:0;">
              <div class="h-title" style="font-size:16px;color:var(--on-secondary-container);">Ôn tập Bộ Câu Đã Lưu (${stats.bookmarkedCount})</div>
              <div style="font-size:12.5px;color:var(--on-secondary-container);opacity:0.82;">Những câu trọng tâm bạn đã gắn sao</div>
            </div>
            ${svgIcon('arrowRight', 20)}
          </button>
        ` : ''}

        <!-- Section Header: Ôn luyện theo Chương -->
        <div style="margin-top:4px;">
          <h2 class="h-title" style="font-size:21px;">Ôn luyện theo Chương</h2>
          <div style="font-size:12.5px;color:var(--on-surface-muted);margin-top:2px;">
            Chia theo Chương I, Chương II và Chương III từ bộ 300 câu (gỡ điểm mỗi 10 câu)
          </div>
        </div>

        <!-- 3 Chapter Cards -->
        ${stats.topicStats.map((st) => {
          const accent = st.topic.id === 1 ? 'var(--opt-a)' : st.topic.id === 2 ? 'var(--primary)' : 'var(--opt-b)';
          const pct = st.totalCount > 0 ? Math.round((st.masteredCount * 100) / st.totalCount) : 0;
          return `
            <div class="card" style="display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                <div style="flex:1;min-width:0;">
                  <div class="h-title" style="font-size:17px;">${escapeHtml(st.topic.fullTitle)}</div>
                  <div style="font-size:12.5px;color:var(--on-surface-muted);margin-top:2px;">
                    ${escapeHtml(st.topic.subtitle)} • ${st.totalCount} câu
                  </div>
                </div>
                <button class="btn play-whole-chapter-btn" data-topic-id="${st.topic.id}" style="background:${accent};color:#FFFFFF;min-height:40px;padding:6px 12px;font-size:12.5px;">
                  ${svgIcon('play', 16)} Cả chương
                </button>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;">
                  <span style="color:var(--on-surface-muted);">Đã thuộc ${st.masteredCount}/${st.totalCount} câu</span>
                  <span style="font-weight:700;color:${st.wrongCount > 0 ? 'var(--wrong)' : accent};">
                    ${st.wrongCount > 0 ? `${st.wrongCount} câu cần ôn` : `${pct}%`}
                  </span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${pct}%;background:${accent};"></div>
                </div>
              </div>
              <div style="border-top:1px solid rgba(185,166,219,0.28);padding-top:10px;display:flex;flex-direction:column;gap:8px;">
                ${st.unitStats.map((us) => `
                  <button class="chapter-unit-btn play-unit-btn" data-unit-id="${us.unit.id}">
                    <div style="flex:1;min-width:0;">
                      <div style="font-weight:700;font-size:13.5px;color:var(--on-surface);">${escapeHtml(us.unit.title)}</div>
                      <div style="font-size:12px;color:var(--on-surface-muted);margin-top:2px;">${escapeHtml(us.unit.shortSubtitle)}</div>
                      <div style="display:flex;align-items:center;gap:8px;margin-top:5px;">
                        <span class="pill mono" style="background:rgba(46,20,112,0.1);color:${accent};font-size:11px;">${us.totalCount} câu</span>
                        <span style="font-size:11.5px;color:var(--on-surface-muted);">Đã thuộc ${us.masteredCount}/${us.totalCount}</span>
                      </div>
                    </div>
                    <div style="width:36px;height:36px;border-radius:50%;background:rgba(46,20,112,0.1);color:${accent};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                      ${svgIcon('play', 18)}
                    </div>
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // =========================================================================
  // RENDERER: ESSAY REVIEW (ÔN LUYỆN TỰ LUẬN)
  // =========================================================================
  function getFilteredEssayFlashcards() {
    if (ui.essayFlashTopicId === 0) return ESSAY_FLASHCARDS;
    return ESSAY_FLASHCARDS.filter((c) => c.topicId === ui.essayFlashTopicId);
  }

  function normalizeCrossword(str) {
    return String(str || '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, ' ');
  }

  function stripVietnameseAccents(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/Đ/g, 'D')
      .replace(/đ/g, 'd');
  }

  function getTopicQuizStats(topicId, ep) {
    const qs = ESSAY_QUIZ.filter((q) => q.topicId === topicId);
    const correctSet = new Set(ep.quizCorrectIds || []);
    const correctCount = qs.filter((q) => correctSet.has(q.id)).length;
    const total = qs.length;
    const pct = total > 0 ? Math.round((correctCount * 100) / total) : 0;
    return { qs, total, correctCount, pct };
  }

  function renderSingleEssayQuizCardHtml(q, ep) {
    const ans = initEssayQuizDefaultAnswer(q);
    ui.essayQuizAnswers[q.id] = ans;
    const checked = !!ui.essayQuizChecked[q.id];
    const isCorrect = checked ? evaluateEssayQuiz(q, ans) : false;
    const alreadyPassed = (ep.quizCorrectIds || []).includes(q.id);

    let bodyHtml = '';
    if (q.type === 'multiple_choice') {
      const labels = ['A', 'B', 'C', 'D'];
      bodyHtml = `
        <div class="options-grid">
          ${q.options.map((opt, idx) => {
            const sel = ans === idx;
            const corr = idx === q.correctIndex;
            let stateCls = '';
            if (checked) {
              if (corr) stateCls = 'is-correct';
              else if (sel) stateCls = 'is-wrong';
              else stateCls = 'is-dimmed';
            }
            return `
              <button type="button" class="option-tile opt-${idx % 4} ${stateCls} eq-mc-btn" data-qid="${q.id}" data-idx="${idx}" ${checked ? 'disabled' : ''}>
                <span class="option-badge">${labels[idx]}</span>
                <span class="option-text">${escapeHtml(opt)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'multiple_response') {
      const optColors = ['var(--opt-a)', 'var(--opt-b)', 'var(--opt-c)', 'var(--opt-d)', 'var(--indigo-mid)'];
      const labels = ['A', 'B', 'C', 'D', 'E'];
      bodyHtml = q.options.map((opt, idx) => {
        const optColor = optColors[idx % optColors.length];
        const sel = Array.isArray(ans) && ans.includes(idx);
        const corr = checked && q.correctIndices.includes(idx);
        const wrongSel = checked && sel && !q.correctIndices.includes(idx);
        const bg = corr
          ? 'rgba(0,196,125,0.16)'
          : wrongSel
            ? 'rgba(225,45,72,0.14)'
            : sel
              ? 'rgba(46,20,112,0.09)'
              : 'var(--surface-variant)';
        const border = corr
          ? '1.5px solid var(--emerald)'
          : wrongSel
            ? '1.5px solid var(--wrong)'
            : sel
              ? `1.5px solid ${optColor}`
              : '1.5px solid transparent';
        return `
          <label class="rubric-item" style="background:${bg};border:${border};border-left:5px solid ${optColor};">
            <input type="checkbox" class="eq-mr-chk" data-qid="${q.id}" data-idx="${idx}" ${sel ? 'checked' : ''} ${checked ? 'disabled' : ''} />
            <span class="mono" style="width:24px;height:24px;border-radius:7px;background:${optColor};color:#FFFFFF;font-weight:800;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${labels[idx] || idx + 1}</span>
            <span style="flex:1;font-weight:${sel || corr ? '700' : '500'};">${escapeHtml(opt)}</span>
          </label>
        `;
      }).join('');
    } else if (q.type === 'true_false') {
      const tfItems = [
        { val: true, label: 'Đúng', badge: 'Đ', optCls: 'opt-0' },
        { val: false, label: 'Sai', badge: 'S', optCls: 'opt-3' }
      ];
      bodyHtml = `
        <div class="options-grid">
          ${tfItems.map((it) => {
            const sel = ans === it.val;
            const corr = it.val === q.correctBool;
            let stateCls = '';
            let extraStyle = '';
            if (checked) {
              if (corr) stateCls = 'is-correct';
              else if (sel) stateCls = 'is-wrong';
              else stateCls = 'is-dimmed';
            } else if (sel) {
              extraStyle = 'box-shadow: 0 0 0 3px var(--primary), 0 5px 0 var(--indigo); transform: translateY(-1px);';
            }
            return `
              <button type="button" class="option-tile ${it.optCls} ${stateCls} eq-tf-btn" data-qid="${q.id}" data-val="${it.val}" style="${extraStyle}" ${checked ? 'disabled' : ''}>
                <span class="option-badge">${it.badge}</span>
                <span class="option-text">${it.label}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'crossword_short') {
      const optColors = ['var(--opt-a)', 'var(--opt-b)', 'var(--opt-c)', 'var(--opt-d)'];
      const targetChars = Array.from(q.answer);
      const hintSet = new Set(q.hintIndices || []);
      const userStr = normalizeCrossword(ans || '');
      const userChars = Array.from(userStr);
      let wordIdx = 0;
      bodyHtml = `
        <div class="cw-grid" data-qid="${q.id}">
          ${targetChars.map((ch, idx) => {
            if (ch === ' ') {
              wordIdx += 1;
              return `<span class="cw-cell space"></span>`;
            }
            const wordColor = optColors[wordIdx % optColors.length];
            const isHint = hintSet.has(idx);
            const typed = userChars[idx] || '';
            const val = isHint ? ch : (typed === ' ' ? '' : typed);
            const cls = isHint ? 'cw-cell-input hint' : val ? 'cw-cell-input filled' : 'cw-cell-input';
            const style = isHint
              ? `background:${wordColor};border-color:${wordColor};color:#FFFFFF;`
              : val
                ? `border-color:${wordColor};`
                : `border-color:${wordColor};background:var(--surface);`;
            return `<input type="text" maxlength="1" class="${cls}" data-qid="${q.id}" data-cidx="${idx}" value="${escapeHtml(val)}" style="${style}" ${isHint || checked ? 'readonly tabindex="-1"' : ''} aria-label="Ô chữ ${idx + 1}" />`;
          }).join('')}
        </div>
        <div style="font-size:12px;color:var(--on-surface-muted);">
          Nhập trực tiếp từng chữ cái/chữ số vào các ô trống (các ô tô màu sẵn là gợi ý).
        </div>
      `;
    } else if (q.type === 'sequence') {
      const optColors = ['var(--opt-a)', 'var(--opt-b)', 'var(--opt-c)', 'var(--opt-d)'];
      bodyHtml = `
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${ans.map((itemIdx, pos) => {
            const c = optColors[pos % optColors.length];
            return `
              <div class="seq-item" style="border-left:5px solid ${c};${checked ? (itemIdx === pos ? 'border-color:var(--emerald);background:rgba(0,196,125,0.12);' : 'border-color:var(--wrong);background:rgba(225,45,72,0.1);') : ''}">
                <span style="display:flex;align-items:center;gap:8px;">
                  <span class="mono" style="width:24px;height:24px;border-radius:7px;background:${c};color:#FFFFFF;font-weight:800;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${pos + 1}</span>
                  <span>${escapeHtml(q.items[itemIdx])}</span>
                </span>
                <div class="seq-controls">
                  <button type="button" class="seq-btn eq-seq-up" data-qid="${q.id}" data-pos="${pos}" ${checked || pos === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="seq-btn eq-seq-down" data-qid="${q.id}" data-pos="${pos}" ${checked || pos === ans.length - 1 ? 'disabled' : ''}>↓</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'matching') {
      const optColors = ['var(--opt-a)', 'var(--opt-b)', 'var(--opt-c)', 'var(--opt-d)'];
      const rightOptions = Array.isArray(q.shuffledRights) ? q.shuffledRights : q.pairs.map((p) => p.right);
      bodyHtml = `
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${q.pairs.map((p, idx) => {
            const c = optColors[idx % optColors.length];
            const cur = ans[idx] || '';
            const ok = checked && cur === p.right;
            return `
              <div class="match-row" style="border-left:5px solid ${c};${checked ? (ok ? 'border:1.5px solid var(--emerald);background:rgba(0,196,125,0.12);' : 'border:1.5px solid var(--wrong);background:rgba(225,45,72,0.1);') : ''}">
                <div style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px;">
                  <span class="mono" style="width:24px;height:24px;border-radius:7px;background:${c};color:#FFFFFF;font-weight:800;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${idx + 1}</span>
                  <span>${escapeHtml(p.left)}</span>
                </div>
                <select class="input-box eq-match-sel" data-qid="${q.id}" data-idx="${idx}" style="min-height:38px;padding:6px 10px;font-size:12.5px;border-color:${c};" ${checked ? 'disabled' : ''}>
                  <option value="">-- Chọn nội dung tương ứng --</option>
                  ${rightOptions.map((ro) => `<option value="${escapeHtml(ro)}" ${cur === ro ? 'selected' : ''}>${escapeHtml(ro)}</option>`).join('')}
                </select>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'fill_blanks') {
      const optColors = ['var(--opt-a)', 'var(--opt-b)', 'var(--opt-c)', 'var(--opt-d)'];
      const parts = q.template.split(/\{\{(\d+)\}\}/g);
      let html = '';
      for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 0) html += escapeHtml(parts[i]);
        else {
          const bIdx = Number(parts[i]);
          const c = optColors[bIdx % optColors.length];
          const val = ans[bIdx] || '';
          const ok = checked && String(val).trim().toLowerCase() === q.answers[bIdx].toLowerCase();
          const borderColor = checked ? (ok ? 'var(--emerald)' : 'var(--wrong)') : c;
          html += `<input type="text" class="inline-blank-input eq-fb-input" data-qid="${q.id}" data-bidx="${bIdx}" placeholder="(${bIdx + 1})..." value="${escapeHtml(val)}" style="border:2px solid ${borderColor};border-left:5px solid ${borderColor};" ${checked ? 'disabled' : ''} />`;
        }
      }
      bodyHtml = `<div class="cloze-paragraph">${html}</div>`;
    } else if (q.type === 'drag_words') {
      const optColors = ['var(--opt-a)', 'var(--opt-b)', 'var(--opt-c)', 'var(--opt-d)', 'var(--indigo-mid)'];
      const parts = q.template.split(/\{\{(\d+)\}\}/g);
      let html = '';
      for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 0) html += escapeHtml(parts[i]);
        else {
          const bIdx = Number(parts[i]);
          const c = optColors[bIdx % optColors.length];
          const chosen = ans[bIdx] || '';
          let cls = 'cloze-blank';
          let blankStyle = `border-color:${c};color:${c};background:rgba(46,20,112,0.06);`;
          if (checked) {
            const isOk = chosen === q.answers[bIdx];
            cls += isOk ? ' correct' : ' wrong';
            blankStyle = '';
          } else if (chosen) {
            blankStyle = `border-style:solid;border-color:${c};background:${c};color:#FFFFFF;`;
          }
          html += `<button type="button" class="${cls} eq-dw-blank" data-qid="${q.id}" data-bidx="${bIdx}" style="${blankStyle}" ${checked ? 'disabled' : ''}>${escapeHtml(chosen || `(${bIdx + 1}) Thả/chọn từ`)}</button>`;
        }
      }
      const used = new Set((ans || []).filter(Boolean));
      bodyHtml = `
        <div class="cloze-paragraph">${html}</div>
        <div style="font-size:12px;color:var(--on-surface-muted);">Kéo từ bên dưới thả vào ô trống hoặc chạm để điền tuần tự:</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${q.wordBank.map((w, wIdx) => {
            const c = optColors[wIdx % optColors.length];
            const isUsed = used.has(w);
            const chipStyle = isUsed
              ? `opacity:0.42;border-color:${c};color:${c};background:var(--surface);`
              : `background:${c};border-color:${c};color:#FFFFFF;box-shadow:0 3px 0 rgba(0,0,0,0.18);`;
            return `<button type="button" draggable="${checked ? 'false' : 'true'}" class="chip eq-dw-word ${isUsed ? 'selected' : ''}" data-qid="${q.id}" data-word="${escapeHtml(w)}" style="${chipStyle}" ${checked ? 'disabled' : ''}>${escapeHtml(w)}</button>`;
          }).join('')}
        </div>
      `;
    }

    return `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="pill" style="background:var(--primary-container);color:var(--primary);font-size:11.5px;">${escapeHtml(q.typeLabel)}</span>
          ${alreadyPassed ? `<span class="pill" style="background:rgba(0,196,125,0.16);color:var(--emerald-dark);font-size:11.5px;">Đã đạt ✓</span>` : ''}
        </div>
        <div class="question-prompt">${escapeHtml(q.prompt)}</div>
        ${bodyHtml}
        ${!checked && q.type !== 'multiple_choice' ? `
          <div style="display:flex;gap:8px;margin-top:4px;">
            <button type="button" class="btn btn-primary eq-check-btn" data-qid="${q.id}" style="flex:1;">Kiểm tra đáp án</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function formatEssayBulletHtml(bullet) {
    const raw = String(bullet || '');
    const isPlus = raw.startsWith('+ ');
    const escaped = escapeHtml(raw)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/_(.+?)_/g, '<em>$1</em>');
    if (isPlus) {
      return `<div style="padding-left:14px;font-size:13px;line-height:1.55;">${escaped}</div>`;
    }
    return `<div style="font-size:13px;line-height:1.55;">${escaped}</div>`;
  }

  function renderEssayOutlineMode(ep) {
    const masteredCount = ep.masteredTopics.length;
    const totalTopics = ESSAY_TOPICS.length;
    const overallPct = totalTopics > 0 ? Math.round((masteredCount * 100) / totalTopics) : 0;

    return `
      ${ESSAY_NOTICE ? `
        <div class="card featured-info-card" style="display:flex;flex-direction:column;gap:12px;">
          <div style="text-align:center;">
            <div class="h-title" style="font-size:15px;color:var(--primary);">${escapeHtml(ESSAY_NOTICE.title || '')}</div>
            <div style="font-size:12.5px;font-weight:700;color:var(--crimson);margin-top:2px;">${escapeHtml(ESSAY_NOTICE.subtitle || '')}</div>
            ${ESSAY_NOTICE.lecturer ? `<div style="font-size:12.5px;font-weight:700;color:var(--on-surface);margin-top:4px;">${escapeHtml(ESSAY_NOTICE.lecturer)}</div>` : ''}
            ${ESSAY_NOTICE.department ? `<div style="font-size:12px;color:var(--on-surface-muted);margin-top:2px;">${escapeHtml(ESSAY_NOTICE.department)}</div>` : ''}
          </div>
          <div class="featured-inner-card" style="padding:12px 14px;border-radius:12px;display:flex;flex-direction:column;gap:6px;">
            <div style="font-weight:800;font-size:13.5px;color:var(--crimson);">${escapeHtml(ESSAY_NOTICE.noticeTitle || '')}</div>
            ${(ESSAY_NOTICE.noticeItems || []).map((line) => formatEssayBulletHtml(line)).join('')}
          </div>
        </div>
      ` : ''}

      <div class="card" style="display:flex;align-items:center;gap:16px;">
        ${renderMasteryRingSvg(
          overallPct / 100,
          88,
          9,
          overallPct >= 75 ? 'var(--emerald)' : overallPct >= 40 ? 'var(--primary)' : 'var(--gold)',
          `<span class="mono" style="font-size:19px;font-weight:800;">${overallPct}%</span>
           <span style="font-size:10px;color:var(--on-surface-muted);">hoàn thành</span>`
        )}
        <div style="flex:1;min-width:0;">
          <div class="h-title" style="font-size:16px;">Tiến độ hoàn thành</div>
          <div style="font-size:12.5px;color:var(--on-surface-muted);margin-top:4px;line-height:1.45;">
            Đã hoàn thành <strong>${masteredCount}/${totalTopics}</strong> vấn đề trọng tâm (${overallPct}%)
          </div>
        </div>
      </div>

      ${ESSAY_TOPICS.map((t) => {
        const expanded = ui.essayExpandedId === t.id;
        const isMastered = ep.masteredTopics.includes(t.id);
        const topicPct = isMastered ? 100 : 0;

        return `
          <div class="card" style="display:flex;flex-direction:column;gap:10px;border-color:${isMastered ? 'rgba(0,196,125,0.55)' : 'var(--outline)'};">
            <div class="essay-topic-header" data-topic-id="${t.id}" style="display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;">
              <div style="flex:1;min-width:0;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                  <span class="pill" style="background:var(--primary-container);color:var(--primary);font-size:11px;">${escapeHtml(t.chapter)}</span>
                  ${isMastered ? `<span class="pill" style="background:rgba(0,196,125,0.16);color:var(--emerald-dark);font-size:11px;">Đã hoàn thành</span>` : ''}
                </div>
                <div class="h-title" style="font-size:15.5px;line-height:1.4;">${escapeHtml(t.title)}</div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                ${renderMasteryRingSvg(
                  topicPct / 100,
                  48,
                  5,
                  isMastered ? 'var(--emerald)' : 'var(--primary)',
                  `<span class="mono" style="font-size:11px;font-weight:800;">${topicPct}%</span>`
                )}
                <span class="pill" style="background:var(--surface-variant);color:var(--on-surface-muted);">${expanded ? '▲' : '▼'}</span>
              </div>
            </div>

            ${expanded ? `
              <div style="border-top:1px solid rgba(185,166,219,0.28);padding-top:12px;display:flex;flex-direction:column;gap:12px;">
                ${t.ref ? `
                  <div style="font-size:12.5px;font-weight:700;color:var(--primary);padding:8px 12px;border-radius:10px;background:rgba(46,20,112,0.06);">
                    ${escapeHtml(t.ref)}
                  </div>
                ` : ''}
                ${t.sections.map((sec) => `
                  <div style="padding:10px 12px;border-radius:12px;background:var(--surface-variant);display:flex;flex-direction:column;gap:6px;">
                    <div style="font-weight:800;font-size:13.5px;color:var(--primary);">${escapeHtml(sec.heading)}</div>
                    ${sec.bullets.map((b) => formatEssayBulletHtml(b)).join('')}
                  </div>
                `).join('')}
                <button class="btn ${isMastered ? 'btn-outline' : 'btn-primary'} essay-toggle-master-btn" data-topic-id="${t.id}" style="width:100%;">
                  ${isMastered ? 'Bỏ đánh dấu đã hoàn thành' : 'Đánh dấu đã hoàn thành vấn đề này'}
                </button>
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    `;
  }

  let essayAutoNextHandle = null;

  function clearEssayAutoNextTimer() {
    clearInterval(essayAutoNextHandle);
    essayAutoNextHandle = null;
    if (ui.essayArena) ui.essayArena.autoNextSeconds = 0;
  }

  function startEssayAutoNextIfNeeded() {
    clearEssayAutoNextTimer();
    const ea = ui.essayArena;
    if (!ea || ea.isFinished || !store.settings.autoNextEnabled) return;
    const q = ea.questions[ea.currentIndex];
    if (!q || !ui.essayQuizChecked[q.id]) return;
    ea.autoNextSeconds = 5;
    essayAutoNextHandle = setInterval(() => {
      const cur = ui.essayArena;
      if (!cur || cur.isFinished || !store.settings.autoNextEnabled) {
        clearEssayAutoNextTimer();
        return;
      }
      cur.autoNextSeconds -= 1;
      if (cur.autoNextSeconds <= 0) {
        clearEssayAutoNextTimer();
        advanceEssayArenaQuestion();
      } else {
        const pill = document.getElementById('btn-ea-autonext');
        if (pill) pill.innerHTML = renderAutoNextIconHtml(cur.autoNextSeconds);
        const nextBtn = document.getElementById('btn-ea-next');
        if (nextBtn) nextBtn.innerHTML = `Tiếp tục (${cur.autoNextSeconds}s) ${svgIcon('arrowRight', 18)}`;
      }
    }, 1000);
  }

  function advanceEssayArenaQuestion() {
    clearEssayAutoNextTimer();
    const ea = ui.essayArena;
    if (!ea) return;
    if (ea.currentIndex + 1 < ea.questions.length) {
      ea.currentIndex += 1;
      ea.questionStartedAt = Date.now();
      ea.showExplanationSheet = false;
      render();
    } else {
      finishEssayArena();
    }
  }

  function finishEssayArena() {
    clearEssayAutoNextTimer();
    const ea = ui.essayArena;
    if (!ea || ea.isFinished) return;
    ea.isFinished = true;
    ea.sessionDurationSeconds = Math.max(1, Math.floor((Date.now() - ea.sessionStartMillis) / 1000));
    const correctCount = ea.records.filter((r) => r.isCorrect).length;
    ea.correctCount = correctCount;
    store.essayProgress.topicSessions = store.essayProgress.topicSessions || {};
    store.essayProgress.topicSessions[ea.topicId] = {
      topicId: ea.topicId,
      topicTitle: ea.topicTitle,
      records: ea.records,
      correctCount,
      total: ea.questions.length,
      maxStreak: ea.maxStreak,
      sessionDurationSeconds: ea.sessionDurationSeconds
    };
    store.sessions.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      isEssaySession: true,
      modeName: `Tự luận • Câu ${ea.topicId}`,
      topicId: ea.topicId,
      totalQuestions: ea.questions.length,
      correctAnswers: correctCount,
      score: correctCount * 100,
      maxStreak: ea.maxStreak,
      durationSeconds: ea.sessionDurationSeconds,
      completedAt: Date.now(),
      records: ea.records.map((r) => ({
        essayQuestion: r.question,
        userAnswer: r.userAnswer,
        isCorrect: r.isCorrect,
        timeSpentSeconds: r.timeSpentSeconds || 1
      }))
    });
    if (store.sessions.length > 50) store.sessions.length = 50;
    saveStore();
    sound.updateBgm();
    sound.playSfx('celebration');
    render();
    launchFireworks();
  }

  function prepareShuffledEssayQuestion(q) {
    const clone = { ...q };
    if (q.type === 'multiple_choice' && Array.isArray(q.options)) {
      const tagged = q.options.map((text, idx) => ({ text, isCorr: idx === q.correctIndex }));
      const shuffled = shuffleArray(tagged);
      clone.options = shuffled.map((x) => x.text);
      clone.correctIndex = shuffled.findIndex((x) => x.isCorr);
    } else if (q.type === 'multiple_response' && Array.isArray(q.options)) {
      const corrSet = new Set(q.correctIndices || []);
      const tagged = q.options.map((text, idx) => ({ text, isCorr: corrSet.has(idx) }));
      const shuffled = shuffleArray(tagged);
      clone.options = shuffled.map((x) => x.text);
      clone.correctIndices = shuffled.map((x, idx) => (x.isCorr ? idx : -1)).filter((x) => x >= 0);
    } else if (q.type === 'matching' && Array.isArray(q.pairs)) {
      clone.shuffledRights = shuffleArray(q.pairs.map((p) => p.right));
    } else if (q.type === 'drag_words' && Array.isArray(q.wordBank)) {
      clone.wordBank = shuffleArray(q.wordBank);
    }
    return clone;
  }

  function startEssayUnlockArena(topicId, isReviewOnly = false) {
    clearEssayAutoNextTimer();
    const topic = ESSAY_TOPICS.find((t) => t.id === topicId);
    const pool = ESSAY_QUIZ.filter((q) => q.topicId === topicId);
    if (!topic || !pool.length) return;

    if (isReviewOnly) {
      const saved = store.essayProgress.topicSessions?.[topicId];
      if (saved && Array.isArray(saved.records) && saved.records.length) {
        ui.essayArena = {
          topicId,
          topicTitle: topic.title,
          questions: saved.records.map((r) => r.question),
          currentIndex: saved.records.length - 1,
          records: saved.records,
          correctCount: saved.correctCount,
          maxStreak: saved.maxStreak || 0,
          streak: 0,
          sessionDurationSeconds: saved.sessionDurationSeconds || 1,
          isFinished: true,
          summaryFilter: 'ALL',
          autoNextSeconds: 0
        };
        ui.route = 'essayArena';
        sound.updateBgm();
        render();
        return;
      }
    }

    const prevIds = new Set(store.essayProgress.lastAskedIds?.[topicId] || []);
    const freshPool = shuffleArray(pool.filter((q) => !prevIds.has(q.id)));
    const repeatPool = shuffleArray(pool.filter((q) => prevIds.has(q.id)));
    const picked = [...freshPool, ...repeatPool].slice(0, 10);
    const qs = shuffleArray(picked).map(prepareShuffledEssayQuestion);

    store.essayProgress.lastAskedIds = store.essayProgress.lastAskedIds || {};
    store.essayProgress.lastAskedIds[topicId] = qs.map((q) => q.id);
    saveStore();

    qs.forEach((q) => {
      delete ui.essayQuizAnswers[q.id];
      ui.essayQuizChecked[q.id] = false;
    });

    ui.essayArena = {
      topicId,
      topicTitle: topic.title,
      questions: qs,
      currentIndex: 0,
      records: [],
      correctCount: 0,
      streak: 0,
      maxStreak: 0,
      showExplanationSheet: false,
      isFinished: false,
      sessionStartMillis: Date.now(),
      questionStartedAt: Date.now(),
      sessionDurationSeconds: 0,
      autoNextSeconds: 0,
      summaryFilter: 'ALL',
      examLeaveCount: 0,
      isExamViolationActive: false,
      examLeaveWarningMessage: null,
      terminatedByLeavingApp: false
    };
    ui.route = 'essayArena';
    sound.updateBgm();
    render();
  }

  function formatEssayUserAnswerText(q, userAnswer) {
    if (q.type === 'multiple_choice') return userAnswer !== null && userAnswer !== undefined ? q.options[userAnswer] : 'Chưa chọn';
    if (q.type === 'multiple_response') return Array.isArray(userAnswer) && userAnswer.length ? userAnswer.map((i) => q.options[i]).join('; ') : 'Chưa chọn';
    if (q.type === 'true_false') return userAnswer === true ? 'Đúng' : userAnswer === false ? 'Sai' : 'Chưa chọn';
    if (q.type === 'crossword_short') return normalizeCrossword(userAnswer || '') || 'Chưa nhập';
    if (q.type === 'matching') return q.pairs.map((p, i) => `${p.left} → ${(userAnswer && userAnswer[i]) || '...'}`).join(' | ');
    if (q.type === 'fill_blanks' || q.type === 'drag_words') return Array.isArray(userAnswer) && userAnswer.length ? userAnswer.map((v, i) => `(${i + 1}) ${v || '...'}`).join(' • ') : 'Chưa điền';
    return '';
  }

  function formatEssayCorrectAnswerText(q) {
    if (q.type === 'multiple_choice') return q.options[q.correctIndex];
    if (q.type === 'multiple_response') return q.correctIndices.map((i) => q.options[i]).join('; ');
    if (q.type === 'true_false') return q.correctBool ? 'Đúng' : 'Sai';
    if (q.type === 'crossword_short') return q.answer;
    if (q.type === 'matching') return q.pairs.map((p) => `${p.left} → ${p.right}`).join(' | ');
    if (q.type === 'fill_blanks' || q.type === 'drag_words') return q.answers.map((v, i) => `(${i + 1}) ${v}`).join(' • ');
    return '';
  }

  function renderEssayArenaReviewCard(rec, idx) {
    const q = rec.question;
    const labels = ['A', 'B', 'C', 'D'];
    const optColors = ['var(--opt-a)', 'var(--opt-b)', 'var(--opt-c)', 'var(--opt-d)'];

    let detailHtml = '';
    if (q.type === 'multiple_choice') {
      detailHtml = `
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${q.options.map((opt, oIdx) => {
            const optColor = optColors[oIdx] || 'var(--primary)';
            const isCorr = oIdx === q.correctIndex;
            const isSel = rec.userAnswer === oIdx;
            let bg = 'var(--surface-variant)';
            let border = '1.5px solid transparent';
            let badge = '';
            let badgeBg = '';
            let badgeColor = '';
            if (isCorr) {
              bg = 'rgba(0,196,125,0.14)';
              border = '1.5px solid var(--emerald)';
              badge = isSel ? 'Bạn chọn • Đúng' : 'Đáp án đúng';
              badgeBg = 'rgba(0,196,125,0.2)';
              badgeColor = 'var(--emerald-dark)';
            } else if (isSel) {
              bg = 'rgba(225,45,72,0.12)';
              border = '1.5px solid var(--wrong)';
              badge = 'Bạn chọn (Sai)';
              badgeBg = 'rgba(225,45,72,0.18)';
              badgeColor = 'var(--wrong)';
            }
            return `
              <div style="padding:8px 10px;border-radius:10px;display:flex;align-items:center;gap:8px;background:${bg};border:${border};border-left:4px solid ${optColor};">
                <span class="mono" style="width:24px;height:24px;border-radius:7px;background:${optColor};color:#FFFFFF;font-weight:800;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${labels[oIdx]}</span>
                <span style="flex:1;font-size:13px;font-weight:${isCorr || isSel ? '700' : '500'};">${escapeHtml(opt)}</span>
                ${badge ? `<span class="pill" style="font-size:10.5px;padding:2px 8px;background:${badgeBg};color:${badgeColor};">${badge}</span>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'multiple_response') {
      const mrColors = ['var(--opt-a)', 'var(--opt-b)', 'var(--opt-c)', 'var(--opt-d)', 'var(--indigo-mid)'];
      const mrLabels = ['A', 'B', 'C', 'D', 'E'];
      const userSet = new Set(Array.isArray(rec.userAnswer) ? rec.userAnswer : []);
      const corrSet = new Set(q.correctIndices || []);
      detailHtml = `
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${q.options.map((opt, oIdx) => {
            const c = mrColors[oIdx % mrColors.length];
            const isCorr = corrSet.has(oIdx);
            const isSel = userSet.has(oIdx);
            let bg = 'var(--surface-variant)';
            let border = '1.5px solid transparent';
            let badge = '';
            let badgeBg = '';
            let badgeColor = '';
            if (isCorr && isSel) {
              bg = 'rgba(0,196,125,0.14)';
              border = '1.5px solid var(--emerald)';
              badge = 'Bạn chọn • Đúng';
              badgeBg = 'rgba(0,196,125,0.2)';
              badgeColor = 'var(--emerald-dark)';
            } else if (isCorr) {
              bg = 'rgba(0,196,125,0.10)';
              border = '1.5px dashed var(--emerald)';
              badge = 'Đáp án đúng (Thiếu)';
              badgeBg = 'rgba(0,196,125,0.18)';
              badgeColor = 'var(--emerald-dark)';
            } else if (isSel) {
              bg = 'rgba(225,45,72,0.12)';
              border = '1.5px solid var(--wrong)';
              badge = 'Bạn chọn (Sai)';
              badgeBg = 'rgba(225,45,72,0.18)';
              badgeColor = 'var(--wrong)';
            }
            return `
              <div style="padding:8px 10px;border-radius:10px;display:flex;align-items:center;gap:8px;background:${bg};border:${border};border-left:4px solid ${c};">
                <span class="mono" style="width:24px;height:24px;border-radius:7px;background:${c};color:#FFFFFF;font-weight:800;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${mrLabels[oIdx] || oIdx + 1}</span>
                <span style="flex:1;font-size:13px;font-weight:${isCorr || isSel ? '700' : '500'};">${escapeHtml(opt)}</span>
                ${badge ? `<span class="pill" style="font-size:10.5px;padding:2px 8px;background:${badgeBg};color:${badgeColor};">${badge}</span>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'true_false') {
      const tfRows = [
        { val: true, label: 'Đúng', badge: 'Đ', color: 'var(--opt-a)' },
        { val: false, label: 'Sai', badge: 'S', color: 'var(--opt-d)' }
      ];
      detailHtml = `
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${tfRows.map((it) => {
            const isCorr = it.val === q.correctBool;
            const isSel = rec.userAnswer === it.val;
            let bg = 'var(--surface-variant)';
            let border = '1.5px solid transparent';
            let badge = '';
            let badgeBg = '';
            let badgeColor = '';
            if (isCorr) {
              bg = 'rgba(0,196,125,0.14)';
              border = '1.5px solid var(--emerald)';
              badge = isSel ? 'Bạn chọn • Đúng' : 'Đáp án đúng';
              badgeBg = 'rgba(0,196,125,0.2)';
              badgeColor = 'var(--emerald-dark)';
            } else if (isSel) {
              bg = 'rgba(225,45,72,0.12)';
              border = '1.5px solid var(--wrong)';
              badge = 'Bạn chọn (Sai)';
              badgeBg = 'rgba(225,45,72,0.18)';
              badgeColor = 'var(--wrong)';
            }
            return `
              <div style="padding:8px 10px;border-radius:10px;display:flex;align-items:center;gap:8px;background:${bg};border:${border};border-left:4px solid ${it.color};">
                <span class="mono" style="width:24px;height:24px;border-radius:7px;background:${it.color};color:#FFFFFF;font-weight:800;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${it.badge}</span>
                <span style="flex:1;font-size:13px;font-weight:700;">${it.label}</span>
                ${badge ? `<span class="pill" style="font-size:10.5px;padding:2px 8px;background:${badgeBg};color:${badgeColor};">${badge}</span>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'matching') {
      const uMap = rec.userAnswer || {};
      detailHtml = `
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${q.pairs.map((p, pIdx) => {
            const c = optColors[pIdx % optColors.length];
            const uVal = uMap[pIdx] || 'Chưa chọn';
            const ok = uVal === p.right;
            return `
              <div style="padding:8px 10px;border-radius:10px;background:${ok ? 'rgba(0,196,125,0.12)' : 'rgba(225,45,72,0.10)'};border:1.5px solid ${ok ? 'var(--emerald)' : 'var(--wrong)'};border-left:4px solid ${c};display:flex;flex-direction:column;gap:4px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:700;">
                  <span><span class="mono" style="color:${c};">${pIdx + 1}.</span> ${escapeHtml(p.left)}</span>
                  <span style="font-size:11.5px;color:${ok ? 'var(--emerald-dark)' : 'var(--wrong)'};">${ok ? 'Đúng' : 'Sai'}</span>
                </div>
                <div style="font-size:12.5px;color:${ok ? 'var(--emerald-dark)' : 'var(--wrong)'};">Bạn nối: <strong>${escapeHtml(uVal)}</strong></div>
                ${!ok ? `<div style="font-size:12.5px;color:var(--emerald-dark);">Đáp án đúng: <strong>${escapeHtml(p.right)}</strong></div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'fill_blanks' || q.type === 'drag_words') {
      const uArr = Array.isArray(rec.userAnswer) ? rec.userAnswer : [];
      const parts = q.template.split(/\{\{(\d+)\}\}/g);
      let paraHtml = '';
      for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 0) paraHtml += escapeHtml(parts[i]);
        else {
          const bIdx = Number(parts[i]);
          const uVal = String(uArr[bIdx] || '').trim();
          const exp = q.answers[bIdx];
          const ok = uVal.toLowerCase() === exp.toLowerCase();
          paraHtml += `<span style="display:inline-block;padding:2px 8px;margin:2px;border-radius:7px;font-weight:700;font-size:13px;background:${ok ? 'rgba(0,196,125,0.16)' : 'rgba(225,45,72,0.14)'};border:1.5px solid ${ok ? 'var(--emerald)' : 'var(--wrong)'};color:${ok ? 'var(--emerald-dark)' : 'var(--wrong)'};">${escapeHtml(uVal || '(trống)')}${!ok ? ` → ${escapeHtml(exp)}` : ''}</span>`;
        }
      }
      detailHtml = `<div style="font-size:13.5px;line-height:1.7;padding:8px 10px;border-radius:10px;background:var(--surface-variant);">${paraHtml}</div>`;
    } else if (q.type === 'crossword_short') {
      const uStr = normalizeCrossword(rec.userAnswer || '');
      const targetChars = Array.from(q.answer);
      const uChars = Array.from(uStr);
      detailHtml = `
        <div class="cw-grid" style="margin:2px 0;">
          ${targetChars.map((ch, cIdx) => {
            if (ch === ' ') return `<span class="cw-cell space"></span>`;
            const typed = uChars[cIdx] || '';
            const ok = typed && (typed === ch || stripVietnameseAccents(typed) === stripVietnameseAccents(ch));
            return `<span class="cw-cell" style="background:${ok ? 'rgba(0,196,125,0.16)' : 'rgba(225,45,72,0.14)'};border-color:${ok ? 'var(--emerald)' : 'var(--wrong)'};color:${ok ? 'var(--emerald-dark)' : 'var(--wrong)'};">${escapeHtml(typed || '_')}</span>`;
          }).join('')}
        </div>
        ${!rec.isCorrect ? `<div style="font-size:13px;font-weight:700;color:var(--emerald-dark);">Đáp án đúng: ${escapeHtml(q.answer)}</div>` : ''}
      `;
    } else {
      detailHtml = `
        ${!rec.isCorrect ? `<div style="font-size:13px;color:var(--wrong);"><strong>Bạn trả lời:</strong> ${escapeHtml(formatEssayUserAnswerText(q, rec.userAnswer))}</div>` : ''}
        <div style="font-size:13px;font-weight:600;color:var(--emerald-dark);"><strong>Đáp án đúng:</strong> ${escapeHtml(formatEssayCorrectAnswerText(q))}</div>
      `;
    }

    return `
      <div class="card" style="border-color:${rec.isCorrect ? 'rgba(0,196,125,0.55)' : 'rgba(225,45,72,0.55)'};display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;font-weight:700;">
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="color:var(--primary);">Câu ${idx + 1} • ${escapeHtml(q.typeLabel)}</span>
            <span class="pill mono" style="background:var(--surface-variant);color:var(--on-surface-muted);font-size:11px;">Thời gian: ${rec.timeSpentSeconds || 1}s</span>
          </div>
          <span style="color:${rec.isCorrect ? 'var(--emerald-dark)' : 'var(--wrong)'};">${rec.isCorrect ? 'Đúng' : 'Sai'}</span>
        </div>
        <div style="font-weight:600;font-size:14.5px;line-height:1.45;">${escapeHtml(q.prompt)}</div>
        ${detailHtml}
        <div style="font-size:12.5px;padding:9px 11px;border-radius:10px;background:var(--surface-variant);line-height:1.45;">
          <span style="font-weight:700;">Giải thích:</span> ${escapeHtml(q.explanation)}
        </div>
      </div>
    `;
  }

  function renderEssayArena() {
    const ea = ui.essayArena;
    if (!ea) return '';
    const ep = store.essayProgress;

    if (ea.isFinished) {
      const total = Math.max(1, ea.records.length);
      const correctCount = ea.records.filter((r) => r.isCorrect).length;
      const accPct = Math.round((correctCount * 100) / total);
      const qs = getTopicQuizStats(ea.topicId, ep);
      const unlocked = qs.pct >= 50 || accPct >= 50;
      const wrongRecords = ea.records.filter((r) => !r.isCorrect);
      const displayed = ea.summaryFilter === 'WRONG' ? wrongRecords : ea.records;

      return `
        <div class="arena-screen">
          ${textbookWavesSvg()}
          <canvas id="fireworks-canvas" class="fireworks-canvas"></canvas>
          <div class="arena-inner" style="padding-top:20px;">
            <div class="card" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px;">
              <span class="pill" style="background:${ea.terminatedByLeavingApp ? 'rgba(225,45,72,0.14)' : unlocked ? 'rgba(0,196,125,0.16)' : 'rgba(217,139,0,0.16)'};color:${ea.terminatedByLeavingApp ? 'var(--wrong)' : unlocked ? 'var(--emerald-dark)' : 'var(--gold-dark)'};">
                ${ea.terminatedByLeavingApp ? 'Dừng bài do rời màn hình 3 lần' : unlocked ? `Đã đạt ${accPct}% (≥ 50%) — Đáp án tự luận đã được mở khóa!` : `Chưa đủ 50% (${accPct}%) để mở khóa`}
              </span>
              <h2 class="h-display" style="font-size:21px;color:var(--primary);line-height:1.35;">${escapeHtml(ea.topicTitle)}</h2>

              ${renderMasteryRingSvg(
                accPct / 100,
                114,
                11,
                accPct >= 70 ? 'var(--emerald)' : accPct >= 50 ? 'var(--gold)' : 'var(--wrong)',
                `<span class="mono" style="font-size:24px;font-weight:800;">${accPct}%</span>
                 <span style="font-size:11px;color:var(--on-surface-muted);">chính xác</span>`
              )}

              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%;">
                <div style="padding:10px;border-radius:14px;background:var(--surface-variant);">
                  <div class="mono" style="font-weight:800;font-size:16px;">${correctCount}/${total}</div>
                  <div style="font-size:11.5px;color:var(--on-surface-muted);">Câu đúng</div>
                </div>
                <div style="padding:10px;border-radius:14px;background:var(--surface-variant);">
                  <div class="mono" style="font-weight:800;font-size:16px;color:var(--flame);">${ea.maxStreak || 0}</div>
                  <div style="font-size:11.5px;color:var(--on-surface-muted);">Chuỗi tối đa</div>
                </div>
                <div style="padding:10px;border-radius:14px;background:var(--surface-variant);">
                  <div class="mono" style="font-weight:800;font-size:16px;">${ea.sessionDurationSeconds || 1}s</div>
                  <div style="font-size:11.5px;color:var(--on-surface-muted);">Thời gian</div>
                </div>
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;width:100%;margin-top:4px;">
                ${unlocked ? `<button class="btn btn-primary" id="btn-ea-view-answer" style="flex:1;">Xem Đáp án Tự luận</button>` : ''}
                <button class="btn ${unlocked ? 'btn-outline' : 'btn-crimson'}" id="btn-ea-retry" style="flex:1;">Làm lại chế độ này</button>
                <button class="btn btn-outline" id="btn-ea-back" style="flex:1;">Về Đề cương</button>
              </div>
            </div>

            <div style="display:flex;gap:8px;">
              <button class="chip ea-sum-filter-chip ${ea.summaryFilter === 'ALL' ? 'selected' : ''}" data-filter="ALL">Tất cả (${ea.records.length})</button>
              ${wrongRecords.length ? `<button class="chip ea-sum-filter-chip ${ea.summaryFilter === 'WRONG' ? 'selected' : ''}" data-filter="WRONG">Câu sai (${wrongRecords.length})</button>` : ''}
            </div>

            ${displayed.map((rec, idx) => renderEssayArenaReviewCard(rec, idx)).join('')}
          </div>
        </div>
      `;
    }

    const q = ea.questions[ea.currentIndex];
    const total = ea.questions.length;
    const progressPct = Math.round(((ea.currentIndex + 1) * 100) / total);
    const checked = !!ui.essayQuizChecked[q.id];
    const isCorrect = checked ? evaluateEssayQuiz(q, ui.essayQuizAnswers[q.id]) : false;
    const soundOn = store.settings.soundEnabled;

    return `
      <div class="arena-screen">
        ${textbookWavesSvg()}
        <div class="arena-inner">
          <div class="arena-hud">
            <button class="icon-btn" id="btn-ea-exit" title="Thoát" style="width:44px;height:44px;">${svgIcon('close', 20)}</button>
            <div class="hud-pill mono">Câu ${ea.currentIndex + 1}/${total}</div>
            <div class="hud-pill" style="color:var(--flame);">
              ${svgIcon('flame', 16)} <span class="mono">${ea.streak}</span>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <button class="autonext-pill ${store.settings.autoNextEnabled ? 'active' : ''}" id="btn-ea-autonext" title="${store.settings.autoNextEnabled ? 'Đang bật tự chuyển câu sau 5s (nhấn để tắt)' : 'Bật tự chuyển câu sau 5s'}">
                ${renderAutoNextIconHtml(checked && ea.autoNextSeconds > 0 ? ea.autoNextSeconds : 5)}
              </button>
              <button class="icon-btn ${soundOn ? 'active' : ''}" id="btn-ea-sound" title="Bật/Tắt âm thanh" style="width:44px;height:44px;">
                ${svgIcon(soundOn ? 'volumeOn' : 'volumeOff', 20)}
              </button>
            </div>
          </div>

          <div class="arena-status-banner exam-lock">
            <span style="display:inline-flex;align-items:center;gap:6px;">${svgIcon('lock', 15)} Chống gian lận • Không rời màn hình</span>
            <span class="mono">Thoát: ${ea.examLeaveCount || 0}/3</span>
          </div>

          <div class="progress-track" style="height:8px;">
            <div class="progress-fill" style="width:${progressPct}%;background:var(--primary);"></div>
          </div>

          <div class="question-stage-card" style="gap:16px;">
            <div style="display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding-bottom:14px;margin-bottom:2px;border-bottom:1px solid rgba(185,166,219,0.28);">
              <span class="pill mono" style="background:var(--primary-container);color:var(--primary);">Mở khóa Câu ${ea.topicId}</span>
              <div style="font-size:14px;font-weight:700;color:var(--on-surface);line-height:1.45;">${escapeHtml(ea.topicTitle)}</div>
            </div>

            ${renderSingleEssayQuizCardHtml(q, ep)}

            ${checked ? `
              <div style="display:flex;flex-direction:column;gap:10px;margin-top:4px;">
                ${ea.showExplanationSheet ? `
                  <div class="explanation-sheet">
                    <div style="font-weight:800;font-size:14px;color:${isCorrect ? 'var(--emerald-dark)' : 'var(--wrong)'};">
                      ${isCorrect ? 'Chính xác!' : 'Chưa chính xác'} — Giải thích chuẩn giáo trình
                    </div>
                    <div style="font-size:13.5px;line-height:1.5;color:var(--on-surface);">
                      ${escapeHtml(q.explanation)}
                    </div>
                  </div>
                ` : ''}

                <div style="display:flex;gap:10px;">
                  <button class="btn btn-outline" id="btn-ea-toggle-explain" style="background:var(--surface);">
                    ${ea.showExplanationSheet ? 'Ẩn giải thích' : 'Xem giải thích'}
                  </button>
                  <button class="btn btn-primary" id="btn-ea-next" style="flex:1;">
                    Tiếp tục ${store.settings.autoNextEnabled && ea.autoNextSeconds > 0 ? `(${ea.autoNextSeconds}s)` : ''} ${svgIcon('arrowRight', 18)}
                  </button>
                </div>
              </div>
            ` : ''}
          </div>
        </div>

        ${ea.examLeaveWarningMessage ? `
          <div class="modal-backdrop">
            <div class="modal-card">
              <div class="h-title" style="font-size:19px;color:var(--wrong);">Cảnh báo rời màn hình</div>
              <p style="margin:0;font-size:14px;line-height:1.5;">${escapeHtml(ea.examLeaveWarningMessage)}</p>
              <button class="btn btn-crimson" id="btn-ea-dismiss-warn" style="width:100%;">Tôi đã hiểu, tiếp tục làm bài</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderEssayFlashcardMode(ep) {
    const cards = getFilteredEssayFlashcards();
    const safeIdx = cards.length ? Math.max(0, Math.min(ui.essayFlashIdx, cards.length - 1)) : 0;
    const card = cards[safeIdx];
    const isRemembered = card ? ep.rememberedCards.includes(card.id) : false;

    return `
      <div class="chips-scroll">
        <button class="chip essay-fc-topic-chip ${ui.essayFlashTopicId === 0 ? 'selected' : ''}" data-topic="0">Tất cả (${ESSAY_FLASHCARDS.length})</button>
        ${ESSAY_TOPICS.map((t) => `
          <button class="chip essay-fc-topic-chip ${ui.essayFlashTopicId === t.id ? 'selected' : ''}" data-topic="${t.id}">
            Vấn đề ${t.id}
          </button>
        `).join('')}
      </div>

      ${card ? `
        <div class="card" style="display:flex;align-items:center;gap:14px;">
          ${(() => {
            const remCount = ep.rememberedCards.length;
            const totalFc = ESSAY_FLASHCARDS.length;
            const remPct = totalFc > 0 ? Math.round((remCount * 100) / totalFc) : 0;
            const cardPct = cards.length > 0 ? Math.round(((safeIdx + 1) * 100) / cards.length) : 0;
            return `
              ${renderMasteryRingSvg(
                remPct / 100,
                64,
                7,
                remPct >= 75 ? 'var(--emerald)' : remPct > 0 ? 'var(--primary)' : 'var(--gold)',
                `<span class="mono" style="font-size:14px;font-weight:800;">${remPct}%</span>`
              )}
              <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;">
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;">
                  <span style="font-weight:700;color:var(--emerald-dark);">Đã nhớ: <span class="mono">${remCount}/${totalFc}</span> thẻ</span>
                  <span class="mono" style="font-weight:700;color:var(--primary);">Thẻ ${safeIdx + 1}/${cards.length} (Vấn đề ${card.topicId})</span>
                </div>
                <div class="progress-track" style="height:8px;">
                  <div class="progress-fill" style="width:${cardPct}%;background:var(--primary);"></div>
                </div>
              </div>
            `;
          })()}
        </div>

        <div class="essay-flashcard ${ui.essayFlashFlipped ? 'flipped' : ''}" id="essay-flashcard-box" key="${card.id}-${ui.essayFlashFlipped ? 'b' : 'f'}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="pill" style="background:${ui.essayFlashFlipped ? 'rgba(217,139,0,0.18)' : 'var(--primary-container)'};color:${ui.essayFlashFlipped ? 'var(--gold-dark)' : 'var(--primary)'};">
              ${ui.essayFlashFlipped ? 'Đáp án' : 'Câu hỏi gợi nhớ'}
            </span>
            ${isRemembered ? `<span class="pill" style="background:rgba(0,196,125,0.16);color:var(--emerald-dark);">Đã nhớ</span>` : ''}
          </div>
          <div class="essay-flashcard-text" style="font-size:16px;font-weight:${ui.essayFlashFlipped ? '600' : '700'};">
            ${escapeHtml(ui.essayFlashFlipped ? card.back : card.front)}
          </div>
          <div style="font-size:12px;color:var(--on-surface-muted);text-align:center;">
            Chạm vào thẻ để ${ui.essayFlashFlipped ? 'đóng về câu hỏi' : 'mở xem đáp án chuẩn'}
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
          <button class="btn btn-outline" id="btn-fc-prev">← Thẻ trước</button>
          <button class="btn btn-outline" id="btn-fc-next">Thẻ tiếp →</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
          <button class="btn ${isRemembered ? 'btn-outline' : 'btn-primary'}" id="btn-fc-toggle-remember" data-card-id="${card.id}">
            ${isRemembered ? 'Đánh dấu chưa nhớ' : 'Đã thuộc thẻ này'}
          </button>
          <button class="btn btn-crimson" id="btn-fc-random">Rút thẻ ngẫu nhiên</button>
        </div>
      ` : ''}
    `;
  }

  function getFilteredEssayQuiz() {
    if (ui.essayQuizTypeFilter === 'ALL') return ESSAY_QUIZ;
    return ESSAY_QUIZ.filter((q) => q.type === ui.essayQuizTypeFilter);
  }

  function initEssayQuizDefaultAnswer(q) {
    if (ui.essayQuizAnswers[q.id] !== undefined) return ui.essayQuizAnswers[q.id];
    if (q.type === 'multiple_response') return [];
    if (q.type === 'sequence') {
      const idxs = q.items.map((_, i) => i);
      return idxs.length > 1 ? [...idxs.slice(1), idxs[0]] : idxs;
    }
    if (q.type === 'matching') return {};
    if (q.type === 'fill_blanks' || q.type === 'select_lists' || q.type === 'drag_words') return [];
    if (q.type === 'likert') return {};
    return null;
  }

  function evaluateEssayQuiz(q, ans) {
    if (q.type === 'multiple_choice') return ans === q.correctIndex;
    if (q.type === 'multiple_response') {
      const a = Array.isArray(ans) ? [...ans].sort((x, y) => x - y) : [];
      const b = [...q.correctIndices].sort((x, y) => x - y);
      return a.length === b.length && a.every((v, i) => v === b[i]);
    }
    if (q.type === 'true_false') return ans === q.correctBool;
    if (q.type === 'crossword_short') {
      const a = normalizeCrossword(ans);
      const b = normalizeCrossword(q.answer);
      return a === b || stripVietnameseAccents(a) === stripVietnameseAccents(b);
    }
    if (q.type === 'short_answer') {
      const norm = String(ans || '').trim().toLowerCase();
      return q.acceptedAnswers.some((x) => x.toLowerCase() === norm);
    }
    if (q.type === 'numeric') return Number(ans) === q.correctNumber;
    if (q.type === 'sequence') {
      return Array.isArray(ans) && ans.length === q.items.length && ans.every((v, i) => v === i);
    }
    if (q.type === 'matching') {
      return q.pairs.every((p, i) => ans && ans[i] === p.right);
    }
    if (q.type === 'fill_blanks' || q.type === 'select_lists' || q.type === 'drag_words') {
      return q.answers.every((expected, i) => String((ans && ans[i]) || '').trim().toLowerCase() === expected.toLowerCase());
    }
    if (q.type === 'likert') return true;
    return false;
  }

  function renderEssayMultiQuizMode(ep) {
    const typeChips = [
      { id: 'ALL', label: `Tất cả (${ESSAY_QUIZ.length})` },
      { id: 'multiple_choice', label: 'Trắc nghiệm' },
      { id: 'multiple_response', label: 'Nhiều đáp án' },
      { id: 'true_false', label: 'Đúng / Sai' },
      { id: 'short_answer', label: 'Trả lời ngắn' },
      { id: 'numeric', label: 'Nhập số' },
      { id: 'sequence', label: 'Sắp xếp' },
      { id: 'matching', label: 'Nối cặp' },
      { id: 'fill_blanks', label: 'Điền chỗ trống' },
      { id: 'select_lists', label: 'Chọn danh sách' },
      { id: 'drag_words', label: 'Kéo thả từ' },
      { id: 'likert', label: 'Thang đo Likert' }
    ];

    const list = getFilteredEssayQuiz();
    const safeIdx = list.length ? Math.max(0, Math.min(ui.essayQuizIdx, list.length - 1)) : 0;
    const q = list[safeIdx];
    if (!q) return '';

    const ans = initEssayQuizDefaultAnswer(q);
    ui.essayQuizAnswers[q.id] = ans;
    const checked = !!ui.essayQuizChecked[q.id];
    const isCorrect = checked ? evaluateEssayQuiz(q, ans) : false;
    const isCompleted = ep.completedCloze.includes(q.id);

    let bodyHtml = '';
    if (q.type === 'multiple_choice') {
      bodyHtml = q.options.map((opt, idx) => {
        const sel = ans === idx;
        const corr = checked && idx === q.correctIndex;
        const wrongSel = checked && sel && idx !== q.correctIndex;
        return `
          <button type="button" class="chip eq-mc-btn ${sel ? 'selected' : ''}" data-idx="${idx}" style="justify-content:flex-start;text-align:left;width:100%;padding:12px;border-radius:12px;white-space:normal;${corr ? 'border-color:var(--emerald);background:rgba(0,196,125,0.16);color:var(--emerald-dark);' : wrongSel ? 'border-color:var(--wrong);background:rgba(225,45,72,0.14);color:var(--wrong);' : ''}">
            <span class="mono" style="font-weight:800;margin-right:8px;">${['A', 'B', 'C', 'D'][idx]}.</span> ${escapeHtml(opt)}
          </button>
        `;
      }).join('');
    } else if (q.type === 'multiple_response') {
      bodyHtml = q.options.map((opt, idx) => {
        const sel = Array.isArray(ans) && ans.includes(idx);
        const corr = checked && q.correctIndices.includes(idx);
        return `
          <label class="rubric-item" style="${corr ? 'border:1.5px solid var(--emerald);background:rgba(0,196,125,0.12);' : ''}">
            <input type="checkbox" class="eq-mr-chk" data-idx="${idx}" ${sel ? 'checked' : ''} />
            <span>${escapeHtml(opt)}</span>
          </label>
        `;
      }).join('');
    } else if (q.type === 'true_false') {
      bodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
          <button type="button" class="btn ${ans === true ? 'btn-primary' : 'btn-outline'} eq-tf-btn" data-val="true">Đúng</button>
          <button type="button" class="btn ${ans === false ? 'btn-primary' : 'btn-outline'} eq-tf-btn" data-val="false">Sai</button>
        </div>
      `;
    } else if (q.type === 'short_answer') {
      bodyHtml = `
        <input type="text" id="eq-short-input" class="input-box" placeholder="${escapeHtml(q.placeholder || 'Nhập câu trả lời...')}" value="${escapeHtml(ans || '')}" />
      `;
    } else if (q.type === 'numeric') {
      bodyHtml = `
        <input type="number" id="eq-num-input" class="input-box" placeholder="Nhập một con số..." value="${ans !== null && ans !== undefined ? escapeHtml(String(ans)) : ''}" />
      `;
    } else if (q.type === 'sequence') {
      bodyHtml = `
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${ans.map((itemIdx, pos) => `
            <div class="seq-item" style="${checked ? (itemIdx === pos ? 'border-color:var(--emerald);background:rgba(0,196,125,0.12);' : 'border-color:var(--wrong);background:rgba(225,45,72,0.1);') : ''}">
              <span><strong class="mono">${pos + 1}.</strong> ${escapeHtml(q.items[itemIdx])}</span>
              <div class="seq-controls">
                <button type="button" class="seq-btn eq-seq-up" data-pos="${pos}" ${pos === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="seq-btn eq-seq-down" data-pos="${pos}" ${pos === ans.length - 1 ? 'disabled' : ''}>↓</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (q.type === 'matching') {
      const rightOptions = q.pairs.map((p) => p.right);
      bodyHtml = `
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${q.pairs.map((p, idx) => {
            const cur = ans[idx] || '';
            const ok = checked && cur === p.right;
            return `
              <div class="match-row" style="${checked ? (ok ? 'border:1.5px solid var(--emerald);' : 'border:1.5px solid var(--wrong);') : ''}">
                <div style="font-weight:700;font-size:13.5px;">${escapeHtml(p.left)}</div>
                <select class="input-box eq-match-sel" data-idx="${idx}" style="min-height:40px;padding:6px 10px;font-size:13px;">
                  <option value="">-- Chọn nội dung tương ứng --</option>
                  ${rightOptions.map((ro) => `<option value="${escapeHtml(ro)}" ${cur === ro ? 'selected' : ''}>${escapeHtml(ro)}</option>`).join('')}
                </select>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (q.type === 'fill_blanks') {
      const parts = q.template.split(/\{\{(\d+)\}\}/g);
      let html = '';
      for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 0) html += escapeHtml(parts[i]);
        else {
          const bIdx = Number(parts[i]);
          const val = ans[bIdx] || '';
          html += `<input type="text" class="inline-blank-input eq-fb-input" data-bidx="${bIdx}" placeholder="(${bIdx + 1})..." value="${escapeHtml(val)}" />`;
        }
      }
      bodyHtml = `<div class="cloze-paragraph">${html}</div>${q.hint ? `<div style="font-size:12px;color:var(--on-surface-muted);">${escapeHtml(q.hint)}</div>` : ''}`;
    } else if (q.type === 'select_lists') {
      const parts = q.template.split(/\{\{(\d+)\}\}/g);
      let html = '';
      for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 0) html += escapeHtml(parts[i]);
        else {
          const bIdx = Number(parts[i]);
          const val = ans[bIdx] || '';
          const opts = q.optionsPerBlank[bIdx] || [];
          html += `<select class="inline-blank-select eq-sl-sel" data-bidx="${bIdx}"><option value="">-- Chọn (${bIdx + 1}) --</option>${opts.map((o) => `<option value="${escapeHtml(o)}" ${val === o ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('')}</select>`;
        }
      }
      bodyHtml = `<div class="cloze-paragraph">${html}</div>`;
    } else if (q.type === 'drag_words') {
      const parts = q.template.split(/\{\{(\d+)\}\}/g);
      let html = '';
      for (let i = 0; i < parts.length; i++) {
        if (i % 2 === 0) html += escapeHtml(parts[i]);
        else {
          const bIdx = Number(parts[i]);
          const chosen = ans[bIdx] || '';
          let cls = 'cloze-blank';
          if (checked) cls += chosen === q.answers[bIdx] ? ' correct' : ' wrong';
          html += `<button type="button" class="${cls} eq-dw-blank" data-bidx="${bIdx}">${escapeHtml(chosen || `(${bIdx + 1}) Thả/chọn từ`)}</button>`;
        }
      }
      const used = new Set((ans || []).filter(Boolean));
      bodyHtml = `
        <div class="cloze-paragraph">${html}</div>
        <div style="font-size:12px;color:var(--on-surface-muted);">Kéo từ bên dưới thả vào ô trống hoặc chạm để điền tuần tự:</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${q.wordBank.map((w) => `<button type="button" draggable="true" class="chip eq-dw-word ${used.has(w) ? 'selected' : ''}" data-word="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join('')}
        </div>
      `;
    } else if (q.type === 'likert') {
      bodyHtml = `
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${q.statements.map((st, idx) => {
            const val = ans[idx] || 0;
            return `
              <div class="likert-row">
                <div style="font-size:13px;font-weight:600;">${escapeHtml(st)}</div>
                <div class="likert-scale">
                  ${[1, 2, 3, 4, 5].map((n) => `
                    <button type="button" class="likert-btn eq-likert-btn ${val === n ? 'selected' : ''}" data-sidx="${idx}" data-val="${n}">${n}</button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    return `
      <div class="chips-scroll">
        ${typeChips.map((tc) => `
          <button class="chip eq-type-chip ${ui.essayQuizTypeFilter === tc.id ? 'selected' : ''}" data-qtype="${tc.id}">
            ${escapeHtml(tc.label)}
          </button>
        `).join('')}
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;">
        <span class="mono" style="font-weight:700;color:var(--primary);">Câu ${safeIdx + 1}/${list.length} • ${escapeHtml(q.typeLabel)}</span>
        <span class="mono" style="font-weight:700;color:var(--emerald-dark);">Hoàn thành: ${ep.completedCloze.length}/${ESSAY_QUIZ.length}</span>
      </div>

      <div class="card" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="pill" style="background:var(--primary-container);color:var(--primary);font-size:11.5px;">${q.topicId === 0 ? 'Tổng hợp 8 câu' : `Câu ${q.topicId}`} • ${escapeHtml(q.typeLabel)}</span>
          ${isCompleted ? `<span class="pill" style="background:rgba(0,196,125,0.16);color:var(--emerald-dark);">Đã hoàn thành</span>` : ''}
        </div>
        <div class="h-title" style="font-size:15.5px;line-height:1.45;">${escapeHtml(q.prompt)}</div>

        ${bodyHtml}

        ${checked ? `
          <div style="padding:10px 12px;border-radius:12px;background:${isCorrect ? 'rgba(0,196,125,0.13)' : 'rgba(225,45,72,0.11)'};font-size:13px;line-height:1.5;">
            <div style="font-weight:800;color:${isCorrect ? 'var(--emerald-dark)' : 'var(--wrong)'};margin-bottom:4px;">
              ${q.type === 'likert' ? 'Đã ghi nhận mức độ tự đánh giá!' : isCorrect ? 'Chính xác!' : 'Chưa chính xác — Xem giải thích:'}
            </div>
            <div>${escapeHtml(q.explanation)}</div>
          </div>
        ` : ''}

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-eq-check" style="flex:1;">${q.type === 'likert' ? 'Lưu đánh giá' : 'Kiểm tra đáp án'}</button>
          <button class="btn btn-outline" id="btn-eq-reset">Làm lại</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
        <button class="btn btn-outline" id="btn-eq-prev">← Câu trước</button>
        <button class="btn btn-outline" id="btn-eq-next">Câu tiếp →</button>
      </div>
    `;
  }

  function renderEssayPracticeMode(ep) {
    const topic = ESSAY_TOPICS.find((t) => t.id === ui.essayPracticeId) || ESSAY_TOPICS[0];
    if (!topic) return '';
    const draft = ep.drafts[topic.id] || '';
    const checkedMap = ui.essayRubricChecked[topic.id] || {};
    const checkedCount = topic.rubric.filter((_, idx) => checkedMap[idx]).length;
    const scorePct = topic.rubric.length ? Math.round((checkedCount * 100) / topic.rubric.length) : 0;

    return `
      <div class="chips-scroll">
        ${ESSAY_TOPICS.map((t) => `
          <button class="chip essay-practice-topic-chip ${topic.id === t.id ? 'selected' : ''}" data-topic="${t.id}">
            Câu ${t.id}
          </button>
        `).join('')}
      </div>

      <div class="card" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="pill" style="background:var(--primary-container);color:var(--primary);">${escapeHtml(topic.chapter)}</span>
          <button class="btn btn-outline" id="btn-essay-random-draw" style="min-height:34px;padding:4px 10px;font-size:12px;">
            Bốc đề ngẫu nhiên
          </button>
        </div>
        <div class="h-title" style="font-size:16px;line-height:1.45;">${escapeHtml(topic.title)}</div>

        <textarea id="essay-draft-input" class="essay-textarea" placeholder="Tự gõ dàn ý hoặc bài làm của bạn tại đây (tự động lưu trên trình duyệt)...">${escapeHtml(draft)}</textarea>

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-essay-toggle-rubric" style="flex:1;">
            ${ui.essayShowRubric ? 'Ẩn đáp án & bảng chấm điểm' : 'Đối chiếu Đáp án & Chấm dàn ý'}
          </button>
          <button class="btn btn-outline" id="btn-essay-clear-draft">Xóa nháp</button>
        </div>

        ${ui.essayShowRubric ? `
          <div style="border-top:1px solid rgba(185,166,219,0.28);padding-top:12px;display:flex;flex-direction:column;gap:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-weight:800;font-size:14px;color:var(--primary);">Tự chấm các ý đã nêu đủ</span>
              <span class="mono" style="font-weight:800;color:${scorePct >= 80 ? 'var(--emerald-dark)' : 'var(--gold-dark)'};">${checkedCount}/${topic.rubric.length} ý (${scorePct}%)</span>
            </div>
            ${topic.rubric.map((r, idx) => `
              <label class="rubric-item">
                <input type="checkbox" class="essay-rubric-check" data-topic="${topic.id}" data-idx="${idx}" ${checkedMap[idx] ? 'checked' : ''} />
                <span>${escapeHtml(r)}</span>
              </label>
            `).join('')}

            <div style="margin-top:4px;font-weight:800;font-size:14px;color:var(--title-red);">Đáp án chuẩn hóa (Giáo trình 2026):</div>
            ${topic.sections.map((sec) => `
              <div style="padding:10px 12px;border-radius:12px;background:var(--surface-variant);display:flex;flex-direction:column;gap:5px;">
                <div style="font-weight:700;font-size:13px;color:var(--primary);">${escapeHtml(sec.heading)}</div>
                ${sec.bullets.map((b) => `<div style="font-size:12.5px;line-height:1.5;">${escapeHtml(b)}</div>`).join('')}
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderEssay() {
    const ep = store.essayProgress;
    if (ui.essayMode !== 'outline' && ui.essayMode !== 'flashcard') {
      ui.essayMode = 'outline';
    }
    const modes = [
      { id: 'outline', label: 'Ôn tập 8 vấn đề' },
      { id: 'flashcard', label: 'Thẻ ghi nhớ' }
    ];

    let bodyHtml = '';
    if (ui.essayMode === 'outline') bodyHtml = renderEssayOutlineMode(ep);
    else bodyHtml = renderEssayFlashcardMode(ep);

    return `
      <div class="page-container">
        <div class="section-header-row">
          <div>
            <h2 class="h-title" style="font-size:24px;">Ôn luyện Tự luận</h2>
            <div style="font-size:12.5px;color:var(--on-surface-muted);margin-top:2px;">
              8 vấn đề trọng tâm theo Khung hướng dẫn ôn tập (Năm học 2026 – 2027)
            </div>
          </div>
        </div>

        <div class="essay-mode-tabs">
          ${modes.map((m) => `
            <button class="essay-mode-btn ${ui.essayMode === m.id ? 'active' : ''}" data-essay-mode="${m.id}">
              <span>${escapeHtml(m.label)}</span>
            </button>
          `).join('')}
        </div>

        ${bodyHtml}
      </div>
    `;
  }

  // =========================================================================
  // RENDERER: STATS (TIẾN ĐỘ + MỤC TIÊU HỌC TẬP + BIỂU ĐỒ)
  // =========================================================================
  function renderStats(stats) {
    const g = store.gamification;
    const goal = store.studyGoal;
    const st = store.studyTime;
    const masteryPct = stats.totalQuestions > 0 ? Math.round((stats.masteredCount * 100) / stats.totalQuestions) : 0;

    const targetSec = Math.max(1, goal.dailyTargetMinutes * 60);
    const goalRatio = Math.min(1, st.todayStudySeconds / targetSec);
    const goalPct = Math.round(goalRatio * 100);
    const goalDone = st.todayStudySeconds >= targetSec;
    const remainMin = Math.max(0, Math.ceil((targetSec - st.todayStudySeconds) / 60));
    const timeValue = `${String(goal.reminderHour).padStart(2, '0')}:${String(goal.reminderMinute).padStart(2, '0')}`;

    return `
      <div class="page-container">
        <h2 class="h-title" style="font-size:24px;">Tiến độ ôn tập</h2>

        <div class="card" style="display:flex;align-items:center;gap:18px;">
          ${renderMasteryRingSvg(
            stats.totalQuestions > 0 ? stats.masteredCount / stats.totalQuestions : 0,
            96,
            10,
            'var(--emerald)',
            `<span class="mono" style="font-size:20px;font-weight:800;">${masteryPct}%</span>
             <span style="font-size:11px;color:var(--on-surface-muted);">hoàn thành</span>`
          )}
          <div style="display:flex;flex-direction:column;gap:5px;">
            <div class="h-title" style="font-size:17px;">Đã thuộc ${stats.masteredCount}/${stats.totalQuestions} câu</div>
            <div style="font-size:13px;color:var(--on-surface-muted);">Đã tiếp cận ${stats.attemptedCount}/${stats.totalQuestions} câu hỏi trong bộ đề.</div>
            <div style="font-size:13.5px;font-weight:700;color:var(--primary);">Tỷ lệ chính xác tổng thể: ${stats.overallAccuracyPercent}%</div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-tile">
            <div class="mode-icon-box" style="background:rgba(46,20,112,0.14);color:var(--primary);">${svgIcon('star', 22)}</div>
            <div>
              <div class="mono" style="font-weight:700;font-size:16px;">${g.totalXp}</div>
              <div style="font-size:12px;color:var(--on-surface-muted);">Tổng điểm XP</div>
            </div>
          </div>
          <div class="kpi-tile">
            <div class="mode-icon-box" style="background:rgba(245,166,35,0.16);color:var(--gold);">${svgIcon('trophy', 22)}</div>
            <div>
              <div class="mono" style="font-weight:700;font-size:16px;">${g.bestStreakAllTime}</div>
              <div style="font-size:12px;color:var(--on-surface-muted);">Chuỗi đúng kỷ lục</div>
            </div>
          </div>
          <div class="kpi-tile">
            <div class="mode-icon-box" style="background:rgba(255,107,44,0.16);color:var(--flame);">${svgIcon('flame', 22)}</div>
            <div>
              <div class="mono" style="font-weight:700;font-size:16px;">${g.dailyStreak} ngày</div>
              <div style="font-size:12px;color:var(--on-surface-muted);">Chuỗi ngày học</div>
            </div>
          </div>
          <div class="kpi-tile">
            <div class="mode-icon-box" style="background:rgba(0,196,125,0.16);color:var(--emerald);">${svgIcon('clock', 22)}</div>
            <div>
              <div class="mono" id="kpi-total-study-time" style="font-weight:700;font-size:16px;">${formatCompactDuration(st.totalStudySeconds)}</div>
              <div style="font-size:12px;color:var(--on-surface-muted);">Thời gian đã học</div>
            </div>
          </div>
        </div>

        <!-- Mục tiêu học tập (Right before Mức độ thành thạo theo chuyên đề) -->
        <div class="card" style="display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="mode-icon-box" style="width:38px;height:38px;background:var(--primary-container);color:var(--primary);">${svgIcon('flag', 20)}</div>
              <div>
                <div class="h-title" style="font-size:17px;">Mục tiêu học tập</div>
                <div style="font-size:12px;color:var(--on-surface-muted);">Tính khi làm bài Ôn luyện &amp; học phần Tự luận</div>
              </div>
            </div>
            <span class="pill" id="goal-status-badge" style="background:${goalDone ? 'rgba(0,196,125,0.15)' : 'var(--primary-container)'};color:${goalDone ? 'var(--emerald-dark)' : 'var(--primary)'};">
              ${goalDone ? 'Đạt mục tiêu' : `Còn ${remainMin} phút`}
            </span>
          </div>

          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
            <div style="padding:12px;border-radius:14px;background:var(--primary-container);opacity:0.92;">
              <div style="font-size:11.5px;color:var(--on-surface-muted);">Đã học hôm nay</div>
              <div class="mono" id="goal-today-time" style="font-weight:800;font-size:15px;color:var(--primary);margin:2px 0;">${formatDetailedDuration(st.todayStudySeconds)}</div>
              <div style="font-size:11.5px;color:var(--on-surface-muted);">Mục tiêu: ${goal.dailyTargetMinutes} phút/ngày</div>
            </div>
            <div style="padding:12px;border-radius:14px;background:rgba(0,196,125,0.12);">
              <div style="font-size:11.5px;color:var(--on-surface-muted);">Tổng thời gian ở app</div>
              <div class="mono" id="goal-total-time" style="font-weight:800;font-size:15px;color:var(--emerald-dark);margin:2px 0;">${formatDetailedDuration(st.totalStudySeconds)}</div>
              <div style="font-size:11.5px;color:var(--on-surface-muted);">Tích lũy liên tục khi ôn tập</div>
            </div>
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:5px;">
              <span>Tiến độ hôm nay</span>
              <span class="mono" id="goal-progress-pct" style="font-weight:700;color:${goalDone ? 'var(--emerald-dark)' : 'var(--primary)'};">${goalPct}%</span>
            </div>
            <div class="progress-track" style="height:9px;">
              <div class="progress-fill" id="goal-progress-bar" style="width:${goalPct}%;background:${goalDone ? 'var(--emerald)' : 'var(--primary)'};"></div>
            </div>
          </div>

          <div style="border-top:1px solid rgba(185,166,219,0.28);padding-top:12px;">
            <div style="font-weight:700;font-size:14px;margin-bottom:8px;">Thời lượng học tối thiểu mỗi ngày</div>
            <div class="goal-minutes-row">
              ${[60, 90, 120].map((m) => `
                <button class="goal-minute-btn ${goal.dailyTargetMinutes === m ? 'selected' : ''}" data-minutes="${m}">
                  ${m} phút
                </button>
              `).join('')}
            </div>
          </div>

          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span style="font-weight:700;font-size:14px;">Chọn các ngày học</span>
              <span style="font-size:12.5px;font-weight:700;color:var(--primary);">
                ${goal.selectedDaysOfWeek.length === 7 ? 'Cả tuần' : goal.selectedDaysOfWeek.length === 0 ? 'Chưa chọn ngày' : `${goal.selectedDaysOfWeek.length} ngày/tuần`}
              </span>
            </div>
            <div class="study-days-row">
              ${[1, 2, 3, 4, 5, 6, 7].map((d) => `
                <button class="study-day-btn ${goal.selectedDaysOfWeek.includes(d) ? 'selected' : ''}" data-day="${d}">
                  ${STUDY_DAY_LABELS[d]}
                </button>
              `).join('')}
            </div>
          </div>

          <div style="border-top:1px solid rgba(185,166,219,0.28);padding-top:12px;display:flex;flex-direction:column;gap:10px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="color:var(--primary);display:inline-flex;">${svgIcon('bell', 22)}</span>
              <div style="flex:1;">
                <div style="font-weight:700;font-size:14px;">Thông báo nhắc học</div>
                <div style="font-size:12px;color:var(--on-surface-muted);">Gửi thông báo nhắc nhở học tập vào các ngày đã chọn</div>
              </div>
              <label class="switch">
                <input type="checkbox" id="study-notif-toggle" ${goal.notificationsEnabled ? 'checked' : ''} />
                <span class="slider"></span>
              </label>
            </div>

            ${goal.notificationsEnabled ? `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:14px;background:var(--surface-variant);">
                <div>
                  <div style="font-weight:700;font-size:13.5px;">Giờ nhắc hằng ngày</div>
                  <div style="font-size:12px;color:var(--on-surface-muted);">
                    ${goal.selectedDaysOfWeek.length ? `Áp dụng cho ${goal.selectedDaysOfWeek.map((d) => STUDY_DAY_FULL[d]).join(', ')}` : 'Hãy chọn ít nhất 1 ngày học'}
                  </div>
                </div>
                <input type="time" id="study-reminder-time-input" class="input-box" style="width:auto;min-height:40px;padding:6px 10px;" value="${timeValue}" />
              </div>
              <button class="btn btn-outline" id="btn-test-notif" style="width:100%;">
                ${svgIcon('bell', 18)} Gửi thử thông báo nhắc học ngay
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Topic Breakdown -->
        <div class="card" style="display:flex;flex-direction:column;gap:14px;">
          <h3 class="h-title" style="font-size:17px;">Mức độ thành thạo theo Chương</h3>
          ${stats.topicStats.map((stTopic) => {
            const pct = stTopic.totalCount > 0 ? Math.round((stTopic.masteredCount * 100) / stTopic.totalCount) : 0;
            const accent = stTopic.topic.id === 1 ? 'var(--opt-a)' : stTopic.topic.id === 2 ? 'var(--primary)' : 'var(--opt-b)';
            return `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:5px;">
                  <span style="font-weight:600;">${escapeHtml(stTopic.topic.fullTitle)}</span>
                  <span class="mono" style="font-weight:700;color:${accent};">${stTopic.masteredCount}/${stTopic.totalCount}</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${pct}%;background:${accent};"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Session History -->
        <div class="section-header-row">
          <h3 class="h-title" style="font-size:20px;">Lịch sử các lượt thi gần đây</h3>
          ${store.sessions.length ? `<span style="font-size:12px;font-weight:700;color:var(--primary);">Chạm để xem chi tiết</span>` : ''}
        </div>

        ${store.sessions.length ? `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <div>
                <div class="h-title" style="font-size:16px;">Biểu đồ các lượt đã làm</div>
                <div style="font-size:12px;color:var(--on-surface-muted);">${Math.min(10, store.sessions.length)} lượt gần nhất (tỉ lệ % câu đúng)</div>
              </div>
              <span class="pill mono" id="chart-avg-pill" style="background:var(--primary-container);color:var(--primary);"></span>
            </div>
            <canvas id="sessions-chart-canvas" style="width:100%;height:175px;display:block;"></canvas>
          </div>
          ${store.sessions.map((s) => {
            const acc = s.totalQuestions > 0 ? Math.round((s.correctAnswers * 100) / s.totalQuestions) : 0;
            const badgeColor = acc >= 70 ? 'var(--emerald-dark)' : acc >= 45 ? 'var(--gold-dark)' : 'var(--wrong)';
            const dateStr = new Date(s.completedAt).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
            return `
              <button class="wide-mode-card session-history-btn" data-session-id="${s.id}">
                <div style="width:46px;height:46px;border-radius:50%;background:rgba(128,128,128,0.12);color:${badgeColor};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex-shrink:0;" class="mono">
                  ${acc}%
                </div>
                <div style="flex:1;min-width:0;">
                  <div class="h-title" style="font-size:14.5px;">${escapeHtml(s.modeName)}</div>
                  <div style="font-size:12px;color:var(--on-surface-muted);margin-top:2px;">
                    ${s.correctAnswers}/${s.totalQuestions} câu đúng • Chuỗi ${s.maxStreak} • ${s.durationSeconds}s • ${dateStr}
                  </div>
                </div>
                ${svgIcon('arrowRight', 18)}
              </button>
            `;
          }).join('')}
        ` : `
          <div class="card" style="text-align:center;padding:28px 18px;">
            <div class="h-title" style="font-size:16px;">Chưa có lượt làm bài nào</div>
            <div style="font-size:13px;color:var(--on-surface-muted);margin-top:4px;">
              Hoàn thành các chế độ ôn tập hoặc kiểm tra để xem biểu đồ và chi tiết kết quả tại đây!
            </div>
          </div>
        `}
      </div>
    `;
  }

  function drawSessionsChart() {
    const canvas = document.getElementById('sessions-chart-canvas');
    if (!canvas || !store.sessions.length) return;
    const chartSessions = store.sessions.slice(0, 10).reverse();
    const accuracies = chartSessions.map((s) => (s.totalQuestions > 0 ? Math.round((s.correctAnswers * 100) / s.totalQuestions) : 0));
    const avg = Math.round(accuracies.reduce((a, b) => a + b, 0) / accuracies.length);
    const avgPill = document.getElementById('chart-avg-pill');
    if (avgPill) avgPill.textContent = `TB ${avg}%`;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(300, rect.width * dpr);
    canvas.height = 175 * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const w = rect.width || 300;
    const h = 175;
    const topPad = 24;
    const bottomPad = 24;
    const chartH = h - topPad - bottomPad;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(185,166,219,0.35)';
    ctx.lineWidth = 1;
    [0, 0.5, 1].forEach((lvl) => {
      const y = topPad + chartH * (1 - lvl);
      ctx.beginPath();
      ctx.setLineDash(lvl === 0 ? [] : [5, 5]);
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    const slotW = w / chartSessions.length;
    const barW = Math.min(30, Math.max(12, slotW * 0.44));
    const pts = [];

    accuracies.forEach((pct, idx) => {
      const cx = slotW * (idx + 0.5);
      const ratio = Math.max(0.04, Math.min(1, pct / 100));
      const barH = chartH * ratio;
      const topY = topPad + (chartH - barH);
      const color = pct >= 70 ? '#008A58' : pct >= 45 ? '#C27800' : '#9E1414';

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, topY, barW, barH, 6);
      ctx.fill();

      ctx.fillStyle = color;
      ctx.font = '700 11px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${pct}%`, cx, topY - 6);

      const s = chartSessions[idx];
      const tag = s.modeName.includes('Kiểm tra') ? 'KT'
        : s.modeName.includes('Thực hành') ? 'TH'
          : s.modeName.includes('Câu đúng') ? 'CĐ'
            : s.modeName.includes('Thử lại') ? 'TL'
              : s.modeName.includes('Chương') ? 'Ch' : 'L';
      ctx.fillStyle = '#6E6191';
      ctx.font = '600 11px Be Vietnam Pro, sans-serif';
      ctx.fillText(`${tag}#${idx + 1}`, cx, h - 6);

      pts.push({ x: cx, y: topY });
    });

    if (pts.length >= 2) {
      ctx.strokeStyle = '#2E1470';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    }
    pts.forEach((pt) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2E1470';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // =========================================================================
  // RENDERER: SETTINGS (CÀI ĐẶT)
  // =========================================================================
  function renderSettings() {
    const p = store.profile;
    const s = store.settings;
    return `
      <div class="page-container">
        <h2 class="h-title" style="font-size:24px;">Cài đặt ôn tập</h2>

        <!-- Profile Card -->
        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div class="h-title" style="font-size:17px;color:var(--primary);">Thông tin cá nhân</div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
            <div class="avatar-picker-wrap" id="settings-avatar-btn">
              ${renderAvatarHtml(p.avatarDataUrl, p.fullName, 86)}
              <div class="avatar-cam-badge">${svgIcon('addPhoto', 15)}</div>
            </div>
            <div style="font-size:12px;color:var(--on-surface-muted);text-align:center;">
              ${p.avatarDataUrl ? 'Chạm vào ảnh đại diện để đổi hoặc xóa' : 'Chạm vào khung ảnh để chọn ảnh đại diện'}
            </div>
          </div>

          <div class="field-group">
            <label class="field-label" for="set-name">Họ và tên *</label>
            <input id="set-name" class="input-box" type="text" value="${escapeHtml(p.fullName)}" placeholder="VD: Nguyễn Văn A" />
          </div>
          <div class="field-group">
            <label class="field-label" for="set-faculty">Khoa / Bộ môn *</label>
            <select id="set-faculty" class="input-box">
              <option value="" ${!p.faculty ? 'selected' : ''}>-- Chọn Khoa / Bộ môn --</option>
              ${FACULTY_OPTIONS.map((fac) => `
                <option value="${escapeHtml(fac)}" ${fac === p.faculty ? 'selected' : ''}>${escapeHtml(fac)}</option>
              `).join('')}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="set-class">Lớp</label>
            <input id="set-class" class="input-box" type="text" placeholder="VD: DH11TT03A" value="${escapeHtml(p.className)}" />
          </div>
          <button class="btn btn-primary" id="btn-save-profile" style="width:100%;">Lưu thông tin cá nhân</button>
          <div class="local-privacy-note">
            <span style="color:var(--primary);display:inline-flex;flex-shrink:0;margin-top:1px;">${svgIcon('lock', 16)}</span>
            <span>Dữ liệu chỉ lưu cục bộ trên trình duyệt của bạn để tự động ghi nhớ cho các lần truy cập sau, hoàn toàn bảo mật và không cần đăng nhập.</span>
          </div>
        </div>

        <!-- Mode Config -->
        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div class="h-title" style="font-size:17px;color:var(--primary);">Cấu hình chế độ</div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <div style="font-weight:700;font-size:14.5px;">Đồng hồ đếm ngược</div>
              <div style="font-size:12.5px;color:var(--on-surface-muted);">Mặc định tắt; Chế độ Kiểm tra luôn dùng 60 giây/câu</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-timer-switch" ${s.timerEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          ${s.timerEnabled ? `
            <div class="chips-scroll">
              ${[15, 20, 25, 30, 45].map((sec) => `
                <button class="chip set-sec-chip ${s.secondsPerQuestion === sec ? 'selected' : ''}" data-sec="${sec}">${sec}s</button>
              `).join('')}
            </div>
          ` : ''}

          <div style="border-top:1px solid rgba(185,166,219,0.28);padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;opacity:0.56;">
            <div>
              <div style="font-weight:700;font-size:14.5px;">Xáo trộn thứ tự câu hỏi</div>
              <div style="font-size:12.5px;color:var(--on-surface-muted);">Tự động bật cho tất cả các chế độ ôn luyện</div>
            </div>
            <label class="switch disabled"><input type="checkbox" checked disabled /><span class="slider"></span></label>
          </div>

          <div style="border-top:1px solid rgba(185,166,219,0.28);padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;opacity:0.56;">
            <div>
              <div style="font-weight:700;font-size:14.5px;">Xáo trộn thứ tự A / B / C / D</div>
              <div style="font-size:12.5px;color:var(--on-surface-muted);">Tự động bật giúp ghi nhớ bản chất kiến thức</div>
            </div>
            <label class="switch disabled"><input type="checkbox" checked disabled /><span class="slider"></span></label>
          </div>

          <div style="border-top:1px solid rgba(185,166,219,0.28);padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <div style="font-weight:700;font-size:14.5px;">Tự động mở giải thích</div>
              <div style="font-size:12.5px;color:var(--on-surface-muted);">Hiển thị phân tích triết học ngay sau khi chọn đáp án</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-explain-switch" ${s.autoShowExplanation ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div style="border-top:1px solid rgba(185,166,219,0.28);padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <div style="font-weight:700;font-size:14.5px;">Âm thanh hiệu ứng</div>
              <div style="font-size:12.5px;color:var(--on-surface-muted);">Phát nhạc nền khi ôn luyện và âm thanh Đúng / Sai</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-sound-switch" ${s.soundEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div style="border-top:1px solid rgba(185,166,219,0.28);padding-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <div style="font-weight:700;font-size:14.5px;">Rung phản hồi xúc giác</div>
              <div style="font-size:12.5px;color:var(--on-surface-muted);">Rung nhẹ khi xác nhận đáp án đúng hoặc sai</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="set-haptic-switch" ${s.hapticFeedback ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
        </div>

        <!-- Theme -->
        <div class="card">
          <div class="h-title" style="font-size:17px;margin-bottom:10px;">Giao diện hiển thị</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${[{ id: 0, label: 'Hệ thống' }, { id: 1, label: 'Sáng' }, { id: 2, label: 'Tối' }].map((opt) => `
              <button class="chip set-theme-chip ${s.themeMode === opt.id ? 'selected' : ''}" data-theme-mode="${opt.id}" style="justify-content:center;">
                ${opt.label}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Data & Reset -->
        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div>
            <div style="font-weight:700;font-size:15px;">
              Hỗ trợ ôn luyện thi cuối kì học phần <span style="color:var(--title-red);font-weight:800;">Triết học Mác - Lênin</span> cho sinh viên trường Đại học Hạ Long
            </div>
            <div style="font-size:12.5px;color:var(--on-surface-muted);margin-top:3px;">
              Bao gồm đủ 300 câu hỏi trắc nghiệm có giải thích chi tiết và hoạt động hoàn toàn trên trình duyệt.
            </div>
          </div>
          <button class="btn btn-danger-outline" id="btn-reset-progress" style="width:100%;">
            Đặt lại toàn bộ tiến độ ôn tập
          </button>
          <button type="button" class="btn btn-outline" id="btn-feedback-bug" style="width:100%;">
            Góp ý &amp; Báo lỗi
          </button>
        </div>

        <!-- Footer -->
        <div class="card featured-info-card" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
            <span class="pill" style="background:var(--primary);color:#FFFFFF;font-size:12px;font-weight:800;padding:5px 12px;">
              Phiên bản website: 3.0.0
            </span>
            <span style="font-size:12px;font-weight:700;color:var(--on-surface-muted);">
              Trường Đại học Hạ Long
            </span>
          </div>

          <div class="featured-inner-card" style="border-left:4px solid var(--crimson);border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:12px;">
            <img src="assets/credits/lecturer-thanh.jpg?v=3.0.5" alt="Vũ Thị Thanh Thanh" style="width:56px;height:56px;border-radius:50%;object-fit:cover;object-position:center 22%;border:2px solid var(--crimson);flex-shrink:0;box-shadow:0 2px 8px rgba(158,20,20,0.18);" />
            <div style="display:flex;flex-direction:column;gap:3px;min-width:0;">
              <div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.3px;color:var(--crimson);">
                Giảng viên hướng dẫn ôn tập
              </div>
              <div style="font-size:14.5px;font-weight:800;color:var(--on-surface);">
                Vũ Thị Thanh Thanh
              </div>
              <div style="font-size:12.5px;color:var(--on-surface-muted);line-height:1.45;">
                Giảng viên học phần Triết học Mác - Lênin • Khoa Khoa học cơ bản, Trường Đại học Hạ Long
              </div>
            </div>
          </div>

          <div class="featured-inner-card" style="border-left:4px solid var(--primary);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:10px;">
            <div>
              <div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.3px;color:var(--primary);">
                Thiết kế web Ôn tập thi cuối kì
              </div>
              <div style="font-size:12.5px;color:var(--on-surface-muted);line-height:1.45;margin-top:2px;">
                Sinh viên lớp DH11TT03A • Khoa Công nghệ thông tin, Trường Đại học Hạ Long
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">
              <div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;background:rgba(46,20,112,0.05);border:1px solid rgba(185,166,219,0.4);">
                <img src="assets/credits/dev-dat.jpg?v=3.0.5" alt="Vũ Ngọc Thành Đạt" style="width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:center 28%;border:2px solid var(--primary);flex-shrink:0;" />
                <div style="font-size:13.5px;font-weight:800;color:var(--on-surface);line-height:1.3;">Vũ Ngọc Thành Đạt</div>
              </div>
              <div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;background:rgba(46,20,112,0.05);border:1px solid rgba(185,166,219,0.4);">
                <img src="assets/credits/dev-long.jpg?v=3.0.5" alt="Phùng Ngọc Long" style="width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:center 22%;border:2px solid var(--primary);flex-shrink:0;" />
                <div style="font-size:13.5px;font-weight:800;color:var(--on-surface);line-height:1.3;">Phùng Ngọc Long</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // RENDERER: QUIZ ARENA & SUMMARY
  // =========================================================================
  function renderArena() {
    const a = ui.arena;
    if (!a) return '';

    if (a.isEmptySet) {
      return `
        <div class="arena-screen">
          ${textbookWavesSvg()}
          <div class="arena-inner" style="justify-content:center;align-items:center;text-align:center;">
            <div class="card" style="max-width:440px;padding:28px;">
              <h2 class="h-title" style="font-size:20px;">Chưa có câu hỏi phù hợp</h2>
              <p style="color:var(--on-surface-muted);font-size:14px;">Bạn chưa có câu hỏi nào trong mục này để ôn tập.</p>
              <button class="btn btn-primary" id="btn-arena-exit" style="width:100%;">Quay lại</button>
            </div>
          </div>
        </div>
      `;
    }

    if (a.isFinished) {
      return renderArenaSummary(a);
    }

    const q = currentArenaQuestion(a);
    const totalNum = a.isRedemptionPhase
      ? a.redemptionQuestions.length
      : (a.mode === 'CORRECT_MASTERY' || a.mode === 'RETRY_WRONG')
        ? a.totalUniqueQuestions
        : a.questions.length;
    const curNum = a.isRedemptionPhase
      ? a.redemptionIndex + 1
      : (a.mode === 'CORRECT_MASTERY' || a.mode === 'RETRY_WRONG')
        ? Math.min(totalNum, a.completedUniqueIds.size)
        : a.currentIndex + 1;
    const isBookmarked = !!store.progressMap[q.id]?.isBookmarked;
    const soundOn = store.settings.soundEnabled;

    let bannerHtml = '';
    if (a.isRedemptionPhase) {
      bannerHtml = `
        <div class="arena-status-banner" style="border-color:var(--gold);background:rgba(245,166,35,0.14);">
          <span>Chặng gỡ điểm: Làm lại câu sai (${a.redemptionIndex + 1}/${a.redemptionQuestions.length})</span>
          <button id="btn-skip-redemption" style="font-weight:700;color:var(--primary);text-decoration:underline;">Bỏ qua gỡ điểm</button>
        </div>
      `;
    } else if (a.mode === 'PRACTICE' || a.mode === 'TOPIC_PRACTICE') {
      const blockEnd = Math.min(a.questions.length, (Math.floor(a.currentIndex / 10) + 1) * 10);
      const blockNum = Math.floor(a.currentIndex / 10) + 1;
      bannerHtml = `
        <div class="arena-status-banner">
          <span>${escapeHtml(resolveSessionModeName(a))} • Chặng ${blockNum} (đến câu ${blockEnd})</span>
          <span style="color:${a.pendingBlockWrongQuestions.length ? 'var(--crimson)' : 'var(--emerald-dark)'};">
            ${a.pendingBlockWrongQuestions.length ? `Gỡ điểm: ${a.pendingBlockWrongQuestions.length} câu` : 'Đúng hết chặng'}
          </span>
        </div>
      `;
    } else if (a.mode === 'CORRECT_MASTERY') {
      const denom = Math.max(1, a.totalUniqueQuestions);
      const accPct = Math.round((a.firstTryCorrectCount * 100) / denom);
      bannerHtml = `
        <div class="arena-status-banner">
          <span>Xong ${a.completedUniqueIds.size}/${a.totalUniqueQuestions} • Thông thạo ${accPct}%/${a.masteryTargetPercent}%</span>
          <span style="color:var(--indigo-mid);">Đang vòng: ${a.loopedWrongIds.size}</span>
        </div>
      `;
    } else if (a.mode === 'TEST_EXAM') {
      bannerHtml = `
        <div class="arena-status-banner exam-lock">
          <span style="display:inline-flex;align-items:center;gap:6px;">${svgIcon('lock', 15)} Chế độ Kiểm tra • Không rời màn hình</span>
          <span class="mono">Thoát: ${a.examLeaveCount}/3</span>
        </div>
      `;
    } else if (a.mode === 'RETRY_WRONG') {
      bannerHtml = `
        <div class="arena-status-banner">
          <span>Chế độ Thử lại • Hoàn thành ${a.completedUniqueIds.size}/${a.totalUniqueQuestions}</span>
          <span>Sai sẽ vòng lại</span>
        </div>
      `;
    }

    const secRem = Math.ceil(a.remainingMillis / 1000);
    const pctRem = a.totalMillisPerQuestion > 0 ? (a.remainingMillis / a.totalMillisPerQuestion) * 100 : 100;

    return `
      <div class="arena-screen">
        ${textbookWavesSvg()}
        <div class="arena-inner">
          <!-- HUD -->
          <div class="arena-hud">
            <button class="icon-btn" id="btn-arena-close" title="Thoát" style="width:44px;height:44px;">${svgIcon('close', 20)}</button>
            <div class="hud-pill mono">Câu ${curNum}/${totalNum}</div>
            <div class="hud-pill" style="color:var(--flame);">
              ${svgIcon('flame', 16)} <span class="mono">${a.streak}</span>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <button class="autonext-pill ${store.settings.autoNextEnabled ? 'active' : ''}" id="btn-arena-autonext" title="${store.settings.autoNextEnabled ? 'Đang bật tự chuyển câu sau 5s (nhấn để tắt)' : 'Bật tự chuyển câu sau 5s'}">
                ${renderAutoNextIconHtml(a.isAnswered && a.autoNextSeconds > 0 ? a.autoNextSeconds : 5)}
              </button>
              <button class="icon-btn" id="btn-arena-bookmark" title="Đánh dấu" style="width:44px;height:44px;color:${isBookmarked ? 'var(--gold)' : 'var(--on-surface)'};">
                ${svgIcon(isBookmarked ? 'bookmark' : 'bookmarkOutline', 20)}
              </button>
              <button class="icon-btn ${soundOn ? 'active' : ''}" id="btn-arena-sound" title="Bật/Tắt âm thanh" style="width:44px;height:44px;">
                ${svgIcon(soundOn ? 'volumeOn' : 'volumeOff', 20)}
              </button>
            </div>
          </div>

          ${bannerHtml}

          ${a.timerEnabled ? `
            <div class="timer-bar-wrap">
              <div class="timer-track">
                <div class="timer-fill" id="arena-timer-fill" style="width:${pctRem}%;background:${secRem <= 5 ? 'var(--wrong)' : secRem <= 15 ? 'var(--gold)' : 'var(--emerald)'};"></div>
              </div>
              <span class="mono" id="arena-timer-label" style="font-weight:800;font-size:13px;min-width:34px;text-align:right;">${secRem}s</span>
            </div>
          ` : ''}

          <!-- Question Stage -->
          <div class="question-stage-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span class="pill mono" style="background:var(--primary-container);color:var(--primary);">Câu hỏi #${q.id}</span>
              <span style="font-size:12px;font-weight:700;color:var(--on-surface-muted);">${escapeHtml(unitForQuestion(q).title)}</span>
            </div>
            <p class="question-text">${escapeHtml(q.question)}</p>
          </div>

          <!-- 4 Options Grid -->
          <div class="options-grid">
            ${a.currentOptions.map((opt, dispIdx) => {
              let stateClass = '';
              if (a.isAnswered) {
                if (opt.originalIndex === q.correctIndex) stateClass = 'is-correct';
                else if (opt.originalIndex === a.selectedOriginalIndex) stateClass = 'is-wrong';
                else stateClass = 'is-dimmed';
              }
              return `
                <button class="option-tile opt-${dispIdx} ${stateClass}" data-orig-idx="${opt.originalIndex}" ${a.isAnswered ? 'disabled' : ''}>
                  <span class="option-badge">${opt.label}</span>
                  <span style="flex:1;">${escapeHtml(opt.text)}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${a.isAnswered ? `
            <div style="display:flex;flex-direction:column;gap:10px;margin-top:4px;">
              ${a.lastLoopBackNotice ? `
                <div class="pill" style="background:rgba(217,139,0,0.16);color:var(--gold-dark);padding:8px 14px;border-radius:12px;">
                  ${escapeHtml(a.lastLoopBackNotice)}
                </div>
              ` : ''}

              ${a.showExplanationSheet ? `
                <div class="explanation-sheet">
                  <div style="font-weight:800;font-size:14px;color:${a.isCorrect ? 'var(--emerald-dark)' : 'var(--wrong)'};">
                    ${a.isCorrect ? 'Chính xác!' : 'Chưa chính xác'} — Giải thích chuẩn giáo trình
                  </div>
                  <div style="font-size:13.5px;line-height:1.5;color:var(--on-surface);">
                    ${renderExplanationHtml(q.explanation)}
                  </div>
                </div>
              ` : ''}

              <div style="display:flex;gap:10px;">
                <button class="btn btn-outline" id="btn-toggle-explain" style="background:var(--surface);">
                  ${a.showExplanationSheet ? 'Ẩn giải thích' : 'Xem giải thích'}
                </button>
                <button class="btn btn-primary" id="btn-arena-next" style="flex:1;">
                  Tiếp tục ${store.settings.autoNextEnabled && a.autoNextSeconds > 0 ? `(${a.autoNextSeconds}s)` : ''} ${svgIcon('arrowRight', 18)}
                </button>
              </div>
            </div>
          ` : ''}
        </div>

        ${a.examLeaveWarningMessage ? `
          <div class="modal-backdrop">
            <div class="modal-card">
              <div class="h-title" style="font-size:19px;color:var(--wrong);">Cảnh báo chế độ Kiểm tra</div>
              <p style="margin:0;font-size:14px;line-height:1.5;">${escapeHtml(a.examLeaveWarningMessage)}</p>
              <button class="btn btn-crimson" id="btn-dismiss-exam-warn" style="width:100%;">Tôi đã hiểu, tiếp tục làm bài</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderQuestionReviewCardHtml(q, rec) {
    const labels = ['A', 'B', 'C', 'D'];
    const selIdx = rec.selectedOriginalIndex !== undefined ? rec.selectedOriginalIndex : null;
    const statusText = rec.wasRedeemed
      ? 'Đã gỡ điểm'
      : rec.isCorrect
        ? 'Đúng'
        : selIdx === null
          ? 'Hết giờ / Chưa chọn'
          : 'Sai';
    const timeBadge = rec.timeSpentSeconds
      ? `<span class="pill mono" style="background:var(--surface-variant);color:var(--on-surface-muted);font-size:11px;">Thời gian: ${rec.timeSpentSeconds}s</span>`
      : '';

    return `
      <div class="card" style="border-color:${rec.isCorrect ? 'rgba(0,196,125,0.55)' : 'rgba(225,45,72,0.55)'};display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;font-weight:700;">
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="color:var(--primary);">Câu ${q.id}</span>
            ${timeBadge}
          </div>
          <span style="color:${rec.isCorrect ? 'var(--emerald-dark)' : 'var(--wrong)'};">${statusText}</span>
        </div>
        <div style="font-weight:600;font-size:14.5px;line-height:1.45;">${escapeHtml(q.question)}</div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${q.options.map((opt, idx) => {
            const optColors = ['var(--opt-a)', 'var(--opt-b)', 'var(--opt-c)', 'var(--opt-d)'];
            const optColor = optColors[idx] || 'var(--primary)';
            const isCorr = idx === q.correctIndex;
            const isSel = selIdx === idx;
            let bg = 'var(--surface-variant)';
            let border = `1.5px solid transparent`;
            let badge = '';
            let badgeBg = '';
            let badgeColor = '';
            if (isCorr) {
              bg = 'rgba(0,196,125,0.14)';
              border = '1.5px solid var(--emerald)';
              badge = isSel ? 'Bạn chọn • Đúng' : 'Đáp án đúng';
              badgeBg = 'rgba(0,196,125,0.2)';
              badgeColor = 'var(--emerald-dark)';
            } else if (isSel) {
              bg = 'rgba(225,45,72,0.12)';
              border = '1.5px solid var(--wrong)';
              badge = 'Bạn chọn (Sai)';
              badgeBg = 'rgba(225,45,72,0.18)';
              badgeColor = 'var(--wrong)';
            }
            return `
              <div style="padding:8px 10px;border-radius:10px;display:flex;align-items:center;gap:8px;background:${bg};border:${border};border-left:4px solid ${optColor};">
                <span class="mono" style="width:24px;height:24px;border-radius:7px;background:${optColor};color:#FFFFFF;font-weight:800;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${labels[idx]}</span>
                <span style="flex:1;font-size:13px;font-weight:${isCorr || isSel ? '700' : '500'};">${escapeHtml(opt)}</span>
                ${badge ? `<span class="pill" style="font-size:10.5px;padding:2px 8px;background:${badgeBg};color:${badgeColor};">${badge}</span>` : ''}
              </div>
            `;
          }).join('')}
        </div>
        <div style="font-size:12.5px;padding:9px 11px;border-radius:10px;background:var(--surface-variant);line-height:1.45;">
          <span style="font-weight:700;">Giải thích:</span>
          ${renderExplanationHtml(q.explanation)}
        </div>
      </div>
    `;
  }

  function renderArenaSummary(a) {
    const total = Math.max(1, a.records.length);
    const accPct = Math.round((a.correctCount * 100) / total);
    const wrongRecords = a.records.filter((r) => !r.isCorrect);
    const displayed = a.summaryFilter === 'WRONG' ? wrongRecords : a.records;

    return `
      <div class="arena-screen">
        ${textbookWavesSvg()}
        <canvas id="fireworks-canvas" class="fireworks-canvas"></canvas>
        <div class="arena-inner" style="padding-top:20px;">
          <div class="card" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px;">
            <span class="pill" style="background:${a.terminatedByLeavingApp ? 'rgba(225,45,72,0.14)' : 'rgba(0,196,125,0.15)'};color:${a.terminatedByLeavingApp ? 'var(--wrong)' : 'var(--emerald-dark)'};">
              ${a.terminatedByLeavingApp ? 'Dừng thi do rời màn hình 3 lần' : 'Hoàn thành phiên ôn luyện!'}
            </span>
            <h2 class="h-display" style="font-size:24px;color:var(--primary);">${escapeHtml(resolveSessionModeName(a))}</h2>

            ${renderMasteryRingSvg(
              accPct / 100,
              114,
              11,
              accPct >= 70 ? 'var(--emerald)' : accPct >= 45 ? 'var(--gold)' : 'var(--wrong)',
              `<span class="mono" style="font-size:24px;font-weight:800;">${accPct}%</span>
               <span style="font-size:11px;color:var(--on-surface-muted);">chính xác</span>`
            )}

            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%;">
              <div style="padding:10px;border-radius:14px;background:var(--surface-variant);">
                <div class="mono" style="font-weight:800;font-size:16px;">${a.correctCount}/${total}</div>
                <div style="font-size:11.5px;color:var(--on-surface-muted);">Câu đúng</div>
              </div>
              <div style="padding:10px;border-radius:14px;background:var(--surface-variant);">
                <div class="mono" style="font-weight:800;font-size:16px;color:var(--flame);">${a.maxStreak}</div>
                <div style="font-size:11.5px;color:var(--on-surface-muted);">Chuỗi tối đa</div>
              </div>
              <div style="padding:10px;border-radius:14px;background:var(--surface-variant);">
                <div class="mono" style="font-weight:800;font-size:16px;">${a.sessionDurationSeconds}s</div>
                <div style="font-size:11.5px;color:var(--on-surface-muted);">Thời gian</div>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;width:100%;margin-top:4px;">
              <button class="btn btn-primary" id="btn-summary-replay" style="flex:1;">Làm lại chế độ này</button>
              <button class="btn btn-outline" id="btn-arena-exit" style="flex:1;">Về trang chủ</button>
            </div>
          </div>

          <div style="display:flex;gap:8px;">
            <button class="chip sum-filter-chip ${a.summaryFilter === 'ALL' ? 'selected' : ''}" data-filter="ALL">Tất cả (${a.records.length})</button>
            ${wrongRecords.length ? `<button class="chip sum-filter-chip ${a.summaryFilter === 'WRONG' ? 'selected' : ''}" data-filter="WRONG">Câu sai (${wrongRecords.length})</button>` : ''}
          </div>

          ${displayed.map((rec) => renderQuestionReviewCardHtml(rec.question, rec)).join('')}
        </div>
      </div>
    `;
  }

  // =========================================================================
  // MAIN RENDER & EVENT BINDING
  // =========================================================================
  const NAV_ITEMS = [
    { id: 'home', label: 'Trắc nghiệm', icon: 'home' },
    { id: 'essay', label: 'Tự luận', icon: 'essay' },
    { id: 'stats', label: 'Tiến độ', icon: 'stats' },
    { id: 'settings', label: 'Cài đặt', icon: 'settings' }
  ];

  function render() {
    applyTheme();
    const root = document.getElementById('app-root');

    if (!ui.splashDone) {
      root.innerHTML = renderSplash();
      return;
    }

    if (!store.profile.isOnboarded) {
      root.innerHTML = renderOnboarding();
      bindOnboardingEvents();
      return;
    }

    if (ui.route === 'arena') {
      root.innerHTML = renderArena();
      bindArenaEvents();
      return;
    }

    if (ui.route === 'essayArena') {
      root.innerHTML = renderEssayArena();
      bindEssayArenaEvents();
      return;
    }

    const stats = computeStats();
    let pageHtml = '';
    if (ui.route === 'home') pageHtml = renderHome(stats);
    else if (ui.route === 'essay') pageHtml = renderEssay();
    else if (ui.route === 'stats') pageHtml = renderStats(stats);
    else if (ui.route === 'settings') pageHtml = renderSettings();

    const navHtml = NAV_ITEMS.map((item) => `
      <button class="nav-item ${ui.route === item.id ? 'active' : ''}" data-route="${item.id}">
        <span class="nav-item-pill">${svgIcon(item.icon, 21)}</span>
        <span>${item.label}</span>
      </button>
    `).join('');

    root.innerHTML = `
      <div class="app-shell">
        <nav class="nav-rail" aria-label="Điều hướng chính">${navHtml}</nav>
        <main class="main-viewport">${pageHtml}</main>
        <nav class="nav-bottom" aria-label="Điều hướng dưới">${navHtml}</nav>
      </div>
    `;

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.route = btn.dataset.route;
        sound.updateBgm();
        render();
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    });

    if (ui.route === 'home') bindHomeEvents(stats);
    else if (ui.route === 'essay') bindEssayEvents();
    else if (ui.route === 'stats') bindStatsEvents();
    else if (ui.route === 'settings') bindSettingsEvents();
  }

  function bindOnboardingEvents() {
    document.getElementById('onboarding-avatar-btn')?.addEventListener('click', handleAvatarClick);
    document.getElementById('onboarding-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('ob-name');
      const errEl = document.getElementById('ob-name-err');
      const facultyInput = document.getElementById('ob-faculty');
      const facultyErrEl = document.getElementById('ob-faculty-err');
      const classInput = document.getElementById('ob-class');
      const classErrEl = document.getElementById('ob-class-err');

      const val = (nameInput?.value || '').trim();
      const facultyVal = (facultyInput?.value || '').trim();
      const classVal = (classInput?.value || '').trim();

      let hasError = false;
      if (!val) {
        nameInput?.classList.add('error');
        if (errEl) errEl.style.display = 'block';
        hasError = true;
      } else {
        nameInput?.classList.remove('error');
        if (errEl) errEl.style.display = 'none';
      }

      if (!facultyVal) {
        facultyInput?.classList.add('error');
        if (facultyErrEl) facultyErrEl.style.display = 'block';
        hasError = true;
      } else {
        facultyInput?.classList.remove('error');
        if (facultyErrEl) facultyErrEl.style.display = 'none';
      }

      classInput?.classList.remove('error');
      if (classErrEl) classErrEl.style.display = 'none';

      if (hasError) return;
      store.profile.fullName = val;
      store.profile.faculty = facultyVal;
      store.profile.className = classVal;
      store.profile.isOnboarded = true;
      saveStore();
      syncProgressToServer();
      render();
    });
  }

  function bindHomeEvents(stats) {
    document.getElementById('home-sound-btn')?.addEventListener('click', () => {
      store.settings.soundEnabled = !store.settings.soundEnabled;
      saveStore();
      render();
    });
    document.getElementById('btn-mode-practice')?.addEventListener('click', () => startQuiz('PRACTICE'));
    document.getElementById('btn-mode-test')?.addEventListener('click', () => {
      openModal(`
        <h3 class="h-title" style="font-size:20px;color:var(--title-red);">Quy chế Chế độ Kiểm tra</h3>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:13.5px;line-height:1.5;color:var(--on-surface);">
          <div>• <strong>Cấu trúc đề:</strong> 16 câu hỏi ngẫu nhiên (4 câu Chương I, 6 câu Chương II, 6 câu Chương III).</div>
          <div>• <strong>Thời gian làm bài:</strong> Giới hạn <strong>60 giây/câu</strong> (hết giờ hệ thống tự chuyển và ghi nhận chưa chọn).</div>
          <div>• <strong>Kỷ luật phòng thi:</strong> Không rời khỏi màn hình/chuyển tab quá <strong>3 lần</strong> (vi phạm 3 lần bài thi sẽ tự động dừng).</div>
          <div>• <strong>Giải thích & Tổng kết:</strong> Sau mỗi câu sẽ hiển thị đáp án đúng kèm giải thích; kết thúc bài thi lưu đầy đủ đáp án, giải thích và thời gian làm từng câu.</div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
          <button class="btn btn-outline" id="m-exam-cancel">Hủy</button>
          <button class="btn btn-crimson" id="m-exam-start">Tôi đã hiểu, Bắt đầu thi</button>
        </div>
      `, () => {
        document.getElementById('m-exam-cancel').onclick = closeModal;
        document.getElementById('m-exam-start').onclick = () => {
          closeModal();
          startQuiz('TEST_EXAM');
        };
      });
    });
    document.getElementById('btn-mode-bookmarked')?.addEventListener('click', () => startQuiz('BOOKMARKED'));

    document.getElementById('btn-mode-correct')?.addEventListener('click', () => {
      let chosenTarget = 80;
      openModal(`
        <h3 class="h-title" style="font-size:20px;">Đặt mục tiêu thông thạo</h3>
        <p style="margin:0;font-size:14px;color:var(--on-surface-muted);line-height:1.5;">
          Chọn mức độ thông thạo mục tiêu cho phiên Chế độ Câu đúng (300 câu xáo trộn, không tính giờ, chọn 1 đáp án và câu sai sẽ vòng lại đến khi đúng):
        </p>
        <div class="goal-minutes-row" id="mastery-target-row">
          ${[80, 90, 100].map((pct) => `
            <button class="goal-minute-btn ${pct === 80 ? 'selected' : ''}" data-pct="${pct}">${pct}%</button>
          `).join('')}
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
          <button class="btn btn-outline" id="m-goal-cancel">Hủy</button>
          <button class="btn btn-primary" id="m-goal-start">Bắt đầu (80%)</button>
        </div>
      `, () => {
        document.querySelectorAll('#mastery-target-row .goal-minute-btn').forEach((btn) => {
          btn.onclick = () => {
            chosenTarget = Number(btn.dataset.pct);
            document.querySelectorAll('#mastery-target-row .goal-minute-btn').forEach((b) => b.classList.remove('selected'));
            btn.classList.add('selected');
            document.getElementById('m-goal-start').textContent = `Bắt đầu (${chosenTarget}%)`;
          };
        });
        document.getElementById('m-goal-cancel').onclick = closeModal;
        document.getElementById('m-goal-start').onclick = () => {
          closeModal();
          startQuiz('CORRECT_MASTERY', 0, chosenTarget);
        };
      });
    });

    document.getElementById('btn-mode-retry')?.addEventListener('click', () => {
      if (stats.wrongReviewCount > 0) {
        startQuiz('RETRY_WRONG');
      } else {
        openModal(`
          <h3 class="h-title" style="font-size:19px;">Chưa có câu làm sai</h3>
          <p style="margin:0;font-size:14px;color:var(--on-surface-muted);">
            Tuyệt vời! Hiện tại bạn chưa có câu trả lời sai nào cần thử lại. Hãy luyện tập trong Chế độ Thực hành nhé.
          </p>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button class="btn btn-outline" id="m-nowrong-close">Đóng</button>
            <button class="btn btn-primary" id="m-nowrong-prac">Vào Thực hành</button>
          </div>
        `, () => {
          document.getElementById('m-nowrong-close').onclick = closeModal;
          document.getElementById('m-nowrong-prac').onclick = () => {
            closeModal();
            startQuiz('PRACTICE');
          };
        });
      }
    });

    document.querySelectorAll('.play-whole-chapter-btn').forEach((btn) => {
      btn.addEventListener('click', () => startQuiz('TOPIC_PRACTICE', Number(btn.dataset.topicId), 80, 0));
    });
    document.querySelectorAll('.play-unit-btn').forEach((btn) => {
      const unitId = Number(btn.dataset.unitId);
      const unit = CHAPTER_UNITS.find((u) => u.id === unitId);
      if (unit) btn.addEventListener('click', () => startQuiz('TOPIC_PRACTICE', unit.chapterId, 80, unit.id));
    });
  }

  function bindEssayEvents() {
    document.querySelectorAll('.essay-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.essayMode = btn.dataset.essayMode;
        render();
      });
    });

    // Outline mode
    document.querySelectorAll('.essay-topic-header').forEach((hdr) => {
      hdr.addEventListener('click', () => {
        const id = Number(hdr.dataset.topicId);
        ui.essayExpandedId = ui.essayExpandedId === id ? null : id;
        render();
      });
    });

    document.querySelectorAll('.essay-toggle-master-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.topicId);
        const list = store.essayProgress.masteredTopics;
        if (list.includes(id)) {
          store.essayProgress.masteredTopics = list.filter((x) => x !== id);
        } else {
          store.essayProgress.masteredTopics = [...list, id];
        }
        saveStore();
        render();
      });
    });

    document.querySelectorAll('.essay-go-practice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.essayPracticeId = Number(btn.dataset.topicId);
        ui.essayMode = 'practice';
        ui.essayShowRubric = false;
        render();
      });
    });

    // Flashcard mode
    document.querySelectorAll('.essay-fc-topic-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.essayFlashTopicId = Number(btn.dataset.topic);
        ui.essayFlashIdx = 0;
        ui.essayFlashFlipped = false;
        render();
      });
    });

    document.getElementById('essay-flashcard-box')?.addEventListener('click', () => {
      ui.essayFlashFlipped = !ui.essayFlashFlipped;
      render();
    });

    document.getElementById('btn-fc-prev')?.addEventListener('click', () => {
      const cards = getFilteredEssayFlashcards();
      if (!cards.length) return;
      ui.essayFlashIdx = (ui.essayFlashIdx - 1 + cards.length) % cards.length;
      ui.essayFlashFlipped = false;
      render();
    });

    document.getElementById('btn-fc-next')?.addEventListener('click', () => {
      const cards = getFilteredEssayFlashcards();
      if (!cards.length) return;
      ui.essayFlashIdx = (ui.essayFlashIdx + 1) % cards.length;
      ui.essayFlashFlipped = false;
      render();
    });

    document.getElementById('btn-fc-random')?.addEventListener('click', () => {
      const cards = getFilteredEssayFlashcards();
      if (!cards.length) return;
      ui.essayFlashIdx = Math.floor(Math.random() * cards.length);
      ui.essayFlashFlipped = false;
      render();
    });

    document.getElementById('btn-fc-toggle-remember')?.addEventListener('click', (e) => {
      const id = Number(e.currentTarget.dataset.cardId);
      const list = store.essayProgress.rememberedCards;
      if (list.includes(id)) {
        store.essayProgress.rememberedCards = list.filter((x) => x !== id);
      } else {
        store.essayProgress.rememberedCards = [...list, id];
      }
      saveStore();
      render();
    });

    document.getElementById('btn-ea-dismiss-warn')?.addEventListener('click', () => {
      ea.examLeaveWarningMessage = null;
      ea.isExamViolationActive = false;
      render();
    });

    bindEssayQuestionControls();
  }

  function bindEssayQuestionControls() {
    const findQ = (qid) => ui.essayArena?.questions?.find((x) => x.id === Number(qid)) || ESSAY_QUIZ.find((x) => x.id === Number(qid));

    const submitEssayQuestionAnswer = (qid) => {
      if (ui.essayQuizChecked[qid]) return;
      const q = findQ(qid);
      if (!q) return;
      ui.essayQuizChecked[qid] = true;
      const ok = evaluateEssayQuiz(q, ui.essayQuizAnswers[qid]);
      sound.playSfx(ok ? 'correct' : 'wrong');

      if (ok) {
        const list = store.essayProgress.quizCorrectIds || [];
        if (!list.includes(qid)) {
          store.essayProgress.quizCorrectIds = [...list, qid];
          saveStore();
        }
      }

      const ea = ui.essayArena;
      if (ea && !ea.isFinished) {
        ea.streak = ok ? ea.streak + 1 : 0;
        ea.maxStreak = Math.max(ea.maxStreak, ea.streak);
        ea.showExplanationSheet = store.settings.autoShowExplanation || !ok;
        const timeSpentSeconds = Math.max(1, Math.round((Date.now() - (ea.questionStartedAt || Date.now())) / 1000));
        const existingIdx = ea.records.findIndex((r) => r.question.id === q.id);
        const rec = { question: q, userAnswer: ui.essayQuizAnswers[qid], isCorrect: ok, timeSpentSeconds };
        if (existingIdx >= 0) ea.records[existingIdx] = rec;
        else ea.records.push(rec);
      }

      render();
      startEssayAutoNextIfNeeded();
    };

    document.querySelectorAll('.eq-mc-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.qid);
        if (ui.essayQuizChecked[qid]) return;
        ui.essayQuizAnswers[qid] = Number(btn.dataset.idx);
        submitEssayQuestionAnswer(qid);
      });
    });

    document.querySelectorAll('.eq-mr-chk').forEach((chk) => {
      chk.addEventListener('change', () => {
        const qid = Number(chk.dataset.qid);
        const idx = Number(chk.dataset.idx);
        const cur = Array.isArray(ui.essayQuizAnswers[qid]) ? ui.essayQuizAnswers[qid] : [];
        ui.essayQuizAnswers[qid] = chk.checked ? [...new Set([...cur, idx])] : cur.filter((x) => x !== idx);
        ui.essayQuizChecked[qid] = false;
        render();
      });
    });

    document.querySelectorAll('.eq-tf-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.qid);
        ui.essayQuizAnswers[qid] = btn.dataset.val === 'true';
        ui.essayQuizChecked[qid] = false;
        render();
      });
    });

    document.querySelectorAll('.cw-cell-input').forEach((inp) => {
      const syncCrosswordValue = (qid) => {
        const q = findQ(qid);
        const grid = inp.closest('.cw-grid');
        if (!q || !grid) return;
        const targetChars = Array.from(q.answer);
        const hintSet = new Set(q.hintIndices || []);
        const built = targetChars.map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (hintSet.has(idx)) return ch;
          const cell = grid.querySelector(`.cw-cell-input[data-cidx="${idx}"]`);
          return (cell?.value || '').trim().toUpperCase() || ' ';
        }).join('');
        ui.essayQuizAnswers[qid] = built;
        ui.essayQuizChecked[qid] = false;
      };

      inp.addEventListener('input', () => {
        const qid = Number(inp.dataset.qid);
        if (inp.readOnly) return;
        const v = inp.value.slice(-1).toUpperCase();
        inp.value = v;
        inp.classList.toggle('filled', !!v);
        syncCrosswordValue(qid);
        if (v) {
          const grid = inp.closest('.cw-grid');
          const editables = Array.from(grid.querySelectorAll('.cw-cell-input:not([readonly])'));
          const pos = editables.indexOf(inp);
          if (pos >= 0 && pos + 1 < editables.length) editables[pos + 1].focus();
        }
      });

      inp.addEventListener('keydown', (e) => {
        if (inp.readOnly) return;
        if (e.key === 'Backspace' && !inp.value) {
          const grid = inp.closest('.cw-grid');
          const editables = Array.from(grid.querySelectorAll('.cw-cell-input:not([readonly])'));
          const pos = editables.indexOf(inp);
          if (pos > 0) {
            editables[pos - 1].focus();
          }
        }
      });
    });

    document.querySelectorAll('.eq-seq-up').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.qid);
        const pos = Number(btn.dataset.pos);
        const arr = [...(ui.essayQuizAnswers[qid] || [])];
        if (pos > 0) {
          [arr[pos - 1], arr[pos]] = [arr[pos], arr[pos - 1]];
          ui.essayQuizAnswers[qid] = arr;
          ui.essayQuizChecked[qid] = false;
          render();
        }
      });
    });

    document.querySelectorAll('.eq-seq-down').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.qid);
        const pos = Number(btn.dataset.pos);
        const arr = [...(ui.essayQuizAnswers[qid] || [])];
        if (pos < arr.length - 1) {
          [arr[pos], arr[pos + 1]] = [arr[pos + 1], arr[pos]];
          ui.essayQuizAnswers[qid] = arr;
          ui.essayQuizChecked[qid] = false;
          render();
        }
      });
    });

    document.querySelectorAll('.eq-match-sel').forEach((sel) => {
      sel.addEventListener('change', () => {
        const qid = Number(sel.dataset.qid);
        const idx = Number(sel.dataset.idx);
        const map = { ...(ui.essayQuizAnswers[qid] || {}) };
        map[idx] = sel.value;
        ui.essayQuizAnswers[qid] = map;
        ui.essayQuizChecked[qid] = false;
        render();
      });
    });

    document.querySelectorAll('.eq-fb-input').forEach((inp) => {
      inp.addEventListener('input', () => {
        const qid = Number(inp.dataset.qid);
        const bIdx = Number(inp.dataset.bidx);
        const arr = [...(ui.essayQuizAnswers[qid] || [])];
        arr[bIdx] = inp.value;
        ui.essayQuizAnswers[qid] = arr;
        ui.essayQuizChecked[qid] = false;
      });
    });

    document.querySelectorAll('.eq-dw-word').forEach((btn) => {
      btn.addEventListener('dragstart', (e) => {
        e.dataTransfer?.setData('text/plain', btn.dataset.word || '');
      });
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.qid);
        const q = findQ(qid);
        if (!q) return;
        const arr = [...(ui.essayQuizAnswers[qid] || [])];
        let targetIdx = -1;
        for (let i = 0; i < q.answers.length; i++) {
          if (!arr[i]) { targetIdx = i; break; }
        }
        if (targetIdx === -1) return;
        arr[targetIdx] = btn.dataset.word;
        ui.essayQuizAnswers[qid] = arr;
        ui.essayQuizChecked[qid] = false;
        render();
      });
    });

    document.querySelectorAll('.eq-dw-blank').forEach((btn) => {
      btn.addEventListener('dragover', (e) => e.preventDefault());
      btn.addEventListener('drop', (e) => {
        e.preventDefault();
        const w = e.dataTransfer?.getData('text/plain');
        if (!w) return;
        const qid = Number(btn.dataset.qid);
        const bIdx = Number(btn.dataset.bidx);
        const arr = [...(ui.essayQuizAnswers[qid] || [])];
        arr[bIdx] = w;
        ui.essayQuizAnswers[qid] = arr;
        ui.essayQuizChecked[qid] = false;
        render();
      });
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.qid);
        const bIdx = Number(btn.dataset.bidx);
        const arr = [...(ui.essayQuizAnswers[qid] || [])];
        arr[bIdx] = '';
        ui.essayQuizAnswers[qid] = arr;
        ui.essayQuizChecked[qid] = false;
        render();
      });
    });

    document.querySelectorAll('.eq-check-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        submitEssayQuestionAnswer(Number(btn.dataset.qid));
      });
    });

    document.querySelectorAll('.eq-reset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.qid);
        delete ui.essayQuizAnswers[qid];
        ui.essayQuizChecked[qid] = false;
        render();
      });
    });

  }

  function bindEssayArenaEvents() {
    const ea = ui.essayArena;
    if (!ea) return;

    document.getElementById('btn-ea-exit')?.addEventListener('click', () => {
      openModal(`
        <h3 class="h-title" style="font-size:19px;">Thoát phiên ôn luyện?</h3>
        <p style="margin:0;font-size:14px;color:var(--on-surface-muted);">Tiến độ các câu đã trả lời đúng vẫn được lưu lại.</p>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn btn-outline" id="m-ea-stay">Tiếp tục làm</button>
          <button class="btn btn-crimson" id="m-ea-leave">Thoát</button>
        </div>
      `, () => {
        document.getElementById('m-ea-stay').onclick = closeModal;
        document.getElementById('m-ea-leave').onclick = () => {
          closeModal();
          clearEssayAutoNextTimer();
          ui.essayArena = null;
          ui.route = 'essay';
          sound.updateBgm();
          render();
        };
      });
    });

    document.getElementById('btn-ea-autonext')?.addEventListener('click', () => {
      store.settings.autoNextEnabled = !store.settings.autoNextEnabled;
      saveStore();
      const q = ea.questions[ea.currentIndex];
      if (store.settings.autoNextEnabled && q && ui.essayQuizChecked[q.id]) {
        startEssayAutoNextIfNeeded();
      } else {
        clearEssayAutoNextTimer();
      }
      render();
    });

    document.getElementById('btn-ea-sound')?.addEventListener('click', () => {
      store.settings.soundEnabled = !store.settings.soundEnabled;
      saveStore();
      sound.updateBgm();
      render();
    });

    document.getElementById('btn-ea-toggle-explain')?.addEventListener('click', () => {
      ea.showExplanationSheet = !ea.showExplanationSheet;
      render();
    });

    document.getElementById('btn-ea-next')?.addEventListener('click', advanceEssayArenaQuestion);

    document.querySelectorAll('.ea-sum-filter-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        ea.summaryFilter = btn.dataset.filter;
        render();
      });
    });

    document.getElementById('btn-ea-view-answer')?.addEventListener('click', () => {
      clearEssayAutoNextTimer();
      const tId = ea.topicId;
      ui.essayArena = null;
      ui.route = 'essay';
      ui.essayMode = 'outline';
      ui.essayExpandedId = tId;
      sound.updateBgm();
      render();
    });

    document.getElementById('btn-ea-retry')?.addEventListener('click', () => {
      startEssayUnlockArena(ea.topicId);
    });

    document.getElementById('btn-ea-back')?.addEventListener('click', () => {
      clearEssayAutoNextTimer();
      ui.essayArena = null;
      ui.route = 'essay';
      ui.essayMode = 'outline';
      sound.updateBgm();
      render();
    });

    document.getElementById('btn-ea-dismiss-warn')?.addEventListener('click', () => {
      ea.examLeaveWarningMessage = null;
      ea.isExamViolationActive = false;
      render();
    });

    bindEssayQuestionControls();
  }

  function bindStatsEvents() {
    drawSessionsChart();

    document.querySelectorAll('.goal-minute-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.studyGoal.dailyTargetMinutes = Number(btn.dataset.minutes);
        saveStore();
        render();
      });
    });

    document.querySelectorAll('.study-day-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const day = Number(btn.dataset.day);
        const days = store.studyGoal.selectedDaysOfWeek;
        if (days.includes(day)) store.studyGoal.selectedDaysOfWeek = days.filter((d) => d !== day);
        else store.studyGoal.selectedDaysOfWeek = [...days, day].sort((a, b) => a - b);
        saveStore();
        render();
      });
    });

    document.getElementById('study-notif-toggle')?.addEventListener('change', async (e) => {
      const checked = e.target.checked;
      if (checked && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        try {
          const perm = await Notification.requestPermission();
          if (perm !== 'granted') {
            store.studyGoal.notificationsEnabled = false;
            saveStore();
            render();
            showToast('Bạn cần cấp quyền Thông báo để nhận nhắc nhở học tập.');
            return;
          }
        } catch {}
      }
      store.studyGoal.notificationsEnabled = checked;
      saveStore();
      render();
    });

    document.getElementById('study-reminder-time-input')?.addEventListener('change', (e) => {
      const [hh, mm] = (e.target.value || '20:00').split(':').map(Number);
      if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
        store.studyGoal.reminderHour = hh;
        store.studyGoal.reminderMinute = mm;
        store.studyGoal.lastNotifiedDateKey = 0;
        saveStore();
        showToast(`Đã đặt giờ nhắc lúc ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`);
      }
    });

    document.getElementById('btn-test-notif')?.addEventListener('click', async () => {
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        try { await Notification.requestPermission(); } catch {}
      }
      sendStudyNotification(true);
    });

    document.querySelectorAll('.session-history-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sId = Number(btn.dataset.sessionId);
        const session = store.sessions.find((s) => s.id === sId);
        if (!session) return;
        const acc = session.totalQuestions > 0 ? Math.round((session.correctAnswers * 100) / session.totalQuestions) : 0;
        const recs = session.records || [];
        openModal(`
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <h3 class="h-title" style="font-size:18px;">${escapeHtml(session.modeName)}</h3>
            <button class="icon-btn" id="m-session-close">${svgIcon('close', 20)}</button>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px;border-radius:16px;background:var(--surface-variant);">
            ${renderMasteryRingSvg(
              acc / 100,
              92,
              9,
              acc >= 70 ? 'var(--emerald)' : acc >= 45 ? 'var(--gold)' : 'var(--wrong)',
              `<span class="mono" style="font-size:20px;font-weight:800;">${acc}%</span>
               <span style="font-size:10.5px;color:var(--on-surface-muted);">chính xác</span>`
            )}
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%;text-align:center;">
              <div style="padding:8px;border-radius:12px;background:var(--surface);">
                <div class="mono" style="font-weight:800;font-size:15px;">${session.correctAnswers}/${session.totalQuestions}</div>
                <div style="font-size:11px;color:var(--on-surface-muted);">Câu đúng</div>
              </div>
              <div style="padding:8px;border-radius:12px;background:var(--surface);">
                <div class="mono" style="font-weight:800;font-size:15px;color:var(--flame);">${session.maxStreak || 0}</div>
                <div style="font-size:11px;color:var(--on-surface-muted);">Chuỗi tối đa</div>
              </div>
              <div style="padding:8px;border-radius:12px;background:var(--surface);">
                <div class="mono" style="font-weight:800;font-size:15px;">${session.durationSeconds}s</div>
                <div style="font-size:11px;color:var(--on-surface-muted);">Thời gian</div>
              </div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${recs.length === 0 ? `<div style="color:var(--on-surface-muted);font-size:13.5px;">Chưa có dữ liệu chi tiết từng câu.</div>` : recs.map((r, idx) => {
              if (session.isEssaySession || r.essayQuestion) {
                return renderEssayArenaReviewCard({
                  question: r.essayQuestion,
                  userAnswer: r.userAnswer,
                  isCorrect: r.isCorrect,
                  timeSpentSeconds: r.timeSpentSeconds
                }, idx);
              }
              const q = QUESTIONS_BY_ID[r.qId];
              if (!q) return '';
              return renderQuestionReviewCardHtml(q, r);
            }).join('')}
          </div>
        `, () => {
          document.getElementById('m-session-close').onclick = closeModal;
        }, true);
      });
    });
  }

  function bindSettingsEvents() {
    document.getElementById('settings-avatar-btn')?.addEventListener('click', handleAvatarClick);
    document.getElementById('btn-save-profile')?.addEventListener('click', () => {
      const name = (document.getElementById('set-name')?.value || '').trim();
      const facultyVal = (document.getElementById('set-faculty')?.value || '').trim();
      const classVal = (document.getElementById('set-class')?.value || '').trim();
      if (!name || !facultyVal) {
        showToast('Vui lòng nhập đầy đủ Họ tên và Khoa/Bộ môn');
        return;
      }
      store.profile.fullName = name;
      store.profile.faculty = facultyVal;
      store.profile.className = classVal;
      saveStore();
      syncProgressToServer();
      render();
      showToast('Đã lưu thông tin cá nhân');
    });

    document.getElementById('set-timer-switch')?.addEventListener('change', (e) => {
      store.settings.timerEnabled = e.target.checked;
      saveStore();
      render();
    });
    document.querySelectorAll('.set-sec-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.settings.secondsPerQuestion = Number(btn.dataset.sec);
        saveStore();
        render();
      });
    });
    document.getElementById('set-explain-switch')?.addEventListener('change', (e) => {
      store.settings.autoShowExplanation = e.target.checked;
      saveStore();
    });
    document.getElementById('set-sound-switch')?.addEventListener('change', (e) => {
      store.settings.soundEnabled = e.target.checked;
      saveStore();
      sound.updateBgm();
    });
    document.getElementById('set-haptic-switch')?.addEventListener('change', (e) => {
      store.settings.hapticFeedback = e.target.checked;
      saveStore();
    });
    document.querySelectorAll('.set-theme-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.settings.themeMode = Number(btn.dataset.themeMode);
        saveStore();
        render();
      });
    });

    document.getElementById('btn-feedback-bug')?.addEventListener('click', () => {
      openModal(`
        <h3 class="h-title" style="font-size:19px;color:var(--primary);">Lưu ý trước khi Góp ý &amp; Báo lỗi</h3>
        <div style="background:var(--surface-variant);border:1px solid var(--outline);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;font-size:13.5px;line-height:1.5;color:var(--on-surface);">
          <div>• Chỉ tiếp nhận <strong>góp ý cải thiện website</strong> và <strong>báo lỗi</strong> trong quá trình sử dụng.</div>
          <div>• <strong>Không</strong> góp ý hay nhắn tin nhằm mục đích <strong>xin đáp án câu hỏi</strong>.</div>
          <div>• Vui lòng <strong>tôn trọng quy tắc ứng xử trên mạng xã hội</strong>, giao tiếp văn minh, lịch sự.</div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
          <button type="button" class="btn btn-outline" id="m-fb-cancel">Đóng</button>
          <a href="https://m.me/vudatz" target="_blank" rel="noopener noreferrer" class="btn btn-primary" id="m-fb-agree" style="text-decoration:none;">Tôi đã đọc và đồng ý</a>
        </div>
      `, () => {
        document.getElementById('m-fb-cancel').onclick = closeModal;
        document.getElementById('m-fb-agree').onclick = () => {
          closeModal();
        };
      });
    });

    document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
      openModal(`
        <h3 class="h-title" style="font-size:19px;">Xóa toàn bộ tiến độ?</h3>
        <p style="margin:0;font-size:14px;color:var(--on-surface-muted);">
          Điểm XP, chuỗi ngày học, thời gian đã học, lịch sử thi thử, danh sách câu sai và câu đã lưu sẽ được đặt lại về ban đầu.
        </p>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn btn-outline" id="m-reset-cancel">Hủy</button>
          <button class="btn btn-crimson" id="m-reset-ok">Xóa tiến độ</button>
        </div>
      `, () => {
        document.getElementById('m-reset-cancel').onclick = closeModal;
        document.getElementById('m-reset-ok').onclick = () => {
          const fresh = defaultStore();
          store.progressMap = fresh.progressMap;
          store.sessions = fresh.sessions;
          store.gamification = fresh.gamification;
          store.studyGoal = fresh.studyGoal;
          store.studyTime = fresh.studyTime;
          store.essayProgress = fresh.essayProgress;
          ui.essayMode = 'outline';
          ui.essayExpandedId = null;
          ui.essayFlashIdx = 0;
          ui.essayFlashFlipped = false;
          ui.essayArena = null;
          ui.arena = null;
          saveStore();
          closeModal();
          render();
          showToast('Đã đặt lại toàn bộ tiến độ ôn tập');
        };
      });
    });
  }

  function bindArenaEvents() {
    const a = ui.arena;
    if (!a) return;

    document.getElementById('btn-arena-exit')?.addEventListener('click', () => {
      clearInterval(arenaTimerHandle);
      ui.arena = null;
      ui.route = 'home';
      sound.updateBgm();
      render();
    });

    document.getElementById('btn-summary-replay')?.addEventListener('click', () => {
      const r = ui.lastQuizRequest;
      startQuiz(r.mode, r.topicId, r.masteryTargetPercent, r.chapterUnitId);
    });

    document.querySelectorAll('.sum-filter-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        a.summaryFilter = btn.dataset.filter;
        render();
      });
    });

    document.getElementById('btn-arena-close')?.addEventListener('click', () => {
      if (isExamLocked()) {
        openModal(`
          <h3 class="h-title" style="font-size:19px;">Chế độ Kiểm tra đang khóa</h3>
          <p style="margin:0;font-size:14px;color:var(--on-surface-muted);">
            Bạn cần hoàn thành hết 16 câu trong Chế độ Kiểm tra. Nếu cố tình rời màn hình, hệ thống sẽ tính vi phạm!
          </p>
          <button class="btn btn-primary" id="m-exam-stay">Tiếp tục làm bài</button>
        `, () => {
          document.getElementById('m-exam-stay').onclick = closeModal;
        });
        return;
      }
      if (a.records.length === 0) {
        clearInterval(arenaTimerHandle);
        ui.arena = null;
        ui.route = 'home';
        sound.updateBgm();
        render();
        return;
      }
      openModal(`
        <h3 class="h-title" style="font-size:19px;">Thoát phiên ôn luyện?</h3>
        <p style="margin:0;font-size:14px;color:var(--on-surface-muted);">
          Bạn đã làm ${a.records.length} câu. Tiến độ của các câu đã trả lời sẽ được lưu vào Lịch sử.
        </p>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn btn-outline" id="m-exit-stay">Làm tiếp</button>
          <button class="btn btn-crimson" id="m-exit-leave">Lưu &amp; Thoát</button>
        </div>
      `, () => {
        document.getElementById('m-exit-stay').onclick = closeModal;
        document.getElementById('m-exit-leave').onclick = () => {
          closeModal();
          clearInterval(arenaTimerHandle);
          if (!a.hasSavedSession && a.records.length > 0) {
            const dur = Math.max(1, Math.floor((Date.now() - a.sessionStartMillis) / 1000));
            const corr = a.records.filter((r) => r.isCorrect).length;
            completeSession(
              `${resolveSessionModeName(a)} (Đã làm ${a.records.length} câu)`,
              a.topicId,
              a.records.length,
              corr,
              a.score,
              a.maxStreak,
              dur,
              a.records
            );
          }
          ui.arena = null;
          ui.route = 'home';
          sound.updateBgm();
          render();
        };
      });
    });

    document.getElementById('btn-arena-autonext')?.addEventListener('click', () => {
      store.settings.autoNextEnabled = !store.settings.autoNextEnabled;
      saveStore();
      if (store.settings.autoNextEnabled && a.isAnswered) {
        startAutoNextCountdownIfNeeded();
      } else {
        clearAutoNextTimer();
      }
      render();
    });

    document.getElementById('btn-arena-bookmark')?.addEventListener('click', () => {
      const q = currentArenaQuestion(a);
      if (!q) return;
      const prev = store.progressMap[q.id] || { attempts: 0, correctCount: 0, wrongCount: 0, isMastered: false, isBookmarked: false, lastAnsweredAt: 0, lastWasCorrect: false };
      store.progressMap[q.id] = { ...prev, isBookmarked: !prev.isBookmarked };
      saveStore();
      render();
    });

    document.getElementById('btn-arena-sound')?.addEventListener('click', () => {
      store.settings.soundEnabled = !store.settings.soundEnabled;
      saveStore();
      sound.updateBgm();
      render();
    });

    document.getElementById('btn-skip-redemption')?.addEventListener('click', advanceAfterRedemption);

    document.querySelectorAll('.option-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        submitArenaAnswer(Number(btn.dataset.origIdx));
      });
    });

    document.getElementById('btn-toggle-explain')?.addEventListener('click', () => {
      a.showExplanationSheet = !a.showExplanationSheet;
      render();
    });

    document.getElementById('btn-arena-next')?.addEventListener('click', nextArenaQuestion);

    document.getElementById('btn-dismiss-exam-warn')?.addEventListener('click', () => {
      a.examLeaveWarningMessage = null;
      a.isExamViolationActive = false;
      render();
      startArenaTimerIfNeeded();
    });
  }

  // =========================================================================
  // BOOTSTRAP & LIVE STUDY TIMER
  // =========================================================================
  render();
  setTimeout(() => {
    ui.splashDone = true;
    render();
  }, 1150);

  let unsavedTicks = 0;
  let reminderTicks = 0;
  function isActivelyStudying() {
    if (!ui.splashDone || !store.profile.isOnboarded || document.hidden) return false;
    if (ui.route === 'essay') return true;
    if (ui.route === 'essayArena' && ui.essayArena && !ui.essayArena.isFinished) return true;
    if (
      ui.route === 'arena' &&
      ui.arena &&
      !ui.arena.isFinished &&
      !ui.arena.isEmptySet &&
      !ui.arena.examLeaveWarningMessage
    ) {
      return true;
    }
    return false;
  }

  setInterval(() => {
    if (!ui.splashDone || !store.profile.isOnboarded || document.hidden) return;
    reminderTicks += 1;
    if (reminderTicks >= 5) {
      reminderTicks = 0;
      checkScheduledReminderTick();
    }

    if (!isActivelyStudying()) return;

    const todayKey = currentLocalDateKey();
    if (store.studyTime.lastStudyDateKey !== todayKey) {
      store.studyTime.todayStudySeconds = 0;
      store.studyTime.lastStudyDateKey = todayKey;
    }
    store.studyTime.totalStudySeconds += 1;
    store.studyTime.todayStudySeconds += 1;
    unsavedTicks += 1;
    if (unsavedTicks >= 5) {
      unsavedTicks = 0;
      saveStore();
    }

    if (ui.route === 'stats') {
      const kpiEl = document.getElementById('kpi-total-study-time');
      const todayEl = document.getElementById('goal-today-time');
      const totalEl = document.getElementById('goal-total-time');
      const pctEl = document.getElementById('goal-progress-pct');
      const barEl = document.getElementById('goal-progress-bar');
      const badgeEl = document.getElementById('goal-status-badge');
      if (kpiEl) kpiEl.textContent = formatCompactDuration(store.studyTime.totalStudySeconds);
      if (todayEl) todayEl.textContent = formatDetailedDuration(store.studyTime.todayStudySeconds);
      if (totalEl) totalEl.textContent = formatDetailedDuration(store.studyTime.totalStudySeconds);
      const targetSec = Math.max(1, store.studyGoal.dailyTargetMinutes * 60);
      const ratio = Math.min(1, store.studyTime.todayStudySeconds / targetSec);
      const pct = Math.round(ratio * 100);
      const done = store.studyTime.todayStudySeconds >= targetSec;
      const rem = Math.max(0, Math.ceil((targetSec - store.studyTime.todayStudySeconds) / 60));
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (barEl) barEl.style.width = `${pct}%`;
      if (badgeEl) badgeEl.textContent = done ? 'Đạt mục tiêu' : `Còn ${rem} phút`;
    }
  }, 1000);
})();
