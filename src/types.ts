export type BlobParameterProps = {
    seed: number;
    size: number;
    edges: number;
    growth: number;
    name: string;
    colors: string[];
};

export type BlobProps = {
    svgPath: string;
    parameters: BlobParameterProps;
};

// App Blocker Types
export type BlockedApp = {
    id: string;
    name: string;
    icon: string;
    category: string;
};

export type Schedule = {
    id: string;
    appId: string;
    appName: string;
    startTime: string; // HH:MM format
    endTime: string; // HH:MM format
    days: string[]; // ['mon', 'tue', ...] or ['everyday']
    enabled: boolean;
    createdAt: string;
};

export type BlockAttempt = {
    appId: string;
    appName: string;
    timestamp: string;
    scheduleId: string;
};

export type AppBlockerData = {
    blockedApps: BlockedApp[];
    schedules: Schedule[];
    blockAttempts: BlockAttempt[];
};

export type WeeklyStats = {
    totalBlocks: number;
    mostBlockedApp: string;
    blocksByDay: Record<string, number>;
    blocksByApp: Record<string, number>;
    focusScore: number;
};
