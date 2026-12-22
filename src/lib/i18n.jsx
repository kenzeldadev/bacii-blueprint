import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const EN = {
  appName: 'Bac II Exam Blueprint',
  appSubtitle: 'Your exam map, built by you',
  importExport: 'Import / Export',
  switchToLight: 'Switch to light mode',
  switchToDark: 'Switch to dark mode',
  closeModal: 'Close modal',
  cancel: 'Cancel',
  delete: 'Delete',
  add: 'Add',
  done: 'Done',
  saved: 'Saved',
  pts: 'pts',
  open: 'Open',
  edit: 'Edit',
  download: 'Download',
  preview: 'Preview',

  subjectsTitle: 'Subjects',
  subjectsHelper: 'Pick a subject to practice the exam blueprint: Synthesized from past papers — 1 unique representative per format, grouped by structured format, no repeats.',
  examPrefix: 'Exam:',
  personalStudyCount: (notes, pdfs) =>
    `${notes} ${notes === 1 ? 'study note' : 'study notes'} · ${pdfs} ${pdfs === 1 ? 'PDF' : 'PDFs'}`,
  backToSubjects: 'Back to subjects',
  curatedSectionTitle: 'Curated Master Blueprint (Built-in)',
  curatedPdfTitle: 'Official Compiled Past-Paper Guide',
  curatedPdfMissing: 'The official compiled guide is not available yet. Please check back later.',
  downloadPdf: 'Download PDF',
  focusMode: 'Open Focus Mode',
  exitFocusMode: 'Exit Focus Mode',
  loadingPdf: 'Loading PDF…',
  annotationTools: 'Active Recall Tools',
  annotationRead: 'Read / Scroll',
  annotationPen: 'Pen',
  annotationHighlight: 'Highlight',
  annotationEraser: 'Eraser',
  annotationAddText: 'Add Text',
  hideMyWriting: 'Hide My Writing',
  annotationUndo: 'Undo',
  annotationClearPage: 'Clear Page',
  annotationStrokeColor: 'Stroke color',
  annotationColor: (color) => `${color} stroke`,
  annotationStrokeWidth: 'Width',
  annotationSaved: 'Annotations saved',
  annotationSaving: 'Saving annotations…',
  annotationSaveFailed: 'Annotations could not be saved',
  expandAnnotationTools: 'Show annotation tools',
  collapseAnnotationTools: 'Hide annotation tools',
  noteContent: 'Note content',
  notePlaceholder: 'Write a study note…',
  deleteNote: 'Delete note',
  noteSaveFailed: 'The note could not be saved to browser storage.',
  personalStudyNotes: 'My Personal Study Notes',
  savedLocally: 'Saved locally on this device.',
  newNote: 'New Note',
  noStudyNotes: 'No notes yet. Create your first note and attach a past-paper PDF.',
  untitledNote: 'Untitled',
  noteTitle: 'Note title',
  emptyNotePreview: 'No content yet. Open the note to add your study material.',
  openNote: 'Open',
  savedNote: 'Saved',
  savingNote: 'Saving…',
  saveFailed: 'Save failed',
  attachedPdf: 'Attached PDF',
  pdfAttached: 'PDF attached',
  optionalPdfHint: 'PDF attachment is optional · PDF only',
  removePdf: 'Remove PDF',
  updatedOn: (date) => `Updated ${date}`,
  readInline: 'Read Inline',
  userPdfUnreadable: 'This PDF could not be opened. Try uploading it again.',
  uploadFailed: 'The PDF could not be saved to browser storage. Check available storage and try again.',
  addRoom: 'Add Room',
  coverageSummary: (done, total, percent) =>
    `${done} of ${total} ${total === 1 ? 'room' : 'rooms'} summarized — ${percent}%`,
  emptyRoomsMessage:
    'No rooms yet. Add the first big chapter that will appear on your exam.',
  formatLabel: (count) => `${count} ${count === 1 ? 'format' : 'formats'}`,
  fileCountLabel: (count) => `${count} ${count === 1 ? 'file' : 'files'}`,
  formatsHeading: (count) => `Formats (${count})`,
  noFormatsYet: 'No question formats added yet.',
  plainEnglish: 'Plain English',
  plainEnglishPlaceholderShort: 'Add a plain-English one-liner...',
  clickToAddPlainEnglish: 'Click to add a plain-English one-liner...',
  plainEnglishPlaceholderLong:
    'In one sentence, what does this room actually ask you to do?',
  concepts: 'Concepts',
  addTagPlaceholder: '+ Add tag',
  mySummary: 'My Summary',
  mySummaryPlaceholderShort:
    "Write this in your own words. This is what you'll review before the exam.",
  confidence: 'Confidence',
  openRoomDetail: 'Open room detail',
  extraConcepts: 'Extra Concepts',
  extraConceptsHelper:
    'Standalone ideas, formulas, or vocabulary not tied to a single room.',
  noExtraConcepts: 'No extra concepts yet.',
  addConceptPlaceholder: 'Add concept',

  roomTitleLabel: 'Room title',
  roomTitlePlaceholder: 'e.g., Limits, Differential Equations, លីមីត',
  optional: '(optional)',
  priority: 'Priority',
  createRoom: 'Create Room',

  clickToEditTitle: 'Click to edit title',
  editSection: 'Edit section',
  expandSection: 'Expand section',
  collapseSection: 'Collapse section',
  formats: 'Formats',
  formatsHelper:
    'The recurring question types that show up on the exam for this chapter.',
  formatsTotalSummary: (count, totalMarks) =>
    `${count} ${count === 1 ? 'format' : 'formats'} · ${totalMarks} pts`,
  addFormat: 'Add Format',
  untitledFormat: 'Untitled format',
  formatNamePlaceholder: 'Format name (e.g., Evaluate limit at infinity)',
  formatTypeLabel: 'Format type',
  marksLabel: 'Marks',
  editFormat: 'Edit format',
  deleteFormat: 'Delete format',
  deleteFormatConfirm: 'Delete this format?',
  textExample: 'Text example',
  fileExample: 'Photo / PDF',
  exampleImageDefault: 'Example file',
  pdfDocumentLabel: 'PDF document',
  photoLabel: 'Photo',
  clickToPreviewFile: 'Click to view full size.',
  clickToPreviewPdf: 'Click to view PDF or download.',
  replaceFile: 'Replace file',
  remove: 'Remove',
  dropFilePrompt: 'Drop a photo or PDF of an exam question here, or',
  browseFile: 'browse file',
  fileUploadHint:
    'Stored locally in IndexedDB (PNG, JPG, WebP, GIF, or PDF up to 20 MB).',
  fileTypeError: 'Please choose PDF files only.',
  fileSizeError: 'File must be smaller than 20 MB.',
  attachPdf: 'Attach PDF',
  dropPdfPrompt: 'Drop a PDF here, or',
  replacePdf: 'Replace PDF',
  pdfHint: 'Stored locally in IndexedDB (PDF up to 20 MB).',
  pdfsAttachedPair: (done, total) => `${done}/${total} PDFs`,
  pdfProgressSummary: (done, total, percent) =>
    `${done} of ${total} ${total === 1 ? 'format' : 'formats'} with PDF — ${percent}%`,
  exampleTextPlaceholder:
    'Paste or type a representative exam question (e.g., Evaluate lim x→0 (sin x)/x)...',
  clickToAddExample:
    'Click to add an example question, photo, or PDF...',
  sourceLabel: 'Source:',
  sourcePlaceholder: 'e.g., 2024 final Q2',

  // Room-level attachments section
  attachmentsTitle: 'Photos & PDFs',
  attachmentsHelper:
    'Attach past exam papers, handwritten notes, or formula sheets to this room.',
  uploadFilesBtn: 'Upload Photo or PDF',
  dropRoomFilesPrompt: 'Drop photos or PDFs here to attach them to this room',
  noAttachmentsYet: 'No files attached yet.',
  deleteFileConfirm: 'Delete this file?',
  deleteFileAria: 'Delete file',

  conceptsHelper: 'Press Enter to add a formula, theorem, or Khmer term.',
  noConceptTags: 'No concept tags yet.',
  typeConceptPlaceholder: 'Type concept and press Enter',
  mySummaryHelper:
    "Write this in your own words. This is what you'll review before the exam.",
  mySummaryPlaceholderLong:
    'Summarize key methods, common mistakes, and steps you want to remember under exam pressure...',
  confidenceHelper:
    'Rate how ready you feel to solve this room without notes.',
  backToSubject: 'Back to subject',
  deleteRoom: 'Delete room',
  deleteRoomConfirm: 'Delete this room and all its formats and files?',
  deleteRoomConfirmBtn: 'Delete room',
  enlargeImageTitle: 'Preview file',
  closeImagePreview: 'Close preview',
  pdfFallbackText: 'Your browser cannot display this PDF inline. Use Download below to open it.',

  backupTitle: 'Backup & Restore',
  exportTab: 'Export',
  importTab: 'Import',
  exportDescription: 'Download a JSON backup of your subjects, personal notes, and uploaded PDFs.',
  roomsSectionLabel: 'Chapters and rooms',
  exportError: 'Failed to export backup from IndexedDB.',
  backupErrors: {
    notObject: 'The selected file is not a valid JSON object.',
    missingLists: 'Backup file must contain a "subjects" list.',
    badSubjects: 'One or more subjects in the backup file are malformed.',
    badPdfs: 'One or more user PDFs in the backup file are malformed.',
    badNotes: 'One or more user notes in the backup file are malformed.',
  },
  storedSummary: (subjects, notes, pdfs) =>
    `${subjects} ${subjects === 1 ? 'subject' : 'subjects'} · ${notes} ${notes === 1 ? 'study note' : 'study notes'} · ${pdfs} attached ${pdfs === 1 ? 'PDF' : 'PDFs'} stored on this device`,
  downloadBackup: 'Download backup',
  backupDownloaded: 'Backup downloaded',
  importDescription:
    'Restore from a backup file. This will replace your current data.',
  readyToImport: (subjects, notes, pdfs) =>
    `Ready: ${subjects} ${subjects === 1 ? 'subject' : 'subjects'} · ${notes} ${notes === 1 ? 'study note' : 'study notes'} · ${pdfs} attached ${pdfs === 1 ? 'PDF' : 'PDFs'}`,
  dropBackupPrompt: 'Drop your JSON backup here, or click to select',
  acceptsJsonHint: 'Accepts .json files exported from this app',
  invalidJsonError:
    'Could not read file. Make sure it is a valid JSON backup.',
  importSaveError: 'Failed to save imported data into IndexedDB.',
  importBtn: 'Import',
  importingBtn: 'Importing...',

  itemNotFound: 'That blueprint item could not be found.',
  returnToSubjects: 'Return to Subjects',
  dbUnavailable:
    'Browser storage (IndexedDB) is unavailable. Check private browsing settings.',

  priorities: {
    High: 'High',
    Medium: 'Medium',
    Low: 'Low',
  },
  formatTypes: {
    calculation: 'calculation',
    proof: 'proof',
    graph: 'graph',
    explain: 'explain',
    other: 'other',
  },
  confidenceLabels: {
    0: 'Unrated',
    1: 'Blank',
    2: 'Shaky',
    3: 'Okay',
    4: 'Solid',
    5: 'Instant',
  },
  confidenceAria: (label, value) => `Confidence: ${label}, ${value} out of 5`,
  removeItemAria: (item) => `Remove ${item}`,
  coverageAria: (name, percent) => `${name} coverage ${percent}%`,
};

const KH = {
  appName: 'ផែនទីវិញ្ញាសាបាក់ឌុប',
  appSubtitle: 'ផែនទីត្រៀមប្រឡង ដែលអ្នកបង្កើតដោយខ្លួនឯង',
  importExport: 'នាំចូល / នាំចេញ',
  switchToLight: 'ប្តូរទៅផ្ទៃភ្លឺ',
  switchToDark: 'ប្តូរទៅផ្ទៃងងឹត',
  closeModal: 'បិទផ្ទាំង',
  cancel: 'បោះបង់',
  delete: 'លុប',
  add: 'បន្ថែម',
  done: 'រួចរាល់',
  saved: 'បានរក្សាទុក',
  pts: 'ពិន្ទុ',
  open: 'បើក',
  edit: 'កែប្រែ',
  download: 'ទាញយក',
  preview: 'មើល',

  subjectsTitle: 'មុខវិជ្ជា',
  subjectsHelper: 'ជ្រើសរើសមុខវិជ្ជាមួយ ដើម្បីមើលវិញ្ញាសាចាស់ និងបញ្ជីជំពូក។',
  examPrefix: 'ថ្ងៃប្រឡង៖',
  personalStudyCount: (notes, pdfs) =>
    `កំណត់ត្រាសិក្សា ${notes} · PDF ${pdfs}`,
  backToSubjects: 'ត្រឡប់ទៅមុខវិជ្ជា',
  curatedSectionTitle: 'ប្លង់វិញ្ញាសាមេដែលបានរៀបចំ (មានស្រាប់ក្នុងកម្មវិធី)',
  curatedPdfTitle: 'សៀវភៅណែនាំវិញ្ញាសាចាស់ផ្លូវការ',
  curatedPdfMissing: 'មិនទាន់មានសៀវភៅណែនាំផ្លូវការនេះទេ។ សូមត្រឡប់មកពិនិត្យម្ដងទៀតពេលក្រោយ។',
  downloadPdf: 'ទាញយក PDF',
  focusMode: 'បើកមុខងារអានផ្តោត',
  exitFocusMode: 'ចាកចេញពីមុខងារអានផ្តោត',
  loadingPdf: 'កំពុងផ្ទុក PDF…',
  annotationTools: 'ឧបករណ៍រំលឹកមេរៀន',
  annotationRead: 'អាន / រមូរ',
  annotationPen: 'ប៊ិច',
  annotationHighlight: 'បន្លិច',
  annotationEraser: 'ជ័រលុប',
  annotationAddText: 'បន្ថែមអត្ថបទ',
  hideMyWriting: 'លាក់អ្វីដែលខ្ញុំបានសរសេរ',
  annotationUndo: 'ត្រឡប់ក្រោយ',
  annotationClearPage: 'សម្អាតទំព័រ',
  annotationStrokeColor: 'ពណ៌សរសេរ',
  annotationColor: (color) => `ពណ៌ ${color}`,
  annotationStrokeWidth: 'កម្រាស់',
  annotationSaved: 'បានរក្សាទុកការកត់សម្គាល់',
  annotationSaving: 'កំពុងរក្សាទុកការកត់សម្គាល់…',
  annotationSaveFailed: 'មិនអាចរក្សាទុកការកត់សម្គាល់បានទេ',
  expandAnnotationTools: 'បង្ហាញឧបករណ៍កត់សម្គាល់',
  collapseAnnotationTools: 'លាក់ឧបករណ៍កត់សម្គាល់',
  noteContent: 'ខ្លឹមសារកំណត់ត្រា',
  notePlaceholder: 'សរសេរកំណត់ត្រាសិក្សា…',
  deleteNote: 'លុបកំណត់ត្រា',
  noteSaveFailed: 'មិនអាចរក្សាទុកកំណត់ត្រាក្នុងកម្មវិធីរុករកបានទេ។',
  personalStudyNotes: 'កំណត់ត្រាសិក្សាផ្ទាល់ខ្លួនរបស់ខ្ញុំ',
  savedLocally: 'រក្សាទុកក្នុងឧបករណ៍នេះ។',
  newNote: 'កំណត់ត្រាថ្មី',
  noStudyNotes: 'មិនទាន់មានកំណត់ត្រាទេ។ បង្កើតកំណត់ត្រាដំបូង និងភ្ជាប់ PDF វិញ្ញាសាចាស់។',
  untitledNote: 'គ្មានចំណងជើង',
  noteTitle: 'ចំណងជើងកំណត់ត្រា',
  emptyNotePreview: 'មិនទាន់មានខ្លឹមសារទេ។ បើកកំណត់ត្រាដើម្បីបន្ថែមឯកសារសិក្សា។',
  openNote: 'បើក',
  savedNote: 'បានរក្សាទុក',
  savingNote: 'កំពុងរក្សាទុក…',
  saveFailed: 'រក្សាទុកមិនបានសម្រេច',
  attachedPdf: 'PDF ដែលបានភ្ជាប់',
  pdfAttached: 'បានភ្ជាប់ PDF',
  optionalPdfHint: 'អាចភ្ជាប់ PDF ឬទុកទទេ · ឯកសារ PDF ប៉ុណ្ណោះ',
  removePdf: 'ដក PDF ចេញ',
  updatedOn: (date) => `បានកែប្រែ ${date}`,
  readInline: 'អាននៅទីនេះ',
  userPdfUnreadable: 'មិនអាចបើក PDF នេះបានទេ។ សូមសាកល្បងបញ្ចូលម្ដងទៀត។',
  uploadFailed: 'មិនអាចរក្សាទុក PDF ក្នុងកម្មវិធីរុករកបានទេ។ សូមពិនិត្យទំហំផ្ទុក រួចព្យាយាមម្ដងទៀត។',
  addRoom: 'បន្ថែមជំពូក',
  coverageSummary: (done, total, percent) =>
    `បានសង្ខេប ${done} ក្នុងចំណោម ${total} ជំពូក — ${percent}%`,
  emptyRoomsMessage:
    'មិនទាន់មានជំពូកទេ។ បន្ថែមជំពូកធំដំបូងដែលនឹងចេញក្នុងការប្រឡងរបស់អ្នក។',
  formatLabel: (count) => `${count} ទម្រង់`,
  fileCountLabel: (count) => `${count} ឯកសារ`,
  formatsHeading: (count) => `ទម្រង់លំហាត់ (${count})`,
  noFormatsYet: 'មិនទាន់មានទម្រង់លំហាត់នៅឡើយទេ។',
  plainEnglish: 'ពន្យល់សាមញ្ញ',
  plainEnglishPlaceholderShort: 'បន្ថែមការពន្យល់ខ្លីមួយប្រយោគ...',
  clickToAddPlainEnglish: 'ចុចដើម្បីបន្ថែមការពន្យល់ខ្លីមួយប្រយោគ...',
  plainEnglishPlaceholderLong:
    'សរសេរមួយប្រយោគ៖ តើជំពូកនេះចង់ឲ្យអ្នកដោះស្រាយអ្វី?',
  concepts: 'គំនិតសំខាន់ៗ',
  addTagPlaceholder: '+ បន្ថែមស្លាក',
  mySummary: 'សេចក្ដីសង្ខេបរបស់ខ្ញុំ',
  mySummaryPlaceholderShort:
    'សរសេរដោយពាក្យរបស់អ្នកផ្ទាល់។ នេះជាអ្វីដែលអ្នកនឹងរំលឹកមុនប្រឡង។',
  confidence: 'កម្រិតច្បាស់លាស់',
  openRoomDetail: 'បើកព័ត៌មានលម្អិតជំពូក',
  extraConcepts: 'គំនិតបន្ថែម',
  extraConceptsHelper:
    'រូបមន្ត គំនិត ឬវាក្យស័ព្ទសំខាន់ៗ ដែលមិនចងភ្ជាប់នឹងជំពូកណាមួយ។',
  noExtraConcepts: 'មិនទាន់មានគំនិតបន្ថែមទេ។',
  addConceptPlaceholder: 'បន្ថែមគំនិត',

  roomTitleLabel: 'ចំណងជើងជំពូក',
  roomTitlePlaceholder: 'ឧ. លីមីត, សមីការឌីផេរ៉ង់ស្យែល, Limits',
  optional: '(ស្រេចចិត្ត)',
  priority: 'អាទិភាព',
  createRoom: 'បង្កើតជំពូក',

  clickToEditTitle: 'ចុចដើម្បីកែចំណងជើង',
  editSection: 'កែប្រែជំពូក',
  expandSection: 'ពង្រីកជំពូក',
  collapseSection: 'បង្រួមជំពូក',
  formats: 'ទម្រង់លំហាត់',
  formatsHelper:
    'ប្រភេទសំណួរដែលតែងតែចេញក្នុងវិញ្ញាសាប្រឡងសម្រាប់ជំពូកនេះ។',
  formatsTotalSummary: (count, totalMarks) =>
    `${count} ទម្រង់ · ${totalMarks} ពិន្ទុ`,
  addFormat: 'បន្ថែមទម្រង់',
  untitledFormat: 'ទម្រង់មិនទាន់ដាក់ឈ្មោះ',
  formatNamePlaceholder: 'ឈ្មោះទម្រង់ (ឧ. គណនាលីមីតនៅអនន្ត)',
  formatTypeLabel: 'ប្រភេទទម្រង់',
  marksLabel: 'ពិន្ទុ',
  editFormat: 'កែប្រែទម្រង់',
  deleteFormat: 'លុបទម្រង់',
  deleteFormatConfirm: 'តើអ្នកចង់លុបទម្រង់នេះមែនទេ?',
  textExample: 'ឧទាហរណ៍អត្ថបទ',
  fileExample: 'រូបភាព / PDF',
  exampleImageDefault: 'ឯកសារឧទាហរណ៍',
  pdfDocumentLabel: 'ឯកសារ PDF',
  photoLabel: 'រូបភាព',
  clickToPreviewFile: 'ចុចដើម្បីមើលទំហំពេញ។',
  clickToPreviewPdf: 'ចុចដើម្បីមើល PDF ឬទាញយក។',
  replaceFile: 'ប្តូរឯកសារ',
  remove: 'ដកចេញ',
  dropFilePrompt: 'ទម្លាក់រូបភាព ឬ PDF លំហាត់នៅទីនេះ ឬ',
  browseFile: 'ជ្រើសរើសឯកសារ',
  fileUploadHint:
    'រក្សាទុកក្នុង IndexedDB (PNG, JPG, WebP, GIF ឬ PDF មិនលើស 20 MB)។',
  fileTypeError: 'សូមជ្រើសរើសតែឯកសារ PDF ប៉ុណ្ណោះ។',
  fileSizeError: 'ឯកសារត្រូវតែតូចជាង 20 MB។',
  attachPdf: 'ភ្ជាប់ PDF',
  dropPdfPrompt: 'ទម្លាក់ឯកសារ PDF នៅទីនេះ ឬ',
  replacePdf: 'ប្តូរ PDF',
  pdfHint: 'រក្សាទុកក្នុង IndexedDB (PDF មិនលើស 20 MB)។',
  pdfsAttachedPair: (done, total) => `PDF ${done}/${total}`,
  pdfProgressSummary: (done, total, percent) =>
    `បានភ្ជាប់ PDF ${done} ក្នុងចំណោម ${total} ទម្រង់ — ${percent}%`,
  exampleTextPlaceholder:
    'វាយ ឬបិទភ្ជាប់សំណួរគំរូ (ឧ. គណនា lim x→0 (sin x)/x)...',
  clickToAddExample:
    'ចុចដើម្បីបន្ថែមសំណួរគំរូ រូបភាព ឬ PDF...',
  sourceLabel: 'ប្រភព៖',
  sourcePlaceholder: 'ឧ. ប្រឡងបាក់ឌុប ២០២៤ សំណួរទី២',

  attachmentsTitle: 'រូបភាព និងឯកសារ PDF',
  attachmentsHelper:
    'ភ្ជាប់វិញ្ញាសាចាស់ៗ កំណត់ត្រាសរសេរដៃ ឬសន្លឹករូបមន្តសម្រាប់ជំពូកនេះ។',
  uploadFilesBtn: 'បញ្ចូលរូបភាព ឬ PDF',
  dropRoomFilesPrompt: 'ទម្លាក់រូបភាព ឬ PDF នៅទីនេះដើម្បីភ្ជាប់នឹងជំពូកនេះ',
  noAttachmentsYet: 'មិនទាន់មានឯកសារភ្ជាប់នៅឡើយទេ។',
  deleteFileConfirm: 'តើអ្នកចង់លុបឯកសារនេះមែនទេ?',
  deleteFileAria: 'លុបឯកសារ',

  conceptsHelper: 'ចុច Enter ដើម្បីបន្ថែមរូបមន្ត ទ្រឹស្តីបទ ឬពាក្យគន្លឹះ។',
  noConceptTags: 'មិនទាន់មានស្លាកគំនិតទេ។',
  typeConceptPlaceholder: 'វាយគំនិត រួចចុច Enter',
  mySummaryHelper:
    'សរសេរដោយពាក្យរបស់អ្នកផ្ទាល់។ នេះជាអ្វីដែលអ្នកនឹងរំលឹកមុនប្រឡង។',
  mySummaryPlaceholderLong:
    'សង្ខេបវិធីដោះស្រាយ កំហុសដែលងាយភ្លាត់ និងជំហានសំខាន់ៗសម្រាប់រំលឹកមុនប្រឡង...',
  confidenceHelper:
    'វាយតម្លៃថាតើអ្នកត្រៀមខ្លួនរួចរាល់ប៉ុណ្ណាក្នុងការដោះស្រាយជំពូកនេះដោយគ្មានសៀវភៅ។',
  backToSubject: 'ត្រឡប់ទៅមុខវិជ្ជា',
  deleteRoom: 'លុបជំពូក',
  deleteRoomConfirm: 'តើអ្នកចង់លុបជំពូកនេះ ទម្រង់ និងឯកសារទាំងអស់របស់វាមែនទេ?',
  deleteRoomConfirmBtn: 'លុបជំពូក',
  enlargeImageTitle: 'មើលឯកសារ',
  closeImagePreview: 'បិទការមើល',
  pdfFallbackText: 'កម្មវិធីរុករករបស់អ្នកមិនអាចបង្ហាញ PDF ដោយផ្ទាល់បានទេ។ សូមចុចទាញយកខាងក្រោមដើម្បីបើកវា។',

  backupTitle: 'បម្រុងទុក និងស្តារឡើងវិញ',
  exportTab: 'នាំចេញ',
  importTab: 'នាំចូល',
  exportDescription:
    'ទាញយកឯកសារបម្រុងទុក JSON នៃមុខវិជ្ជា កំណត់ត្រាផ្ទាល់ខ្លួន និង PDF ដែលបានបញ្ចូល។',
  roomsSectionLabel: 'ជំពូកទាំងអស់',
  exportError: 'បរាជ័យក្នុងការនាំចេញឯកសារបម្រុងទុកពី IndexedDB។',
  backupErrors: {
    notObject: 'ឯកសារដែលបានជ្រើសរើសមិនមែនជាទម្រង់ JSON ត្រឹមត្រូវទេ។',
    missingLists: 'ឯកសារបម្រុងទុកត្រូវតែមានបញ្ជី "subjects"។',
    badSubjects: 'មុខវិជ្ជាមួយ ឬច្រើនក្នុងឯកសារបម្រុងទុកមិនត្រឹមត្រូវទេ។',
    badPdfs: 'PDF ផ្ទាល់ខ្លួនមួយ ឬច្រើនក្នុងឯកសារបម្រុងទុកមិនត្រឹមត្រូវទេ។',
    badNotes: 'កំណត់ត្រាមួយ ឬច្រើនក្នុងឯកសារបម្រុងទុកមិនត្រឹមត្រូវទេ។',
  },
  storedSummary: (subjects, notes, pdfs) =>
    `${subjects} មុខវិជ្ជា · ${notes} កំណត់ត្រាសិក្សា · PDF ភ្ជាប់ ${pdfs} ឯកសារ`,
  downloadBackup: 'ទាញយកឯកសារបម្រុងទុក',
  backupDownloaded: 'បានទាញយករួចរាល់',
  importDescription:
    'ស្តារទិន្នន័យពីឯកសារបម្រុងទុក។ វានឹងជំនួសទិន្នន័យបច្ចុប្បន្នរបស់អ្នក។',
  readyToImport: (subjects, notes, pdfs) =>
    `រួចរាល់៖ ${subjects} មុខវិជ្ជា · ${notes} កំណត់ត្រាសិក្សា · PDF ភ្ជាប់ ${pdfs} ឯកសារ`,
  dropBackupPrompt: 'ទម្លាក់ឯកសារ JSON នៅទីនេះ ឬចុចដើម្បីជ្រើសរើស',
  acceptsJsonHint: 'ទទួលយកឯកសារ .json ដែលបាននាំចេញពីកម្មវិធីនេះ',
  invalidJsonError:
    'មិនអាចអានឯកសារបានទេ។ សូមប្រាកដថាវាជាឯកសារបម្រុងទុក JSON ត្រឹមត្រូវ។',
  importSaveError:
    'បរាជ័យក្នុងការរក្សាទុកទិន្នន័យដែលបាននាំចូលទៅក្នុង IndexedDB។',
  importBtn: 'នាំចូល',
  importingBtn: 'កំពុងនាំចូល...',

  itemNotFound: 'រកមិនឃើញទិន្នន័យផែនទីនេះទេ។',
  returnToSubjects: 'ត្រឡប់ទៅមុខវិជ្ជា',
  dbUnavailable:
    'ទំហំផ្ទុកក្នុងកម្មវិធីរុករក (IndexedDB) មិនអាចប្រើបានទេ។ សូមពិនិត្យការកំណត់ឯកជនភាព។',

  priorities: {
    High: 'ខ្ពស់',
    Medium: 'មធ្យម',
    Low: 'ទាប',
  },
  formatTypes: {
    calculation: 'គណនា',
    proof: 'សម្រាយបញ្ជាក់',
    graph: 'ក្រាហ្វ',
    explain: 'ពន្យល់',
    other: 'ផ្សេងៗ',
  },
  confidenceLabels: {
    0: 'មិនទាន់វាយតម្លៃ',
    1: 'ទទេ',
    2: 'មិនទាន់ច្បាស់',
    3: 'មធ្យម',
    4: 'ច្បាស់',
    5: 'ស្ទាត់',
  },
  confidenceAria: (label, value) => `កម្រិតច្បាស់លាស់៖ ${label} (${value}/5)`,
  removeItemAria: (item) => `ដក ${item} ចេញ`,
  coverageAria: (name, percent) => `វឌ្ឍនភាព ${name} ${percent}%`,
};

const DICTIONARIES = { en: EN, kh: KH };

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  t: EN,
});

const STORAGE_KEY = 'bac2-lang';

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    if (typeof window === 'undefined') return 'en';
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'kh' ? 'kh' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang === 'kh' ? 'km' : 'en';
    document.title = DICTIONARIES[lang].appName;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = useCallback((next) => setLangState(next), []);
  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'kh' : 'en'));
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t: DICTIONARIES[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useI18n() {
  return useContext(LanguageContext);
}
