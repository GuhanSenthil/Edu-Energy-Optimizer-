import React, { useState, useEffect } from 'react';

const formatTimeAgo = (date: Date | null): string => {
    if (!date) return 'connecting...';

    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 5) return 'just now';
    if (seconds < 60) return `${seconds} seconds ago`;

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
};

const Header: React.FC<{ lastUpdated: Date | null }> = ({ lastUpdated }) => {
    const [timeAgo, setTimeAgo] = useState(() => formatTimeAgo(lastUpdated));

    useEffect(() => {
        // Update the time ago string every 5 seconds
        const interval = setInterval(() => {
            setTimeAgo(formatTimeAgo(lastUpdated));
        }, 5000);

        // Set immediately when lastUpdated changes
        setTimeAgo(formatTimeAgo(lastUpdated));

        return () => clearInterval(interval);
    }, [lastUpdated]);

    return (
        <header className="flex flex-wrap items-center justify-between mb-8 gap-4">
            <div className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
                <h1 className="text-3xl font-bold text-gray-100 ml-3 tracking-tight">Energy Usage Overview</h1>
            </div>
            <div className="text-sm text-gray-400 bg-gray-800 px-3 py-1.5 rounded-lg">
                Last updated: <span className="font-semibold text-gray-200">{timeAgo}</span>
            </div>
        </header>
    );
};

export default Header;
