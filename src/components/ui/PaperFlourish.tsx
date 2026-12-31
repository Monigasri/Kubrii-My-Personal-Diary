import React from 'react';
import { TinyFlowerIcon } from '../illustrations/BotanicalArt';

export const PaperFlourish: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flourish ${className}`} aria-hidden="true">
    <span className="flourish__line" />
    <TinyFlowerIcon size={16} />
    <span className="flourish__line" />
  </div>
);
