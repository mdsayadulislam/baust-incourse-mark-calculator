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
    getScoreTier: getScoreTier,
    getGradeColorTier: getGradeColorTier,
    formatSummaryText: formatSummaryText,
  };
});
