import React, { useEffect, useState } from 'react';
import type { PageId } from './data/navigation';
import { applySettingsToDocument, settingsService } from './services/settingsService';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { DiaryPage } from './pages/DiaryPage';
import { MemoriesPage } from './pages/MemoriesPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { LettersPage } from './pages/LettersPage';
import { SpecialDatesPage } from './pages/SpecialDatesPage';
import { AboutPage } from './pages/AboutPage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [diaryMode, setDiaryMode] = useState<'list' | 'editor'>('list');
  const [newEntrySignal, setNewEntrySignal] = useState(0);

  useEffect(() => {
    void settingsService.getSettings().then(applySettingsToDocument).catch(() => {
      // Fallback to default CSS tokens if IndexedDB is unavailable
    });
  }, []);

  const handleSelectPage = (page: PageId) => {
    setActivePage(page);
    if (page === 'diary') {
      setDiaryMode('list');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEditor = () => {
    setActivePage('diary');
    setDiaryMode('editor');
    setNewEntrySignal((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigate={handleSelectPage}
            onOpenEditor={handleOpenEditor}
          />
        );
      case 'diary':
        return (
          <DiaryPage
            mode={diaryMode}
            newEntrySignal={newEntrySignal}
            onModeChange={setDiaryMode}
          />
        );
      case 'memories':
        return <MemoriesPage />;
      case 'collections':
        return <CollectionsPage />;
      case 'letters':
        return <LettersPage />;
      case 'special-dates':
        return <SpecialDatesPage />;
      case 'about':
        return <AboutPage />;
      case 'settings':
        return <SettingsPage />;
    }
  };

  return (
    <AppShell
      activePage={activePage}
      onSelectPage={handleSelectPage}
      onOpenEditor={handleOpenEditor}
    >
      {renderPage()}
    </AppShell>
  );
};

export default App;
