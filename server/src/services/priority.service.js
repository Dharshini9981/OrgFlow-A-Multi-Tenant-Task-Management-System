const HIGH_KEYWORDS = ['urgent', 'blocker', 'asap', 'critical', 'immediately', 'blocked', 'production', 'down'];
const LOW_KEYWORDS  = ['when possible', 'backlog', 'someday', 'eventually', 'nice to have'];

const assignPriority = (title = '', description = '') => {
  // Combine title + description, lowercase everything for case-insensitive matching
  const text = `${title} ${description}`.toLowerCase();

  if (HIGH_KEYWORDS.some(keyword => text.includes(keyword))) return 'high';
  if (LOW_KEYWORDS.some(keyword => text.includes(keyword)))  return 'low';
  return 'medium'; // default
};

module.exports = { assignPriority };