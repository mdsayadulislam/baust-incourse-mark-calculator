/**
 * BAUST In-course Mark Calculation - UI Controller
 */

(function () {
  'use strict';

  const { COURSE_CONFIG, GRADING_SCALE } = window.BAUST_CONFIG;
  const CALC = window.BAUST_CALC;

  const THEME_STORAGE_KEY = 'baust-incourse-theme';
  const STATE_STORAGE_KEY = 'baust-incourse-state-v1';

  const state = {
    ctPreset: String(COURSE_CONFIG.defaultCtFullMarks),
    customCtFullMarks: '',
    ctScores: ['', '', ''],
    assignment: '',
    performance: '',
    midTerm: '',
    estimatorOpen: false,
    selectedGrade: GRADING_SCALE[0] ? GRADING_SCALE[0].grade : 'A+',
  };

  let statusTimer = null;
  let copyTimer = null;
  let ctNoticeTimer = null;
  let otherNoticeTimer = null;

  const els = {
    metaThemeColor: document.getElementById('meta-theme-color'),
    themeToggle: document.getElementById('theme-toggle'),
    ctPresetRadios: Array.from(document.querySelectorAll('input[name="ct-full-preset"]')),
    customFullWrapper: document.getElementById('custom-full-wrapper'),
    ctCustomFull: document.getElementById('ct-custom-full'),
    ctFields: [
      document.getElementById('ct-field-0'),
      document.getElementById('ct-field-1'),
      document.getElementById('ct-field-2'),
    ],
    ctInputs: [
      document.getElementById('ct-1'),
      document.getElementById('ct-2'),
      document.getElementById('ct-3'),
    ],
    ctBadges: [
      document.getElementById('ct-badge-0'),
      document.getElementById('ct-badge-1'),
      document.getElementById('ct-badge-2'),
    ],
    ctMaxLabels: [
      document.getElementById('ct-max-label-0'),
      document.getElementById('ct-max-label-1'),
      document.getElementById('ct-max-label-2'),
    ],
    ctNotice: document.getElementById('ct-notice'),
    ctSelectionText: document.getElementById('ct-selection-text'),
    ctFormulaExpr: document.getElementById('ct-formula-expr'),
    ctConvertedScore: document.getElementById('ct-converted-score'),
    assignment: document.getElementById('assignment'),
    assignmentMax: document.getElementById('assignment-max'),
    performance: document.getElementById('performance'),
    performanceMax: document.getElementById('performance-max'),
    midTerm: document.getElementById('mid-term'),
    midTermMax: document.getElementById('mid-term-max'),
    otherNotice: document.getElementById('other-notice'),
    ctConvertedPill: document.getElementById('ct-converted-pill'),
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

  function getActiveCtFullMarksRaw() {
    if (state.ctPreset === 'custom') {
      return state.customCtFullMarks;
    }
    return state.ctPreset;
  }

  function showNotice(element, message, timerRefName) {
    if (!element) {
      return;
    }
    if (timerRefName === 'ct' && ctNoticeTimer) {
      window.clearTimeout(ctNoticeTimer);
      ctNoticeTimer = null;
    }
    if (timerRefName === 'other' && otherNoticeTimer) {
      window.clearTimeout(otherNoticeTimer);
      otherNoticeTimer = null;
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
      const raw = localStorage.getItem(STATE_STORAGE_KEY);
      if (!raw) {
        return;
      }
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') {
        return;
      }

      if (saved.ctPreset === '15' || saved.ctPreset === '20' || saved.ctPreset === 'custom') {
        state.ctPreset = saved.ctPreset;
      }
      if (typeof saved.customCtFullMarks === 'string') {
        state.customCtFullMarks = saved.customCtFullMarks;
      }
      if (Array.isArray(saved.ctScores) && saved.ctScores.length === 3) {
        state.ctScores = saved.ctScores.map(function (val) {
          return typeof val === 'string' ? val : '';
        });
      }
      if (typeof saved.assignment === 'string') {
        state.assignment = saved.assignment;
      }
      if (typeof saved.performance === 'string') {
        state.performance = saved.performance;
      }
      if (typeof saved.midTerm === 'string') {
        state.midTerm = saved.midTerm;
      }
      if (typeof saved.estimatorOpen === 'boolean') {
        state.estimatorOpen = saved.estimatorOpen;
      }
      if (
        typeof saved.selectedGrade === 'string' &&
        GRADING_SCALE.some(function (entry) {
          return entry.grade === saved.selectedGrade;
        })
      ) {
        state.selectedGrade = saved.selectedGrade;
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

  /**
   * Sanitizes a mark input on every keystroke/paste so negatives and > max values
   * are prevented without breaking in-progress decimals like "12.".
   */
  function handleMarkInput(inputEl, max, label, noticeTarget, timerKey, onValue) {
    const original = inputEl.value;
    let notice = '';

    if (original.trim() === '') {
      inputEl.classList.remove('is-invalid');
      onValue('');
      showNotice(noticeTarget, '', timerKey);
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
      showNotice(noticeTarget, notice, timerKey);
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
      showNotice(noticeTarget, notice, timerKey);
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
      showNotice(noticeTarget, notice, timerKey);
      render();
      saveState();
      return;
    }

    onValue(cleaned);
    showNotice(noticeTarget, notice, timerKey);
    render();
    saveState();
  }

  function preventInvalidKey(event) {
    if (
      event.key === '-' ||
      event.key === '+' ||
      event.key === 'e' ||
      event.key === 'E'
    ) {
      event.preventDefault();
    }
  }

  function clampCtScoresToFullMarks(fullMarks, showBanner) {
    const clampedLabels = [];
    state.ctScores.forEach(function (raw, idx) {
      const parsed = CALC.parseMark(raw, fullMarks);
      if (parsed.reason === 'max') {
        const capped = CALC.formatCompact(fullMarks);
        state.ctScores[idx] = capped;
        els.ctInputs[idx].value = capped;
        clampedLabels.push('CT-' + (idx + 1));
      }
    });

    if (showBanner && clampedLabels.length > 0) {
      const formattedMax = CALC.formatCompact(fullMarks);
      showNotice(
        els.ctNotice,
        clampedLabels.join(', ') +
          ' exceeded the new CT full marks (' +
          formattedMax +
          ') and ' +
          (clampedLabels.length === 1 ? 'was' : 'were') +
          ' capped at ' +
          formattedMax +
          '.',
        'ct'
      );
    }
  }

  function syncInputsFromState() {
    els.ctPresetRadios.forEach(function (radio) {
      radio.checked = radio.value === state.ctPreset;
    });
    els.customFullWrapper.hidden = state.ctPreset !== 'custom';
    els.ctCustomFull.value = state.customCtFullMarks;
    els.ctInputs.forEach(function (input, idx) {
      input.value = state.ctScores[idx];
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
    return CALC.computeInCourseSummary(
      {
        ctFullMarks: getActiveCtFullMarksRaw(),
        ctScores: state.ctScores,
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
    const ctMaxLabel = ct.hasValidFullMarks ? '/ ' + CALC.formatCompact(ct.ctFullMarks) : '/ --';

    // Update CT max labels & custom invalid state
    els.ctMaxLabels.forEach(function (labelEl) {
      labelEl.textContent = ctMaxLabel;
    });

    if (state.ctPreset === 'custom') {
      els.ctCustomFull.classList.toggle('is-invalid', !ct.hasValidFullMarks);
    } else {
      els.ctCustomFull.classList.remove('is-invalid');
    }

    // Update CT field tiles, badges & status colors
    ct.entries.forEach(function (entry, idx) {
      const field = els.ctFields[idx];
      const badge = els.ctBadges[idx];
      const input = els.ctInputs[idx];

      field.classList.remove('is-neutral', 'is-counted', 'is-dropped');
      badge.classList.remove('is-neutral', 'is-counted', 'is-dropped');
      input.classList.remove('is-invalid');

      if (entry.exceedsMax) {
        input.classList.add('is-invalid');
      }

      if (!ct.hasAnyEntered) {
        field.classList.add('is-neutral');
        badge.classList.add('is-neutral');
        badge.textContent = 'Pending';
      } else if (entry.counted) {
        field.classList.add('is-counted');
        badge.classList.add('is-counted');
        badge.textContent = 'Counted';
      } else {
        field.classList.add('is-dropped');
        badge.classList.add('is-dropped');
        badge.textContent = 'Dropped';
      }
    });

    // Update CT formula box
    if (!ct.hasValidFullMarks) {
      els.ctSelectionText.textContent = 'Enter a positive custom CT full mark to calculate conversion.';
      els.ctFormulaExpr.textContent = 'Waiting for valid CT full marks';
      els.ctConvertedScore.textContent = '0.00';
    } else {
      const c1 = ct.counted[0];
      const c2 = ct.counted[1];
      const d = ct.dropped;
      if (ct.hasAnyEntered) {
        els.ctSelectionText.textContent =
          'Counted: ' + c1.label + ', ' + c2.label + '  ·  Dropped: ' + d.label;
      } else {
        els.ctSelectionText.textContent = 'Enter CT marks. Empty fields count as 0.';
      }
      els.ctFormulaExpr.textContent =
        '(' +
        CALC.formatCompact(c1.value) +
        ' + ' +
        CALC.formatCompact(c2.value) +
        ') / ' +
        CALC.formatCompact(ct.denominator) +
        ' \u00d7 ' +
        COURSE_CONFIG.ctConvertedMax;
      els.ctConvertedScore.textContent = CALC.formatScore(ct.converted);
    }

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

    // Update static max labels from config (in case grading-scale.js was edited)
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

    // Update visual formula tiles (Grade Range - In-course = Est. Final)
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
    state.ctPreset = String(COURSE_CONFIG.defaultCtFullMarks);
    state.customCtFullMarks = '';
    state.ctScores = ['', '', ''];
    state.assignment = '';
    state.performance = '';
    state.midTerm = '';
    state.selectedGrade = GRADING_SCALE[0] ? GRADING_SCALE[0].grade : 'A+';

    syncInputsFromState();
    showNotice(els.ctNotice, '', 'ct');
    showNotice(els.otherNotice, '', 'other');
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

    els.ctPresetRadios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) {
          return;
        }
        state.ctPreset = radio.value;
        const isCustom = state.ctPreset === 'custom';
        els.customFullWrapper.hidden = !isCustom;
        showNotice(els.ctNotice, '', 'ct');

        if (isCustom) {
          if (state.customCtFullMarks.trim() === '') {
            els.ctCustomFull.focus();
          } else {
            const parsed = CALC.parseCtFullMarks(
              state.customCtFullMarks,
              COURSE_CONFIG.maxCustomCtFullMarks
            );
            if (parsed.valid) {
              clampCtScoresToFullMarks(parsed.value, true);
            }
          }
        } else {
          clampCtScoresToFullMarks(Number(state.ctPreset), true);
        }

        render();
        saveState();
      });
    });

    els.ctCustomFull.addEventListener('keydown', preventInvalidKey);
    els.ctCustomFull.addEventListener('input', function () {
      const original = els.ctCustomFull.value;
      if (original.trim() === '') {
        state.customCtFullMarks = '';
        showNotice(els.ctNotice, 'Enter a custom CT full mark greater than 0.', 'ct');
        render();
        saveState();
        return;
      }

      if (original.indexOf('-') !== -1) {
        els.ctCustomFull.value = sanitizeRawNumericText(original);
        state.customCtFullMarks = els.ctCustomFull.value;
        showNotice(els.ctNotice, 'Custom CT full marks must be greater than 0.', 'ct');
        render();
        saveState();
        return;
      }

      const cleaned = sanitizeRawNumericText(original);
      if (cleaned !== original) {
        els.ctCustomFull.value = cleaned;
      }

      const parsed = CALC.parseCtFullMarks(cleaned, COURSE_CONFIG.maxCustomCtFullMarks);
      if (!parsed.valid) {
        state.customCtFullMarks = cleaned;
        showNotice(els.ctNotice, 'Custom CT full marks must be greater than 0.', 'ct');
      } else if (parsed.clamped) {
        const capped = CALC.formatCompact(parsed.value);
        els.ctCustomFull.value = capped;
        state.customCtFullMarks = capped;
        showNotice(
          els.ctNotice,
          'Maximum custom CT full marks is ' + capped + '.',
          'ct'
        );
      } else {
        state.customCtFullMarks = cleaned;
        const ctCheck = CALC.computeCtMarks(state.ctScores, parsed.value, COURSE_CONFIG);
        if (ctCheck.exceedsCount > 0) {
          showNotice(
            els.ctNotice,
            'One or more CT marks exceed ' +
              CALC.formatCompact(parsed.value) +
              ' and are capped in calculation until you finish editing.',
            'ct'
          );
        } else {
          showNotice(els.ctNotice, '', 'ct');
        }
      }

      render();
      saveState();
    });

    els.ctCustomFull.addEventListener('blur', function () {
      if (state.ctPreset !== 'custom') {
        return;
      }
      const parsed = CALC.parseCtFullMarks(
        state.customCtFullMarks,
        COURSE_CONFIG.maxCustomCtFullMarks
      );
      if (parsed.valid) {
        clampCtScoresToFullMarks(parsed.value, true);
        render();
        saveState();
      }
    });

    els.ctInputs.forEach(function (inputEl, idx) {
      inputEl.addEventListener('keydown', preventInvalidKey);
      inputEl.addEventListener('input', function () {
        const full = CALC.parseCtFullMarks(
          getActiveCtFullMarksRaw(),
          COURSE_CONFIG.maxCustomCtFullMarks
        );
        handleMarkInput(
          inputEl,
          full.valid ? full.value : undefined,
          'CT-' + (idx + 1),
          els.ctNotice,
          'ct',
          function (val) {
            state.ctScores[idx] = val;
          }
        );
      });
    });

    els.assignment.addEventListener('keydown', preventInvalidKey);
    els.assignment.addEventListener('input', function () {
      handleMarkInput(
        els.assignment,
        COURSE_CONFIG.assignmentMax,
        'Assignment',
        els.otherNotice,
        'other',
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
        'other',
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
        'other',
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

  function init() {
    applyTheme(document.documentElement.getAttribute('data-theme'));
    loadSavedState();
    buildGradeControls();
    syncInputsFromState();
    bindEvents();
    render();
    registerServiceWorker();
  }

  init();
})();
