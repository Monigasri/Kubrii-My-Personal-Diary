import React from 'react';
import { X } from 'lucide-react';
import { NAV_ITEMS, type PageId } from '../../data/navigation';
import { PressedStemArt, TinyFlowerIcon } from '../illustrations/BotanicalArt';

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  isOpen,
  onClose,
}) => {
  const journalItems = NAV_ITEMS.filter((item) => item.section === 'journal');
  const personalItems = NAV_ITEMS.filter((item) => item.section === 'personal');

  const handleNavClick = (page: PageId) => {
    onSelectPage(page);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'sidebar-backdrop--open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar__brand">
          <div className="sidebar__emblem" aria-hidden="true">
            <TinyFlowerIcon size={21} />
          </div>
          <div className="sidebar__wordmark">
            <span className="sidebar__title">Kubrii</span>
            <span className="sidebar__tagline">Personal Journal</span>
          </div>
          <button
            type="button"
            className="sidebar__close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        <nav className="sidebar__nav">
          <div className="sidebar__section-label">Journal</div>
          {journalItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="nav-item__icon" size={18} strokeWidth={1.55} />
                <span>{item.label}</span>
                {isActive && <span className="nav-item__dot" aria-hidden="true" />}
              </button>
            );
          })}

          <div className="sidebar__divider" role="separator" />
          <div className="sidebar__section-label">Space</div>
          {personalItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="nav-item__icon" size={18} strokeWidth={1.55} />
                <span>{item.label}</span>
                {isActive && <span className="nav-item__dot" aria-hidden="true" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__keepsake-note">
            <div className="sidebar__keepsake-art">
              <PressedStemArt size={44} />
            </div>
            <p className="sidebar__keepsake-title">Good Things Takes Time</p>
            {/* <p className="sidebar__keepsake-sub">Edition I · Blank Canvas</p> */}
          </div>
        </div>
      </aside>
    </>
  );
};
