import React from 'react';
import { Menu, Calendar, Feather, UserRound } from 'lucide-react';
import { NAV_ITEMS, type PageId } from '../../data/navigation';
import { Button } from '../ui/Button';

interface TopBarProps {
  activePage: PageId;
  onOpenMenu: () => void;
  onNavigate: (page: PageId) => void;
  onOpenEditor: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activePage,
  onOpenMenu,
  onNavigate,
  onOpenEditor,
}) => {
  const current = NAV_ITEMS.find((item) => item.id === activePage) ?? NAV_ITEMS[0];

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={19} strokeWidth={1.6} />
        </button>

        <div className="topbar__crumb">
          <span className="topbar__crumb-brand">Kubrii</span>
          <span aria-hidden="true">/</span>
          <span className="topbar__crumb-current">{current.label}</span>
        </div>
      </div>

      <div className="topbar__right">
        <div className="topbar__date-pill" aria-label="Date placeholder">
          <Calendar size={13} strokeWidth={1.55} />
          <span>
  {new Date().toLocaleDateString("en-US", {
    // weekday: "long",
    month: "long",
    day: "2-digit",
    year: "numeric"
  })}
</span>
        </div>

        <Button variant="primary" size="sm" onClick={onOpenEditor}>
          <Feather size={14} strokeWidth={1.6} />
          <span>New Entry</span>
        </Button>

        <button
          type="button"
          className="topbar__avatar"
          onClick={() => onNavigate('about')}
          aria-label="About profile placeholder"
          title="Profile placeholder"
        >
          <UserRound size={16} strokeWidth={1.5} />
        </button>
      </div>
    </header>
  );
};
