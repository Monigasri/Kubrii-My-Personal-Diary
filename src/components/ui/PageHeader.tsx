import React from 'react';
import { SparkleStar } from '../illustrations/BotanicalArt';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  actions,
}) => (
  <header className="page-header">
    <div>
      {eyebrow && (
        <div className="page-header__eyebrow">
          <SparkleStar size={10} />
          <span>{eyebrow}</span>
        </div>
      )}
      <h1 className="page-header__title">{title}</h1>
      {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
    </div>
    {actions && <div className="page-header__actions">{actions}</div>}
  </header>
);
