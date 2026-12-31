import React from 'react';
import {
  ArrowRight,
  Feather,
  FolderHeart,
  ImagePlus,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import type { PageId } from '../data/navigation';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/EmptyState';
import { MiniCalendar } from '../components/ui/MiniCalendar';
import {
  BannerSprigIllustration,
  EmptyDiaryIllustration,
  HeroJournalIllustration,
  SparkleStar,
  TinyFlowerIcon,
} from '../components/illustrations/BotanicalArt';

interface DashboardPageProps {
  onNavigate: (page: PageId) => void;
  onOpenEditor: () => void;
}

const PREVIEW_COLLECTIONS = [
  { id: 'c1', label: 'Collection 01', meta: '0 entries · Empty' },
  { id: 'c2', label: 'Collection 02', meta: '0 entries · Empty' },
  { id: 'c3', label: 'Collection 03', meta: '0 entries · Empty' },
  { id: 'c4', label: 'Collection 04', meta: '0 entries · Empty' },
];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onOpenEditor,
}) => (
  <div className="page-enter">
    {/* Large Welcome Hero Banner */}
    <section className="dashboard-hero" aria-label="Welcome banner">
      <div className="dashboard-hero__content">
        <div className="dashboard-hero__eyebrow">
          <SparkleStar size={11} />
          <span>Personal Digital Journal</span>
        </div>
        <h1 className="dashboard-hero__title">
          Welcome, <em>Monica</em>
        </h1>
        <p className="dashboard-hero__lead">
          A calm, unhurried space kept just for your pages, photographs,
          letters, and quiet chapters. Every corner is left blank and ready for
          you to begin.
        </p>
        <div className="dashboard-hero__actions">
          <Button variant="primary" size="lg" onClick={onOpenEditor}>
            <Feather size={16} strokeWidth={1.6} />
            <span>Open Blank Entry</span>
          </Button>
          <Button variant="secondary" size="lg" onClick={() => onNavigate('memories')}>
            <ImagePlus size={16} strokeWidth={1.6} />
            <span>View Scrapbook</span>
          </Button>
        </div>
      </div>

      <div className="dashboard-hero__art">
        <HeroJournalIllustration size={235} />
      </div>
    </section>

    {/* Decorative Introductory Banner */}
    <div className="intro-banner">
      <div className="intro-banner__art" aria-hidden="true">
        <BannerSprigIllustration size={34} />
      </div>
      <div className="intro-banner__body">
        <h2 className="intro-banner__title">Your journal is freshly bound</h2>
        <p className="intro-banner__text">
          No entries, memories, or dates have been added yet. This overview
          will quietly fill with your keepsakes once you start writing.
        </p>
      </div>
      <div className="intro-banner__pill">
        <Chip variant="muted">
          <Sparkles size={12} strokeWidth={1.6} />
          <span>Phase 1 · Visual Preview</span>
        </Chip>
      </div>
    </div>

    {/* Main Asymmetric Editorial Grid */}
    <div className="dashboard-grid">
      {/* Left primary column */}
      <div className="dashboard-col">
        {/* Empty Recent Diary Section */}
        <Card>
          <CardHeader
            title="Recent Diary"
            subtitle="Your latest reflections will appear here"
            action={
              <button
                type="button"
                className="card__meta-link"
                onClick={() => onNavigate('diary')}
              >
                <span>Open Diary</span>
                <ArrowRight size={13} strokeWidth={1.6} />
              </button>
            }
          />
          <EmptyState
            compact
            illustration={<EmptyDiaryIllustration size={126} />}
            title="No pages written yet"
            description="When you begin journaling, your most recent entries will rest quietly on this desk."
            action={
              <Button variant="secondary" size="sm" onClick={onOpenEditor}>
                <BookOpen size={14} strokeWidth={1.6} />
                <span>Preview Entry Editor</span>
              </Button>
            }
          />
        </Card>

        {/* Empty Memories Preview */}
        <Card variant="soft">
          <CardHeader
            title="Memories Preview"
            subtitle="Empty scrapbook frames waiting for photographs"
            action={
              <button
                type="button"
                className="card__meta-link"
                onClick={() => onNavigate('memories')}
              >
                <span>All Memories</span>
                <ArrowRight size={13} strokeWidth={1.6} />
              </button>
            }
          />
          <div className="preview-memories-row">
            {[1, 2, 3].map((slot) => (
              <div key={slot} className="preview-polaroid">
                <div className="preview-polaroid__frame">
                  <ImagePlus size={19} strokeWidth={1.4} />
                  <span style={{ fontSize: '0.7rem' }}>Frame 0{slot}</span>
                </div>
                <div className="preview-polaroid__caption" aria-hidden="true" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Right secondary column */}
      <div className="dashboard-col">
        {/* Minimal Calendar Preview */}
        <Card variant="soft">
          <CardHeader
            title="Calendar"
            subtitle="A quiet monthly view"
            action={
              <button
                type="button"
                className="card__meta-link"
                onClick={() => onNavigate('special-dates')}
              >
                <span>Dates</span>
                <ArrowRight size={13} strokeWidth={1.6} />
              </button>
            }
          />
          <MiniCalendar monthLabel="Month · Year" />
          <div className="dashboard-stat-strip" aria-label="Empty journal counters">
            <div className="stat-item">
              <div className="stat-item__value">0</div>
              <div className="stat-item__label">Entries</div>
            </div>
            <div className="stat-item">
              <div className="stat-item__value">0</div>
              <div className="stat-item__label">Memories</div>
            </div>
            <div className="stat-item">
              <div className="stat-item__value">0</div>
              <div className="stat-item__label">Letters</div>
            </div>
          </div>
        </Card>

        {/* Collections Preview Cards */}
        <Card>
          <CardHeader
            title="Collections"
            subtitle="Empty themed shelves"
            action={
              <button
                type="button"
                className="card__meta-link"
                onClick={() => onNavigate('collections')}
              >
                <span>View All</span>
                <ArrowRight size={13} strokeWidth={1.6} />
              </button>
            }
          />
          <div className="preview-collections">
            {PREVIEW_COLLECTIONS.map((col) => (
              <div key={col.id} className="mini-collection-card">
                <div className="mini-collection-card__icon">
                  <FolderHeart size={16} strokeWidth={1.55} />
                </div>
                <div>
                  <div className="mini-collection-card__title">{col.label}</div>
                  <div className="mini-collection-card__meta">{col.meta}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Quiet decorative keepsake card */}
        <Card variant="blush" className="quiet-card">
          <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--color-deep-purple)' }}>
            <TinyFlowerIcon size={22} />
          </div>
          <p className="quiet-card__text">
            “At the End of the day, the Goal is to be Happy ”
          </p>
          <p className="quiet-card__caption">Kubrii · First Edition</p>
        </Card>
      </div>
    </div>
  </div>
);
