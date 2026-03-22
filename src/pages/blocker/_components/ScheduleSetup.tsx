import { useState, useEffect } from 'react';

const DAY_OPTIONS = [
    { value: 'everyday', label: 'Every Day' },
    { value: 'weekdays', label: 'Weekdays' },
    { value: 'weekends', label: 'Weekends' },
    { value: 'custom', label: 'Custom' }
];

const DAYS_OF_WEEK = [
    { value: 'mon', label: 'Mon' },
    { value: 'tue', label: 'Tue' },
    { value: 'wed', label: 'Wed' },
    { value: 'thu', label: 'Thu' },
    { value: 'fri', label: 'Fri' },
    { value: 'sat', label: 'Sat' },
    { value: 'sun', label: 'Sun' }
];

const PRESET_SCHEDULES = [
    { name: 'Night Blocker', startTime: '21:00', endTime: '07:00', description: 'Block from 9 PM to 7 AM' },
    { name: 'Work Hours', startTime: '09:00', endTime: '17:00', description: 'Block during work hours' },
    { name: 'Morning Focus', startTime: '06:00', endTime: '12:00', description: 'Block during morning' },
    { name: 'Evening Wind-down', startTime: '20:00', endTime: '23:00', description: 'Block in the evening' }
];

interface AppParam {
    id: string;
    name: string;
}

export default function ScheduleSetup() {
    const [apps, setApps] = useState<AppParam[]>([]);
    const [selectedApp, setSelectedApp] = useState('');
    const [startTime, setStartTime] = useState('21:00');
    const [endTime, setEndTime] = useState('07:00');
    const [dayMode, setDayMode] = useState('everyday');
    const [customDays, setCustomDays] = useState<Set<string>>(new Set());
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const appsParam = params.get('apps');
        if (appsParam) {
            const parsed = appsParam.split(',').map((a) => {
                const [id, name] = a.split(':');
                return { id, name };
            });
            setApps(parsed);
            if (parsed.length > 0) setSelectedApp(parsed[0].id);
        }
    }, []);

    const getDays = (): string[] => {
        switch (dayMode) {
            case 'everyday':
                return ['everyday'];
            case 'weekdays':
                return ['mon', 'tue', 'wed', 'thu', 'fri'];
            case 'weekends':
                return ['sat', 'sun'];
            case 'custom':
                return Array.from(customDays);
            default:
                return ['everyday'];
        }
    };

    const applyPreset = (preset: (typeof PRESET_SCHEDULES)[0]) => {
        setStartTime(preset.startTime);
        setEndTime(preset.endTime);
    };

    const saveSchedule = async () => {
        const targetApps = selectedApp === 'all' ? apps : apps.filter((a) => a.id === selectedApp);
        if (targetApps.length === 0) {
            setMessage('Please select an app first');
            return;
        }

        const days = getDays();
        if (dayMode === 'custom' && days.length === 0) {
            setMessage('Please select at least one day');
            return;
        }

        setSaving(true);
        setMessage('');

        try {
            for (const app of targetApps) {
                await fetch('/api/blocker', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'add-schedule',
                        appId: app.id,
                        appName: app.name,
                        startTime,
                        endTime,
                        days
                    })
                });
            }
            setMessage(`Schedule created for ${targetApps.map((a) => a.name).join(', ')}`);
            setTimeout(() => {
                window.location.href = '/blocker';
            }, 1500);
        } catch {
            setMessage('Failed to save schedule');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-8 max-w-xl">
            {/* App Selection */}
            {apps.length > 0 ? (
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">App to Block</label>
                    <select
                        value={selectedApp}
                        onChange={(e) => setSelectedApp(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white"
                    >
                        {apps.length > 1 && <option value="all">All selected apps ({apps.length})</option>}
                        {apps.map((app) => (
                            <option key={app.id} value={app.id}>
                                {app.name}
                            </option>
                        ))}
                    </select>
                </div>
            ) : (
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-800 text-center">
                    <p className="text-gray-400 mb-4">No apps selected. Choose apps to block first.</p>
                    <a href="/blocker/apps" className="btn">
                        Select Apps
                    </a>
                </div>
            )}

            {/* Preset Schedules */}
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-3">Quick Presets</label>
                <div className="grid grid-cols-2 gap-3">
                    {PRESET_SCHEDULES.map((preset) => (
                        <button
                            key={preset.name}
                            onClick={() => applyPreset(preset)}
                            className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                                startTime === preset.startTime && endTime === preset.endTime
                                    ? 'bg-[#f67280]/15 border-[#f67280]/50'
                                    : 'bg-gray-900/50 border-gray-800 hover:border-gray-600'
                            }`}
                        >
                            <div className="font-medium text-sm">{preset.name}</div>
                            <div className="text-xs text-gray-400 mt-1">{preset.description}</div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Time Selection */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Start Time</label>
                    <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">End Time</label>
                    <input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white"
                    />
                </div>
            </div>

            {/* Day Selection */}
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-3">Repeat</label>
                <div className="flex flex-wrap gap-2 mb-4">
                    {DAY_OPTIONS.map((opt) => (
                        <button
                            key={opt.value}
                            onClick={() => setDayMode(opt.value)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                                dayMode === opt.value ? 'bg-[#f67280] text-gray-900' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                {dayMode === 'custom' && (
                    <div className="flex flex-wrap gap-2">
                        {DAYS_OF_WEEK.map((day) => (
                            <button
                                key={day.value}
                                onClick={() => {
                                    setCustomDays((prev) => {
                                        const next = new Set(prev);
                                        if (next.has(day.value)) next.delete(day.value);
                                        else next.add(day.value);
                                        return next;
                                    });
                                }}
                                className={`w-12 h-12 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                                    customDays.has(day.value) ? 'bg-[#f67280] text-gray-900' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                                }`}
                            >
                                {day.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Summary */}
            <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-800">
                <div className="text-sm text-gray-400">Schedule Summary</div>
                <div className="mt-2 font-medium">
                    Block from <span className="text-[#f67280]">{startTime}</span> to <span className="text-[#f67280]">{endTime}</span>
                </div>
                <div className="text-sm text-gray-400 mt-1">
                    {dayMode === 'everyday' && 'Every day'}
                    {dayMode === 'weekdays' && 'Monday to Friday'}
                    {dayMode === 'weekends' && 'Saturday and Sunday'}
                    {dayMode === 'custom' && (customDays.size > 0 ? Array.from(customDays).join(', ') : 'No days selected')}
                </div>
            </div>

            {/* Message */}
            {message && <div className={`p-3 rounded-lg text-sm ${message.includes('Failed') ? 'bg-red-900/30 text-red-400' : 'bg-green-900/30 text-green-400'}`}>{message}</div>}

            {/* Save Button */}
            <div className="flex gap-4">
                <button onClick={saveSchedule} disabled={saving || apps.length === 0} className="btn">
                    {saving ? 'Saving...' : 'Create Schedule'}
                </button>
                <a href="/blocker" className="btn" style={{ background: '#374151' }}>
                    Cancel
                </a>
            </div>
        </div>
    );
}
