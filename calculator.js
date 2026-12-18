/**
 * BAUST In-course Mark Calculation - Pure Calculation & Validation Logic
 * ----------------------------------------------------------------------
 * Works as a browser global (window.BAUST_CALC) and CommonJS module for tests.
 */

(function (root, factory) {
  const exported = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.BAUST_CALC = exported;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function roundTo(value, decimals) {
    const factor = Math.pow(10, decimals);
    return Math.round((value + Number.EPSILON) * factor) / factor;
  }

  function formatScore(value, decimals) {
    const d = typeof decimals === 'number' ? decimals : 2;
    const safe = Number.isFinite(value) ? value : 0;
    const rounded = roundTo(safe, d);
    return (Object.is(rounded, -0) ? 0 : rounded).toFixed(d);
  }

  function formatCompact(value, maxDecimals) {
    const d = typeof maxDecimals === 'number' ? maxDecimals : 2;
    const safe = Number.isFinite(value) ? value : 0;
    const rounded = roundTo(safe, d);
    return String(Object.is(rounded, -0) ? 0 : rounded);
  }

  /**
   * Parses and clamps a numeric field value against [0, max].
   * Empty strings or invalid input evaluate safely to 0.
   */
  function parseMark(rawValue, max) {
    const text = rawValue == null ? '' : String(rawValue).trim();
    if (text === '') {
      return { value: 0, isEmpty: true, clamped: false, reason: null, rawNumber: null };
    }

    const parsed = Number(text);
    if (!Number.isFinite(parsed)) {
      return { value: 0, isEmpty: false, clamped: true, reason: 'invalid', rawNumber: null };
    }

    if (parsed < 0) {
      return { value: 0, isEmpty: false, clamped: true, reason: 'min', rawNumber: parsed };
    }

    if (typeof max === 'number' && Number.isFinite(max) && max >= 0 && parsed > max) {
      return { value: max, isEmpty: false, clamped: true, reason: 'max', rawNumber: parsed };
    }

    return { value: parsed, isEmpty: false, clamped: false, reason: null, rawNumber: parsed };
  }

  /**
   * Validates the selected CT full marks value.
   */
  function parseCtFullMarks(rawValue, maxAllowed) {
    const cap = typeof maxAllowed === 'number' ? maxAllowed : 500;
    const text = rawValue == null ? '' : String(rawValue).trim();
    if (text === '') {
      return { value: null, valid: false, reason: 'empty' };
    }

    const parsed = Number(text);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return { value: null, valid: false, reason: 'min' };
    }

    if (parsed > cap) {
      return { value: cap, valid: true, clamped: true, reason: 'max' };
    }

    return { value: parsed, valid: true, clamped: false, reason: null };
  }

  /**
   * Normalizes each CT individually to ctNormalizeTo (15), selects the best 2
   * normalized scores out of 3, drops the lowest 1, and converts to 45 via:
   *   Final CT Mark = (best1 + best2) * 1.5
   *
   * Each item in ctItems: { obtained, fullMarks, isAbsent }
   * Tie-breaker: higher normalized score wins; on ties, non-absent wins over
   * absent, then earlier CT index wins.
   */
  function computeCtMarks(ctItems, config) {
    const convertedMax = (config && config.ctConvertedMax) || 45;
    const ctCount = (config && config.ctCount) || 3;
    const bestCount = (config && config.ctBestCount) || 2;
    const normalizeTo = (config && config.ctNormalizeTo) || 15;
    const maxCustomFull = (config && config.maxCustomCtFullMarks) || 500;
    const multiplier = convertedMax / (bestCount * normalizeTo);

    const entries = [];
    let hasAnyEntered = false;
    let exceedsCount = 0;
    let invalidFullMarksCount = 0;

    for (let i = 0; i < ctCount; i += 1) {
      const item = (ctItems && ctItems[i]) || {};
      const isAbsent = Boolean(item.isAbsent);
      const fullParsed = parseCtFullMarks(item.fullMarks, maxCustomFull);
      const hasValidFullMarks = fullParsed.valid;
      const fullMarksValue = hasValidFullMarks ? fullParsed.value : null;

      if (!isAbsent && !hasValidFullMarks) {
        invalidFullMarksCount += 1;
      }

      const obtainedParsed = isAbsent
        ? { value: 0, isEmpty: true, clamped: false, reason: null, rawNumber: null }
        : parseMark(item.obtained, hasValidFullMarks ? fullMarksValue : undefined);

      if (isAbsent || !obtainedParsed.isEmpty) {
        hasAnyEntered = true;
      }

      const exceedsMax = !isAbsent && hasValidFullMarks && obtainedParsed.reason === 'max';
      if (exceedsMax) {
        exceedsCount += 1;
      }

      const obtainedValue = isAbsent ? 0 : Math.max(0, obtainedParsed.value);
      const normalized =
        !isAbsent && hasValidFullMarks && fullMarksValue > 0
          ? Math.min(normalizeTo, Math.max(0, (obtainedValue / fullMarksValue) * normalizeTo))
          : 0;

      entries.push({
        index: i,
        label: 'CT-' + (i + 1),
        isAbsent: isAbsent,
        obtained: obtainedValue,
        isEmpty: obtainedParsed.isEmpty,
        fullMarks: fullMarksValue,
        hasValidFullMarks: hasValidFullMarks,
        exceedsMax: exceedsMax,
        normalized: normalized,
        normalizeTo: normalizeTo,
        counted: false,
        dropped: false,
      });
    }

    const ranked = entries.slice().sort(function (a, b) {
      if (b.normalized !== a.normalized) {
        return b.normalized - a.normalized;
      }
      if (a.isAbsent !== b.isAbsent) {
        return a.isAbsent ? 1 : -1;
      }
      return a.index - b.index;
    });

    const countedIndices = new Set(
      ranked.slice(0, bestCount).map(function (item) {
        return item.index;
      })
    );

    let bestSum = 0;
    const countedItems = [];
    let droppedItem = null;

    entries.forEach(function (entry) {
      if (countedIndices.has(entry.index)) {
        entry.counted = true;
        bestSum += entry.normalized;
        countedItems.push(entry);
      } else {
        entry.dropped = true;
        droppedItem = entry;
      }
    });

    const converted = Math.min(convertedMax, Math.max(0, bestSum * multiplier));

    return {
      entries: entries,
      counted: countedItems,
      dropped: droppedItem,
      bestSum: bestSum,
      multiplier: multiplier,
      normalizeTo: normalizeTo,
      converted: converted,
      convertedMax: convertedMax,
      hasAnyEntered: hasAnyEntered,
      exceedsCount: exceedsCount,
      invalidFullMarksCount: invalidFullMarksCount,
    };
  }

  /**
   * Computes the full In-course summary (out of 120).
   */
  function computeInCourseSummary(input, config) {
    const ct = computeCtMarks(input.ctItems, config);
    const assignment = parseMark(input.assignment, config.assignmentMax);
    const performance = parseMark(input.performance, config.performanceMax);
    const midTerm = parseMark(input.midTerm, config.midTermMax);

    const totalRaw = ct.converted + assignment.value + performance.value + midTerm.value;
    const total = Math.min(config.inCourseTotalMax, Math.max(0, totalRaw));
    const percentage = config.inCourseTotalMax > 0 ? (total / config.inCourseTotalMax) * 100 : 0;
    const hasAnyInput =
      ct.hasAnyEntered || !assignment.isEmpty || !performance.isEmpty || !midTerm.isEmpty;

    return {
      ct: ct,
      assignment: assignment,
      performance: performance,
      midTerm: midTerm,
      total: total,
      totalMax: config.inCourseTotalMax,
      percentage: Math.min(100, Math.max(0, percentage)),
      hasAnyInput: hasAnyInput,
    };
  }

  /**
   * Estimates the required Final Exam mark range (out of 180) for a target grade.
   */
  function estimateFinalExam(inCourseTotal, gradeEntry, finalExamMax) {
    const maxFinal = typeof finalExamMax === 'number' ? finalExamMax : 180;
    const current = Number.isFinite(inCourseTotal) ? inCourseTotal : 0;

    if (!gradeEntry) {
      return null;
    }

    const rawMin = roundTo(gradeEntry.minTotal - current, 2);
    const rawMax = roundTo(gradeEntry.maxTotal - current, 2);

    if (gradeEntry.exclusiveMax) {
      if (rawMax <= 0) {
        return {
          status: 'exceeded',
          grade: gradeEntry,
          rawMin: rawMin,
          rawMax: rawMax,
          displayMin: null,
          displayMax: null,
          minPercentOfFinal: null,
          maxPercentOfFinal: null,
          barStart: 0,
          barEnd: 0,
        };
      }

      const boundedMax = Math.min(maxFinal, rawMax);
      return {
        status: rawMax > maxFinal ? 'always_in_range' : 'below_threshold',
        grade: gradeEntry,
        rawMin: Math.max(0, rawMin),
        rawMax: rawMax,
        displayMin: 0,
        displayMax: boundedMax,
        exclusiveMax: rawMax <= maxFinal,
        minPercentOfFinal: 0,
        maxPercentOfFinal: (boundedMax / maxFinal) * 100,
        barStart: 0,
        barEnd: (boundedMax / maxFinal) * 100,
      };
    }

    if (rawMin > maxFinal) {
      const maxPossibleTotal = current + maxFinal;
      return {
        status: 'unreachable',
        grade: gradeEntry,
        rawMin: rawMin,
        rawMax: rawMax,
        maxPossibleTotal: maxPossibleTotal,
        shortfall: roundTo(rawMin - maxFinal, 2),
        displayMin: null,
        displayMax: null,
        barStart: 0,
        barEnd: 0,
      };
    }

    if (rawMax < 0) {
      return {
        status: 'exceeded',
        grade: gradeEntry,
        rawMin: rawMin,
        rawMax: rawMax,
        displayMin: null,
        displayMax: null,
        barStart: 0,
        barEnd: 0,
      };
    }

    const displayMin = Math.max(0, rawMin);
    const displayMax = Math.min(maxFinal, rawMax);
    const minSecured = rawMin <= 0;
    const exactSingle = displayMin === displayMax;

    return {
      status: rawMax > maxFinal || rawMin < 0 ? 'partial' : 'achievable',
      grade: gradeEntry,
      rawMin: rawMin,
      rawMax: rawMax,
      displayMin: displayMin,
      displayMax: displayMax,
      cappedHigh: rawMax > maxFinal,
      flooredLow: rawMin < 0,
      minSecured: minSecured,
      exactSingle: exactSingle,
      minPercentOfFinal: (displayMin / maxFinal) * 100,
      maxPercentOfFinal: (displayMax / maxFinal) * 100,
      barStart: (displayMin / maxFinal) * 100,
      barEnd: (displayMax / maxFinal) * 100,
    };
  }

  /**
   * Returns the highest letter grade still achievable if the student scores 180/180 in Final.
   */
  function findMaxAchievableGrade(inCourseTotal, scale, finalExamMax) {
    const maxFinal = typeof finalExamMax === 'number' ? finalExamMax : 180;
    const maxPossibleTotal = (Number.isFinite(inCourseTotal) ? inCourseTotal : 0) + maxFinal;

    for (let i = 0; i < scale.length; i += 1) {
      const entry = scale[i];
      if (!entry.exclusiveMax && maxPossibleTotal >= entry.minTotal) {
        return { entry: entry, maxPossibleTotal: maxPossibleTotal };
      }
    }

    return { entry: scale[scale.length - 1] || null, maxPossibleTotal: maxPossibleTotal };
  }

  /**
   * Computes the minimum Final Exam mark required (out of finalExamMax) to
   * achieve at least the given target grade (Target Grade Reverse Planner).
   */
  function planTargetGrade(inCourseTotal, gradeEntry, finalExamMax) {
    const maxFinal = typeof finalExamMax === 'number' ? finalExamMax : 180;
    const current = Number.isFinite(inCourseTotal) ? inCourseTotal : 0;

    if (!gradeEntry) {
      return null;
    }

    const rawRequired = roundTo(gradeEntry.minTotal - current, 2);
    if (rawRequired <= 0) {
      return {
        status: 'secured',
        grade: gradeEntry,
        rawRequired: rawRequired,
        requiredMark: 0,
        percentOfFinal: 0,
        shortfall: 0,
        maxPossibleTotal: roundTo(current + maxFinal, 2),
      };
    }

    if (rawRequired > maxFinal) {
      return {
        status: 'unreachable',
        grade: gradeEntry,
        rawRequired: rawRequired,
        requiredMark: rawRequired,
        percentOfFinal: null,
        shortfall: roundTo(rawRequired - maxFinal, 2),
        maxPossibleTotal: roundTo(current + maxFinal, 2),
      };
    }

    return {
      status: 'achievable',
      grade: gradeEntry,
      rawRequired: rawRequired,
      requiredMark: rawRequired,
      percentOfFinal: (rawRequired / maxFinal) * 100,
      shortfall: 0,
      maxPossibleTotal: roundTo(current + maxFinal, 2),
    };
  }

  /**
   * Computes the minimum Final Exam mark needed to pass (grade D = 120/300).
   */
  function computePassRequirement(inCourseTotal, scale, finalExamMax) {
    const maxFinal = typeof finalExamMax === 'number' ? finalExamMax : 180;
    const current = Number.isFinite(inCourseTotal) ? inCourseTotal : 0;
    const passEntry =
      (Array.isArray(scale) &&
        scale.find(function (entry) {
          return entry.grade === 'D';
        })) || { grade: 'D', minTotal: 120, gpa: 2.0 };

    const rawRequired = roundTo(passEntry.minTotal - current, 2);
    const secured = rawRequired <= 0;
    const requiredMark = secured ? 0 : rawRequired;
    const unreachable = requiredMark > maxFinal;

    return {
      grade: passEntry.grade,
      minTotal: passEntry.minTotal,
      requiredMark: requiredMark,
      secured: secured,
      unreachable: unreachable,
      percentOfFinal: unreachable ? null : (requiredMark / maxFinal) * 100,
    };
  }

  /**
   * Computes semester summary metrics (course count, total credits, expected SGPA).
   * Each course: { creditHours, targetGrade }
   */
  function computeSemesterSummary(courses, scale) {
    const list = Array.isArray(courses) ? courses : [];
    const gradeMap = Object.create(null);
    if (Array.isArray(scale)) {
      scale.forEach(function (entry) {
        if (entry && entry.grade) {
          gradeMap[entry.grade] = entry.gpa;
        }
      });
    }

    let totalCredits = 0;
    let gradedCredits = 0;
    let weightedPoints = 0;
    let gradedCount = 0;

    list.forEach(function (course) {
      if (!course || typeof course !== 'object') {
        return;
      }
      const credit = Number(course.creditHours);
      const hasCredit = Number.isFinite(credit) && credit > 0;
      if (hasCredit) {
        totalCredits += credit;
      }
      if (
        hasCredit &&
        typeof course.targetGrade === 'string' &&
        Object.prototype.hasOwnProperty.call(gradeMap, course.targetGrade)
      ) {
        gradedCredits += credit;
        weightedPoints += credit * gradeMap[course.targetGrade];
        gradedCount += 1;
      }
    });

    return {
      totalCourses: list.length,
      totalCredits: roundTo(totalCredits, 2),
      gradedCredits: roundTo(gradedCredits, 2),
      gradedCount: gradedCount,
      expectedSgpa: gradedCredits > 0 ? roundTo(weightedPoints / gradedCredits, 2) : null,
    };
  }

  /**
   * Encodes calculator state into compact URL query string (without leading '?').
   */
  function encodeShareParams(payload) {
    const data = payload || {};
    const params = new URLSearchParams();
    const cts = Array.isArray(data.cts) ? data.cts : [];

    const ctTokens = cts.map(function (item) {
      const ct = item || {};
      const obt = typeof ct.obtained === 'string' ? ct.obtained.trim() : '';
      const fullToken =
        ct.fullPreset === 'custom'
          ? 'c' + (typeof ct.customFull === 'string' ? ct.customFull.trim() : '')
          : String(ct.fullPreset || '15');
      const abs = ct.isAbsent ? '1' : '0';
      return [obt, fullToken, abs].join(':');
    });

    if (ctTokens.length > 0) {
      params.set('ct', ctTokens.join(','));
    }
    if (data.assignment) {
      params.set('asg', String(data.assignment).trim());
    }
    if (data.performance) {
      params.set('perf', String(data.performance).trim());
    }
    if (data.midTerm) {
      params.set('mid', String(data.midTerm).trim());
    }
    if (data.selectedGrade) {
      params.set('g', String(data.selectedGrade));
    }
    if (data.estimatorMode === 'target' || data.estimatorMode === 'range') {
      params.set('m', data.estimatorMode);
    }
    if (data.courseName && String(data.courseName).trim()) {
      params.set('c', String(data.courseName).trim().slice(0, 40));
    }

    return params.toString();
  }

  /**
   * Decodes URL query string into calculator state. Returns null if no share params exist.
   */
  function decodeShareParams(searchString, config, scale) {
    const raw = typeof searchString === 'string' ? searchString.replace(/^\?/, '') : '';
    if (!raw) {
      return null;
    }

    const params = new URLSearchParams(raw);
    const hasKnownKey =
      params.has('ct') ||
      params.has('asg') ||
      params.has('perf') ||
      params.has('mid') ||
      params.has('g') ||
      params.has('c');

    if (!hasKnownKey) {
      return null;
    }

    const ctCount = (config && config.ctCount) || 3;
    const defaultFull = String((config && config.defaultCtFullMarks) || 15);
    const allowedPresets = new Set(['10', '15', '20']);

    const ctRaw = params.get('ct') || '';
    const ctParts = ctRaw ? ctRaw.split(',') : [];
    const cts = [];

    for (let i = 0; i < ctCount; i += 1) {
      const token = ctParts[i] || '';
      const segments = token.split(':');
      const obtained = segments[0] || '';
      const fullToken = segments[1] || defaultFull;
      const isAbsent = segments[2] === '1';

      let fullPreset = defaultFull;
      let customFull = '';
      if (fullToken.startsWith('c')) {
        fullPreset = 'custom';
        customFull = fullToken.slice(1);
      } else if (allowedPresets.has(fullToken)) {
        fullPreset = fullToken;
      }

      cts.push({
        obtained: obtained,
        fullPreset: fullPreset,
        customFull: customFull,
        isAbsent: isAbsent,
      });
    }

    const gradeParam = params.get('g') || '';
    const validGrade =
      Array.isArray(scale) &&
      scale.some(function (entry) {
        return entry.grade === gradeParam;
      })
        ? gradeParam
        : null;

    const modeParam = params.get('m');
    const estimatorMode = modeParam === 'range' || modeParam === 'target' ? modeParam : null;

    return {
      cts: cts,
      assignment: params.get('asg') || '',
      performance: params.get('perf') || '',
      midTerm: params.get('mid') || '',
      selectedGrade: validGrade,
      estimatorMode: estimatorMode,
      courseName: (params.get('c') || '').trim().slice(0, 40),
    };
  }

  /**
   * Formats a clean plain-text summary suitable for clipboard sharing.
   */
  function formatSummaryText(summary, estimate, config) {
    const ct = summary.ct;
    const normMax = ct.normalizeTo || config.ctNormalizeTo || 15;
    const ctLines = ct.entries.map(function (item) {
      const status = ct.hasAnyEntered
        ? item.counted
          ? 'Counted'
          : 'Dropped'
        : 'Pending';
      const fullLabel = item.hasValidFullMarks ? formatCompact(item.fullMarks) : '?';
      if (item.isAbsent) {
        return (
          item.label +
          ': Absent (0 / ' +
          fullLabel +
          ') -> 0.00 / ' +
          normMax +
          ' (' +
          status +
          ')'
        );
      }
      return (
        item.label +
        ': ' +
        formatCompact(item.obtained) +
        ' / ' +
        fullLabel +
        ' -> ' +
        formatScore(item.normalized) +
        ' / ' +
        normMax +
        ' (' +
        status +
        ')'
      );
    });

    const c1 = ct.counted[0];
    const c2 = ct.counted[1];
    const multLabel = formatCompact(ct.multiplier);

    const lines = [
      config.title,
      '--------------------------------',
    ]
      .concat(ctLines)
      .concat([
        'Converted CT: ' +
          formatScore(ct.converted) +
          ' / ' +
          config.ctConvertedMax +
          ' ((' +
          formatScore(c1.normalized) +
          ' + ' +
          formatScore(c2.normalized) +
          ') x ' +
          multLabel +
          ')',
        'Assignment: ' + formatScore(summary.assignment.value) + ' / ' + config.assignmentMax,
        'Class Performance: ' + formatScore(summary.performance.value) + ' / ' + config.performanceMax,
        'Mid Term: ' + formatScore(summary.midTerm.value) + ' / ' + config.midTermMax,
        '--------------------------------',
        'Total In-course: ' +
          formatScore(summary.total) +
          ' / ' +
          config.inCourseTotalMax +
          ' (' +
          formatScore(summary.percentage) +
          '%)',
      ]);

    if (estimate && estimate.grade) {
      const g = estimate.grade;
      let estText = '';
      if (estimate.status === 'unreachable') {
        estText =
          'Not reachable (max possible ' +
          formatScore(estimate.maxPossibleTotal) +
          ' / ' +
          config.grandTotalMax +
          ')';
      } else if (estimate.status === 'exceeded') {
        estText = 'Already above this grade range';
      } else if (estimate.status === 'always_in_range') {
        estText = '0.00 - ' + config.finalExamMax + ' / ' + config.finalExamMax + ' (any score)';
      } else if (estimate.status === 'below_threshold') {
        estText =
          'Below ' + formatScore(estimate.displayMax) + ' / ' + config.finalExamMax;
      } else if (estimate.exactSingle) {
        estText =
          formatScore(estimate.displayMin) + ' / ' + config.finalExamMax;
      } else {
        estText =
          formatScore(estimate.displayMin) +
          ' - ' +
          formatScore(estimate.displayMax) +
          ' / ' +
          config.finalExamMax +
          (estimate.minSecured ? ' (min already secured)' : '');
      }
      lines.push(
        'Target Grade ' + g.grade + ' (' + g.marksLabel + ' / ' + config.grandTotalMax + '): ' + estText
      );
    }

    return lines.join('\n');
  }

  /**
   * Returns the dynamic progress bar tier for an in-course percentage.
   */
  function getScoreTier(percentage) {
    const pct = Number.isFinite(percentage) ? percentage : 0;
    if (pct >= 80) {
      return { tier: 'high', label: '80%+ band' };
    }
    if (pct >= 60) {
      return { tier: 'good', label: '60\u201379% band' };
    }
    if (pct >= 40) {
      return { tier: 'mid', label: '40\u201359% band' };
    }
    return { tier: 'low', label: 'Below 40%' };
  }

  /**
   * Maps a letter grade (or custom grade entry) to its color tier.
   * Emerald: A+/A, Blue: A-/B+/B, Amber: B-/C+/C, Rose: D/F.
   */
  function getGradeColorTier(gradeEntry) {
    const g = typeof gradeEntry === 'string' ? gradeEntry : gradeEntry && gradeEntry.grade;
    if (g === 'A+' || g === 'A') {
      return 'emerald';
    }
    if (g === 'A-' || g === 'B+' || g === 'B') {
      return 'blue';
    }
    if (g === 'B-' || g === 'C+' || g === 'C') {
      return 'amber';
    }
    if (g === 'D' || g === 'F') {
      return 'rose';
    }
    const pct = gradeEntry && typeof gradeEntry.minPercent === 'number' ? gradeEntry.minPercent : 0;
    if (pct >= 75) {
      return 'emerald';
    }
    if (pct >= 60) {
      return 'blue';
    }
    if (pct >= 45) {
      return 'amber';
    }
    return 'rose';
  }

  return {
    roundTo: roundTo,
    formatScore: formatScore,
    formatCompact: formatCompact,
    parseMark: parseMark,
    parseCtFullMarks: parseCtFullMarks,
    computeCtMarks: computeCtMarks,
    computeInCourseSummary: computeInCourseSummary,
    estimateFinalExam: estimateFinalExam,
    findMaxAchievableGrade: findMaxAchievableGrade,
    planTargetGrade: planTargetGrade,
    computePassRequirement: computePassRequirement,
    computeSemesterSummary: computeSemesterSummary,
    encodeShareParams: encodeShareParams,
    decodeShareParams: decodeShareParams,
    getScoreTier: getScoreTier,
    getGradeColorTier: getGradeColorTier,
    formatSummaryText: formatSummaryText,
  };
});
