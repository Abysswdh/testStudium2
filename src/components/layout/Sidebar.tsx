'use client';

import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Sidebar.module.css';

type ToolId = 'notes' | 'schedule' | 'quests' | 'leaderboard';

interface HubItem {
    icon: string;
    label: string;
    path: string;
}

interface ToolItem {
    id: ToolId;
    icon: string;
    label: string;
    path: string;
    badge?: number;
}

const ALL_TOOLS: ToolItem[] = [
    { id: 'notes', icon: 'mdi:notebook-edit-outline', label: 'The Grimoire', path: '/notes' },
    { id: 'schedule', icon: 'mdi:calendar-month', label: 'Schedule', path: '/schedule' },
    { id: 'quests', icon: 'mdi:sword-cross', label: 'Quests', badge: 3, path: '/quests' },
    { id: 'leaderboard', icon: 'mdi:trophy-outline', label: 'Leaderboard', path: '/leaderboard' },
];

const HUBS: HubItem[] = [
    { icon: 'mdi:view-dashboard', label: 'Home', path: '/dashboard' },
    { icon: 'mdi:shield-sword', label: 'Guild', path: '/guild' },
    { icon: 'mdi:crosshairs-gps', label: 'Arena', path: '/duel' },
];

// Mobile bottom bar shows key items
const MOBILE_ITEMS: HubItem[] = [
    { icon: 'mdi:view-dashboard', label: 'Home', path: '/dashboard' },
    { icon: 'mdi:sword-cross', label: 'Quests', path: '/quests' },
    { icon: 'mdi:desk-lamp', label: 'Study', path: '/study-room' },
    { icon: 'mdi:shield-sword', label: 'Guild', path: '/guild' },
    { icon: 'mdi:account-circle-outline', label: 'Profile', path: '/profile' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [isEditingTools, setIsEditingTools] = useState(false);
    const [activeTools, setActiveTools] = useState<ToolId[]>(['notes', 'schedule', 'quests']);

    const visibleTools = ALL_TOOLS.filter((tool) => activeTools.includes(tool.id));

    const toggleTool = (id: ToolId) => {
        setActiveTools((prev) =>
            prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
        );
    };

    const isActive = (path: string) => pathname.startsWith(path);

    return (
        <>
            {/* Desktop sidebar */}
            <nav className={styles.sidebar}>
                {/* Gradient overlay */}
                <div className={styles.gradientOverlay} />

                {/* Logo */}
                <div className={styles.logo}>
                    <div className={styles.logoIcon}>
                        <Icon icon="mdi:gamepad-variant" width={22} height={22} />
                    </div>
                    <span className={styles.logoText}>Studium</span>
                </div>

                {/* Scrollable nav area */}
                <div className={styles.navScroll}>
                    {/* Hubs Section */}
                    <div className={styles.sectionHeader}>
                        <span>Hubs</span>
                    </div>
                    <div className={styles.navGroup}>
                        {HUBS.map((item) => (
                            <Link
                                key={item.path}
                                href={item.path}
                                className={`${styles.navItem} ${isActive(item.path) ? styles.active : ''}`}
                            >
                                {isActive(item.path) && <div className={styles.activePill} />}
                                <span className={styles.iconWrap}>
                                    <Icon icon={item.icon} width={20} height={20} />
                                </span>
                                <span className={styles.label}>{item.label}</span>
                            </Link>
                        ))}
                    </div>

                    <div className={styles.divider} />

                    {/* Tools Section */}
                    <div className={styles.sectionHeader}>
                        <span>Tools</span>
                        <button
                            className={`${styles.editBtn} ${isEditingTools ? styles.editBtnActive : ''}`}
                            onClick={() => setIsEditingTools(!isEditingTools)}
                        >
                            <Icon
                                icon={isEditingTools ? 'mdi:check' : 'mdi:pencil-outline'}
                                width={isEditingTools ? 14 : 12}
                                height={isEditingTools ? 14 : 12}
                            />
                        </button>
                    </div>
                    <div className={styles.navGroup}>
                        {visibleTools.map((item) => (
                            <Link
                                key={item.path}
                                href={isEditingTools ? '#' : item.path}
                                className={`${styles.navItem} ${isActive(item.path) && !isEditingTools ? styles.active : ''} ${isEditingTools ? styles.dimmed : ''}`}
                                onClick={(e) => isEditingTools && e.preventDefault()}
                            >
                                {isActive(item.path) && !isEditingTools && <div className={styles.activePill} />}
                                <span className={styles.iconWrap}>
                                    <Icon icon={item.icon} width={20} height={20} />
                                </span>
                                <span className={styles.label}>{item.label}</span>
                                {item.badge && !isEditingTools && (
                                    <span className={styles.badge}>{item.badge}</span>
                                )}
                            </Link>
                        ))}
                    </div>

                    {/* Edit Tools Panel */}
                    {isEditingTools && (
                        <div className={styles.editPanel}>
                            <span className={styles.editPanelTitle}>Available Tools</span>
                            {ALL_TOOLS.map((tool) => {
                                const isSelected = activeTools.includes(tool.id);
                                return (
                                    <button
                                        key={`edit-${tool.id}`}
                                        className={styles.editToolRow}
                                        onClick={() => toggleTool(tool.id)}
                                    >
                                        <div className={styles.editToolInfo}>
                                            <Icon
                                                icon={tool.icon}
                                                width={16}
                                                height={16}
                                                className={isSelected ? styles.editToolIconActive : styles.editToolIcon}
                                            />
                                            <span className={isSelected ? styles.editToolLabelActive : styles.editToolLabel}>
                                                {tool.label}
                                            </span>
                                        </div>
                                        <div className={`${styles.editCheckbox} ${isSelected ? styles.editCheckboxActive : ''}`}>
                                            {isSelected && <Icon icon="mdi:check" width={12} height={12} />}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Bottom section */}
                <div className={styles.bottomSection}>
                    <Link
                        href="/settings"
                        className={`${styles.navItem} ${isActive('/settings') ? styles.active : ''}`}
                    >
                        <span className={styles.iconWrap}>
                            <Icon icon="mdi:cog-outline" width={20} height={20} />
                        </span>
                        <span className={styles.label}>Settings</span>
                    </Link>

                    <div className={styles.profileRow}>
                        <div className={styles.profileAvatar}>
                            <img
                                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Abyasa&backgroundColor=transparent"
                                alt="Avatar"
                            />
                        </div>
                        <div className={styles.profileInfo}>
                            <div className={styles.profileName}>Abyasa Wedha</div>
                            <div className={styles.profileLevel}>Lv.7 Mage</div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Mobile bottom tab bar */}
            <nav className={styles.mobileBar}>
                {MOBILE_ITEMS.map((item) => (
                    <Link
                        key={item.path}
                        href={item.path}
                        className={`${styles.mobileTab} ${isActive(item.path) ? styles.mobileActive : ''}`}
                    >
                        <Icon icon={item.icon} width={22} height={22} />
                        <span>{item.label}</span>
                    </Link>
                ))}
            </nav>
        </>
    );
}
