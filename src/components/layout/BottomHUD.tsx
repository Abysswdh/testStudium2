'use client';

import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { getProfile, getXPForLevel } from '@/lib/store';
import styles from './BottomHUD.module.css';

export default function BottomHUD() {
    const [profile, setProfile] = useState<ReturnType<typeof getProfile>>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(35);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        setProfile(getProfile());
    }, []);

    if (!profile) return null;

    const xpForLevel = getXPForLevel(profile.level);
    const xpPercent = Math.round((profile.xp / xpForLevel) * 100);

    return (
        <>
            {/* ── Now Playing Strip (bottom-most, prominent) ── */}
            <div
                className={`${styles.nowPlayingStrip} ${expanded ? styles.nowPlayingExpanded : ''}`}
                onMouseEnter={() => setExpanded(true)}
                onMouseLeave={() => setExpanded(false)}
            >
                {/* Expanded panel */}
                {expanded && (
                    <div className={styles.expandPanel}>
                        <div className={styles.expandLeft}>
                            <div className={`${styles.expandAlbum} ${isPlaying ? styles.albumPulse : ''}`}>
                                <Icon icon="mdi:music-note" width={40} />
                            </div>
                        </div>
                        <div className={styles.expandCenter}>
                            <span className={styles.expandTrack}>Lo-fi Study Beats</span>
                            <span className={styles.expandArtist}>Studium Radio</span>
                            <div className={styles.expandProgressWrap}>
                                <span className={styles.expandTime}>1:24</span>
                                <div className={styles.expandProgressBar}>
                                    <div className={styles.expandProgressFill} style={{ width: `${progress}%` }} />
                                </div>
                                <span className={styles.expandTime}>3:52</span>
                            </div>
                        </div>
                        <div className={styles.expandControls}>
                            <button className={styles.expandBtn} title="Previous">
                                <Icon icon="mdi:skip-previous" width={22} />
                            </button>
                            <button
                                className={`${styles.expandBtn} ${styles.expandPlayBtn}`}
                                onClick={() => setIsPlaying(!isPlaying)}
                                title={isPlaying ? 'Pause' : 'Play'}
                            >
                                <Icon icon={isPlaying ? 'mdi:pause' : 'mdi:play'} width={22} />
                            </button>
                            <button className={styles.expandBtn} title="Next">
                                <Icon icon="mdi:skip-next" width={22} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Compact Now Playing bar */}
                <div className={styles.nowPlayingCompact}>
                    <div className={styles.nowPlayingLeft}>
                        <span className={styles.nowPlayingLabel}>Now Playing</span>
                    </div>
                    <div className={styles.nowPlayingCenter}>
                        <div className={`${styles.miniAlbum} ${isPlaying ? styles.albumPulse : ''}`}>
                            <Icon icon="mdi:music-note" width={14} />
                        </div>
                        <span className={styles.nowPlayingTrack}>Track 1 – Lo-fi Study Beats</span>
                        <div className={styles.nowPlayingProgress}>
                            <div className={styles.nowPlayingFill} style={{ width: `${progress}%` }} />
                        </div>
                    </div>
                    <div className={styles.nowPlayingControls}>
                        <button className={styles.miniBtn} title="Previous">
                            <Icon icon="mdi:skip-previous" width={18} />
                        </button>
                        <button
                            className={`${styles.miniBtn} ${styles.miniPlayBtn}`}
                            onClick={() => setIsPlaying(!isPlaying)}
                            title={isPlaying ? 'Pause' : 'Play'}
                        >
                            <Icon icon={isPlaying ? 'mdi:pause' : 'mdi:play'} width={16} />
                        </button>
                        <button className={styles.miniBtn} title="Next">
                            <Icon icon="mdi:skip-next" width={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Controls HUD Bar (above Now Playing) ── */}
            <div className={styles.controlsBar}>
                {/* Left: Keyboard Hints */}
                <div className={styles.keyHints}>
                    <div className={styles.keyGroup}>
                        <span className={styles.kbd}>W</span>
                        <span className={styles.kbd}>A</span>
                        <span className={styles.kbd}>S</span>
                        <span className={styles.kbd}>D</span>
                        <span className={styles.keyLabel}>Navigate</span>
                    </div>
                    <div className={styles.keyGroup}>
                        <span className={styles.kbd}>↑</span>
                        <span className={styles.kbd}>↓</span>
                        <span className={styles.kbd}>←</span>
                        <span className={styles.kbd}>→</span>
                        <span className={styles.keyLabel}>Arrows</span>
                    </div>
                    <div className={styles.keyGroup}>
                        <span className={styles.kbd}>ENTER</span>
                        <span className={styles.keyLabel}>Select</span>
                    </div>
                    <div className={styles.keyGroup}>
                        <span className={styles.kbd}>ESC</span>
                        <span className={styles.keyLabel}>Back</span>
                    </div>
                </div>

                {/* Right: User Info */}
                <div className={styles.userInfo}>
                    <div className={styles.userAvatar}>
                        <img
                            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Abyasa&backgroundColor=transparent"
                            alt="Avatar"
                        />
                    </div>
                    <span className={styles.userName}>{profile.name}</span>
                    <span className={styles.userLevel}>Lv.{profile.level}</span>
                    <div className={styles.userXpBar}>
                        <div className={styles.userXpFill} style={{ width: `${xpPercent}%` }} />
                    </div>
                    <span className={styles.userXpText}>
                        <Icon icon="mdi:star-four-points" width={10} />
                        {profile.xp}/{xpForLevel}
                    </span>
                </div>
            </div>
        </>
    );
}
