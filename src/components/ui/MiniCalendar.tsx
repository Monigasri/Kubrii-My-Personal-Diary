import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Neutral blank month grid (no real dates, events, or highlights) */
const BLANK_MONTH_DAYS: Array<number | null> = [
  null, null, 1, 2, 3, 4, 5,
  6, 7, 8, 9, 10, 11, 12,
  13, 14, 15, 16, 17, 18, 19,
  20, 21, 22, 23, 24, 25, 26,
  27, 28, 29, 30, 31, null, null,
];

interface MiniCalendarProps {
  monthLabel?: string;
}

export const MiniCalendar: React.FC<MiniCalendarProps> = ({
  monthLabel = 'Month · Year',
}) => (
  <div className="mini-calendar">
    <div className="mini-calendar__header">
      <h3 className="mini-calendar__month">{monthLabel}</h3>
      <div className="mini-calendar__nav" aria-label="Calendar navigation placeholder">
        <button type="button" className="mini-calendar__nav-btn" aria-label="Previous month">
          <ChevronLeft size={14} strokeWidth={1.6} />
        </button>
        <button type="button" className="mini-calendar__nav-btn" aria-label="Next month">
          <ChevronRight size={14} strokeWidth={1.6} />
        </button>
      </div>
    </div>

    <div className="mini-calendar__weekdays">
      {WEEKDAYS.map((day) => (
        <span key={day} className="mini-calendar__weekday">
          {day}
        </span>
      ))}
    </div>

    <div className="mini-calendar__grid">
      {BLANK_MONTH_DAYS.map((day, idx) => (
        <div
          key={idx}
          className={`mini-calendar__cell ${
            day === null ? 'mini-calendar__cell--empty' : 'mini-calendar__cell--placeholder'
          }`}
        >
          {day ?? ''}
        </div>
      ))}
    </div>
  </div>
);
