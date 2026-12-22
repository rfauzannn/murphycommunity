import { createInertiaApp } from '@inertiajs/react';
import type React from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import AdminLayout from '@/layouts/admin-layout';
import MurphyLayout from '@/layouts/murphy-layout';

const appName = import.meta.env.VITE_APP_NAME || 'Murphy Community';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),

    resolve: async (name) => {
        const pages = import.meta.glob<{ default: React.ComponentType<any> }>(
            './pages/**/*.tsx',
        );

        const page = pages[`./pages/${name}.tsx`];

        if (!page) {
            throw new Error(`Halaman Inertia tidak ditemukan: ${name}`);
        }

        const module = await page();

        return module.default;
    },

    layout: (name) => {
        switch (true) {
            case name.startsWith('admin/'):
                return AdminLayout;

            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];

            default:
                return MurphyLayout;
        }
    },

    strictMode: true,

    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },

    progress: {
        color: '#4B5563',
    },
});

initializeTheme();