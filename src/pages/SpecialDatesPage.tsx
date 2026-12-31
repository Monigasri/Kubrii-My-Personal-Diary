import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  PenLine,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  SPECIAL_DATE_CATEGORIES,
  type SpecialDateInput,
  type SpecialDateRecord,
} from '../types/specialDate';
import { specialDateService } from '../services/specialDateService';
import { formatDisplayDate } from '../services/diaryService';
import { getTodayDate } from '../utils/media';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/EmptyState';
import { TinyFlowerIcon } from '../components/illustrations/BotanicalArt';
import { ConfirmDeleteModal } from '../components/diary/ConfirmDeleteModal';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface CalendarCell {
  key: string;
  dayNumber: number | null;
  isoDate: string | null;
}

function buildMonthCells(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalSlots = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalSlots; i++) {
    const dayNum = i - firstDay + 1;
    if (dayNum < 1 || dayNum > daysInMonth) {
      cells.push({ key: `empty-${i}`, dayNumber: null, isoDate: null });
    } else {
      const m = String(monthIndex + 1).padStart(2, '0');
      const d = String(dayNum).padStart(2, '0');
      cells.push({
        key: `${year}-${m}-${d}`,
        dayNumber: dayNum,
        isoDate: `${year}-${m}-${d}`,
      });
    }
  }
  return cells;
}

function formatDayBadge(isoDate: string): { month: string; day: string } {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return { month: '---', day: '--' };
  const date = new Date(y, m - 1, d);
  return {
    month: date.toLocaleDateString('en-US', { month: 'short' }),
    day: String(d),
  };
}

export const SpecialDatesPage: React.FC = () => {
  const todayIso = getTodayDate();
  const [todayYear, todayMonth] = todayIso.split('-').map(Number);

  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonthIndex, setViewMonthIndex] = useState(todayMonth - 1); // 0-indexed

  const [events, setEvents] = useState<SpecialDateRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SpecialDateRecord | null>(null);
  const [formName, setFormName] = useState('');
  const [formDate, setFormDate] = useState(todayIso);
  const [formCategory, setFormCategory] = useState<string>(SPECIAL_DATE_CATEGORIES[0]);
  const [formDescription, setFormDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [eventToDelete, setEventToDelete] = useState<SpecialDateRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const loadDates = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const loaded = await specialDateService.listDates();
      setEvents(loaded);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Unable to load special dates from IndexedDB.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDates();
  }, [loadDates]);

  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonthIndex, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonthIndex]);

  const monthCells = useMemo(
    () => buildMonthCells(viewYear, viewMonthIndex),
    [viewYear, viewMonthIndex]
  );

  const eventsByDate = useMemo(() => {
    const map = new Map<string, SpecialDateRecord[]>();
    for (const ev of events) {
      const list = map.get(ev.date) ?? [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [events]);

  const upcomingEvents = useMemo(
    () => specialDateService.getUpcomingEvents(events, todayIso),
    [events, todayIso]
  );

  const handlePrevMonth = () => {
    if (viewMonthIndex === 0) {
      setViewYear((y) => y - 1);
      setViewMonthIndex(11);
    } else {
      setViewMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonthIndex === 11) {
      setViewYear((y) => y + 1);
      setViewMonthIndex(0);
    } else {
      setViewMonthIndex((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    setViewYear(todayYear);
    setViewMonthIndex(todayMonth - 1);
  };

  const openNewEvent = (presetDate?: string) => {
    setEditingEvent(null);
    setFormName('');
    setFormDate(presetDate || todayIso);
    setFormCategory(SPECIAL_DATE_CATEGORIES[0]);
    setFormDescription('');
    setFormError(null);
    setIsFormOpen(true);
  };

  const openEditEvent = (ev: SpecialDateRecord) => {
    setEditingEvent(ev);
    setFormName(ev.name);
    setFormDate(ev.date);
    setFormCategory(ev.category);
    setFormDescription(ev.description);
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formName.trim()) {
      setFormError('Please enter an event name.');
      return;
    }

    setIsSaving(true);
    try {
      const input: SpecialDateInput = {
        id: editingEvent?.id,
        createdAt: editingEvent?.createdAt,
        name: formName,
        date: formDate || todayIso,
        category: formCategory,
        description: formDescription,
      };
      await specialDateService.saveDate(input);
      const refreshed = await specialDateService.listDates();
      setEvents(refreshed);
      setIsFormOpen(false);
      setEditingEvent(null);
      setNotice(
        editingEvent
          ? 'Special date updated in local storage.'
          : 'Special date saved permanently in IndexedDB.'
      );
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to save special date to IndexedDB.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!eventToDelete) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await specialDateService.deleteDate(eventToDelete.id);
      const refreshed = await specialDateService.listDates();
      setEvents(refreshed);
      setEventToDelete(null);
      setNotice('Special date deleted.');
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to delete special date from IndexedDB.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Quiet Calendar"
        title="Special Dates"
        subtitle="Keep birthdays, anniversaries, and personal milestones in a calm monthly calendar saved in IndexedDB."
        actions={
          <Button variant="primary" size="lg" onClick={() => openNewEvent()}>
            <Plus size={16} strokeWidth={1.7} />
            <span>Add Date</span>
          </Button>
        }
      />

      {notice && (
        <div className="diary-banner diary-banner--success" role="status">
          <CheckCircle2 size={16} strokeWidth={1.7} />
          <span>{notice}</span>
          <button
            type="button"
            className="diary-banner__close"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {actionError && (
        <div className="diary-banner diary-banner--error" role="alert">
          <AlertCircle size={16} strokeWidth={1.7} />
          <span>{actionError}</span>
          <button
            type="button"
            className="diary-banner__close"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="dates-layout">
        {/* Left: Interactive Monthly Calendar */}
        <Card>
          <div className="calendar-full__header">
            <div>
              <h2 className="calendar-full__title">{monthLabel}</h2>
              <p className="card__subtitle">
                Click any date to add a birthday, anniversary, or milestone
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Button
                variant="secondary"
                size="sm"
                iconOnly
                onClick={handlePrevMonth}
                aria-label="Previous month"
              >
                <ChevronLeft size={15} strokeWidth={1.6} />
              </Button>
              <Button variant="secondary" size="sm" onClick={handleGoToday}>
                Today
              </Button>
              <Button
                variant="secondary"
                size="sm"
                iconOnly
                onClick={handleNextMonth}
                aria-label="Next month"
              >
                <ChevronRight size={15} strokeWidth={1.6} />
              </Button>
            </div>
          </div>

          <div className="calendar-full__weekdays">
            {WEEKDAYS.map((day) => (
              <span key={day} className="calendar-full__weekday">
                {day}
              </span>
            ))}
          </div>

          <div className="calendar-full__grid" aria-label="Monthly calendar">
            {monthCells.map((cell) => {
              if (cell.dayNumber === null || !cell.isoDate) {
                return (
                  <div
                    key={cell.key}
                    className="calendar-day-cell calendar-day-cell--muted"
                    aria-hidden="true"
                  />
                );
              }
              const dayEvents = eventsByDate.get(cell.isoDate) ?? [];
              const isToday = cell.isoDate === todayIso;

              return (
                <button
                  key={cell.key}
                  type="button"
                  className={`calendar-day-cell calendar-day-cell--interactive ${
                    isToday ? 'calendar-day-cell--today' : ''
                  }`}
                  onClick={() => openNewEvent(cell.isoDate ?? undefined)}
                  aria-label={`${formatDisplayDate(cell.isoDate)}${
                    dayEvents.length > 0 ? `, ${dayEvents.length} events` : ''
                  }`}
                >
                  <span className="calendar-day-cell__num">{cell.dayNumber}</span>
                  {dayEvents.length > 0 ? (
                    <div className="calendar-day-cell__events">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <span key={ev.id} className="calendar-day-cell__pill">
                          {ev.name}
                        </span>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="calendar-day-cell__more">
                          +{dayEvents.length - 2}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="calendar-day-cell__slot" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Right: Upcoming & Saved Events */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <Card variant="soft">
            <CardHeader
              title="Upcoming Events"
              subtitle={`${upcomingEvents.length} upcoming · ${events.length} total`}
              action={<TinyFlowerIcon size={16} className="nav-item__icon" />}
            />

            {isLoading ? (
              <div className="diary-state-shell" role="status" style={{ padding: '2rem' }}>
                <Loader2 size={24} strokeWidth={1.6} className="spin-icon" />
                <p className="diary-state-shell__text">Loading special dates…</p>
              </div>
            ) : loadError ? (
              <div className="diary-state-shell diary-state-shell--error" role="alert" style={{ padding: '2rem' }}>
                <AlertCircle size={24} strokeWidth={1.6} />
                <p className="diary-state-shell__text">{loadError}</p>
                <Button variant="primary" size="sm" onClick={() => void loadDates()}>
                  <RefreshCw size={14} />
                  <span>Retry</span>
                </Button>
              </div>
            ) : events.length === 0 ? (
              <EmptyState
                compact
                illustration={
                  <div
                    style={{
                      width: 62,
                      height: 62,
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-blush)',
                      border: '1px solid #d5b2c2',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--color-deep-purple)',
                    }}
                  >
                    <CalendarPlus size={24} strokeWidth={1.5} />
                  </div>
                }
                title="No dates recorded yet"
                description="Add birthdays, anniversaries, or personal milestones to see them on your calendar."
                action={
                  <Button variant="primary" size="sm" onClick={() => openNewEvent()}>
                    <Plus size={14} strokeWidth={1.7} />
                    <span>Add First Date</span>
                  </Button>
                }
              />
            ) : (
              <div className="events-empty-list">
                {(upcomingEvents.length > 0 ? upcomingEvents : events).map((ev) => {
                  const badge = formatDayBadge(ev.date);
                  return (
                    <article key={ev.id} className="event-placeholder-card">
                      <div className="event-placeholder-card__date">
                        <span>{badge.month}</span>
                        <strong>{badge.day}</strong>
                      </div>
                      <div className="event-placeholder-card__body">
                        <div className="event-placeholder-card__title">
                          {ev.name}
                        </div>
                        <div className="event-placeholder-card__sub">
                          <Chip variant="muted" className="chip--tiny">
                            {ev.category}
                          </Chip>
                        </div>
                        {ev.description && (
                          <p className="event-card__desc">{ev.description}</p>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <button
                          type="button"
                          className="diary-icon-action"
                          onClick={() => openEditEvent(ev)}
                          title="Edit event"
                          aria-label={`Edit ${ev.name}`}
                        >
                          <PenLine size={13} strokeWidth={1.6} />
                        </button>
                        <button
                          type="button"
                          className="diary-icon-action diary-icon-action--danger"
                          onClick={() => setEventToDelete(ev)}
                          title="Delete event"
                          aria-label={`Delete ${ev.name}`}
                        >
                          <Trash2 size={13} strokeWidth={1.6} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Add / Edit Event Modal */}
      {isFormOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-form-title"
          onClick={() => {
            if (!isSaving) setIsFormOpen(false);
          }}
        >
          <div
            className="modal-card modal-card--wide"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-card__head">
              <div>
                <p className="modal-eyebrow">Special Dates</p>
                <h2
                  id="event-form-title"
                  className="modal-card__title"
                  style={{ marginBottom: 0 }}
                >
                  {editingEvent ? 'Edit Event' : 'Add Special Date'}
                </h2>
              </div>
              <button
                type="button"
                className="modal-card__close"
                onClick={() => setIsFormOpen(false)}
                disabled={isSaving}
                aria-label="Close event form"
              >
                <X size={18} strokeWidth={1.65} />
              </button>
            </div>

            <form onSubmit={(e) => void handleSaveEvent(e)} className="studio-form">
              {formError && (
                <div className="diary-banner diary-banner--error" role="alert" style={{ marginBottom: 0 }}>
                  <AlertCircle size={16} strokeWidth={1.7} />
                  <span>{formError}</span>
                </div>
              )}

              <div className="studio-field">
                <label htmlFor="event-name" className="studio-field__label">
                  Event Name
                </label>
                <input
                  id="event-name"
                  type="text"
                  className="studio-input"
                  placeholder="Birthday, anniversary, milestone..."
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>

              <div className="studio-field-row">
                <div className="studio-field">
                  <label htmlFor="event-date" className="studio-field__label">
                    Date
                  </label>
                  <input
                    id="event-date"
                    type="date"
                    className="studio-input"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                  />
                </div>

                <div className="studio-field">
                  <label htmlFor="event-category" className="studio-field__label">
                    Category
                  </label>
                  <select
                    id="event-category"
                    className="studio-input"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                  >
                    {SPECIAL_DATE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="studio-field">
                <label htmlFor="event-desc" className="studio-field__label">
                  Description
                </label>
                <textarea
                  id="event-desc"
                  rows={3}
                  className="studio-input studio-textarea"
                  placeholder="Optional note about this day..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                />
              </div>

              <div className="modal-card__actions">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsFormOpen(false)}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={isSaving}>
                  {isSaving
                    ? 'Saving…'
                    : editingEvent
                    ? 'Save Changes'
                    : 'Save Date'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(eventToDelete)}
        entryTitle={eventToDelete?.name ?? ''}
        title="Delete this special date?"
        description={
          <>
            You are about to permanently remove{' '}
            <strong>“{eventToDelete?.name}”</strong> from your calendar.
          </>
        }
        confirmLabel="Delete Date"
        cancelLabel="Keep Date"
        isDeleting={isDeleting}
        onCancel={() => setEventToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
};
