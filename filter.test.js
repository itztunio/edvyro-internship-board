/**
 * Normalises a string for case-insensitive comparison.
 * Trims whitespace and converts to lowercase.
 */
function normalise(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim().toLowerCase();
}

/**
 * Returns a new filtered array of internships without mutating the original list.
 */
function filterInternships(internships, filters = {}) {
  if (!Array.isArray(internships)) return [];

  const query = normalise(filters.query);
  const domain = normalise(filters.domain);
  const mode = normalise(filters.mode);

  return internships.filter((item) => {
    // Domain filter
    if (domain && domain !== 'all' && normalise(item.domain) !== domain) {
      return false;
    }

    // Mode filter
    if (mode && mode !== 'all' && normalise(item.mode) !== mode) {
      return false;
    }

    // Search query filter (checks title, domain, and skills)
    if (query) {
      const titleMatch = normalise(item.title).includes(query);
      const domainMatch = normalise(item.domain).includes(query);
      const skillsMatch = Array.isArray(item.skills)
        ? item.skills.some((skill) => normalise(skill).includes(query))
        : normalise(item.skills).includes(query);

      if (!titleMatch && !domainMatch && !skillsMatch) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Returns sorted unique values for a given key across the list.
 */
function uniqueValues(internships, key) {
  if (!Array.isArray(internships) || !key) return [];

  const values = new Set();
  for (const item of internships) {
    if (item && item[key] !== undefined && item[key] !== null && item[key] !== '') {
      values.add(item[key]);
    }
  }

  return Array.from(values).sort((a, b) => String(a).localeCompare(String(b)));
}

/**
 * Returns a properly pluralised count string.
 */
function countLabel(count) {
  return count === 1 ? '1 internship' : `${count} internships`;
}

// Export for Node.js tests (node --test)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    normalise,
    filterInternships,
    uniqueValues,
    countLabel,
  };
}

// Expose globally for browser usage (window.BoardFilter or global functions)
if (typeof window !== 'undefined') {
  window.BoardFilter = {
    normalise,
    filterInternships,
    uniqueValues,
    countLabel,
  };
}
