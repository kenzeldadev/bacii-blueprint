const CURATED_PDF_FILES = {
  mathematics: 'math.pdf',
  physics: 'physics.pdf',
  chemistry: 'chemistry.pdf',
  biology: 'biology.pdf',
  history: 'history.pdf',
  'khmer-literature': 'khmer.pdf',
  'foreign-language': 'foreign-lang.pdf',
};

export function getCuratedPdfUrl(subjectId) {
  const fileName = CURATED_PDF_FILES[subjectId];
  return fileName ? `/pdfs/${fileName}` : null;
}
