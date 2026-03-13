'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { getProfile, getQuests, getNotes, getEnergy, getTodayStudyMinutes, getXPForLevel, updateStreak, getEvents, getWidgetConfig, setWidgetConfig } from '@/lib/store';
import { formatStudyTime, getEnergyStatus, getLevelTitle } from '@/lib/gamification';
import styles from './page.module.css';

// ── Widget Definitions ──
interface WidgetDef {
    id: string;
    label: string;
    icon: string;
    iconColor: string;
    path: string;
    getMeta: (ctx: DashboardContext) => string;
    getDetail: (ctx: DashboardContext) => string;
}

interface DashboardContext {
    notesCount: number;
    eventsCount: number;
    questsCount: number;
    energy: number;
    studyMinutes: number;
}

const ALL_WIDGETS: WidgetDef[] = [
    {
        id: 'notes',
        label: 'Take Notes',
        icon: 'mdi:notebook-edit-outline',
        iconColor: '#10B981',
        path: '/notes',
        getMeta: (ctx) => `${ctx.notesCount} notes`,
        getDetail: (ctx) => 'Create and organize your study notes. Earn +10 XP per note.',
    },
    {
        id: 'schedules',
        label: 'Schedules',
        icon: 'mdi:calendar-month',
        iconColor: '#3B82F6',
        path: '/schedule',
        getMeta: (ctx) => `${ctx.eventsCount} events today`,
        getDetail: (ctx) => 'Plan your study sessions, deadlines, and breaks.',
    },
    {
        id: 'quests',
        label: 'Quest',
        icon: 'mdi:sword-cross',
        iconColor: '#8B5CF6',
        path: '/quests',
        getMeta: (ctx) => `${ctx.questsCount} active`,
        getDetail: (ctx) => 'Complete quests to earn XP and level up your character.',
    },
    {
        id: 'focus',
        label: 'Focus Mode',
        icon: 'mdi:crosshairs-gps',
        iconColor: '#F43F5E',
        path: '/study-room',
        getMeta: (ctx) => `${formatStudyTime(ctx.studyMinutes)} today`,
        getDetail: (ctx) => 'Start a Pomodoro session. Earn XP and consume Energy.',
    },
    {
        id: 'guild',
        label: 'Guild',
        icon: 'mdi:shield-sword',
        iconColor: '#F59E0B',
        path: '/guild',
        getMeta: () => 'Community hub',
        getDetail: () => 'Join your guild, compete in rankings, and chat with friends.',
    },
    {
        id: 'arena',
        label: 'Arena',
        icon: 'mdi:trophy-outline',
        iconColor: '#EF4444',
        path: '/duel',
        getMeta: () => 'Competitive modes',
        getDetail: () => 'Challenge others in 1v1 matches and competitive study modes.',
    },
];

type WidgetSize = 'sm' | 'md' | 'lg';

interface WidgetState {
    id: string;
    enabled: boolean;
    size: WidgetSize;
}

function getDefaultWidgets(): WidgetState[] {
    return [
        { id: 'notes', enabled: true, size: 'md' },
        { id: 'schedules', enabled: true, size: 'md' },
        { id: 'quests', enabled: true, size: 'md' },
        { id: 'focus', enabled: true, size: 'sm' },
        { id: 'guild', enabled: false, size: 'sm' },
        { id: 'arena', enabled: false, size: 'sm' },
    ];
}

function loadWidgetStates(): WidgetState[] {
    if (typeof window === 'undefined') return getDefaultWidgets();
    try {
        const raw = localStorage.getItem('studium_home_widgets');
        if (raw) return JSON.parse(raw);
    } catch { }
    return getDefaultWidgets();
}

function saveWidgetStates(states: WidgetState[]) {
    if (typeof window === 'undefined') return;
    try { localStorage.setItem('studium_home_widgets', JSON.stringify(states)); } catch { }
}

export default function DashboardPage() {
    const [profile, setProfile] = useState<ReturnType<typeof getProfile>>(null);
    const [energy, setEnergy] = useState(100);
    const [studyMinutes, setStudyMinutes] = useState(0);
    const [activeQuests, setActiveQuests] = useState<ReturnType<typeof getQuests>>([]);
    const [recentNotes, setRecentNotes] = useState<ReturnType<typeof getNotes>>([]);
    const [events, setEvents] = useState<ReturnType<typeof getEvents>>([]);
    const [mounted, setMounted] = useState(false);
    const [focusedSection, setFocusedSection] = useState(0);
    const [focusedItem, setFocusedItem] = useState(0);
    const [showCustomize, setShowCustomize] = useState(false);
    const [widgetStates, setWidgetStates] = useState<WidgetState[]>(getDefaultWidgets());

    const sectionsRef = useRef<(HTMLDivElement | null)[]>([]);
    const SECTION_COUNT = 2; // goals, home activities

    useEffect(() => {
        updateStreak();
        const p = getProfile();
        setProfile(p);
        setEnergy(getEnergy());
        setStudyMinutes(getTodayStudyMinutes());
        setActiveQuests(getQuests().filter(q => q.status === 'active' || q.status === 'in-progress').slice(0, 5));
        setRecentNotes(getNotes().slice(0, 4));
        setEvents(getEvents().slice(0, 3));
        setWidgetStates(loadWidgetStates());
        setMounted(true);
    }, []);

    // Console-style keyboard navigation
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
        if (showCustomize) return;

        switch (e.key) {
            case 'ArrowDown':
            case 's':
                e.preventDefault();
                setFocusedSection(prev => {
                    const next = Math.min(prev + 1, SECTION_COUNT - 1);
                    sectionsRef.current[next]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    return next;
                });
                break;
            case 'ArrowUp':
            case 'w':
                e.preventDefault();
                setFocusedSection(prev => {
                    const next = Math.max(prev - 1, 0);
                    sectionsRef.current[next]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    return next;
                });
                break;
            case 'ArrowRight':
            case 'd':
                e.preventDefault();
                setFocusedItem(prev => prev + 1);
                break;
            case 'ArrowLeft':
            case 'a':
                e.preventDefault();
                setFocusedItem(prev => Math.max(prev - 1, 0));
                break;
            case 'Escape':
                setShowCustomize(false);
                break;
        }
    }, [showCustomize]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    if (!mounted || !profile) return null;

    const xpForLevel = getXPForLevel(profile.level);
    const totalQuests = activeQuests.length;

    // Activity heatmap — mock last 12 weeks (same as profile page)
    const heatmapData: number[] = [];
    for (let i = 0; i < 84; i++) {
        heatmapData.push(Math.random() > 0.4 ? Math.floor(Math.random() * 4) : 0);
    }

    const ctx: DashboardContext = {
        notesCount: recentNotes.length,
        eventsCount: events.length,
        questsCount: totalQuests,
        energy,
        studyMinutes,
    };

    // Widget management
    const enabledWidgets = widgetStates.filter(w => w.enabled);

    const toggleWidget = (id: string) => {
        setWidgetStates(prev => {
            const next = prev.map(w => w.id === id ? { ...w, enabled: !w.enabled } : w);
            saveWidgetStates(next);
            return next;
        });
    };

    const setWidgetSize = (id: string, size: WidgetSize) => {
        setWidgetStates(prev => {
            const next = prev.map(w => w.id === id ? { ...w, size } : w);
            saveWidgetStates(next);
            return next;
        });
    };

    const moveWidget = (id: string, direction: 'left' | 'right') => {
        setWidgetStates(prev => {
            const idx = prev.findIndex(w => w.id === id);
            if (idx === -1) return prev;
            const newIdx = direction === 'left' ? idx - 1 : idx + 1;
            if (newIdx < 0 || newIdx >= prev.length) return prev;
            const next = [...prev];
            [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
            saveWidgetStates(next);
            return next;
        });
    };

    const sizeClass = (size: WidgetSize) => {
        if (size === 'lg') return styles.widgetLg;
        if (size === 'md') return styles.widgetMd;
        return styles.widgetSm;
    };

    // Mock arena match streak
    const matchStreak = 0;

    return (
        <div className={styles.dashboard}>
            {/* ── Inline Top Stats ── */}
            <div className={styles.inlineTopbar}>
                <div />
                <div className={styles.topStats}>
                    <div className={styles.topStatItem}>
                        <Icon icon="mdi:fire" width={14} style={{ color: profile.streak > 0 ? '#EF4444' : 'var(--text-tertiary)' }} />
                        <span>{profile.streak} Days</span>
                    </div>
                    <div className={styles.topStatItem}>
                        <Icon icon="mdi:star-four-points" width={14} style={{ color: 'var(--color-xp)' }} />
                        <span>{profile.totalXP.toLocaleString()} xp</span>
                    </div>
                    <div className={styles.topStatItem}>
                        <span>{new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</span>
                    </div>
                </div>
            </div>

            {/* ═══════ Section 1: Goals ═══════ */}
            <div
                className={styles.goalsSection}
                ref={el => { sectionsRef.current[0] = el; }}
                data-section-focused={focusedSection === 0 || undefined}
            >
                <div className={styles.goalsGrid}>
                    {/* Hero Card (left) */}
                    <div className={styles.heroCard}>
                        <div className={styles.heroCardTop}>
                            <div>
                                <h1 className={styles.heroTitle}>
                                    Welcome Home,<br />{profile.name}!
                                </h1>
                                <div className={styles.heroMeta}>
                                    <span>
                                        <Icon icon="mdi:checkbox-marked-circle-outline" width={14} style={{ color: 'var(--color-success)' }} />
                                        {totalQuests} Quest{totalQuests !== 1 ? 's' : ''} today
                                    </span>
                                    <span>
                                        <Icon icon="mdi:calendar-today" width={14} style={{ color: 'var(--color-primary)' }} />
                                        {events.length} Event{events.length !== 1 ? 's' : ''}
                                    </span>
                                </div>
                                <div className={styles.heroStreak}>
                                    <Icon icon="mdi:fire" width={14} />
                                    {profile.streak} day streak
                                </div>
                            </div>
                        </div>

                        {/* Activity Heatmap */}
                        <div className={styles.heatmapWrap}>
                            <div className={styles.heatmap}>
                                {heatmapData.map((val, i) => (
                                    <div key={i} className={styles.heatmapCell} style={{
                                        background: val === 0 ? 'var(--bg-input)' :
                                            val === 1 ? 'rgba(59,130,246,0.15)' :
                                                val === 2 ? 'rgba(59,130,246,0.35)' :
                                                    'rgba(59,130,246,0.65)',
                                    }} />
                                ))}
                            </div>
                            <div className={styles.heatmapLegend}>
                                <span>Less</span>
                                <div className={styles.heatmapLegendCell} style={{ background: 'var(--bg-input)' }} />
                                <div className={styles.heatmapLegendCell} style={{ background: 'rgba(59,130,246,0.15)' }} />
                                <div className={styles.heatmapLegendCell} style={{ background: 'rgba(59,130,246,0.35)' }} />
                                <div className={styles.heatmapLegendCell} style={{ background: 'rgba(59,130,246,0.65)' }} />
                                <span>More</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Quick Tiles */}
                    <div className={styles.tilesColumn}>
                        <Link
                            href="/notes"
                            className={`${styles.quickTile} ${focusedSection === 0 && focusedItem === 0 ? styles.quickTileFocused : ''}`}
                        >
                            <div className={styles.quickTileIcon} style={{ background: 'rgba(16,185,129,0.08)' }}>
                                <Icon icon="mdi:notebook-edit-outline" width={20} style={{ color: '#10B981' }} />
                            </div>
                            <div className={styles.quickTileInfo}>
                                <span className={styles.quickTileLabel}>Take Notes</span>
                                <span className={styles.quickTileMeta}>{recentNotes.length} notes · +Mana</span>
                            </div>
                        </Link>

                        <Link
                            href="/schedule"
                            className={`${styles.quickTile} ${focusedSection === 0 && focusedItem === 1 ? styles.quickTileFocused : ''}`}
                        >
                            <div className={styles.quickTileIcon} style={{ background: 'rgba(59,130,246,0.08)' }}>
                                <Icon icon="mdi:calendar-month" width={20} style={{ color: 'var(--color-primary)' }} />
                            </div>
                            <div className={styles.quickTileInfo}>
                                <span className={styles.quickTileLabel}>Calendar</span>
                                <span className={styles.quickTileMeta}>{events.length} events today</span>
                            </div>
                        </Link>

                        <Link
                            href="/study-room"
                            className={`${styles.quickTile} ${focusedSection === 0 && focusedItem === 2 ? styles.quickTileFocused : ''}`}
                        >
                            <div className={styles.quickTileIcon} style={{ background: 'rgba(244,63,94,0.08)' }}>
                                <Icon icon="mdi:crosshairs-gps" width={20} style={{ color: '#F43F5E' }} />
                            </div>
                            <div className={styles.quickTileInfo}>
                                <span className={styles.quickTileLabel}>Focus Mode</span>
                                <span className={styles.quickTileMeta}>Pomodoro · +Energy</span>
                            </div>
                        </Link>

                        <Link
                            href="/duel"
                            className={`${styles.matchStreakTile} ${focusedSection === 0 && focusedItem === 3 ? styles.quickTileFocused : ''}`}
                        >
                            <div className={styles.matchStreakIcon}>
                                <Icon icon="mdi:sword-cross" width={20} />
                            </div>
                            <div className={styles.matchStreakInfo}>
                                <span className={styles.matchStreakLabel}>Daily match streak</span>
                                <span className={styles.matchStreakValue}>
                                    {matchStreak > 0 ? `${matchStreak} win streak 🔥` : 'No matches yet'}
                                </span>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>

            {/* ═══════ Section 2: Home Activities ═══════ */}
            <div
                className={styles.activitiesSection}
                ref={el => { sectionsRef.current[1] = el; }}
                data-section-focused={focusedSection === 1 || undefined}
            >
                <div className={styles.activitiesHeader}>
                    <h2 className={styles.activitiesTitle}>Home Activities</h2>
                    <button className={styles.customizeBtn} onClick={() => setShowCustomize(true)}>
                        <Icon icon="mdi:tune-variant" width={14} />
                        Customize
                    </button>
                </div>

                <div className={styles.widgetRow}>
                    {enabledWidgets.map((ws, i) => {
                        const def = ALL_WIDGETS.find(w => w.id === ws.id);
                        if (!def) return null;
                        const isFocused = focusedSection === 1 && focusedItem === i;
                        return (
                            <Link
                                key={ws.id}
                                href={def.path}
                                className={`${styles.widgetCard} ${sizeClass(ws.size)} ${isFocused ? styles.widgetCardFocused : ''}`}
                            >
                                <div className={styles.widgetCardIcon}>
                                    <Icon icon={def.icon} width={28} style={{ color: def.iconColor }} />
                                </div>
                                <span className={styles.widgetCardLabel}>{def.label}</span>
                                <span className={styles.widgetCardMeta}>{def.getMeta(ctx)}</span>
                                <span className={styles.widgetCardDetail}>{def.getDetail(ctx)}</span>
                            </Link>
                        );
                    })}
                    <button className={styles.widgetMore} onClick={() => setShowCustomize(true)} title="Add more widgets">
                        …
                    </button>
                </div>
            </div>

            {/* ═══════ Customize Modal ═══════ */}
            {showCustomize && (
                <div className={styles.modalOverlay} onClick={(e) => {
                    if (e.target === e.currentTarget) setShowCustomize(false);
                }}>
                    <div className={styles.modalPanel}>
                        <div className={styles.modalHeader}>
                            <span className={styles.modalTitle}>Customize Home Activities</span>
                            <button className={styles.modalClose} onClick={() => setShowCustomize(false)}>
                                <Icon icon="mdi:close" width={16} />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            {widgetStates.map((ws, i) => {
                                const def = ALL_WIDGETS.find(w => w.id === ws.id);
                                if (!def) return null;
                                return (
                                    <div key={ws.id} className={styles.widgetConfigRow}>
                                        <div className={styles.widgetConfigIcon} style={{ color: def.iconColor }}>
                                            <Icon icon={def.icon} width={18} />
                                        </div>
                                        <div className={styles.widgetConfigInfo}>
                                            <span className={styles.widgetConfigName}>{def.label}</span>
                                        </div>
                                        <div className={styles.widgetConfigActions}>
                                            {/* Size selector */}
                                            {ws.enabled && (
                                                <div className={styles.sizeSelector}>
                                                    {(['sm', 'md', 'lg'] as WidgetSize[]).map(size => (
                                                        <button
                                                            key={size}
                                                            className={`${styles.sizeBtn} ${ws.size === size ? styles.sizeBtnActive : ''}`}
                                                            onClick={() => setWidgetSize(ws.id, size)}
                                                        >
                                                            {size === 'sm' ? 'S' : size === 'md' ? 'M' : 'L'}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Reorder buttons */}
                                            {ws.enabled && (
                                                <>
                                                    <button
                                                        className={styles.reorderBtn}
                                                        onClick={() => moveWidget(ws.id, 'left')}
                                                        disabled={i === 0}
                                                        title="Move left"
                                                    >
                                                        <Icon icon="mdi:chevron-left" width={16} />
                                                    </button>
                                                    <button
                                                        className={styles.reorderBtn}
                                                        onClick={() => moveWidget(ws.id, 'right')}
                                                        disabled={i === widgetStates.length - 1}
                                                        title="Move right"
                                                    >
                                                        <Icon icon="mdi:chevron-right" width={16} />
                                                    </button>
                                                </>
                                            )}

                                            {/* Toggle */}
                                            <button
                                                className={`${styles.toggleBtn} ${ws.enabled ? styles.toggleBtnActive : ''}`}
                                                onClick={() => toggleWidget(ws.id)}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
