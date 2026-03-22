import { useState, useEffect } from 'react';
import type { Schedule, WeeklyStats } from '../../../types';

export default function Dashboard() {
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [stats, setStats] = useState<WeeklyStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch('/api/blocker').then((r) => r.json()),
            fetch('/api/blocker?action=stats').then((r) => r.json())
        ]).then(([data, statsData]) => {
            setSchedules(data.schedules || []);
            setStats(statsData);
            setLoading(false);
        });
    }, []);

    const activeSchedules = schedules.filter((s) => s.enabled);
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const currentDay = dayNames[now.getDay()];

    const currentlyBlocked = activeSchedules.filter((s) => {
        const matchesDay = s.days.includes('everyday') || s.days.includes(currentDay);
        if (!matchesDay) return false;
        if (s.startTime <= s.endTime) {
            return currentTime >= s.startTime && currentTime < s.endTime;
        }
        return currentTime >= s.startTime || currentTime < s.endTime;
    });

    if (loading) {
        return <div className="text-center py-12 text-gray-400">Loading dashboard...</div>;
    }

    return (
        <div className="space-y-8">
            {/* Status Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-800">
                    <div className="text-3xl font-bold text-[#f67280]">{activeSchedules.length}</div>
                    <div className="text-sm text-gray-400 mt-1">Active Schedules</div>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-800">
                    <div className="text-3xl font-bold text-[#f67280]">{currentlyBlocked.length}</div>
                    <div className="text-sm text-gray-400 mt-1">Currently Blocked</div>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-800">
                    <div className="text-3xl font-bold text-[#f67280]">{stats?.totalBlocks || 0}</div>
                    <div className="text-sm text-gray-400 mt-1">Blocks This Week</div>
                </div>
            </div>

            {/* Currently Blocked */}
            {currentlyBlocked.length > 0 && (
                <div>
                    <h2 className="text-xl font-bold mb-4">Currently Blocked</h2>
                    <div className="space-y-3">
                        {currentlyBlocked.map((s) => (
                            <div key={s.id} className="flex items-center gap-4 bg-red-900/20 border border-red-800/30 rounded-lg p-4">
                                <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center text-lg">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                        <path
                                            fillRule="evenodd"
                                            d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <div className="font-semibold">{s.appName}</div>
                                    <div className="text-sm text-gray-400">
                                        Blocked until {s.endTime}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Upcoming Schedules */}
            <div>
                <h2 className="text-xl font-bold mb-4">All Schedules</h2>
                {schedules.length === 0 ? (
                    <div className="text-center py-8 bg-gray-900/30 rounded-lg border border-gray-800">
                        <p className="text-gray-400 mb-4">No blocking schedules yet</p>
                        <a href="/blocker/schedule" className="btn">
                            Create Your First Schedule
                        </a>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {schedules.map((s) => (
                            <div key={s.id} className="flex items-center gap-4 bg-gray-900/50 rounded-lg p-4 border border-gray-800">
                                <div
                                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${s.enabled ? 'bg-[#f67280]/20' : 'bg-gray-700/30'}`}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className={`w-5 h-5 ${s.enabled ? 'text-[#f67280]' : 'text-gray-500'}`}
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </div>
                                <div className="flex-1">
                                    <div className="font-semibold">{s.appName}</div>
                                    <div className="text-sm text-gray-400">
                                        {s.startTime} - {s.endTime} | {s.days.includes('everyday') ? 'Every day' : s.days.join(', ')}
                                    </div>
                                </div>
                                <div className={`text-xs px-2 py-1 rounded ${s.enabled ? 'bg-green-900/30 text-green-400' : 'bg-gray-700/30 text-gray-500'}`}>
                                    {s.enabled ? 'Active' : 'Paused'}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-4">
                <a href="/blocker/apps" className="btn">
                    Select Apps
                </a>
                <a href="/blocker/schedule" className="btn">
                    New Schedule
                </a>
                <a href="/blocker/stats" className="btn">
                    View Stats
                </a>
            </div>
        </div>
    );
}
