import { useState, useEffect } from 'react';
import type { WeeklyStats } from '../../../types';

export default function Statistics() {
    const [stats, setStats] = useState<WeeklyStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/blocker?action=stats')
            .then((r) => r.json())
            .then((data) => {
                setStats(data);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return <div className="text-center py-12 text-gray-400">Loading statistics...</div>;
    }

    if (!stats) {
        return <div className="text-center py-12 text-gray-400">No statistics available</div>;
    }

    const maxBlocks = Math.max(...Object.values(stats.blocksByDay || {}), 1);
    const maxAppBlocks = Math.max(...Object.values(stats.blocksByApp || {}), 1);
    const allDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    return (
        <div className="space-y-8">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-800 text-center">
                    <div className="text-4xl font-bold text-[#f67280]">{stats.totalBlocks}</div>
                    <div className="text-sm text-gray-400 mt-2">Total Blocks This Week</div>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-800 text-center">
                    <div className="text-4xl font-bold text-[#f67280]">{stats.focusScore}</div>
                    <div className="text-sm text-gray-400 mt-2">Focus Score</div>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-800 text-center">
                    <div className="text-lg font-bold text-[#f67280] mt-2">{stats.mostBlockedApp}</div>
                    <div className="text-sm text-gray-400 mt-2">Most Blocked App</div>
                </div>
            </div>

            {/* Focus Score Visualization */}
            <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-800">
                <h3 className="font-semibold mb-4">Weekly Focus Score</h3>
                <div className="relative w-full h-4 bg-gray-800 rounded-full overflow-hidden">
                    <div
                        className="absolute left-0 top-0 h-full rounded-full transition-all duration-1000"
                        style={{
                            width: `${stats.focusScore}%`,
                            background: `linear-gradient(to right, #f67280, ${stats.focusScore > 70 ? '#4ade80' : stats.focusScore > 40 ? '#fbbf24' : '#ef4444'})`
                        }}
                    />
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>0</span>
                    <span>
                        {stats.focusScore > 70 ? 'Great focus!' : stats.focusScore > 40 ? 'Getting there!' : 'Keep trying!'}
                    </span>
                    <span>100</span>
                </div>
            </div>

            {/* Blocks by Day */}
            <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-800">
                <h3 className="font-semibold mb-4">Blocks by Day</h3>
                <div className="flex items-end gap-2 h-40">
                    {allDays.map((day) => {
                        const count = stats.blocksByDay?.[day] || 0;
                        const height = maxBlocks > 0 ? (count / maxBlocks) * 100 : 0;
                        return (
                            <div key={day} className="flex-1 flex flex-col items-center gap-1">
                                <span className="text-xs text-gray-400">{count}</span>
                                <div className="w-full rounded-t" style={{ height: `${Math.max(height, 4)}%`, background: '#f67280', opacity: count > 0 ? 1 : 0.2 }} />
                                <span className="text-xs text-gray-500">{day}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Blocks by App */}
            <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-800">
                <h3 className="font-semibold mb-4">Blocks by App</h3>
                {Object.keys(stats.blocksByApp || {}).length === 0 ? (
                    <p className="text-gray-500 text-sm">No block data yet. Start blocking apps to see stats here.</p>
                ) : (
                    <div className="space-y-3">
                        {Object.entries(stats.blocksByApp)
                            .sort((a, b) => b[1] - a[1])
                            .map(([app, count]) => (
                                <div key={app}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>{app}</span>
                                        <span className="text-gray-400">{count} blocks</span>
                                    </div>
                                    <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                                        <div className="h-full rounded-full bg-[#f67280]" style={{ width: `${(count / maxAppBlocks) * 100}%` }} />
                                    </div>
                                </div>
                            ))}
                    </div>
                )}
            </div>

            {/* AI Suggestions */}
            <div className="bg-gray-900/50 rounded-lg p-6 border border-[#f67280]/30">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-[#f67280]" viewBox="0 0 20 20" fill="currentColor">
                        <path
                            fillRule="evenodd"
                            d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                            clipRule="evenodd"
                        />
                    </svg>
                    Smart Suggestions
                </h3>
                <ul className="space-y-2 text-sm text-gray-300">
                    {stats.totalBlocks === 0 ? (
                        <>
                            <li>Create your first blocking schedule to get started</li>
                            <li>Consider blocking social media during work hours (9 AM - 5 PM)</li>
                            <li>A nighttime block (9 PM - 7 AM) can improve sleep quality</li>
                        </>
                    ) : (
                        <>
                            {stats.mostBlockedApp !== 'None' && (
                                <li>
                                    You tried to open <strong className="text-[#f67280]">{stats.mostBlockedApp}</strong> the most. Consider extending its block time.
                                </li>
                            )}
                            {stats.focusScore < 50 && <li>Your focus score is low. Try enabling Focus Mode during work hours.</li>}
                            {stats.focusScore > 70 && <li>Great job staying focused! Keep up the good work.</li>}
                            <li>Try different schedules for weekdays vs weekends for better balance.</li>
                        </>
                    )}
                </ul>
            </div>
        </div>
    );
}
