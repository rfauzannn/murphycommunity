import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';

export default function SettingsLayout({ children }: PropsWithChildren) {
    return (
        <div className="px-4 py-6">
            <Heading
                title="Settings"
                description="Manage your website appearance preferences"
            />

            <div className="mt-8 flex-1">
                <section className="max-w-2xl space-y-8">
                    {children}
                </section>
            </div>
        </div>
    );
}