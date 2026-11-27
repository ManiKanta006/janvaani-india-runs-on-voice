// test NLU call
const { analyzeWithSarvamNLU } = require('./src/services/sarvamService');
(async () => {
  const dummyState = {
    intent: 'GRIEVANCE',
    detectedLanguage: 'Hindi',
    detectedLanguageCode: 'hi-IN',
    rawTranscript: '',
    cleanedTranscript: '',
    formalDescription: '',
    citizenName: null,
    gpsLocation: '',
    department: null,
    category: null,
    landmark: null,
    duration: null,
    poleOrRefNumber: null,
    photoUri: null,
    photoBase64: null,
    missingFields: [],
    confidenceScore: 0,
    highlightedCorrections: [],
  };
  try {
    const result = await analyzeWithSarvamNLU('streetlight band hai', dummyState, 'hi-IN');
    console.log('NLU result', result);
  } catch (e) {
    console.error('Error', e);
  }
})();
