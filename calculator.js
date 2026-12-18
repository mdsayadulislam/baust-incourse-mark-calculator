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
   * Selects the best 2 CT scores out of 3 and drops the lowest 1.
   * Tie-breaker: earlier CTs (lower index) remain counted when scores tie.
   */
  function computeCtMarks(rawScores, ctFullMarks, config) {
    const convertedMax = (config && config.ctConvertedMax) || 45;
    const ctCount = (config && config.ctCount) || 3;
    const bestCount = (config && config.ctBestCount) || 2;
    const hasValidFullMarks = typeof ctFullMarks === 'number' && Number.isFinite(ctFullMarks) && ctFullMarks > 0;

    const entries = [];
    let hasAnyEntered = false;
    let exceedsCount = 0;

    for (let i = 0; i < ctCount; i += 1) {
      const raw = rawScores && rawScores[i] != null ? rawScores[i] : '';
      const parsed = parseMark(raw, hasValidFullMarks ? ctFullMarks : undefined);
      if (!parsed.isEmpty) {
        hasAnyEntered = true;
      }
      if (hasValidFullMarks && parsed.reason === 'max') {
        exceedsCount += 1;
      }
      entries.push({
        index: i,
        label: 'CT-' + (i + 1),
        value: hasValidFullMarks ? parsed.value : Math.max(0, parsed.value),
        isEmpty: parsed.isEmpty,
        exceedsMax: hasValidFullMarks && parsed.reason === 'max',
        counted: false,
        dropped: false,
      });
    }

    const ranked = entries.slice().sort(function (a, b) {
      if (b.value !== a.value) {
        return b.value - a.value;
      }
      return a.index - b.index;
    });

    const countedIndices = new Set(ranked.slice(0, bestCount).map(function (item) {
      return item.index;
    }));

    let bestSum = 0;
    const countedItems = [];
    let droppedItem = null;

    entries.forEach(function (entry) {
      if (countedIndices.has(entry.index)) {
        entry.counted = true;
        bestSum += entry.value;
        countedItems.push(entry);
      } else {
        entry.dropped = true;
        droppedItem = entry;
      }
    });

    const denominator = hasValidFullMarks ? bestCount * ctFullMarks : 0;
    const rawConverted = denominator > 0 ? (bestSum / denominator) * convertedMax : 0;
    const converted = Math.min(convertedMax, Math.max(0, rawConverted));

    return {
      entries: entries,
      counted: countedItems,
      dropped: droppedItem,
      bestSum: bestSum,
      denominator: denominator,
      converted: converted,
      convertedMax: convertedMax,
      ctFullMarks: hasValidFullMarks ? ctFullMarks : null,
      hasValidFullMarks: hasValidFullMarks,
      hasAnyEntered: hasAnyEntered,
      exceedsCount: exceedsCount,
    };
  }

  /**
   * Computes the full In-course summary (out of 120).
   */
  function computeInCourseSummary(input, config) {
    const ctFull = parseCtFullMarks(input.ctFullMarks, config.maxCustomCtFullMarks);
    const ct = computeCtMarks(input.ctScores, ctFull.valid ? ctFull.value : null, config);
    const assignment = parseMark(input.assignment, config.assignmentMax);
    const performance = parseMark(input.performance, config.performanceMax);
    const midTerm = parseMark(input.midTerm, config.midTermMax);

    const totalRaw = ct.converted + assignment.value + performance.value + midTerm.value;
    const total = Math.min(config.inCourseTotalMax, Math.max(0, totalRaw));
    const percentage = config.inCourseTotalMax > 0 ? (total / config.inCourseTotalMax) * 100 : 0;
    const hasAnyInput =
      ct.hasAnyEntered || !assignment.isEmpty || !performance.isEmpty || !midTerm.isEmpty;

    return {
      ctFullMarksValid: ctFull.valid,
      ctFullMarks: ctFull.valid ? ctFull.value : null,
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
   * Formats a clean plain-text summary suitable for clipboard sharing.
   */
  function formatSummaryText(summary, estimate, config) {
    const ctFullLabel = summary.ct.hasValidFullMarks
      ? formatCompact(summary.ct.ctFullMarks)
      : 'Invalid';

    const ctLine = summary.ct.entries
      .map(function (item) {
        const tag = summary.ct.hasAnyEntered
          ? item.counted
            ? 'Counted'
            : 'Dropped'
          : 'Empty';
        return item.label + ': ' + formatCompact(item.value) + ' (' + tag + ')';
      })
      .join(', ');

    const lines = [
      config.title,
      '--------------------------------',
      'CT Full Marks: ' + ctFullLabel,
      'CT Scores: ' + ctLine,
      'Converted CT: ' + formatScore(summary.ct.converted) + ' / ' + config.ctConvertedMax,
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
    ];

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
    getScoreTier: getScoreTier,
    getGradeColorTier: getGradeColorTier,
    formatSummaryText: formatSummaryText,
  };
});
