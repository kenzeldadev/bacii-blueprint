import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  deleteUserNoteRecord,
  replaceAllData,
  saveUserNoteRecord,
  subscribeBlueprintData,
} from './lib/db';
import { generateId } from './lib/roman';
import { LanguageProvider, useI18n } from './lib/i18n';
import { useHashRoute } from './hooks/useHashRoute';
import { useTheme } from './hooks/useTheme';
import { AppHeader } from './components/AppHeader';
import { SubjectListScreen } from './components/SubjectListScreen';
import { SubjectBlueprintScreen } from './components/SubjectBlueprintScreen';
import { BackupModal } from './components/BackupModal';

function BlueprintApp() {
  const { t } = useI18n();
  const [subjects, setSubjects] = useState([]);
  const [userNotes, setUserNotes] = useState([]);
  const userNotesRef = useRef(userNotes);
  const [ready, setReady] = useState(false);
  const [dbError, setDbError] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);

  const { route, goHome, goToSubject } = useHashRoute();
  const { theme, toggleTheme } = useTheme();

  useEffect(
    () =>
      subscribeBlueprintData(
        (data) => {
          setSubjects(data.subjects);
          userNotesRef.current = data.userNotes;
          setUserNotes(data.userNotes);
          setReady(true);
          setDbError(false);
        },
        (error) => {
          console.error('IndexedDB subscription failed:', error?.name, error?.message);
          setDbError(true);
          setReady(true);
        }
      ),
    []
  );

  const currentSubject = useMemo(
    () => subjects.find((subject) => subject.id === route.subjectId) || null,
    [route.subjectId, subjects]
  );
  const currentSubjectNotes = useMemo(
    () => userNotes.filter((note) => note.subjectId === currentSubject?.id),
    [currentSubject, userNotes]
  );

  const handleAddNote = useCallback(async (subjectId) => {
    const now = Date.now();
    const note = {
      id: generateId('user-note'),
      subjectId,
      title: '',
      content: '',
      createdAt: now,
      updatedAt: now,
    };
    try {
      await saveUserNoteRecord(note);
      const next = [note, ...userNotesRef.current.filter((item) => item.id !== note.id)];
      userNotesRef.current = next;
      setUserNotes(next);
    } catch (error) {
      console.error('Could not create note', error?.name, error?.message);
      setDbError(true);
      throw error;
    }
    return note;
  }, []);

  const handleUpdateNote = useCallback(
    async (noteId, patch) => {
      const current = userNotesRef.current.find((note) => note.id === noteId);
      if (!current) throw new Error('The note could not be found.');
      const updated = { ...current, ...patch, updatedAt: Date.now() };
      const next = userNotesRef.current.map((note) => note.id === noteId ? updated : note);
      userNotesRef.current = next;
      setUserNotes(next);
      try {
        await saveUserNoteRecord(updated);
      } catch (error) {
        console.error('Could not save note', error?.name, error?.message);
        setDbError(true);
        throw error;
      }
    },
    []
  );

  const handleDeleteNote = useCallback(async (noteId) => {
    try {
      await deleteUserNoteRecord(noteId);
      const next = userNotesRef.current.filter((note) => note.id !== noteId);
      userNotesRef.current = next;
      setUserNotes(next);
    } catch (error) {
      console.error('Could not delete note', error?.name, error?.message);
      setDbError(true);
      throw error;
    }
  }, []);

  const handleImportBackup = useCallback(
    async (data) => {
      await replaceAllData(data.subjects, data.userNotes);
      userNotesRef.current = data.userNotes;
      setUserNotes(data.userNotes);
      goHome();
    },
    [goHome]
  );

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#0B0F17] text-[#111827] dark:text-[#F3F4F6] transition-colors duration-150">
      <AppHeader
        showSubtitle={route.screen === 'home'}
        onLogoClick={goHome}
        onOpenBackup={() => setBackupOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {dbError && (
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 pt-4">
          <div className="rounded-xl border border-[#FCA5A5] dark:border-[#7F1D1D] bg-[#FEF2F2] dark:bg-[#7F1D1D]/20 px-4 py-3 text-[13px] text-[#991B1B] dark:text-[#FCA5A5] khmer-safe">
            {t.dbUnavailable}
          </div>
        </div>
      )}

      {ready && route.screen === 'home' && (
        <SubjectListScreen
          subjects={subjects}
          userNotes={userNotes}
          onSelectSubject={goToSubject}
        />
      )}

      {ready && route.screen === 'subject' && currentSubject && (
        <SubjectBlueprintScreen
          subject={currentSubject}
          userNotes={currentSubjectNotes}
          onBackHome={goHome}
          onAddNote={() => handleAddNote(currentSubject.id)}
          onUpdateNote={handleUpdateNote}
          onDeleteNote={handleDeleteNote}
        />
      )}

      {ready && route.screen === 'subject' && !currentSubject && (
        <main className="max-w-[1100px] mx-auto px-4 sm:px-6 py-20 text-center">
          <p className="text-[16px] text-[#4B5563] dark:text-[#D1D5DB] mb-4 khmer-safe">
            {t.itemNotFound}
          </p>
          <button
            type="button"
            onClick={goHome}
            className="h-10 px-5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[14px] font-medium transition-colors cursor-pointer"
          >
            {t.returnToSubjects}
          </button>
        </main>
      )}

      {backupOpen && (
        <BackupModal
          subjects={subjects}
          userNotes={userNotes}
          onClose={() => setBackupOpen(false)}
          onImport={handleImportBackup}
        />
      )}

    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <BlueprintApp />
    </LanguageProvider>
  );
}
