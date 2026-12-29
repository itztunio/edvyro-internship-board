'use strict';

function normalise(value) {
  return String(value ?? '').trim().toLowerCase();
}

function uniqueValues(list, key) {
  const seen = new Set();
  const result = [];
  for (const item of list || []) {
    const raw = item?.[key];
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      result.push(trimmed);
    }
  }
  return result.sort((a, b) => a.localeCompare(b));
}

function countLabel(n) {
  return `${n} ${n === 1 ? 'internship' : 'internships'}`;
}

function filterInternships(list, filters = {}) {
  const query = normalise(filters.query);
  const domain = normalise(filters.domain || 'all');
  const mode = normalise(filters.mode || 'all');

  return (list || []).filter((item) => {
    if (domain && domain !== 'all' && normalise(item.domain) !== domain) {
      return false;
    }

    if (mode && mode !== 'all' && normalise(item.mode) !== mode) {
      return false;
    }

    if (query) {
      const haystacks = [
        item.title,
        item.domain,
        item.mode,
        item.location,
        item.summary,
        item.description,
        ...(Array.isArray(item.skills) ? item.skills : []),
      ];
      const matched = haystacks.some((val) => normalise(val).includes(query));
      if (!matched) return false;
    }

    return true;
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { normalise, filterInternships, uniqueValues, countLabel };
}

if (typeof window !== 'undefined') {
  window.Board = { normalise, filterInternships, uniqueValues, countLabel };
}
