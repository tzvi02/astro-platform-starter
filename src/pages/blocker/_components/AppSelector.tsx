import { useState } from 'react';
import type { BlockedApp } from '../../../types';

const AVAILABLE_APPS: BlockedApp[] = [
    { id: 'instagram', name: 'Instagram', icon: 'camera', category: 'Social Media' },
    { id: 'tiktok', name: 'TikTok', icon: 'play', category: 'Social Media' },
    { id: 'linkedin', name: 'LinkedIn', icon: 'briefcase', category: 'Social Media' },
    { id: 'twitter', name: 'X (Twitter)', icon: 'message', category: 'Social Media' },
    { id: 'facebook', name: 'Facebook', icon: 'users', category: 'Social Media' },
    { id: 'snapchat', name: 'Snapchat', icon: 'ghost', category: 'Social Media' },
    { id: 'reddit', name: 'Reddit', icon: 'globe', category: 'Social Media' },
    { id: 'youtube', name: 'YouTube', icon: 'video', category: 'Entertainment' },
    { id: 'netflix', name: 'Netflix', icon: 'film', category: 'Entertainment' },
    { id: 'twitch', name: 'Twitch', icon: 'tv', category: 'Entertainment' },
    { id: 'spotify', name: 'Spotify', icon: 'music', category: 'Entertainment' },
    { id: 'whatsapp', name: 'WhatsApp', icon: 'phone', category: 'Messaging' },
    { id: 'telegram', name: 'Telegram', icon: 'send', category: 'Messaging' },
    { id: 'discord', name: 'Discord', icon: 'headphones', category: 'Messaging' },
    { id: 'gmail', name: 'Gmail', icon: 'mail', category: 'Productivity' },
    { id: 'news', name: 'News Apps', icon: 'newspaper', category: 'Other' }
];

const ICONS: Record<string, JSX.Element> = {
    camera: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    ),
    play: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
    briefcase: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    ),
    message: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
    ),
    users: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
    ),
    ghost: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c-4.97 0-9 4.03-9 9v9l3-3 3 3 3-3 3 3 3-3 3 3v-9c0-4.97-4.03-9-9-9z" />
            <circle cx="9" cy="10" r="1" fill="currentColor" />
            <circle cx="15" cy="10" r="1" fill="currentColor" />
        </svg>
    ),
    globe: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
    video: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
    ),
    film: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
        </svg>
    ),
    tv: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    ),
    music: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        </svg>
    ),
    phone: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
    ),
    send: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
    ),
    headphones: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 1a9 9 0 00-9 9v7a2 2 0 002 2h2a2 2 0 002-2v-4a2 2 0 00-2-2H5v-1a7 7 0 0114 0v1h-2a2 2 0 00-2 2v4a2 2 0 002 2h2a2 2 0 002-2v-7a9 9 0 00-9-9z" />
        </svg>
    ),
    mail: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    ),
    newspaper: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
    )
};

export default function AppSelector() {
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [filter, setFilter] = useState('All');

    const categories = ['All', ...new Set(AVAILABLE_APPS.map((a) => a.category))];

    const filtered = filter === 'All' ? AVAILABLE_APPS : AVAILABLE_APPS.filter((a) => a.category === filter);

    const toggleApp = (id: string) => {
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const selectedApps = AVAILABLE_APPS.filter((a) => selected.has(a.id));

    return (
        <div className="space-y-8">
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setFilter(cat)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                            filter === cat ? 'bg-[#f67280] text-gray-900' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* App Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {filtered.map((app) => (
                    <button
                        key={app.id}
                        onClick={() => toggleApp(app.id)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-lg border transition-all cursor-pointer ${
                            selected.has(app.id)
                                ? 'bg-[#f67280]/15 border-[#f67280]/50 ring-1 ring-[#f67280]/30'
                                : 'bg-gray-900/50 border-gray-800 hover:border-gray-600'
                        }`}
                    >
                        <div className={`${selected.has(app.id) ? 'text-[#f67280]' : 'text-gray-400'}`}>{ICONS[app.icon]}</div>
                        <span className="text-sm font-medium">{app.name}</span>
                        <span className="text-xs text-gray-500">{app.category}</span>
                    </button>
                ))}
            </div>

            {/* Selected Summary */}
            {selected.size > 0 && (
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-800">
                    <h3 className="font-semibold mb-3">Selected Apps ({selected.size})</h3>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {selectedApps.map((app) => (
                            <span key={app.id} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f67280]/20 text-[#f67280] text-sm">
                                {app.name}
                                <button onClick={() => toggleApp(app.id)} className="ml-1 hover:text-white cursor-pointer">
                                    x
                                </button>
                            </span>
                        ))}
                    </div>
                    <a
                        href={`/blocker/schedule?apps=${selectedApps.map((a) => `${a.id}:${a.name}`).join(',')}`}
                        className="btn"
                    >
                        Set Schedule for Selected Apps
                    </a>
                </div>
            )}
        </div>
    );
}
