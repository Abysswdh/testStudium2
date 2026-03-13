'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BottomHUD from './BottomHUD';
import styles from './AppShell.module.css';

// Pages that don't show the shell (landing, login, onboarding)
const SHELL_EXCLUDED = ['/', '/login'];
// Pages where TopBar is hidden (dashboard has its own inline stats)
const TOPBAR_HIDDEN = ['/dashboard'];

export default function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const showShell = !SHELL_EXCLUDED.includes(pathname);
    const showTopBar = !TOPBAR_HIDDEN.includes(pathname);

    if (!showShell) {
        return <>{children}</>;
    }

    return (
        <div className={styles.shell}>
            <Sidebar />
            {showTopBar && <TopBar />}
            <main className={`${styles.main} ${!showTopBar ? styles.noTopbar : ''}`}>
                <div className={styles.content} key={pathname}>
                    {children}
                </div>
            </main>
            <BottomHUD />
        </div>
    );
}
