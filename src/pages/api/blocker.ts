import type { APIRoute } from 'astro';
import { getStore } from '@netlify/blobs';
import type { AppBlockerData, Schedule, BlockAttempt } from '../../types';

export const prerender = false;

const STORE_KEY = 'app-blocker-data';

async function getData(): Promise<AppBlockerData> {
    const store = getStore({ name: 'app-blocker', consistency: 'strong' });
    try {
        const data = await store.get(STORE_KEY, { type: 'json' });
        return (data as AppBlockerData) || { blockedApps: [], schedules: [], blockAttempts: [] };
    } catch {
        return { blockedApps: [], schedules: [], blockAttempts: [] };
    }
}

async function saveData(data: AppBlockerData): Promise<void> {
    const store = getStore('app-blocker');
    await store.setJSON(STORE_KEY, data);
}

export const GET: APIRoute = async ({ url }) => {
    const action = url.searchParams.get('action');

    try {
        const data = await getData();

        if (action === 'check-block') {
            const appId = url.searchParams.get('appId');
            if (!appId) {
                return new Response(JSON.stringify({ error: 'appId required' }), { status: 400 });
            }
            const now = new Date();
            const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
            const currentDay = dayNames[now.getDay()];

            const activeSchedule = data.schedules.find((s) => {
                if (!s.enabled || s.appId !== appId) return false;
                const matchesDay = s.days.includes('everyday') || s.days.includes(currentDay);
                if (!matchesDay) return false;

                if (s.startTime <= s.endTime) {
                    return currentTime >= s.startTime && currentTime < s.endTime;
                } else {
                    return currentTime >= s.startTime || currentTime < s.endTime;
                }
            });

            if (activeSchedule) {
                const attempt: BlockAttempt = {
                    appId,
                    appName: activeSchedule.appName,
                    timestamp: now.toISOString(),
                    scheduleId: activeSchedule.id
                };
                data.blockAttempts.push(attempt);
                await saveData(data);
                return new Response(JSON.stringify({ blocked: true, until: activeSchedule.endTime, schedule: activeSchedule }));
            }
            return new Response(JSON.stringify({ blocked: false }));
        }

        if (action === 'stats') {
            const now = new Date();
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            const recentAttempts = data.blockAttempts.filter((a) => new Date(a.timestamp) >= weekAgo);

            const blocksByApp: Record<string, number> = {};
            const blocksByDay: Record<string, number> = {};
            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

            for (const attempt of recentAttempts) {
                blocksByApp[attempt.appName] = (blocksByApp[attempt.appName] || 0) + 1;
                const day = dayNames[new Date(attempt.timestamp).getDay()];
                blocksByDay[day] = (blocksByDay[day] || 0) + 1;
            }

            const mostBlockedApp = Object.entries(blocksByApp).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';
            const focusScore = Math.min(100, Math.round((recentAttempts.length / Math.max(data.schedules.length, 1)) * 10));

            return new Response(
                JSON.stringify({
                    totalBlocks: recentAttempts.length,
                    mostBlockedApp,
                    blocksByDay,
                    blocksByApp,
                    focusScore
                })
            );
        }

        return new Response(JSON.stringify(data));
    } catch (e) {
        console.error(e);
        return new Response(JSON.stringify({ error: 'Failed to fetch data' }), { status: 500 });
    }
};

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { action } = body;
        const data = await getData();

        if (action === 'add-schedule') {
            const schedule: Schedule = {
                id: `schedule-${Date.now()}`,
                appId: body.appId,
                appName: body.appName,
                startTime: body.startTime,
                endTime: body.endTime,
                days: body.days,
                enabled: true,
                createdAt: new Date().toISOString()
            };
            data.schedules.push(schedule);
            await saveData(data);
            return new Response(JSON.stringify({ message: 'Schedule added', schedule }));
        }

        if (action === 'toggle-schedule') {
            const schedule = data.schedules.find((s) => s.id === body.scheduleId);
            if (schedule) {
                schedule.enabled = !schedule.enabled;
                await saveData(data);
                return new Response(JSON.stringify({ message: 'Schedule toggled', schedule }));
            }
            return new Response(JSON.stringify({ error: 'Schedule not found' }), { status: 404 });
        }

        if (action === 'delete-schedule') {
            data.schedules = data.schedules.filter((s) => s.id !== body.scheduleId);
            await saveData(data);
            return new Response(JSON.stringify({ message: 'Schedule deleted' }));
        }

        if (action === 'log-attempt') {
            const attempt: BlockAttempt = {
                appId: body.appId,
                appName: body.appName,
                timestamp: new Date().toISOString(),
                scheduleId: body.scheduleId
            };
            data.blockAttempts.push(attempt);
            await saveData(data);
            return new Response(JSON.stringify({ message: 'Attempt logged' }));
        }

        return new Response(JSON.stringify({ error: 'Unknown action' }), { status: 400 });
    } catch (e) {
        console.error(e);
        return new Response(JSON.stringify({ error: 'Failed to process request' }), { status: 500 });
    }
};
