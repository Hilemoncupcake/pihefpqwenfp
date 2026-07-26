// Abitur-typical discussion topics for free-writing tasks (Phase 5).
// The topic rotates per encounter — same word, varying context is a documented
// desirable difficulty.
const TOPICS = [
  'social media',
  'climate policy',
  'migration',
  'education',
  'artificial intelligence',
  'freedom of speech',
  'inequality',
  'globalisation',
  'democracy',
  'identity',
  'work and automation',
  'youth culture',
  'literature',
  'tradition vs progress',
  'privacy and surveillance'
];

function randomTopic() {
  return TOPICS[Math.floor(Math.random() * TOPICS.length)];
}

// Abitur-style exam questions for the weekend Workshop / Free-speech formats (Phase 7).
const EXAM_QUESTIONS = [
  'To what extent should social media be regulated?',
  'Is economic growth compatible with protecting the environment?',
  '“Migration enriches a society more than it threatens it.” Discuss.',
  'Should artificial intelligence be embraced or feared?',
  'How far does the education system genuinely promote equality of opportunity?',
  'Is individual freedom under threat in the digital age?',
  'Can democracy survive the age of misinformation?',
  'Does globalisation do more harm than good?',
  '“The pursuit of tradition holds society back.” Discuss.',
  'What responsibility do wealthy nations have towards poorer ones?',
  'Is privacy an outdated concept in the twenty-first century?',
  'Should young people be more politically engaged?'
];

function randomExamQuestion() {
  return EXAM_QUESTIONS[Math.floor(Math.random() * EXAM_QUESTIONS.length)];
}
