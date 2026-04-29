import React from 'react';
import type { AutomationToggleProps } from '../types';

const AutomationToggle: React.FC<AutomationToggleProps> = ({ mode, onModeChange }) => {
    const baseClasses = "flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800";
    const activeClasses = "bg-green-500 text-white shadow";
    const inactiveClasses = "bg-gray-700 text-gray-300 hover:bg-gray-600";

    return (
        <div className="bg-gray-800 rounded-xl p-1 flex space-x-1 w-full max-w-xs mx-auto">
            <button
                onClick={() => onModeChange('Automatic')}
                className={`${baseClasses} ${mode === 'Automatic' ? activeClasses : inactiveClasses}`}
                aria-pressed={mode === 'Automatic'}
            >
                Automatic
            </button>
            <button
                onClick={() => onModeChange('Manual')}
                className={`${baseClasses} ${mode === 'Manual' ? activeClasses : inactiveClasses}`}
                aria-pressed={mode === 'Manual'}
            >
                Manual
            </button>
        </div>
    );
};

export default AutomationToggle;
