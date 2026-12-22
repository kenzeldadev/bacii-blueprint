import Dexie, { liveQuery } from 'dexie';
import { INITIAL_SUBJECTS } from './seedData';

const DB_NAME = 'bac2-exam-blueprint-db';

export const db = new Dexie(DB_NAME);

db.version(4)
  .stores({
    subjects: 'id',
    rooms: 'id,subjectId',
    meta: 'key',
    attachments: 'id',
    subjectPdfs: 'id,subjectId,uploadedAt',
    userPdfs: 'id,subjectId,uploadedAt',
    userNotes: 'id,subjectId,updatedAt',
  })
  .upgrade(async (tx) => {
    const [subjects, rooms, oldPdfs] = await Promise.all([
      tx.table('subjects').toArray(),
      tx.table('rooms').toArray(),
      tx.table('subjectPdfs').toArray(),
    ]);
    const orderedRooms = rooms.sort((a, b) => (a.order || 0) - (b.order || 0));
    const migratedNotes = [];

    await Promise.all(
      subjects.map((subject) => {
        const { extraConcepts = [], ...subjectData } = subject;
        const existingGuide = Array.isArray(subject.romanGuide) ? subject.romanGuide : [];
        const roomGuide = orderedRooms
          .filter((room) => room.subjectId === subject.id && typeof room.title === 'string')
          .map((room) => room.title);
        const romanGuide = existingGuide.length ? existingGuide : roomGuide;

        if (Array.isArray(extraConcepts)) {
          extraConcepts.forEach((content, index) => {
            if (typeof content === 'string' && content.trim()) {
              migratedNotes.push({
                id: `migrated-concept-${subject.id}-${index}`,
                subjectId: subject.id,
                content,
                updatedAt: Date.now(),
              });
            }
          });
        }

        return tx.table('subjects').put({
          ...subjectData,
          romanGuide,
        });
      })
    );

    if (oldPdfs.length) {
      await tx.table('userPdfs').bulkPut(
        oldPdfs.map((pdf) => ({
          id: pdf.id,
          subjectId: pdf.subjectId,
          fileName: pdf.fileName,
          fileBlob: pdf.fileBlob,
          uploadedAt: pdf.uploadedAt,
          size: pdf.size,
        }))
      );
    }
    if (migratedNotes.length) {
      await tx.table('userNotes').bulkPut(migratedNotes);
    }
  });

db.version(5)
  .stores({
    subjects: 'id',
    rooms: 'id,subjectId',
    meta: 'key',
    attachments: 'id',
    subjectPdfs: 'id,subjectId,uploadedAt',
    userPdfs: 'id,subjectId,uploadedAt',
    userNotes: 'id,subjectId,updatedAt',
  })
  .upgrade(async (tx) => {
    const [existingNotes, existingPdfs] = await Promise.all([
      tx.table('userNotes').toArray(),
      tx.table('userPdfs').toArray(),
    ]);
    const migratedNotes = existingNotes.map((note) => {
      const content = typeof note.content === 'string' ? note.content : '';
      const defaultTitle = content.split(/\r?\n/, 1)[0].trim().slice(0, 100);
      const updatedAt = typeof note.updatedAt === 'number' ? note.updatedAt : Date.now();

      return {
        id: note.id,
        subjectId: note.subjectId,
        title: typeof note.title === 'string' && note.title.trim()
          ? note.title
          : defaultTitle || 'Untitled',
        content,
        ...(note.pdfBlob instanceof Blob ? { pdfBlob: note.pdfBlob } : {}),
        ...(typeof note.pdfFileName === 'string' ? { pdfFileName: note.pdfFileName } : {}),
        createdAt: typeof note.createdAt === 'number' ? note.createdAt : updatedAt,
        updatedAt,
      };
    });

    for (const pdf of existingPdfs) {
      if (!pdf?.id || !pdf.subjectId || !(pdf.fileBlob instanceof Blob)) continue;
      const timestamp = typeof pdf.uploadedAt === 'number' ? pdf.uploadedAt : Date.now();
      const title = (pdf.fileName || 'Past paper').replace(/\.pdf$/i, '').trim() || 'Past paper';
      migratedNotes.push({
        id: `legacy-pdf-${pdf.id}`,
        subjectId: pdf.subjectId,
        title,
        content: '',
        pdfBlob: pdf.fileBlob,
        pdfFileName: pdf.fileName || 'past-paper.pdf',
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    }

    if (migratedNotes.length) {
      await tx.table('userNotes').bulkPut(migratedNotes);
    }
    await tx.table('userPdfs').clear();
  });

// Version 6 may already exist locally; keep its schema intact before adding annotations in v7.
db.version(6)
  .stores({
    subjects: 'id',
    rooms: 'id,subjectId',
    meta: 'key',
    attachments: 'id',
    subjectPdfs: 'id,subjectId,uploadedAt',
    userPdfs: 'id,subjectId,uploadedAt',
    userNotes: 'id,subjectId,updatedAt',
  });

db.version(7)
  .stores({
    subjects: 'id',
    rooms: 'id,subjectId',
    meta: 'key',
    attachments: 'id',
    subjectPdfs: 'id,subjectId,uploadedAt',
    userPdfs: 'id,subjectId,uploadedAt',
    userNotes: 'id,subjectId,updatedAt',
    pdfAnnotations: 'id,subjectId,pdfKey,pageNumber,[subjectId+pdfKey]',
  });

let seedPromise;

async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = db
      .transaction('rw', db.subjects, async () => {
        if ((await db.subjects.count()) === 0) {
          await db.subjects.bulkPut(INITIAL_SUBJECTS);
        }
      })
      .catch((error) => {
        seedPromise = null;
        throw error;
      });
  }
  await seedPromise;
}

export function subscribeBlueprintData(onData, onError) {
  let cancelled = false;
  let subscription;

  ensureSeeded()
    .then(() => {
      if (cancelled) return;
      subscription = liveQuery(async () => {
        const [subjects, userNotes] = await Promise.all([
          db.subjects.toArray(),
          db.userNotes.toArray(),
        ]);
        subjects.sort((a, b) => a.order - b.order);
        userNotes.sort((a, b) => b.updatedAt - a.updatedAt);
        return { subjects, userNotes };
      }).subscribe({ next: onData, error: onError });
    })
    .catch(onError);

  return () => {
    cancelled = true;
    subscription?.unsubscribe();
  };
}

export async function saveUserNoteRecord(note) {
  await db.userNotes.put(note);
}

export async function deleteUserNoteRecord(noteId) {
  await db.userNotes.delete(noteId);
}

export function getPdfAnnotationId(subjectId, pdfKey, pageNumber) {
  return `${subjectId}::${pdfKey}::${pageNumber}`;
}

export function subscribePdfAnnotations(subjectId, pdfKey, onData, onError) {
  const subscription = liveQuery(() =>
    db.pdfAnnotations
      .where('[subjectId+pdfKey]')
      .equals([subjectId, pdfKey])
      .toArray()
  ).subscribe({
    next: onData,
    error: onError,
  });
  return () => subscription.unsubscribe();
}

export async function savePdfAnnotation(annotation) {
  await db.pdfAnnotations.put(annotation);
}

export async function replaceAllData(subjects, userNotes) {
  await db.transaction(
    'rw',
    [
      db.subjects,
      db.subjectPdfs,
      db.userPdfs,
      db.userNotes,
      db.rooms,
      db.attachments,
      db.meta,
    ],
    async () => {
      await Promise.all([
        db.subjects.clear(),
        db.subjectPdfs.clear(),
        db.userPdfs.clear(),
        db.userNotes.clear(),
        db.rooms.clear(),
        db.attachments.clear(),
        db.meta.clear(),
      ]);
      await db.subjects.bulkPut(subjects);
      if (userNotes.length) await db.userNotes.bulkPut(userNotes);
      await db.meta.put({ key: 'initialized', value: true });
    }
  );
  seedPromise = Promise.resolve();
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Could not encode PDF for backup.'));
        return;
      }
      resolve(reader.result.slice(reader.result.indexOf(',') + 1));
    };
    reader.onerror = () => reject(reader.error || new Error('Could not read PDF for backup.'));
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64, mimeType = 'application/pdf') {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mimeType });
}

async function dataUrlToBlob(dataUrl) {
  const response = await fetch(dataUrl);
  return response.blob();
}

export async function buildBackupPayload(subjects, userNotes) {
  const serializedNotes = await Promise.all(
    userNotes.map(async (note) => {
      const serialized = {
        id: note.id,
        subjectId: note.subjectId,
        title: note.title,
        content: note.content,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
      };
      if (note.pdfBlob instanceof Blob) {
        serialized.pdfBlobBase64 = await blobToBase64(note.pdfBlob);
        serialized.pdfMimeType = note.pdfBlob.type || 'application/pdf';
        serialized.pdfFileName = note.pdfFileName || 'attachment.pdf';
      }
      return serialized;
    })
  );

  return {
    version: 5,
    app: 'Bac II Exam Blueprint',
    exportedAt: new Date().toISOString(),
    subjects,
    userNotes: serializedNotes,
  };
}

function normalizeSubject(subject, index, legacyRooms) {
  const legacyGuide = legacyRooms
    .filter((room) => room.subjectId === subject.id && typeof room.title === 'string')
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((room) => room.title);

  return {
    id: subject.id,
    name: subject.name,
    khmerName: typeof subject.khmerName === 'string' ? subject.khmerName : '',
    maxScore: typeof subject.maxScore === 'number' ? subject.maxScore : 50,
    examDate: typeof subject.examDate === 'string' ? subject.examDate : '',
    order: typeof subject.order === 'number' ? subject.order : index + 1,
    romanGuide: Array.isArray(subject.romanGuide)
      ? subject.romanGuide.filter((item) => typeof item === 'string')
      : legacyGuide,
  };
}

export async function validateAndHydrateBackup(raw) {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, errorKey: 'notObject', error: 'The selected file is not a valid JSON object.' };
  }
  if (!Array.isArray(raw.subjects)) {
    return { valid: false, errorKey: 'missingLists', error: 'Backup file must contain a "subjects" list.' };
  }
  if (
    raw.subjects.some(
      (subject) =>
        !subject ||
        typeof subject !== 'object' ||
        typeof subject.id !== 'string' ||
        typeof subject.name !== 'string'
    )
  ) {
    return { valid: false, errorKey: 'badSubjects', error: 'One or more subjects in the backup file are malformed.' };
  }

  const legacyRooms = Array.isArray(raw.rooms) ? raw.rooms : [];
  const subjects = raw.subjects.map((subject, index) =>
    normalizeSubject(subject, index, legacyRooms)
  );
  const userNotes = [];
  if (Array.isArray(raw.userNotes)) {
    for (const note of raw.userNotes) {
      if (
        !note ||
        typeof note.id !== 'string' ||
        typeof note.subjectId !== 'string' ||
        typeof note.content !== 'string' ||
        !subjects.some((subject) => subject.id === note.subjectId)
      ) {
        return { valid: false, errorKey: 'badNotes', error: 'One or more user notes in the backup file are malformed.' };
      }
      let pdfBlob;
      if (note.pdfBlobBase64 !== undefined) {
        if (typeof note.pdfBlobBase64 !== 'string') {
          return { valid: false, errorKey: 'badNotes', error: 'One or more note PDF attachments in the backup file are malformed.' };
        }
        try {
          pdfBlob = base64ToBlob(
            note.pdfBlobBase64,
            typeof note.pdfMimeType === 'string' ? note.pdfMimeType : 'application/pdf'
          );
        } catch {
          return { valid: false, errorKey: 'badNotes', error: 'One or more note PDF attachments in the backup file are malformed.' };
        }
      }
      const updatedAt = typeof note.updatedAt === 'number' ? note.updatedAt : Date.now();
      userNotes.push({
        id: note.id,
        subjectId: note.subjectId,
        title: typeof note.title === 'string' && note.title.trim()
          ? note.title
          : note.content.split(/\r?\n/, 1)[0].trim().slice(0, 100) || 'Untitled',
        content: note.content,
        ...(pdfBlob ? { pdfBlob } : {}),
        ...(typeof note.pdfFileName === 'string' ? { pdfFileName: note.pdfFileName } : {}),
        createdAt: typeof note.createdAt === 'number' ? note.createdAt : updatedAt,
        updatedAt,
      });
    }
  } else {
    raw.subjects.forEach((subject) => {
      if (!Array.isArray(subject.extraConcepts)) return;
      subject.extraConcepts.forEach((content, index) => {
        if (typeof content === 'string' && content.trim()) {
          userNotes.push({
            id: `legacy-concept-${subject.id}-${index}`,
            subjectId: subject.id,
            title: content.trim().slice(0, 100),
            content,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
        }
      });
    });
  }

  const legacyPdfData = Array.isArray(raw.userPdfs)
    ? raw.userPdfs
    : Array.isArray(raw.subjectPdfs)
      ? raw.subjectPdfs
      : [];
  for (const pdf of legacyPdfData) {
    if (
      !pdf ||
      typeof pdf.id !== 'string' ||
      typeof pdf.subjectId !== 'string' ||
      typeof pdf.fileName !== 'string' ||
      typeof pdf.base64 !== 'string' ||
      !subjects.some((subject) => subject.id === pdf.subjectId)
    ) {
      return { valid: false, errorKey: 'badPdfs', error: 'One or more user PDFs in the backup file are malformed.' };
    }
    let pdfBlob;
    try {
      pdfBlob = base64ToBlob(
        pdf.base64,
        typeof pdf.mimeType === 'string' ? pdf.mimeType : 'application/pdf'
      );
    } catch {
      return { valid: false, errorKey: 'badPdfs', error: 'One or more user PDFs in the backup file are malformed.' };
    }
    const timestamp = typeof pdf.uploadedAt === 'number' ? pdf.uploadedAt : Date.now();
    userNotes.push({
      id: `legacy-pdf-${pdf.id}`,
      subjectId: pdf.subjectId,
      title: pdf.fileName.replace(/\.pdf$/i, '').trim() || 'Past paper',
      content: '',
      pdfBlob,
      pdfFileName: pdf.fileName,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  }

  if (!legacyPdfData.length && Array.isArray(raw.attachments)) {
    const oldFiles = new Map(raw.attachments.filter((item) => item?.id).map((item) => [item.id, item]));
    const references = new Map();
    for (const room of legacyRooms) {
      const fileIds = [
        ...(Array.isArray(room.attachments) ? room.attachments.map((file) => file?.id) : []),
        ...(Array.isArray(room.formats) ? room.formats.map((format) => format?.exampleFileId) : []),
      ];
      for (const fileId of fileIds) {
        if (fileId && !references.has(fileId)) references.set(fileId, room.subjectId);
      }
    }
    for (const [fileId, subjectId] of references) {
      if (!subjects.some((subject) => subject.id === subjectId)) continue;
      const oldFile = oldFiles.get(fileId);
      if (!oldFile || typeof oldFile.dataUrl !== 'string') continue;
      const fileName = oldFile.name || 'past-paper.pdf';
      const mimeType = oldFile.mimeType || 'application/octet-stream';
      if (mimeType !== 'application/pdf' && !fileName.toLowerCase().endsWith('.pdf')) continue;
      const pdfBlob = await dataUrlToBlob(oldFile.dataUrl);
      const timestamp = typeof oldFile.createdAt === 'number' ? oldFile.createdAt : Date.now();
      userNotes.push({
        id: `legacy-${fileId}`,
        subjectId,
        title: fileName.replace(/\.pdf$/i, '').trim() || 'Past paper',
        content: '',
        pdfBlob,
        pdfFileName: fileName,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    }
  }

  return {
    valid: true,
    data: { subjects, userNotes },
  };
}
