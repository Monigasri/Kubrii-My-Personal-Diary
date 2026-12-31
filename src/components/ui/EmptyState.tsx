import React from 'react';

interface EmptyStateProps {
  illustration?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  compact?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  illustration,
  title,
  description,
  action,
  compact = false,
}) => (
  <div className={`empty-state ${compact ? 'empty-state--compact' : ''}`}>
    {illustration && <div className="empty-state__art">{illustration}</div>}
    <h3 className="empty-state__title">{title}</h3>
    <p className="empty-state__description">{description}</p>
    {action && <div>{action}</div>}
  </div>
);
