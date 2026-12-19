/**
 * BAUST In-course Mark Calculation - UI Controller
 */

(function () {
  'use strict';

  const { COURSE_CONFIG, GRADING_SCALE } = window.BAUST_CONFIG;
  const CALC = window.BAUST_CALC;

  const THEME_STORAGE_KEY = 'baust-incourse-theme';
  const LANG_STORAGE_KEY = 'baust-incourse-lang';
  const STATE_STORAGE_KEY = 'baust-incourse-state-v2';
  const LEGACY_STATE_KEY = 'baust-incourse-state-v1';
  const COURSES_STORAGE_KEY = 'baust-incourse-courses-v1';

  const I18N = {
    en: {
      appTitle: 'BAUST In-course Mark Calculation',
      appSubtitle: 'CT 45 · Assignment 15 · Performance 15 · Mid Term 45',
      ctTitle: 'Class Test (CT) Marks',
      ctDesc: 'Each CT is normalized to 15; best 2 count toward 45.',
      outOf45: 'Out of 45',
      outOf75: 'Out of 75',
      outOf120: 'Out of 120',
      absent: 'Absent',
      obtained: 'Obtained',
      outOf: 'Out of',
      customMax: 'Custom max',
      pending: 'Pending',
      counted: 'Counted',
      dropped: 'Dropped',
      otherTitle: 'Other In-course Marks',
      otherDesc: 'Empty fields are treated as 0.',
      assignment: 'Assignment',
      performance: 'Class Performance',
      midTerm: 'Mid Term',
      totalInCourse: 'Total In-course',
      ctShort: 'CT',
      perfShort: 'Performance',
      midShort: 'Mid',
      copySummary: 'Copy Summary',
      copied: 'Copied',
      downloadCard: 'Result Card',
      shareLink: 'Share Link',
      saveCourse: 'Save Course',
      updateCourse: 'Update Course',
      cancel: 'Cancel',
      reset: 'Reset',
      estimatorTitle: 'Estimate Final Exam Mark (Optional)',
      estimatorDesc: 'Find the approximate final exam range out of 180 for a target grade.',
      modeTarget: 'Target Grade',
      modeRange: 'Grade Range',
      securedShort: 'Secured!',
      viewScale: 'View grading scale (BAUST / UGC)',
      coursesTitle: 'Saved Courses & Semester',
      coursesDesc: 'Save courses locally in your browser to compare marks and estimate SGPA.',
      coursesCount: 'Courses',
      creditsCount: 'Credits',
      expSgpa: 'Exp. SGPA',
      courseNameLabel: 'Course Code / Name',
      creditLabel: 'Credit Hour (opt.)',
      targetGradeLabel: 'Target Grade (opt.)',
      emptyCourses: 'No courses saved yet. Enter your marks above and save a course to track your semester.',
      load: 'Load',
      edit: 'Edit',
      del: 'Delete',
      enterCtPrompt: 'Enter CT marks. Empty fields count as 0.',
      summaryCopied: 'Summary copied to clipboard.',
      shareLinkCopied: 'Shareable link copied to clipboard.',
      cardDownloaded: 'Result card PNG downloaded.',
      loadedShared: 'Loaded shared calculation from link.',
      marksReset: 'All marks reset.',
      cardTableTitle: 'FINAL EXAM TARGETS BY GRADE (OUT OF 180)',
      cardColGrade: 'Grade',
      cardColGp: 'GP',
      cardColTotal: 'Total (300)',
      cardColNeed: 'Need in Final (180)',
      cardSecured: 'Secured',
      cardNotAchievable: 'Not achievable',
    },
    bn: {
      appTitle: 'BAUST ইন-কোর্স নম্বর হিসাব',
      appSubtitle: 'সিটি ৪৫ · অ্যাসাইনমেন্ট ১৫ · পারফরম্যান্স ১৫ · মিড টার্ম ৪৫',
      ctTitle: 'ক্লাস টেস্ট (CT) নম্বর',
      ctDesc: 'প্রতিটি সিটি ১৫-তে রূপান্তরিত হয়; সেরা ২টি মিলে ৪৫ নম্বর।',
      outOf45: '৪৫ এর মধ্যে',
      outOf75: '৭৫ এর মধ্যে',
      outOf120: '১২০ এর মধ্যে',
      absent: 'অনুপস্থিত',
      obtained: 'প্রাপ্ত নম্বর',
      outOf: 'পূর্ণমান',
      customMax: 'কাস্টম পূর্ণমান',
      pending: 'বাকি',
      counted: 'গণ্য',
      dropped: 'বাদ',
      otherTitle: 'অন্যান্য ইন-কোর্স নম্বর',
      otherDesc: 'খালি ঘর ০ হিসেবে গণ্য হবে।',
      assignment: 'অ্যাসাইনমেন্ট',
      performance: 'ক্লাস পারফরম্যান্স',
      midTerm: 'মিড টার্ম',
      totalInCourse: 'মোট ইন-কোর্স',
      ctShort: 'সিটি',
      perfShort: 'পারফরম্যান্স',
      midShort: 'মিড',
      copySummary: 'সারাংশ কপি',
      copied: 'কপি হয়েছে',
      downloadCard: 'রেজাল্ট কার্ড',
      shareLink: 'শেয়ার লিংক',
      saveCourse: 'কোর্স সেভ',
      updateCourse: 'আপডেট করুন',
      cancel: 'বাতিল',
      reset: 'রিসেট',
      estimatorTitle: 'ফাইনাল পরীক্ষার নম্বর অনুমান (ঐচ্ছিক)',
      estimatorDesc: 'কাঙ্ক্ষিত গ্রেডের জন্য ১৮০-এর মধ্যে প্রয়োজনীয় ফাইনাল নম্বর দেখুন।',
      modeTarget: 'টার্গেট গ্রেড',
      modeRange: 'গ্রেড রেঞ্জ',
      securedShort: 'নিশ্চিত!',
      viewScale: 'গ্রেডিং স্কেল দেখুন (BAUST / UGC)',
      coursesTitle: 'সংরক্ষিত কোর্স ও সেমিস্টার',
      coursesDesc: 'ব্রাউজারে কোর্স সেভ করে নম্বর তুলনা ও সম্ভাব্য SGPA হিসাব করুন।',
      coursesCount: 'কোর্স',
      creditsCount: 'ক্রেডিট',
      expSgpa: 'সম্ভাব্য SGPA',
      courseNameLabel: 'কোর্স কোড / নাম',
      creditLabel: 'ক্রেডিট আওয়ার (ঐচ্ছিক)',
      targetGradeLabel: 'টার্গেট গ্রেড (ঐচ্ছিক)',
      emptyCourses: 'এখনো কোনো কোর্স সেভ করা হয়নি। উপরে নম্বর দিয়ে কোর্স সেভ করুন।',
      load: 'লোড',
      edit: 'এডিট',
      del: 'মুছুন',
      enterCtPrompt: 'সিটি নম্বর লিখুন। খালি ঘর ০ হিসেবে গণ্য হবে।',
      summaryCopied: 'সারাংশ ক্লিপবোর্ডে কপি হয়েছে।',
      shareLinkCopied: 'শেয়ার লিংক ক্লিপবোর্ডে কপি হয়েছে।',
      cardDownloaded: 'রেজাল্ট কার্ড PNG ডাউনলোড হয়েছে।',
      loadedShared: 'শেয়ার করা লিংক থেকে নম্বর লোড হয়েছে।',
      marksReset: 'সব নম্বর রিসেট করা হয়েছে।',
      cardTableTitle: 'সকল গ্রেডের জন্য প্রয়োজনীয় ফাইনাল নম্বর (১৮০-এর মধ্যে)',
      cardColGrade: 'গ্রেড',
      cardColGp: 'জিপি',
      cardColTotal: 'মোট (৩০০)',
      cardColNeed: 'ফাইনালে প্রয়োজন (১৮০)',
      cardSecured: 'নিশ্চিত',
      cardNotAchievable: 'অর্জনযোগ্য নয়',
    },
  };

  let currentLang = 'en';

  function createDefaultCtItem() {
    return {
      obtained: '',
      fullPreset: String(COURSE_CONFIG.defaultCtFullMarks),
      customFull: '',
      isAbsent: false,
    };
  }

  const state = {
    cts: [createDefaultCtItem(), createDefaultCtItem(), createDefaultCtItem()],
    assignment: '',
    performance: '',
    midTerm: '',
    estimatorOpen: false,
    estimatorMode: 'target',
    selectedGrade: GRADING_SCALE[0] ? GRADING_SCALE[0].grade : 'A+',
  };

  let savedCourses = [];
  let editingCourseId = null;

  let statusTimer = null;
  let copyTimer = null;
  let deferredInstallPrompt = null;

  const els = {
    metaThemeColor: document.getElementById('meta-theme-color'),
    langEnBtn: document.getElementById('lang-en-btn'),
    langBnBtn: document.getElementById('lang-bn-btn'),
    installBtn: document.getElementById('install-btn'),
    themeToggle: document.getElementById('theme-toggle'),
    ctRows: [
      document.getElementById('ct-row-0'),
      document.getElementById('ct-row-1'),
      document.getElementById('ct-row-2'),
    ],
    ctNorms: [
      document.getElementById('ct-norm-0'),
      document.getElementById('ct-norm-1'),
      document.getElementById('ct-norm-2'),
    ],
    ctAbsentChecks: [
      document.getElementById('ct-absent-0'),
      document.getElementById('ct-absent-1'),
      document.getElementById('ct-absent-2'),
    ],
    ctAbsentBadges: [
      document.getElementById('ct-absent-badge-0'),
      document.getElementById('ct-absent-badge-1'),
      document.getElementById('ct-absent-badge-2'),
    ],
    ctBadges: [
      document.getElementById('ct-badge-0'),
      document.getElementById('ct-badge-1'),
      document.getElementById('ct-badge-2'),
    ],
    ctInputsWraps: [
      document.getElementById('ct-inputs-wrap-0'),
      document.getElementById('ct-inputs-wrap-1'),
      document.getElementById('ct-inputs-wrap-2'),
    ],
    ctInputs: [
      document.getElementById('ct-1'),
      document.getElementById('ct-2'),
      document.getElementById('ct-3'),
    ],
    ctFullSelects: [
      document.getElementById('ct-full-0'),
      document.getElementById('ct-full-1'),
      document.getElementById('ct-full-2'),
    ],
    ctCustomWraps: [
      document.getElementById('ct-custom-wrap-0'),
      document.getElementById('ct-custom-wrap-1'),
      document.getElementById('ct-custom-wrap-2'),
    ],
    ctCustomInputs: [
      document.getElementById('ct-custom-0'),
      document.getElementById('ct-custom-1'),
      document.getElementById('ct-custom-2'),
    ],
    ctNotice: document.getElementById('ct-notice'),
    ctSelectionText: document.getElementById('ct-selection-text'),
    ctFormulaExpr: document.getElementById('ct-formula-expr'),
    ctConvertedScore: document.getElementById('ct-converted-score'),
    ctConvertedPill: document.getElementById('ct-converted-pill'),
    assignment: document.getElementById('assignment'),
    assignmentMax: document.getElementById('assignment-max'),
    performance: document.getElementById('performance'),
    performanceMax: document.getElementById('performance-max'),
    midTerm: document.getElementById('mid-term'),
    midTermMax: document.getElementById('mid-term-max'),
    otherNotice: document.getElementById('other-notice'),
    heroSummaryCard: document.getElementById('hero-summary-card'),
    totalScore: document.getElementById('total-score'),
    totalMax: document.getElementById('total-max'),
    totalPercentage: document.getElementById('total-percentage'),
    totalPercentageText: document.getElementById('total-percentage-text'),
    heroTierLabel: document.getElementById('hero-tier-label'),
    progressTrack: document.getElementById('progress-track'),
    progressFill: document.getElementById('progress-fill'),
    sumCt: document.getElementById('sum-ct'),
    sumAssignment: document.getElementById('sum-assignment'),
    sumPerformance: document.getElementById('sum-performance'),
    sumMid: document.getElementById('sum-mid'),
    copyBtn: document.getElementById('copy-btn'),
    copyBtnLabel: document.getElementById('copy-btn-label'),
    downloadCardBtn: document.getElementById('download-card-btn'),
    shareLinkBtn: document.getElementById('share-link-btn'),
    saveCourseShortcutBtn: document.getElementById('save-course-shortcut-btn'),
    resetBtn: document.getElementById('reset-btn'),
    actionStatus: document.getElementById('action-status'),
    estimatorToggle: document.getElementById('estimator-toggle'),
    estimatorPanel: document.getElementById('estimator-panel'),
    modeTargetBtn: document.getElementById('mode-target-btn'),
    modeRangeBtn: document.getElementById('mode-range-btn'),
    estimatorHint: document.getElementById('estimator-hint'),
    maxPossibleGrade: document.getElementById('max-possible-grade'),
    gradeGrid: document.getElementById('grade-grid'),
    estimatorResult: document.getElementById('estimator-result'),
    estimatorResultLabel: document.getElementById('estimator-result-label'),
    estimatorGradeMeta: document.getElementById('estimator-grade-meta'),
    estimatorRangeValue: document.getElementById('estimator-range-value'),
    estimatorRangeDenom: document.getElementById('estimator-range-denom'),
    estTermGrade: document.getElementById('est-term-grade'),
    estTermInCourse: document.getElementById('est-term-incourse'),
    estTermOutputLabel: document.getElementById('est-term-output-label'),
    estTermResult: document.getElementById('est-term-result'),
    estimatorMessage: document.getElementById('estimator-message'),
    rangeMeterFill: document.getElementById('range-meter-fill'),
    scaleTableBody: document.getElementById('scale-table-body'),
    savedCoursesSection: document.getElementById('saved-courses-section'),
    semTotalCourses: document.getElementById('sem-total-courses'),
    semTotalCredits: document.getElementById('sem-total-credits'),
    semSgpaPill: document.getElementById('sem-sgpa-pill'),
    semExpectedSgpa: document.getElementById('sem-expected-sgpa'),
    courseSaveForm: document.getElementById('course-save-form'),
    courseNameInput: document.getElementById('course-name-input'),
    courseCreditInput: document.getElementById('course-credit-input'),
    courseGradeSelect: document.getElementById('course-grade-select'),
    courseSaveBtn: document.getElementById('course-save-btn'),
    courseSaveBtnLabel: document.getElementById('course-save-btn-label'),
    courseCancelEditBtn: document.getElementById('course-cancel-edit-btn'),
    coursesNotice: document.getElementById('courses-notice'),
    savedCoursesEmpty: document.getElementById('saved-courses-empty'),
    savedCoursesList: document.getElementById('saved-courses-list'),
  };

  function getCtFullMarksRaw(ctItem) {
    return ctItem.fullPreset === 'custom' ? ctItem.customFull : ctItem.fullPreset;
  }

  function isAllowedPreset(value) {
    return value === '10' || value === '15' || value === '20' || value === 'custom';
  }

  function showNotice(element, message) {
    if (!element) {
      return;
    }
    if (!message) {
      element.textContent = '';
      element.hidden = true;
      return;
    }
    element.textContent = message;
    element.hidden = false;
  }

  function flashActionStatus(message) {
    if (statusTimer) {
      window.clearTimeout(statusTimer);
    }
    els.actionStatus.textContent = message;
    statusTimer = window.setTimeout(function () {
      els.actionStatus.textContent = '';
    }, 2600);
  }

  function applyTheme(theme) {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', normalized);
    if (els.metaThemeColor) {
      els.metaThemeColor.setAttribute('content', normalized === 'dark' ? '#0B1120' : '#F4F7F6');
    }
    els.themeToggle.setAttribute(
      'aria-label',
      normalized === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    );
    try {
      localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch (e) {
      // Ignore storage errors in private browsing modes.
    }
  }

  function t(key) {
    const dict = I18N[currentLang] || I18N.en;
    return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : I18N.en[key] || key;
  }

  function setTextById(id, text) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = text;
    }
  }

  function setTextBySelector(selector, text) {
    const nodes = document.querySelectorAll(selector);
    nodes.forEach(function (node) {
      node.textContent = text;
    });
  }

  function applyLanguage(lang) {
    currentLang = lang === 'bn' ? 'bn' : 'en';
    document.documentElement.setAttribute('lang', currentLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, currentLang);
    } catch (e) {
      // Ignore storage errors.
    }

    if (els.langEnBtn && els.langBnBtn) {
      const isBn = currentLang === 'bn';
      els.langEnBtn.classList.toggle('is-active', !isBn);
      els.langEnBtn.setAttribute('aria-pressed', !isBn ? 'true' : 'false');
      els.langBnBtn.classList.toggle('is-active', isBn);
      els.langBnBtn.setAttribute('aria-pressed', isBn ? 'true' : 'false');
    }

    document.querySelectorAll('[data-i18n]').forEach(function (node) {
      const key = node.getAttribute('data-i18n');
      if (key) {
        node.textContent = t(key);
      }
    });

    setTextById('ct-section-heading', t('ctTitle'));
    const ctHeaderDesc = document.querySelector('.card-ct .card-desc');
    if (ctHeaderDesc) ctHeaderDesc.textContent = t('ctDesc');
    setTextById('other-section-heading', t('otherTitle'));
    const otherHeaderDesc = document.querySelector('.card-other .card-desc');
    if (otherHeaderDesc) otherHeaderDesc.textContent = t('otherDesc');
    const otherPill = document.querySelector('.card-other .meta-pill');
    if (otherPill) otherPill.textContent = t('outOf75');

    setTextBySelector('.absent-toggle span', t('absent'));
    setTextBySelector('.ct-badge.is-absent', t('absent'));
    for (let i = 0; i < 3; i += 1) {
      const obtLbl = document.querySelector('label[for="ct-' + (i + 1) + '"].sub-field-label');
      if (obtLbl) obtLbl.textContent = t('obtained');
      const fullLbl = document.querySelector('label[for="ct-full-' + i + '"]');
      if (fullLbl) fullLbl.textContent = t('outOf');
      const custLbl = document.querySelector('label[for="ct-custom-' + i + '"]');
      if (custLbl) custLbl.textContent = t('customMax');
    }

    setTextBySelector('label[for="assignment"]', t('assignment'));
    setTextBySelector('label[for="performance"]', t('performance'));
    setTextBySelector('label[for="mid-term"]', t('midTerm'));

    const heroEyebrow = document.querySelector('.hero-eyebrow');
    if (heroEyebrow) heroEyebrow.textContent = t('totalInCourse');
    const heroOutOf = document.querySelector('.hero-progress-meta span:last-child');
    if (heroOutOf) heroOutOf.textContent = t('outOf120');

    setTextById('estimator-toggle-label', t('estimatorTitle'));
    const estDesc = document.querySelector('.estimator-toggle-text .card-desc');
    if (estDesc) estDesc.textContent = t('estimatorDesc');
    setTextById('mode-target-btn', t('modeTarget'));
    setTextById('mode-range-btn', t('modeRange'));
    setTextBySelector('.scale-summary', t('viewScale'));

    setTextById('courses-section-heading', t('coursesTitle'));
    const coursesDesc = document.querySelector('.card-courses .card-desc');
    if (coursesDesc) coursesDesc.textContent = t('coursesDesc');
    const semLabels = document.querySelectorAll('.sem-stat-label');
    if (semLabels[0]) semLabels[0].textContent = t('coursesCount');
    if (semLabels[1]) semLabels[1].textContent = t('creditsCount');
    if (semLabels[2]) semLabels[2].textContent = t('expSgpa');

    setTextBySelector('label[for="course-name-input"]', t('courseNameLabel'));
    setTextBySelector('label[for="course-credit-input"]', t('creditLabel'));
    setTextBySelector('label[for="course-grade-select"]', t('targetGradeLabel'));
    if (els.courseSaveBtnLabel) {
      els.courseSaveBtnLabel.textContent = editingCourseId ? t('updateCourse') : t('saveCourse');
    }
    if (els.courseCancelEditBtn) {
      els.courseCancelEditBtn.textContent = t('cancel');
    }
    if (els.savedCoursesEmpty) {
      els.savedCoursesEmpty.textContent = t('emptyCourses');
    }
  }

  function loadSavedLanguage() {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'bn' || saved === 'en') {
        applyLanguage(saved);
        return;
      }
    } catch (e) {
      // Ignore storage errors.
    }
    applyLanguage('en');
  }

  function loadSavedState() {
    try {
      const rawV2 = localStorage.getItem(STATE_STORAGE_KEY);
      if (rawV2) {
        const saved = JSON.parse(rawV2);
        if (saved && typeof saved === 'object') {
          if (Array.isArray(saved.cts) && saved.cts.length === COURSE_CONFIG.ctCount) {
            state.cts = saved.cts.map(function (item) {
              const base = createDefaultCtItem();
              if (!item || typeof item !== 'object') {
                return base;
              }
              return {
                obtained: typeof item.obtained === 'string' ? item.obtained : '',
                fullPreset: isAllowedPreset(item.fullPreset) ? item.fullPreset : base.fullPreset,
                customFull: typeof item.customFull === 'string' ? item.customFull : '',
                isAbsent: Boolean(item.isAbsent),
              };
            });
          }
          if (typeof saved.assignment === 'string') state.assignment = saved.assignment;
          if (typeof saved.performance === 'string') state.performance = saved.performance;
          if (typeof saved.midTerm === 'string') state.midTerm = saved.midTerm;
          if (typeof saved.estimatorOpen === 'boolean') state.estimatorOpen = saved.estimatorOpen;
          if (saved.estimatorMode === 'target' || saved.estimatorMode === 'range') {
            state.estimatorMode = saved.estimatorMode;
          }
          if (
            typeof saved.selectedGrade === 'string' &&
            GRADING_SCALE.some(function (entry) {
              return entry.grade === saved.selectedGrade;
            })
          ) {
            state.selectedGrade = saved.selectedGrade;
          }
        }
        return;
      }

      // Graceful migration from v1 global CT state if present.
      const rawV1 = localStorage.getItem(LEGACY_STATE_KEY);
      if (rawV1) {
        const legacy = JSON.parse(rawV1);
        if (legacy && typeof legacy === 'object') {
          const preset = isAllowedPreset(legacy.ctPreset) ? legacy.ctPreset : String(COURSE_CONFIG.defaultCtFullMarks);
          const customFull = typeof legacy.customCtFullMarks === 'string' ? legacy.customCtFullMarks : '';
          const scores = Array.isArray(legacy.ctScores) ? legacy.ctScores : ['', '', ''];
          state.cts = [0, 1, 2].map(function (idx) {
            return {
              obtained: typeof scores[idx] === 'string' ? scores[idx] : '',
              fullPreset: preset,
              customFull: customFull,
              isAbsent: false,
            };
          });
          if (typeof legacy.assignment === 'string') state.assignment = legacy.assignment;
          if (typeof legacy.performance === 'string') state.performance = legacy.performance;
          if (typeof legacy.midTerm === 'string') state.midTerm = legacy.midTerm;
          if (typeof legacy.estimatorOpen === 'boolean') state.estimatorOpen = legacy.estimatorOpen;
          if (
            typeof legacy.selectedGrade === 'string' &&
            GRADING_SCALE.some(function (entry) {
              return entry.grade === legacy.selectedGrade;
            })
          ) {
            state.selectedGrade = legacy.selectedGrade;
          }
        }
      }
    } catch (e) {
      // Ignore malformed or inaccessible storage.
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors.
    }
  }

  function sanitizeRawNumericText(text) {
    const cleaned = String(text || '').replace(/[^0-9.]/g, '');
    const firstDot = cleaned.indexOf('.');
    if (firstDot === -1) {
      return cleaned;
    }
    return cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, '');
  }

  function handleMarkInput(inputEl, max, label, noticeTarget, onValue) {
    const original = inputEl.value;
    let notice = '';

    if (original.trim() === '') {
      inputEl.classList.remove('is-invalid');
      onValue('');
      showNotice(noticeTarget, '');
      render();
      saveState();
      return;
    }

    const trimmed = original.trim();
    const numericAttempt = Number(trimmed);
    if (original.indexOf('-') !== -1 || (Number.isFinite(numericAttempt) && numericAttempt < 0)) {
      if (trimmed === '-') {
        inputEl.value = '';
        notice = 'Negative values are not allowed for ' + label + '.';
        onValue('');
      } else {
        inputEl.value = '0';
        notice = 'Negative values are not allowed for ' + label + '. Set to 0.';
        onValue('0');
      }
      showNotice(noticeTarget, notice);
      render();
      saveState();
      return;
    }

    const cleaned = sanitizeRawNumericText(original);
    if (cleaned !== original) {
      inputEl.value = cleaned;
      notice = 'Only numeric values are allowed for ' + label + '.';
    }

    if (cleaned === '' || cleaned === '.') {
      onValue(cleaned);
      showNotice(noticeTarget, notice);
      render();
      saveState();
      return;
    }

    const parsed = Number(cleaned);
    if (typeof max === 'number' && Number.isFinite(max) && parsed > max) {
      const capped = CALC.formatCompact(max);
      inputEl.value = capped;
      onValue(capped);
      notice = 'Maximum for ' + label + ' is ' + capped + '. Capped at ' + capped + '.';
      showNotice(noticeTarget, notice);
      render();
      saveState();
      return;
    }

    onValue(cleaned);
    showNotice(noticeTarget, notice);
    render();
    saveState();
  }

  function preventInvalidKey(event) {
    if (event.key === '-' || event.key === '+' || event.key === 'e' || event.key === 'E') {
      event.preventDefault();
    }
  }

  function clampSingleCtObtained(idx, fullMarks, announce) {
    const item = state.cts[idx];
    if (!item || item.isAbsent) {
      return;
    }
    const parsed = CALC.parseMark(item.obtained, fullMarks);
    if (parsed.reason === 'max') {
      const capped = CALC.formatCompact(fullMarks);
      item.obtained = capped;
      els.ctInputs[idx].value = capped;
      if (announce) {
        showNotice(
          els.ctNotice,
          'CT-' + (idx + 1) + ' exceeded its full mark (' + capped + ') and was capped at ' + capped + '.'
        );
      }
    }
  }

  function syncInputsFromState() {
    state.cts.forEach(function (item, idx) {
      const isCustom = item.fullPreset === 'custom';
      els.ctFullSelects[idx].value = item.fullPreset;
      els.ctCustomWraps[idx].hidden = !isCustom;
      els.ctInputsWraps[idx].classList.toggle('has-custom', isCustom);
      els.ctCustomInputs[idx].value = item.customFull;
      els.ctAbsentChecks[idx].checked = item.isAbsent;
      els.ctInputs[idx].disabled = item.isAbsent;
      els.ctInputs[idx].placeholder = item.isAbsent ? 'Absent' : '0';
      els.ctInputs[idx].value = item.isAbsent ? '' : item.obtained;
    });
    els.assignment.value = state.assignment;
    els.performance.value = state.performance;
    els.midTerm.value = state.midTerm;
    syncEstimatorOpenUI();
  }

  function syncEstimatorOpenUI() {
    els.estimatorToggle.setAttribute('aria-expanded', state.estimatorOpen ? 'true' : 'false');
    els.estimatorPanel.classList.toggle('is-open', state.estimatorOpen);
    els.estimatorPanel.setAttribute('aria-hidden', state.estimatorOpen ? 'false' : 'true');
  }

  function buildGradeControls() {
    const gridFrag = document.createDocumentFragment();
    const tableFrag = document.createDocumentFragment();

    GRADING_SCALE.forEach(function (entry) {
      const tier = CALC.getGradeColorTier(entry);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'grade-btn';
      btn.dataset.grade = entry.grade;
      btn.dataset.tier = tier;
      btn.setAttribute('aria-pressed', 'false');

      const letter = document.createElement('span');
      letter.className = 'grade-letter';
      letter.textContent = entry.grade;

      const marks = document.createElement('span');
      marks.className = 'grade-marks';
      marks.textContent = entry.marksLabel;

      btn.appendChild(letter);
      btn.appendChild(marks);
      btn.addEventListener('click', function () {
        state.selectedGrade = entry.grade;
        render();
        saveState();
      });
      gridFrag.appendChild(btn);

      const tr = document.createElement('tr');
      tr.dataset.grade = entry.grade;
      tr.dataset.tier = tier;

      const gradeTd = document.createElement('td');
      const gradePill = document.createElement('span');
      gradePill.className = 'scale-grade-pill';
      gradePill.textContent = entry.grade;
      gradeTd.appendChild(gradePill);
      tr.appendChild(gradeTd);

      [CALC.formatScore(entry.gpa), entry.percentLabel, entry.marksLabel].forEach(
        function (cellText) {
          const td = document.createElement('td');
          td.textContent = cellText;
          tr.appendChild(td);
        }
      );
      tableFrag.appendChild(tr);
    });

    els.gradeGrid.innerHTML = '';
    els.gradeGrid.appendChild(gridFrag);
    els.scaleTableBody.innerHTML = '';
    els.scaleTableBody.appendChild(tableFrag);

    if (els.courseGradeSelect) {
      const selectFrag = document.createDocumentFragment();
      const noneOpt = document.createElement('option');
      noneOpt.value = '';
      noneOpt.textContent = 'None';
      selectFrag.appendChild(noneOpt);

      GRADING_SCALE.forEach(function (entry) {
        if (entry.exclusiveMax) {
          return;
        }
        const opt = document.createElement('option');
        opt.value = entry.grade;
        opt.textContent = entry.grade + ' (' + CALC.formatScore(entry.gpa) + ')';
        selectFrag.appendChild(opt);
      });

      els.courseGradeSelect.innerHTML = '';
      els.courseGradeSelect.appendChild(selectFrag);
    }
  }

  function getSelectedGradeEntry() {
    return (
      GRADING_SCALE.find(function (entry) {
        return entry.grade === state.selectedGrade;
      }) || GRADING_SCALE[0]
    );
  }

  function getCurrentSummary() {
    const ctItems = state.cts.map(function (item) {
      return {
        obtained: item.obtained,
        fullMarks: getCtFullMarksRaw(item),
        isAbsent: item.isAbsent,
      };
    });

    return CALC.computeInCourseSummary(
      {
        ctItems: ctItems,
        assignment: state.assignment,
        performance: state.performance,
        midTerm: state.midTerm,
      },
      COURSE_CONFIG
    );
  }

  function render() {
    const summary = getCurrentSummary();
    const ct = summary.ct;
    const normMax = ct.normalizeTo || COURSE_CONFIG.ctNormalizeTo || 15;

    ct.entries.forEach(function (entry, idx) {
      const row = els.ctRows[idx];
      const normEl = els.ctNorms[idx];
      const absentBadge = els.ctAbsentBadges[idx];
      const badge = els.ctBadges[idx];
      const input = els.ctInputs[idx];
      const customInput = els.ctCustomInputs[idx];
      const item = state.cts[idx];
      const isCustom = item.fullPreset === 'custom';

      row.classList.remove('is-neutral', 'is-counted', 'is-dropped', 'is-absent-counted');
      badge.classList.remove('is-neutral', 'is-counted', 'is-dropped');
      input.classList.remove('is-invalid');
      customInput.classList.toggle('is-invalid', isCustom && !entry.hasValidFullMarks && !entry.isAbsent);

      input.disabled = entry.isAbsent;
      input.placeholder = entry.isAbsent ? 'Absent' : '0';

      if (entry.exceedsMax) {
        input.classList.add('is-invalid');
      }

      // Normalized readout right beside CT-X
      if (!entry.isAbsent && !entry.hasValidFullMarks) {
        normEl.textContent = '\u2192 -- / ' + normMax;
      } else {
        normEl.textContent = '\u2192 ' + CALC.formatScore(entry.normalized) + ' / ' + normMax;
      }

      // Absent pill badge
      absentBadge.hidden = !entry.isAbsent;

      // Counted / Dropped / Pending badge & row tint
      if (!ct.hasAnyEntered) {
        row.classList.add('is-neutral');
        badge.classList.add('is-neutral');
        badge.textContent = t('pending');
      } else if (entry.counted) {
        row.classList.add(entry.isAbsent ? 'is-absent-counted' : 'is-counted');
        badge.classList.add('is-counted');
        badge.textContent = t('counted');
      } else {
        row.classList.add('is-dropped');
        badge.classList.add('is-dropped');
        badge.textContent = t('dropped');
      }
    });

    // Update CT formula box
    const c1 = ct.counted[0];
    const c2 = ct.counted[1];
    const d = ct.dropped;
    const multLabel = CALC.formatCompact(ct.multiplier);

    if (ct.hasAnyEntered) {
      const c1Label = c1.label + (c1.isAbsent ? ' (' + t('absent') + ')' : '');
      const c2Label = c2.label + (c2.isAbsent ? ' (' + t('absent') + ')' : '');
      const dLabel = d.label + (d.isAbsent ? ' (' + t('absent') + ')' : '');
      els.ctSelectionText.textContent =
        t('counted') + ': ' + c1Label + ', ' + c2Label + ' \u00b7 ' + t('dropped') + ': ' + dLabel;
    } else {
      els.ctSelectionText.textContent = t('enterCtPrompt');
    }

    els.ctFormulaExpr.textContent =
      '(' +
      CALC.formatScore(c1.normalized) +
      ' + ' +
      CALC.formatScore(c2.normalized) +
      ') \u00d7 ' +
      multLabel;
    els.ctConvertedScore.textContent = CALC.formatScore(ct.converted);

    // Update Hero Live Result Summary
    const scoreTier = CALC.getScoreTier(summary.percentage);
    els.heroSummaryCard.dataset.tier = scoreTier.tier;
    els.totalScore.textContent = CALC.formatScore(summary.total);
    els.totalMax.textContent = '/ ' + COURSE_CONFIG.inCourseTotalMax;
    els.totalPercentageText.textContent = CALC.formatScore(summary.percentage) + '%';
    els.heroTierLabel.textContent = scoreTier.label;
    els.progressTrack.setAttribute('aria-valuenow', CALC.formatScore(summary.total));
    els.progressFill.style.width = summary.percentage.toFixed(2) + '%';

    els.sumCt.textContent = CALC.formatScore(ct.converted);
    els.sumAssignment.textContent = CALC.formatScore(summary.assignment.value);
    els.sumPerformance.textContent = CALC.formatScore(summary.performance.value);
    els.sumMid.textContent = CALC.formatScore(summary.midTerm.value);

    // Keep static max labels synced with grading-scale.js
    els.ctConvertedPill.textContent =
      currentLang === 'bn' ? t('outOf45') : 'Out of ' + COURSE_CONFIG.ctConvertedMax;
    els.assignmentMax.textContent = '/ ' + COURSE_CONFIG.assignmentMax;
    els.performanceMax.textContent = '/ ' + COURSE_CONFIG.performanceMax;
    els.midTermMax.textContent = '/ ' + COURSE_CONFIG.midTermMax;

    // Update Optional Final Exam Mark Estimator
    renderEstimator(summary.total);
  }

  function renderEstimator(inCourseTotal) {
    const finalMax = COURSE_CONFIG.finalExamMax;
    const grandMax = COURSE_CONFIG.grandTotalMax;
    const isTargetMode = state.estimatorMode === 'target';
    const maxAchievable = CALC.findMaxAchievableGrade(inCourseTotal, GRADING_SCALE, finalMax);

    // Sync mode switch & hint
    if (els.modeTargetBtn && els.modeRangeBtn) {
      els.modeTargetBtn.classList.toggle('is-active', isTargetMode);
      els.modeTargetBtn.setAttribute('aria-selected', isTargetMode ? 'true' : 'false');
      els.modeRangeBtn.classList.toggle('is-active', !isTargetMode);
      els.modeRangeBtn.setAttribute('aria-selected', !isTargetMode ? 'true' : 'false');
    }
    if (els.estimatorHint) {
      els.estimatorHint.textContent = isTargetMode
        ? 'Target Letter Grade (minimum mark out of ' + finalMax + ')'
        : 'Target Final Letter Grade (out of ' + grandMax + ' total)';
    }

    if (maxAchievable.entry) {
      els.maxPossibleGrade.textContent =
        'Max possible: ' +
        CALC.formatScore(maxAchievable.maxPossibleTotal) +
        ' / ' +
        grandMax +
        ' (' +
        maxAchievable.entry.grade +
        ')';
    }

    if (isTargetMode && state.selectedGrade === 'F') {
      state.selectedGrade = 'D';
    }

    const gradeBtns = els.gradeGrid.querySelectorAll('.grade-btn');
    gradeBtns.forEach(function (btn) {
      const gradeKey = btn.dataset.grade;
      const entry = GRADING_SCALE.find(function (item) {
        return item.grade === gradeKey;
      });
      btn.hidden = Boolean(isTargetMode && entry && entry.exclusiveMax);
      const est = isTargetMode
        ? CALC.planTargetGrade(inCourseTotal, entry, finalMax)
        : CALC.estimateFinalExam(inCourseTotal, entry, finalMax);
      const isSelected = gradeKey === state.selectedGrade;
      btn.classList.toggle('is-selected', isSelected);
      btn.classList.toggle('is-unreachable', Boolean(est && est.status === 'unreachable'));
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });

    const scaleRows = els.scaleTableBody.querySelectorAll('tr');
    scaleRows.forEach(function (row) {
      row.classList.toggle('is-active', row.dataset.grade === state.selectedGrade);
    });

    const selectedEntry = getSelectedGradeEntry();
    const selectedTier = CALC.getGradeColorTier(selectedEntry);
    els.estimatorResult.dataset.tier = selectedTier;
    els.estimatorGradeMeta.textContent =
      selectedEntry.grade + ' \u00b7 ' + selectedEntry.marksLabel + ' (' + selectedEntry.percentLabel + ')';

    if (isTargetMode) {
      const plan = CALC.planTargetGrade(inCourseTotal, selectedEntry, finalMax);
      if (!plan) {
        return;
      }

      els.estimatorResult.classList.toggle('is-unreachable', plan.status === 'unreachable');
      els.estTermGrade.textContent = selectedEntry.minTotal + ' / ' + grandMax;
      els.estTermInCourse.textContent = CALC.formatScore(inCourseTotal);
      els.estTermOutputLabel.textContent = 'Min Final';

      if (plan.status === 'unreachable') {
        els.estimatorResultLabel.textContent = 'Target Grade Not Achievable';
        els.estimatorRangeValue.textContent = 'Not Achievable';
        els.estimatorRangeDenom.textContent = '(needs ' + CALC.formatScore(plan.requiredMark) + ' / ' + finalMax + ')';
        els.estTermResult.textContent = CALC.formatScore(plan.requiredMark) + ' (> ' + finalMax + ')';
        els.estimatorMessage.textContent =
          'Not achievable with remaining marks \u2014 needs ' +
          CALC.formatScore(plan.requiredMark) +
          ' / ' +
          finalMax +
          ' (' +
          CALC.formatScore(plan.shortfall) +
          ' marks over the ' +
          finalMax +
          ' Final Exam maximum). Max possible total: ' +
          CALC.formatScore(plan.maxPossibleTotal) +
          ' / ' +
          grandMax +
          (maxAchievable.entry ? ' (' + maxAchievable.entry.grade + ').' : '.');
        els.rangeMeterFill.style.left = '0%';
        els.rangeMeterFill.style.width = '0%';
      } else if (plan.status === 'secured') {
        els.estimatorResultLabel.textContent = 'Target Grade Secured';
        els.estimatorRangeValue.textContent = '0.00';
        els.estimatorRangeDenom.textContent = '/ ' + finalMax + ' (Already secured!)';
        els.estTermResult.textContent = '0.00 (Secured)';
        els.estimatorMessage.textContent =
          'Already secured! Your current In-course total (' +
          CALC.formatScore(inCourseTotal) +
          ' / ' +
          COURSE_CONFIG.inCourseTotalMax +
          ') already meets the ' +
          selectedEntry.grade +
          ' threshold (' +
          selectedEntry.minTotal +
          ' / ' +
          grandMax +
          ').';
        els.rangeMeterFill.style.left = '0%';
        els.rangeMeterFill.style.width = '0%';
      } else {
        els.estimatorResultLabel.textContent = 'Minimum Final Exam Mark Needed';
        els.estimatorRangeValue.textContent = CALC.formatScore(plan.requiredMark);
        els.estimatorRangeDenom.textContent = '/ ' + finalMax;
        els.estTermResult.textContent = CALC.formatScore(plan.requiredMark) + ' / ' + finalMax;
        els.estimatorMessage.textContent =
          'With ' +
          CALC.formatScore(inCourseTotal) +
          ' / ' +
          COURSE_CONFIG.inCourseTotalMax +
          ' in-course, you need at least ' +
          CALC.formatScore(plan.requiredMark) +
          ' / ' +
          finalMax +
          ' (' +
          CALC.formatScore(plan.percentOfFinal) +
          '%) in the Final Exam to achieve ' +
          selectedEntry.grade +
          '.';
        const pct = Math.max(2, Math.min(100, plan.percentOfFinal));
        els.rangeMeterFill.style.left = '0%';
        els.rangeMeterFill.style.width = pct.toFixed(2) + '%';
      }
      return;
    }

    const estimate = CALC.estimateFinalExam(inCourseTotal, selectedEntry, finalMax);
    if (!estimate) {
      return;
    }

    els.estimatorResult.classList.toggle('is-unreachable', estimate.status === 'unreachable');

    // Visual formula tiles (Grade Range - In-course = Est. Final)
    els.estTermGrade.textContent = selectedEntry.marksLabel;
    els.estTermInCourse.textContent = CALC.formatScore(inCourseTotal);
    els.estTermOutputLabel.textContent = 'Est. Final';

    if (estimate.status === 'unreachable') {
      els.estimatorResultLabel.textContent = 'Target Grade Not Reachable';
      els.estimatorRangeValue.textContent = 'Unreachable';
      els.estimatorRangeDenom.textContent = '(needs ' + CALC.formatScore(estimate.rawMin) + ' / ' + finalMax + ')';
      els.estTermResult.textContent = CALC.formatScore(estimate.rawMin) + '+ (> ' + finalMax + ')';
      els.estimatorMessage.textContent =
        'Even with ' +
        finalMax +
        ' / ' +
        finalMax +
        ' in the Final Exam, the maximum total is ' +
        CALC.formatScore(estimate.maxPossibleTotal) +
        ' / ' +
        grandMax +
        ' (' +
        CALC.formatScore(estimate.shortfall) +
        ' marks short of ' +
        selectedEntry.grade +
        ').' +
        (maxAchievable.entry ? ' Highest achievable grade: ' + maxAchievable.entry.grade + '.' : '');
      els.rangeMeterFill.style.left = '0%';
      els.rangeMeterFill.style.width = '0%';
    } else if (estimate.status === 'exceeded') {
      els.estimatorResultLabel.textContent = selectedEntry.exclusiveMax
        ? 'Above ' + selectedEntry.grade + ' Range'
        : 'Above This Grade Range';
      els.estimatorRangeValue.textContent = selectedEntry.exclusiveMax
        ? 'Already Secured'
        : 'Already Passed';
      els.estimatorRangeDenom.textContent = '';
      els.estTermResult.textContent = 'Not in ' + selectedEntry.grade + ' range';
      els.estimatorMessage.textContent =
        'Your current In-course mark (' +
        CALC.formatScore(inCourseTotal) +
        ') already meets or exceeds the upper limit for ' +
        selectedEntry.grade +
        ' (' +
        selectedEntry.marksLabel +
        '), so this grade is no longer possible.';
      els.rangeMeterFill.style.left = '0%';
      els.rangeMeterFill.style.width = '0%';
    } else if (estimate.status === 'always_in_range') {
      els.estimatorResultLabel.textContent = 'Estimated Final Exam Range';
      els.estimatorRangeValue.textContent = '0.00 \u2013 ' + finalMax;
      els.estimatorRangeDenom.textContent = '/ ' + finalMax;
      els.estTermResult.textContent = '0.00 \u2013 ' + finalMax;
      els.estimatorMessage.textContent =
        'With ' +
        CALC.formatScore(inCourseTotal) +
        ' in-course, any Final Exam mark still stays below ' +
        selectedEntry.maxTotal +
        ' / ' +
        grandMax +
        ' (' +
        selectedEntry.grade +
        ').';
      els.rangeMeterFill.style.left = '0%';
      els.rangeMeterFill.style.width = '100%';
    } else if (estimate.status === 'below_threshold') {
      els.estimatorResultLabel.textContent = 'Estimated Final Exam Range';
      els.estimatorRangeValue.textContent = 'Below ' + CALC.formatScore(estimate.displayMax);
      els.estimatorRangeDenom.textContent = '/ ' + finalMax;
      els.estTermResult.textContent = '< ' + CALC.formatScore(estimate.displayMax);
      els.estimatorMessage.textContent =
        'Scoring less than ' +
        CALC.formatScore(estimate.displayMax) +
        ' / ' +
        finalMax +
        ' (' +
        CALC.formatScore(estimate.maxPercentOfFinal) +
        '%) keeps the total below ' +
        selectedEntry.maxTotal +
        ' / ' +
        grandMax +
        '.';
      els.rangeMeterFill.style.left = '0%';
      els.rangeMeterFill.style.width = Math.max(1.5, estimate.barEnd).toFixed(2) + '%';
    } else {
      els.estimatorResultLabel.textContent = estimate.minSecured
        ? 'Minimum Already Secured'
        : 'Required Final Exam Range';
      els.estimatorRangeValue.textContent = estimate.exactSingle
        ? CALC.formatScore(estimate.displayMin)
        : CALC.formatScore(estimate.displayMin) + ' \u2013 ' + CALC.formatScore(estimate.displayMax);
      els.estimatorRangeDenom.textContent = '/ ' + finalMax;
      els.estTermResult.textContent = estimate.exactSingle
        ? CALC.formatScore(estimate.displayMin)
        : CALC.formatScore(estimate.displayMin) + ' \u2013 ' + CALC.formatScore(estimate.displayMax);

      let msg = '';
      if (estimate.exactSingle) {
        msg =
          'With ' +
          CALC.formatScore(inCourseTotal) +
          ' / ' +
          COURSE_CONFIG.inCourseTotalMax +
          ' in-course, you need exactly ' +
          CALC.formatScore(estimate.displayMin) +
          ' / ' +
          finalMax +
          ' (' +
          CALC.formatScore(estimate.minPercentOfFinal) +
          '%) in the Final Exam to reach ' +
          selectedEntry.grade +
          '.';
      } else if (estimate.minSecured) {
        msg =
          'Even 0 in the Final Exam already secures ' +
          selectedEntry.grade +
          ' or higher. Scoring ' +
          CALC.formatScore(estimate.displayMin) +
          ' \u2013 ' +
          CALC.formatScore(estimate.displayMax) +
          ' / ' +
          finalMax +
          ' (' +
          CALC.formatScore(estimate.minPercentOfFinal) +
          '% \u2013 ' +
          CALC.formatScore(estimate.maxPercentOfFinal) +
          '%) stays within ' +
          selectedEntry.grade +
          (estimate.cappedHigh ? '.' : '; higher marks move you to a higher grade.');
      } else {
        msg =
          'With ' +
          CALC.formatScore(inCourseTotal) +
          ' / ' +
          COURSE_CONFIG.inCourseTotalMax +
          ' in-course, you need roughly ' +
          CALC.formatScore(estimate.minPercentOfFinal) +
          '% \u2013 ' +
          CALC.formatScore(estimate.maxPercentOfFinal) +
          '% in the Final Exam.';

        if (estimate.cappedHigh) {
          msg +=
            ' Upper bound is capped at ' +
            finalMax +
            ' (the maximum Final Exam mark).';
        }
      }

      els.estimatorMessage.textContent = msg;
      const barWidth = estimate.exactSingle
        ? 3
        : Math.max(2, estimate.barEnd - estimate.barStart);
      const barLeft = Math.max(0, Math.min(estimate.barStart, 100 - barWidth));
      els.rangeMeterFill.style.left = barLeft.toFixed(2) + '%';
      els.rangeMeterFill.style.width = barWidth.toFixed(2) + '%';
    }
  }

  function handleReset() {
    state.cts = [createDefaultCtItem(), createDefaultCtItem(), createDefaultCtItem()];
    state.assignment = '';
    state.performance = '';
    state.midTerm = '';
    state.selectedGrade = GRADING_SCALE[0] ? GRADING_SCALE[0].grade : 'A+';

    syncInputsFromState();
    showNotice(els.ctNotice, '');
    showNotice(els.otherNotice, '');
    render();
    saveState();
    flashActionStatus(t('marksReset'));
  }

  function fallbackCopyText(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  function copyTextWithFeedback(text, onSuccess, onFailure) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
        if (fallbackCopyText(text)) {
          onSuccess();
        } else {
          onFailure();
        }
      });
    } else if (fallbackCopyText(text)) {
      onSuccess();
    } else {
      onFailure();
    }
  }

  function handleCopySummary() {
    const summary = getCurrentSummary();
    const estimate = state.estimatorOpen
      ? CALC.estimateFinalExam(summary.total, getSelectedGradeEntry(), COURSE_CONFIG.finalExamMax)
      : null;
    const text = CALC.formatSummaryText(summary, estimate, COURSE_CONFIG);

    const onSuccess = function () {
      els.copyBtn.classList.add('is-copied');
      els.copyBtnLabel.textContent = t('copied');
      flashActionStatus(t('summaryCopied'));
      if (copyTimer) {
        window.clearTimeout(copyTimer);
      }
      copyTimer = window.setTimeout(function () {
        els.copyBtn.classList.remove('is-copied');
        els.copyBtnLabel.textContent = t('copySummary');
      }, 2000);
    };

    const onFailure = function () {
      flashActionStatus('Unable to copy automatically. Please copy manually.');
    };

    copyTextWithFeedback(text, onSuccess, onFailure);
  }

  function handleCopyShareLink() {
    const courseName = els.courseNameInput ? els.courseNameInput.value.trim() : '';
    const query = CALC.encodeShareParams({
      cts: state.cts,
      assignment: state.assignment,
      performance: state.performance,
      midTerm: state.midTerm,
      selectedGrade: state.selectedGrade,
      estimatorMode: state.estimatorMode,
      courseName: courseName,
    });

    const baseUrl = window.location.origin + window.location.pathname;
    const shareUrl = query ? baseUrl + '?' + query : baseUrl;

    copyTextWithFeedback(
      shareUrl,
      function () {
        flashActionStatus(t('shareLinkCopied'));
      },
      function () {
        flashActionStatus('Unable to copy link automatically.');
      }
    );
  }

  function loadFromShareUrl() {
    if (!window.location || !window.location.search) {
      return false;
    }
    const decoded = CALC.decodeShareParams(window.location.search, COURSE_CONFIG, GRADING_SCALE);
    if (!decoded) {
      return false;
    }

    state.cts = decoded.cts;
    state.assignment = decoded.assignment;
    state.performance = decoded.performance;
    state.midTerm = decoded.midTerm;
    if (decoded.selectedGrade) {
      state.selectedGrade = decoded.selectedGrade;
    }
    if (decoded.estimatorMode) {
      state.estimatorMode = decoded.estimatorMode;
    }
    if (decoded.courseName && els.courseNameInput) {
      els.courseNameInput.value = decoded.courseName;
    }
    saveState();
    return true;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function handleDownloadResultCard() {
    const summary = getCurrentSummary();
    const ct = summary.ct;
    const selectedEntry = getSelectedGradeEntry();
    const passingGrades = GRADING_SCALE.filter(function (entry) {
      return entry.grade !== 'F' && !entry.exclusiveMax;
    });
    const courseName = els.courseNameInput ? els.courseNameInput.value.trim() : '';

    // Pre-calculate vertical layout so the canvas height fits all grade rows cleanly.
    const scale = 2;
    const width = 900;
    const ctStartY = 412;
    const ctRowStep = 74;
    const ctEndY = ctStartY + ct.entries.length * ctRowStep;
    const boxY = ctEndY + 46;
    const tableBoxY = boxY + 132;
    const tableHeaderY = tableBoxY + 46;
    const tableHeaderH = 34;
    const tableRowsStartY = tableHeaderY + tableHeaderH + 6;
    const tableRowH = 36;
    const tableBoxHeight = (tableRowsStartY + passingGrades.length * tableRowH + 14) - tableBoxY;
    const height = tableBoxY + tableBoxHeight + 76;

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      flashActionStatus('Canvas export is not supported in this browser.');
      return;
    }

    ctx.scale(scale, scale);

    // Background
    ctx.fillStyle = '#f4f7f6';
    ctx.fillRect(0, 0, width, height);

    // Main Card
    drawRoundedRect(ctx, 32, 32, width - 64, height - 64, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#dfe7e5';
    ctx.stroke();

    // Header Banner
    ctx.save();
    drawRoundedRect(ctx, 32, 32, width - 64, 156, 24);
    ctx.clip();
    const grad = ctx.createLinearGradient(32, 32, width - 32, 188);
    grad.addColorStop(0, '#064e3b');
    grad.addColorStop(1, '#0f766e');
    ctx.fillStyle = grad;
    ctx.fillRect(32, 32, width - 64, 156);
    ctx.restore();

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '600 18px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('MARK SHEET SUMMARY', 64, 78);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 30px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(courseName ? courseName + ' — BAUST In-course' : 'BAUST In-course Mark Calculation', 64, 120);

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '500 17px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('CT 45  ·  Assignment 15  ·  Performance 15  ·  Mid Term 45', 64, 154);

    // Hero Total Box
    drawRoundedRect(ctx, 64, 214, width - 128, 134, 18);
    ctx.fillStyle = '#ecfdf5';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#6ee7b7';
    ctx.stroke();

    ctx.fillStyle = '#047857';
    ctx.font = '700 16px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('TOTAL IN-COURSE MARK', 90, 248);

    ctx.fillStyle = '#064e3b';
    ctx.font = '800 54px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(CALC.formatScore(summary.total), 90, 314);

    ctx.fillStyle = '#047857';
    ctx.font = '600 24px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('/ ' + COURSE_CONFIG.inCourseTotalMax, 250, 312);

    // Percentage Pill
    drawRoundedRect(ctx, width - 254, 250, 160, 56, 28);
    ctx.fillStyle = '#059669';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 24px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(CALC.formatScore(summary.percentage) + '%', width - 174, 286);
    ctx.textAlign = 'left';

    // CT Breakdown Section
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 20px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('Class Test (CT) Breakdown — Best 2 of 3', 64, 390);

    let y = 412;
    ct.entries.forEach(function (entry) {
      drawRoundedRect(ctx, 64, y, width - 128, 62, 12);
      const isCounted = ct.hasAnyEntered && entry.counted;
      const isDropped = ct.hasAnyEntered && !entry.counted;
      ctx.fillStyle = isCounted ? '#ecfdf5' : isDropped ? '#fff1f2' : '#f8fafc';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = isCounted ? '#10b981' : isDropped ? '#fda4af' : '#cbd5e1';
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 19px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(entry.label, 86, y + 38);

      const fullLabel = entry.hasValidFullMarks ? CALC.formatCompact(entry.fullMarks) : '?';
      const rawText = entry.isAbsent
        ? 'Absent (0 / ' + fullLabel + ')'
        : CALC.formatCompact(entry.obtained) + ' / ' + fullLabel;
      ctx.fillStyle = '#334155';
      ctx.font = '600 18px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(rawText, 180, y + 38);

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 18px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText('\u2192 ' + CALC.formatScore(entry.normalized) + ' / 15', 450, y + 38);

      const statusLabel = entry.isAbsent
        ? 'Absent'
        : !ct.hasAnyEntered
        ? 'Pending'
        : entry.counted
        ? 'Counted'
        : 'Dropped';
      drawRoundedRect(ctx, width - 196, y + 14, 110, 34, 17);
      ctx.fillStyle = entry.isAbsent
        ? '#f59e0b'
        : !ct.hasAnyEntered
        ? '#64748b'
        : entry.counted
        ? '#047857'
        : '#be123c';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 15px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(statusLabel, width - 141, y + 36);
      ctx.textAlign = 'left';

      y += 74;
    });

    // Converted CT line
    ctx.fillStyle = '#047857';
    ctx.font = '700 18px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(
      'Converted CT Total: ' + CALC.formatScore(ct.converted) + ' / ' + COURSE_CONFIG.ctConvertedMax,
      64,
      y + 18
    );

    // Other Marks 3-column grid
    const boxW = (width - 128 - 28) / 3;
    const otherCards = [
      { label: 'Assignment', val: CALC.formatScore(summary.assignment.value), max: COURSE_CONFIG.assignmentMax, bg: '#f0f9ff', border: '#7dd3fc', text: '#0369a1' },
      { label: 'Class Performance', val: CALC.formatScore(summary.performance.value), max: COURSE_CONFIG.performanceMax, bg: '#fffbeb', border: '#fcd34d', text: '#b45309' },
      { label: 'Mid Term', val: CALC.formatScore(summary.midTerm.value), max: COURSE_CONFIG.midTermMax, bg: '#f5f3ff', border: '#c4b5fd', text: '#6d28d9' },
    ];

    otherCards.forEach(function (card, idx) {
      const bx = 64 + idx * (boxW + 14);
      drawRoundedRect(ctx, bx, boxY, boxW, 108, 14);
      ctx.fillStyle = card.bg;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = card.border;
      ctx.stroke();

      ctx.fillStyle = card.text;
      ctx.font = '700 16px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(card.label, bx + 18, boxY + 34);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 32px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(card.val, bx + 18, boxY + 80);

      ctx.fillStyle = '#64748b';
      ctx.font = '600 18px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText('/ ' + card.max, bx + 118, boxY + 80);
    });

    // All-Grade Final Exam Target Table
    drawRoundedRect(ctx, 64, tableBoxY, width - 128, tableBoxHeight, 14);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = '700 15px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(t('cardTableTitle'), 86, tableBoxY + 30);

    // Table header bar
    const tableLeft = 80;
    const tableWidth = width - 160;
    drawRoundedRect(ctx, tableLeft, tableHeaderY, tableWidth, tableHeaderH, 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();

    const colGradeX = tableLeft + 18;
    const colGpX = tableLeft + 140;
    const colTotalX = tableLeft + 265;
    const colNeedRightX = tableLeft + tableWidth - 18;

    ctx.fillStyle = '#334155';
    ctx.font = '700 14px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(t('cardColGrade'), colGradeX, tableHeaderY + 22);
    ctx.fillText(t('cardColGp'), colGpX, tableHeaderY + 22);
    ctx.fillText(t('cardColTotal'), colTotalX, tableHeaderY + 22);
    ctx.textAlign = 'right';
    ctx.fillText(t('cardColNeed'), colNeedRightX, tableHeaderY + 22);
    ctx.textAlign = 'left';

    passingGrades.forEach(function (entry, idx) {
      const rowY = tableRowsStartY + idx * tableRowH;
      const gradePlan = CALC.planTargetGrade(summary.total, entry, COURSE_CONFIG.finalExamMax);
      const isSelected = Boolean(selectedEntry && selectedEntry.grade === entry.grade);
      const isSecured = gradePlan && gradePlan.status === 'secured';
      const isUnreachable = gradePlan && gradePlan.status === 'unreachable';

      if (isSelected) {
        drawRoundedRect(ctx, tableLeft, rowY, tableWidth, tableRowH - 2, 8);
        ctx.fillStyle = '#d1fae5';
        ctx.fill();
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = '#10b981';
        ctx.stroke();
      } else if (idx % 2 === 1) {
        drawRoundedRect(ctx, tableLeft, rowY, tableWidth, tableRowH - 2, 6);
        ctx.fillStyle = '#f1f5f9';
        ctx.fill();
      }

      const textY = rowY + 23;
      ctx.fillStyle = isSelected ? '#065f46' : isUnreachable ? '#94a3b8' : '#0f172a';
      ctx.font = '700 15px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(entry.grade, colGradeX, textY);

      ctx.fillStyle = isSelected ? '#065f46' : isUnreachable ? '#94a3b8' : '#334155';
      ctx.font = '600 15px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(entry.gpa.toFixed(2), colGpX, textY);

      ctx.fillStyle = isSelected ? '#065f46' : isUnreachable ? '#94a3b8' : '#475569';
      ctx.font = '500 15px system-ui, -apple-system, Segoe UI, sans-serif';
      ctx.fillText(entry.marksLabel.replace('-', '\u2013'), colTotalX, textY);

      ctx.textAlign = 'right';
      if (isSecured) {
        ctx.fillStyle = '#047857';
        ctx.font = '700 15px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.fillText(t('cardSecured'), colNeedRightX, textY);
      } else if (isUnreachable) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 14px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.fillText(t('cardNotAchievable'), colNeedRightX, textY);
      } else {
        ctx.fillStyle = isSelected ? '#065f46' : '#0f172a';
        ctx.font = '700 15px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.fillText(
          CALC.formatScore(gradePlan.requiredMark) + ' / ' + COURSE_CONFIG.finalExamMax,
          colNeedRightX,
          textY
        );
      }
      ctx.textAlign = 'left';
    });

    // Footer
    ctx.fillStyle = '#64748b';
    ctx.font = '500 15px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('Generated by BAUST In-course Mark Calculation  ·  120 In-course + 180 Final = 300', 64, height - 54);

    const slug = courseName
      ? courseName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      : 'baust';
    const filename = (slug || 'baust') + '-incourse-result.png';

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    flashActionStatus(t('cardDownloaded'));
  }

  function bindEvents() {
    els.themeToggle.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    // Per-CT bindings: Obtained, Out of, Custom max, Absent
    for (let idx = 0; idx < COURSE_CONFIG.ctCount; idx += 1) {
      (function (i) {
        const inputEl = els.ctInputs[i];
        const selectEl = els.ctFullSelects[i];
        const customEl = els.ctCustomInputs[i];
        const absentEl = els.ctAbsentChecks[i];
        const label = 'CT-' + (i + 1);

        inputEl.addEventListener('keydown', preventInvalidKey);
        inputEl.addEventListener('input', function () {
          const item = state.cts[i];
          if (item.isAbsent) {
            return;
          }
          const full = CALC.parseCtFullMarks(
            getCtFullMarksRaw(item),
            COURSE_CONFIG.maxCustomCtFullMarks
          );
          handleMarkInput(
            inputEl,
            full.valid ? full.value : undefined,
            label,
            els.ctNotice,
            function (val) {
              item.obtained = val;
            }
          );
        });

        selectEl.addEventListener('change', function () {
          const item = state.cts[i];
          item.fullPreset = isAllowedPreset(selectEl.value)
            ? selectEl.value
            : String(COURSE_CONFIG.defaultCtFullMarks);
          const isCustom = item.fullPreset === 'custom';
          els.ctCustomWraps[i].hidden = !isCustom;
          els.ctInputsWraps[i].classList.toggle('has-custom', isCustom);
          showNotice(els.ctNotice, '');

          if (isCustom) {
            if (item.customFull.trim() === '') {
              customEl.focus();
            } else {
              const parsed = CALC.parseCtFullMarks(
                item.customFull,
                COURSE_CONFIG.maxCustomCtFullMarks
              );
              if (parsed.valid) {
                clampSingleCtObtained(i, parsed.value, true);
              }
            }
          } else {
            clampSingleCtObtained(i, Number(item.fullPreset), true);
          }

          render();
          saveState();
        });

        customEl.addEventListener('keydown', preventInvalidKey);
        customEl.addEventListener('input', function () {
          const item = state.cts[i];
          const original = customEl.value;
          if (original.trim() === '') {
            item.customFull = '';
            showNotice(els.ctNotice, 'Enter a positive custom full mark for ' + label + ' (greater than 0).');
            render();
            saveState();
            return;
          }

          if (original.indexOf('-') !== -1) {
            customEl.value = sanitizeRawNumericText(original);
            item.customFull = customEl.value;
            showNotice(els.ctNotice, label + ' full mark must be greater than 0.');
            render();
            saveState();
            return;
          }

          const cleaned = sanitizeRawNumericText(original);
          if (cleaned !== original) {
            customEl.value = cleaned;
          }

          const parsed = CALC.parseCtFullMarks(cleaned, COURSE_CONFIG.maxCustomCtFullMarks);
          if (!parsed.valid) {
            item.customFull = cleaned;
            showNotice(els.ctNotice, label + ' full mark must be greater than 0.');
          } else if (parsed.clamped) {
            const capped = CALC.formatCompact(parsed.value);
            customEl.value = capped;
            item.customFull = capped;
            showNotice(els.ctNotice, 'Maximum custom full mark for ' + label + ' is ' + capped + '.');
          } else {
            item.customFull = cleaned;
            const checkObtained = CALC.parseMark(item.obtained, parsed.value);
            if (!item.isAbsent && checkObtained.reason === 'max') {
              showNotice(
                els.ctNotice,
                label +
                  ' exceeds its custom full mark (' +
                  CALC.formatCompact(parsed.value) +
                  ') and is capped in calculation until you finish editing.'
              );
            } else {
              showNotice(els.ctNotice, '');
            }
          }

          render();
          saveState();
        });

        customEl.addEventListener('blur', function () {
          const item = state.cts[i];
          if (item.fullPreset !== 'custom') {
            return;
          }
          const parsed = CALC.parseCtFullMarks(
            item.customFull,
            COURSE_CONFIG.maxCustomCtFullMarks
          );
          if (parsed.valid) {
            clampSingleCtObtained(i, parsed.value, true);
            render();
            saveState();
          }
        });

        absentEl.addEventListener('change', function () {
          const item = state.cts[i];
          item.isAbsent = absentEl.checked;
          if (item.isAbsent) {
            inputEl.disabled = true;
            inputEl.placeholder = 'Absent';
            inputEl.value = '';
            showNotice(els.ctNotice, '');
          } else {
            inputEl.disabled = false;
            inputEl.placeholder = '0';
            inputEl.value = item.obtained;
            const full = CALC.parseCtFullMarks(
              getCtFullMarksRaw(item),
              COURSE_CONFIG.maxCustomCtFullMarks
            );
            if (full.valid) {
              clampSingleCtObtained(i, full.value, true);
            }
          }
          render();
          saveState();
        });
      })(idx);
    }

    els.assignment.addEventListener('keydown', preventInvalidKey);
    els.assignment.addEventListener('input', function () {
      handleMarkInput(
        els.assignment,
        COURSE_CONFIG.assignmentMax,
        'Assignment',
        els.otherNotice,
        function (val) {
          state.assignment = val;
        }
      );
    });

    els.performance.addEventListener('keydown', preventInvalidKey);
    els.performance.addEventListener('input', function () {
      handleMarkInput(
        els.performance,
        COURSE_CONFIG.performanceMax,
        'Class Performance',
        els.otherNotice,
        function (val) {
          state.performance = val;
        }
      );
    });

    els.midTerm.addEventListener('keydown', preventInvalidKey);
    els.midTerm.addEventListener('input', function () {
      handleMarkInput(
        els.midTerm,
        COURSE_CONFIG.midTermMax,
        'Mid Term',
        els.otherNotice,
        function (val) {
          state.midTerm = val;
        }
      );
    });

    els.estimatorToggle.addEventListener('click', function () {
      state.estimatorOpen = !state.estimatorOpen;
      syncEstimatorOpenUI();
      saveState();
    });

    if (els.modeTargetBtn && els.modeRangeBtn) {
      els.modeTargetBtn.addEventListener('click', function () {
        if (state.estimatorMode !== 'target') {
          state.estimatorMode = 'target';
          render();
          saveState();
        }
      });
      els.modeRangeBtn.addEventListener('click', function () {
        if (state.estimatorMode !== 'range') {
          state.estimatorMode = 'range';
          render();
          saveState();
        }
      });
    }

    if (els.saveCourseShortcutBtn) {
      els.saveCourseShortcutBtn.addEventListener('click', function () {
        if (els.savedCoursesSection && els.savedCoursesSection.scrollIntoView) {
          els.savedCoursesSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        if (els.courseNameInput) {
          els.courseNameInput.focus();
        }
      });
    }

    if (els.courseCreditInput) {
      els.courseCreditInput.addEventListener('keydown', preventInvalidKey);
      els.courseCreditInput.addEventListener('input', function () {
        const cleaned = sanitizeRawNumericText(els.courseCreditInput.value);
        if (cleaned !== els.courseCreditInput.value) {
          els.courseCreditInput.value = cleaned;
        }
      });
    }

    if (els.courseSaveForm) {
      els.courseSaveForm.addEventListener('submit', handleCourseFormSubmit);
    }

    if (els.courseCancelEditBtn) {
      els.courseCancelEditBtn.addEventListener('click', cancelEditingCourse);
    }

    if (els.langEnBtn && els.langBnBtn) {
      els.langEnBtn.addEventListener('click', function () {
        applyLanguage('en');
        render();
        renderSavedCourses();
      });
      els.langBnBtn.addEventListener('click', function () {
        applyLanguage('bn');
        render();
        renderSavedCourses();
      });
    }

    if (els.downloadCardBtn) {
      els.downloadCardBtn.addEventListener('click', handleDownloadResultCard);
    }

    if (els.shareLinkBtn) {
      els.shareLinkBtn.addEventListener('click', handleCopyShareLink);
    }

    els.copyBtn.addEventListener('click', handleCopySummary);
    els.resetBtn.addEventListener('click', handleReset);
  }

  function loadSavedCourses() {
    try {
      const raw = localStorage.getItem(COURSES_STORAGE_KEY);
      if (!raw) {
        savedCourses = [];
        return;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        savedCourses = [];
        return;
      }
      savedCourses = parsed
        .filter(function (item) {
          return item && typeof item === 'object' && typeof item.id === 'string' && typeof item.name === 'string';
        })
        .map(function (item) {
          const cts =
            Array.isArray(item.cts) && item.cts.length === COURSE_CONFIG.ctCount
              ? item.cts.map(function (ct) {
                  const base = createDefaultCtItem();
                  if (!ct || typeof ct !== 'object') {
                    return base;
                  }
                  return {
                    obtained: typeof ct.obtained === 'string' ? ct.obtained : '',
                    fullPreset: isAllowedPreset(ct.fullPreset) ? ct.fullPreset : base.fullPreset,
                    customFull: typeof ct.customFull === 'string' ? ct.customFull : '',
                    isAbsent: Boolean(ct.isAbsent),
                  };
                })
              : [createDefaultCtItem(), createDefaultCtItem(), createDefaultCtItem()];
          const creditNum = Number(item.creditHours);
          return {
            id: item.id,
            name: item.name.trim(),
            creditHours: Number.isFinite(creditNum) && creditNum > 0 ? creditNum : null,
            targetGrade:
              typeof item.targetGrade === 'string' &&
              GRADING_SCALE.some(function (g) {
                return g.grade === item.targetGrade && !g.exclusiveMax;
              })
                ? item.targetGrade
                : '',
            cts: cts,
            assignment: typeof item.assignment === 'string' ? item.assignment : '',
            performance: typeof item.performance === 'string' ? item.performance : '',
            midTerm: typeof item.midTerm === 'string' ? item.midTerm : '',
            updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
          };
        });
    } catch (e) {
      savedCourses = [];
    }
  }

  function persistSavedCourses() {
    try {
      localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(savedCourses));
    } catch (e) {
      // Ignore storage errors.
    }
  }

  function cancelEditingCourse() {
    editingCourseId = null;
    if (els.courseNameInput) els.courseNameInput.value = '';
    if (els.courseCreditInput) els.courseCreditInput.value = '';
    if (els.courseGradeSelect) els.courseGradeSelect.value = '';
    if (els.courseSaveBtnLabel) els.courseSaveBtnLabel.textContent = 'Save Course';
    if (els.courseCancelEditBtn) els.courseCancelEditBtn.hidden = true;
    showNotice(els.coursesNotice, '');
    renderSavedCourses();
  }

  function handleCourseFormSubmit(event) {
    event.preventDefault();
    const name = els.courseNameInput ? els.courseNameInput.value.trim() : '';
    if (!name) {
      showNotice(els.coursesNotice, 'Please enter a Course Code or Name (e.g. CSE 3101).');
      if (els.courseNameInput) els.courseNameInput.focus();
      return;
    }

    const creditRaw = els.courseCreditInput ? els.courseCreditInput.value.trim() : '';
    let creditHours = null;
    if (creditRaw !== '') {
      const parsedCredit = Number(creditRaw);
      if (!Number.isFinite(parsedCredit) || parsedCredit <= 0 || parsedCredit > 20) {
        showNotice(els.coursesNotice, 'Credit hour must be a positive number (up to 20).');
        if (els.courseCreditInput) els.courseCreditInput.focus();
        return;
      }
      creditHours = CALC.roundTo(parsedCredit, 2);
    }

    const targetGrade = els.courseGradeSelect ? els.courseGradeSelect.value : '';
    const snapshotCts = state.cts.map(function (item) {
      return {
        obtained: item.obtained,
        fullPreset: item.fullPreset,
        customFull: item.customFull,
        isAbsent: item.isAbsent,
      };
    });

    if (editingCourseId) {
      const idx = savedCourses.findIndex(function (c) {
        return c.id === editingCourseId;
      });
      if (idx !== -1) {
        savedCourses[idx] = {
          id: editingCourseId,
          name: name,
          creditHours: creditHours,
          targetGrade: targetGrade,
          cts: snapshotCts,
          assignment: state.assignment,
          performance: state.performance,
          midTerm: state.midTerm,
          updatedAt: Date.now(),
        };
        persistSavedCourses();
        cancelEditingCourse();
        flashActionStatus('Updated "' + name + '".');
        return;
      }
    }

    const newCourse = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name,
      creditHours: creditHours,
      targetGrade: targetGrade,
      cts: snapshotCts,
      assignment: state.assignment,
      performance: state.performance,
      midTerm: state.midTerm,
      updatedAt: Date.now(),
    };

    savedCourses.unshift(newCourse);
    persistSavedCourses();
    if (els.courseNameInput) els.courseNameInput.value = '';
    if (els.courseCreditInput) els.courseCreditInput.value = '';
    if (els.courseGradeSelect) els.courseGradeSelect.value = '';
    showNotice(els.coursesNotice, '');
    renderSavedCourses();
    flashActionStatus('Saved "' + name + '".');
  }

  function loadCourseIntoCalculator(course) {
    state.cts = course.cts.map(function (item) {
      return {
        obtained: item.obtained,
        fullPreset: item.fullPreset,
        customFull: item.customFull,
        isAbsent: item.isAbsent,
      };
    });
    state.assignment = course.assignment;
    state.performance = course.performance;
    state.midTerm = course.midTerm;
    if (course.targetGrade) {
      state.selectedGrade = course.targetGrade;
    }

    syncInputsFromState();
    showNotice(els.ctNotice, '');
    showNotice(els.otherNotice, '');
    render();
    saveState();
    flashActionStatus('Loaded "' + course.name + '".');
  }

  function startEditingCourse(course) {
    editingCourseId = course.id;
    loadCourseIntoCalculator(course);
    if (els.courseNameInput) {
      els.courseNameInput.value = course.name;
      els.courseNameInput.focus();
    }
    if (els.courseCreditInput) {
      els.courseCreditInput.value = course.creditHours !== null ? CALC.formatCompact(course.creditHours) : '';
    }
    if (els.courseGradeSelect) {
      els.courseGradeSelect.value = course.targetGrade || '';
    }
    if (els.courseSaveBtnLabel) {
      els.courseSaveBtnLabel.textContent = 'Update Course';
    }
    if (els.courseCancelEditBtn) {
      els.courseCancelEditBtn.hidden = false;
    }
    showNotice(els.coursesNotice, 'Editing "' + course.name + '". Adjust marks or details, then click Update Course.');
    renderSavedCourses();
  }

  function deleteSavedCourse(courseId) {
    const target = savedCourses.find(function (c) {
      return c.id === courseId;
    });
    savedCourses = savedCourses.filter(function (c) {
      return c.id !== courseId;
    });
    if (editingCourseId === courseId) {
      cancelEditingCourse();
    }
    persistSavedCourses();
    renderSavedCourses();
    if (target) {
      flashActionStatus('Deleted "' + target.name + '".');
    }
  }

  function renderSavedCourses() {
    if (!els.savedCoursesList || !els.savedCoursesEmpty) {
      return;
    }

    const semSummary = CALC.computeSemesterSummary(savedCourses, GRADING_SCALE);
    if (els.semTotalCourses) {
      els.semTotalCourses.textContent = String(semSummary.totalCourses);
    }
    if (els.semTotalCredits) {
      els.semTotalCredits.textContent = CALC.formatScore(semSummary.totalCredits, 1);
    }
    if (els.semExpectedSgpa && els.semSgpaPill) {
      const hasSgpa = semSummary.expectedSgpa !== null;
      els.semExpectedSgpa.textContent = hasSgpa ? CALC.formatScore(semSummary.expectedSgpa, 2) : '\u2014';
      els.semSgpaPill.classList.toggle('has-sgpa', hasSgpa);
    }

    if (savedCourses.length === 0) {
      els.savedCoursesEmpty.hidden = false;
      els.savedCoursesList.hidden = true;
      els.savedCoursesList.innerHTML = '';
      return;
    }

    els.savedCoursesEmpty.hidden = true;
    els.savedCoursesList.hidden = false;

    const frag = document.createDocumentFragment();

    savedCourses.forEach(function (course) {
      const summary = CALC.computeInCourseSummary(
        {
          ctItems: course.cts.map(function (ct) {
            return {
              obtained: ct.obtained,
              fullMarks: getCtFullMarksRaw(ct),
              isAbsent: ct.isAbsent,
            };
          }),
          assignment: course.assignment,
          performance: course.performance,
          midTerm: course.midTerm,
        },
        COURSE_CONFIG
      );

      const li = document.createElement('li');
      li.className = 'saved-course-item' + (editingCourseId === course.id ? ' is-editing' : '');

      const main = document.createElement('div');
      main.className = 'saved-course-main';

      const titleRow = document.createElement('div');
      titleRow.className = 'saved-course-title-row';

      const nameEl = document.createElement('span');
      nameEl.className = 'saved-course-name';
      nameEl.textContent = course.name;
      titleRow.appendChild(nameEl);

      if (course.creditHours !== null) {
        const creditBadge = document.createElement('span');
        creditBadge.className = 'saved-course-badge';
        creditBadge.textContent = CALC.formatCompact(course.creditHours) + ' Cr';
        titleRow.appendChild(creditBadge);
      }

      let gradeEntry = null;
      if (course.targetGrade) {
        gradeEntry = GRADING_SCALE.find(function (g) {
          return g.grade === course.targetGrade;
        });
        if (gradeEntry) {
          const gradeBadge = document.createElement('span');
          gradeBadge.className = 'saved-course-badge saved-course-grade-badge';
          gradeBadge.dataset.tier = CALC.getGradeColorTier(gradeEntry);
          gradeBadge.textContent = 'Target: ' + gradeEntry.grade;
          titleRow.appendChild(gradeBadge);
        }
      }

      main.appendChild(titleRow);

      const scoresRow = document.createElement('div');
      scoresRow.className = 'saved-course-scores';

      const totalEl = document.createElement('span');
      totalEl.className = 'saved-course-total';
      totalEl.textContent =
        CALC.formatScore(summary.total) +
        ' / ' +
        COURSE_CONFIG.inCourseTotalMax +
        ' (' +
        CALC.formatScore(summary.percentage) +
        '%)';
      scoresRow.appendChild(totalEl);

      const breakdownEl = document.createElement('span');
      breakdownEl.className = 'saved-course-breakdown';
      breakdownEl.textContent =
        'CT ' +
        CALC.formatScore(summary.ct.converted) +
        ' \u00b7 Asg ' +
        CALC.formatScore(summary.assignment.value) +
        ' \u00b7 Perf ' +
        CALC.formatScore(summary.performance.value) +
        ' \u00b7 Mid ' +
        CALC.formatScore(summary.midTerm.value);
      scoresRow.appendChild(breakdownEl);

      if (gradeEntry) {
        const plan = CALC.planTargetGrade(summary.total, gradeEntry, COURSE_CONFIG.finalExamMax);
        if (plan) {
          const targetNote = document.createElement('span');
          targetNote.className = 'saved-course-target-note';
          targetNote.dataset.tier = plan.status === 'unreachable' ? 'rose' : CALC.getGradeColorTier(gradeEntry);
          if (plan.status === 'secured') {
            targetNote.textContent = gradeEntry.grade + ': Secured!';
          } else if (plan.status === 'unreachable') {
            targetNote.textContent = gradeEntry.grade + ': Not achievable';
          } else {
            targetNote.textContent =
              'Need ' + CALC.formatScore(plan.requiredMark) + ' / ' + COURSE_CONFIG.finalExamMax + ' for ' + gradeEntry.grade;
          }
          scoresRow.appendChild(targetNote);
        }
      }

      main.appendChild(scoresRow);
      li.appendChild(main);

      const actions = document.createElement('div');
      actions.className = 'saved-course-actions';

      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn-xs btn-xs-load';
      loadBtn.textContent = t('load');
      loadBtn.addEventListener('click', function () {
        loadCourseIntoCalculator(course);
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-xs';
      editBtn.textContent = t('edit');
      editBtn.addEventListener('click', function () {
        startEditingCourse(course);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-xs btn-xs-delete';
      delBtn.textContent = t('del');
      delBtn.addEventListener('click', function () {
        deleteSavedCourse(course.id);
      });

      actions.appendChild(loadBtn);
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      li.appendChild(actions);

      frag.appendChild(li);
    });

    els.savedCoursesList.innerHTML = '';
    els.savedCoursesList.appendChild(frag);
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {
          // Non-fatal: app functions fully without service worker.
        });
      });
    }
  }

  function setupInstallPrompt() {
    if (!els.installBtn) {
      return;
    }

    window.addEventListener('beforeinstallprompt', function (event) {
      event.preventDefault();
      deferredInstallPrompt = event;
      els.installBtn.hidden = false;
    });

    els.installBtn.addEventListener('click', function () {
      if (!deferredInstallPrompt) {
        return;
      }
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice
        .then(function () {
          deferredInstallPrompt = null;
          els.installBtn.hidden = true;
        })
        .catch(function () {
          deferredInstallPrompt = null;
          els.installBtn.hidden = true;
        });
    });

    window.addEventListener('appinstalled', function () {
      deferredInstallPrompt = null;
      els.installBtn.hidden = true;
      flashActionStatus('App installed.');
    });
  }

  function init() {
    applyTheme(document.documentElement.getAttribute('data-theme'));
    loadSavedState();
    const loadedFromUrl = loadFromShareUrl();
    loadSavedCourses();
    buildGradeControls();
    loadSavedLanguage();
    syncInputsFromState();
    bindEvents();
    render();
    renderSavedCourses();
    if (loadedFromUrl) {
      flashActionStatus(t('loadedShared'));
    }
    registerServiceWorker();
    setupInstallPrompt();
  }

  init();
})();
