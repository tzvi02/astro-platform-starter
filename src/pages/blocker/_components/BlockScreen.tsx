import { useState, useEffect, useCallback } from 'react';

interface Props {
    appName: string;
    blockedUntil: string;
}

export default function BlockScreen({ appName, blockedUntil }: Props) {
    const [unlocking, setUnlocking] = useState(false);
    const [countdown, setCountdown] = useState(60);
    const [unlocked, setUnlocked] = useState(false);

    const tick = useCallback(() => {
        setCountdown((prev) => {
            if (prev <= 1) {
                setUnlocked(true);
                setUnlocking(false);
                return 0;
            }
            return prev - 1;
        });
    }, []);

    useEffect(() => {
        if (!unlocking) return;
        const interval = setInterval(tick, 1000);
        return () => clearInterval(interval);
    }, [unlocking, tick]);

    const startUnlock = () => {
        setUnlocking(true);
        setCountdown(60);
    };

    const cancelUnlock = () => {
        setUnlocking(false);
        setCountdown(60);
    };

    if (unlocked) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                        <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                        />
                    </svg>
                </div>
                <h2 className="text-2xl font-bold mb-2">Emergency Unlock Active</h2>
                <p className="text-gray-400 mb-6">{appName} is temporarily accessible</p>
                <button onClick={() => setUnlocked(false)} className="btn">
                    Re-enable Block
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            {/* Lock Icon */}
            <div className="w-24 h-24 rounded-full bg-red-500/20 flex items-center justify-center mb-8 animate-pulse">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
            </div>

            {/* Block Message */}
            <h1 className="text-3xl font-bold mb-4">App Blocked</h1>
            <p className="text-xl text-gray-300 mb-2">
                <span className="text-[#f67280] font-semibold">{appName}</span> is currently blocked
            </p>
            <p className="text-lg text-gray-400 mb-8">
                Available again at <span className="text-white font-semibold">{blockedUntil}</span>
            </p>

            {/* Emergency Unlock */}
            {!unlocking ? (
                <button onClick={startUnlock} className="px-6 py-3 rounded-lg bg-gray-800 text-gray-400 hover:bg-gray-700 transition-colors text-sm cursor-pointer">
                    Emergency Unlock (60s wait)
                </button>
            ) : (
                <div className="space-y-4">
                    <div className="relative w-32 h-32 mx-auto">
                        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                            <circle cx="60" cy="60" r="54" fill="none" stroke="#374151" strokeWidth="8" />
                            <circle
                                cx="60"
                                cy="60"
                                r="54"
                                fill="none"
                                stroke="#f67280"
                                strokeWidth="8"
                                strokeLinecap="round"
                                strokeDasharray={`${2 * Math.PI * 54}`}
                                strokeDashoffset={`${2 * Math.PI * 54 * (countdown / 60)}`}
                                className="transition-all duration-1000 ease-linear"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold">{countdown}s</div>
                    </div>
                    <p className="text-sm text-gray-400">Stay strong! Consider if you really need to unlock.</p>
                    <button onClick={cancelUnlock} className="px-4 py-2 rounded-lg bg-gray-800 text-gray-400 hover:bg-gray-700 transition-colors text-sm cursor-pointer">
                        Cancel Unlock
                    </button>
                </div>
            )}

            {/* Motivational Quote */}
            <div className="mt-12 p-6 bg-gray-900/30 rounded-lg border border-gray-800 max-w-md">
                <p className="text-gray-400 italic">"The secret of getting ahead is getting started. Stay focused on what matters."</p>
            </div>
        </div>
    );
}
