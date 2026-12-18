/**
 * BAUST In-course Mark Calculation - UI Controller
 */

(function () {
  'use strict';

  const { COURSE_CONFIG, GRADING_SCALE } = window.BAUST_CONFIG;
  const CALC = window.BAUST_CALC;

  const THEME_STORAGE_KEY = 'baust-incourse-theme';
  const STATE_STORAGE_KEY = 'baust-incourse-state-v2';
  const LEGACY_STATE_KEY = 'baust-incourse-state-v1';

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
    selectedGrade: GRADING_SCALE[0] ? GRADING_SCALE[0].grade : 'A+',
  };

  let statusTimer = null;
  let copyTimer = null;
  let deferredInstallPrompt = null;

  const els = {
    metaThemeColor: document.getElementById('meta-theme-color'),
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
    resetBtn: document.getElementById('reset-btn'),
    actionStatus: document.getElementById('action-status'),
    estimatorToggle: document.getElementById('estimator-toggle'),
    estimatorPanel: document.getElementById('estimator-panel'),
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
        badge.textContent = 'Pending';
      } else if (entry.counted) {
        row.classList.add(entry.isAbsent ? 'is-absent-counted' : 'is-counted');
        badge.classList.add('is-counted');
        badge.textContent = 'Counted';
      } else {
        row.classList.add('is-dropped');
        badge.classList.add('is-dropped');
        badge.textContent = 'Dropped';
      }
    });

    // Update CT formula box
    const c1 = ct.counted[0];
    const c2 = ct.counted[1];
    const d = ct.dropped;
    const multLabel = CALC.formatCompact(ct.multiplier);

    if (ct.hasAnyEntered) {
      const c1Label = c1.label + (c1.isAbsent ? ' (Absent)' : '');
      const c2Label = c2.label + (c2.isAbsent ? ' (Absent)' : '');
      const dLabel = d.label + (d.isAbsent ? ' (Absent)' : '');
      els.ctSelectionText.textContent =
        'Counted: ' + c1Label + ', ' + c2Label + ' \u00b7 Dropped: ' + dLabel;
    } else {
      els.ctSelectionText.textContent = 'Enter CT marks. Empty fields count as 0.';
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
    els.ctConvertedPill.textContent = 'Out of ' + COURSE_CONFIG.ctConvertedMax;
    els.assignmentMax.textContent = '/ ' + COURSE_CONFIG.assignmentMax;
    els.performanceMax.textContent = '/ ' + COURSE_CONFIG.performanceMax;
    els.midTermMax.textContent = '/ ' + COURSE_CONFIG.midTermMax;

    // Update Optional Final Exam Mark Estimator
    renderEstimator(summary.total);
  }

  function renderEstimator(inCourseTotal) {
    const finalMax = COURSE_CONFIG.finalExamMax;
    const grandMax = COURSE_CONFIG.grandTotalMax;
    const maxAchievable = CALC.findMaxAchievableGrade(inCourseTotal, GRADING_SCALE, finalMax);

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

    const gradeBtns = els.gradeGrid.querySelectorAll('.grade-btn');
    gradeBtns.forEach(function (btn) {
      const gradeKey = btn.dataset.grade;
      const entry = GRADING_SCALE.find(function (item) {
        return item.grade === gradeKey;
      });
      const est = CALC.estimateFinalExam(inCourseTotal, entry, finalMax);
      const isSelected = gradeKey === state.selectedGrade;
      btn.classList.toggle('is-selected', isSelected);
      btn.classList.toggle('is-unreachable', est && est.status === 'unreachable');
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });

    const scaleRows = els.scaleTableBody.querySelectorAll('tr');
    scaleRows.forEach(function (row) {
      row.classList.toggle('is-active', row.dataset.grade === state.selectedGrade);
    });

    const selectedEntry = getSelectedGradeEntry();
    const estimate = CALC.estimateFinalExam(inCourseTotal, selectedEntry, finalMax);
    if (!estimate) {
      return;
    }

    const selectedTier = CALC.getGradeColorTier(selectedEntry);
    els.estimatorResult.dataset.tier = selectedTier;
    els.estimatorGradeMeta.textContent =
      selectedEntry.grade + ' \u00b7 ' + selectedEntry.marksLabel + ' (' + selectedEntry.percentLabel + ')';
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
    flashActionStatus('All marks reset.');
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

  function handleCopySummary() {
    const summary = getCurrentSummary();
    const estimate = state.estimatorOpen
      ? CALC.estimateFinalExam(summary.total, getSelectedGradeEntry(), COURSE_CONFIG.finalExamMax)
      : null;
    const text = CALC.formatSummaryText(summary, estimate, COURSE_CONFIG);

    const onSuccess = function () {
      els.copyBtn.classList.add('is-copied');
      els.copyBtnLabel.textContent = 'Copied';
      flashActionStatus('Summary copied to clipboard.');
      if (copyTimer) {
        window.clearTimeout(copyTimer);
      }
      copyTimer = window.setTimeout(function () {
        els.copyBtn.classList.remove('is-copied');
        els.copyBtnLabel.textContent = 'Copy Summary';
      }, 2000);
    };

    const onFailure = function () {
      flashActionStatus('Unable to copy automatically. Please copy manually.');
    };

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

    els.copyBtn.addEventListener('click', handleCopySummary);
    els.resetBtn.addEventListener('click', handleReset);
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
    buildGradeControls();
    syncInputsFromState();
    bindEvents();
    render();
    registerServiceWorker();
    setupInstallPrompt();
  }

  init();
})();
