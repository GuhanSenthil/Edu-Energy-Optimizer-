import React from 'react';

interface SensorDisplayProps {
    label: string;
    value: string | number;
    unit?: string;
    icon: React.ReactNode;
    isProblematic?: boolean;
}

const SensorDisplay: React.FC<SensorDisplayProps> = ({ label, value, unit, icon, isProblematic = false }) => {
    const valueColor = isProblematic ? 'text-gray-500' : 'text-white';
    const displayValue = isProblematic ? '--' : value;
    const displayUnit = isProblematic ? null : unit; // Hide unit if data is problematic

    return (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex flex-col items-center justify-center space-y-2 h-full transition-transform transform hover:scale-105 duration-300">
            <div className="text-sky-400">{icon}</div>
            <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
            <p className={`text-2xl font-bold ${valueColor} transition-colors`}>
                {displayValue}
                {displayUnit && <span className="text-lg font-normal ml-1">{displayUnit}</span>}
            </p>
        </div>
    );
};

export default SensorDisplay;
