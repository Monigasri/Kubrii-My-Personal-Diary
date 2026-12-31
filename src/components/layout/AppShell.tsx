import React, { useState } from 'react';
import type { PageId } from '../../data/navigation';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppShellProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  onOpenEditor: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activePage,
  onSelectPage,
  onOpenEditor,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onSelectPage={onSelectPage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="app-main">
        <TopBar
          activePage={activePage}
          onOpenMenu={() => setSidebarOpen(true)}
          onNavigate={onSelectPage}
          onOpenEditor={onOpenEditor}
        />
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
};
