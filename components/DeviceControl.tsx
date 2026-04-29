import React from 'react';
import type { DeviceControlProps } from '../types';

const DeviceControl: React.FC<DeviceControlProps> = ({ label, icon, isOn, onToggle, disabled, isManual }) => {
    const baseClasses = "relative w-full h-32 p-4 flex flex-col items-center justify-center space-y-2 rounded-xl border-2 transition-all duration-300 transform focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900";
    
    const onClasses = "bg-green-500/20 border-green-500 text-green-300 shadow-lg shadow-green-500/10";
    const offClasses = "bg-gray-800 border-gray-700 text-gray-400";
    
    const disabledClasses = "bg-gray-800/50 border-gray-700 text-gray-500 cursor-not-allowed opacity-60";
    const enabledHoverClasses = "hover:scale-105";

    const getDynamicClasses = () => {
        if (disabled) {
            return disabledClasses;
        }
        let classes = isOn ? onClasses : offClasses;
        classes += ` ${enabledHoverClasses}`;
        return classes;
    }

    return (
        <button
            onClick={onToggle}
            disabled={disabled}
            className={`${baseClasses} ${getDynamicClasses()}`}
            aria-pressed={isOn}
            aria-label={`Toggle ${label}`}
        >
            {isManual && (
                <span className="absolute top-2 left-2 text-xs font-bold bg-blue-500 text-white px-2 py-0.5 rounded-full">
                    Manual
                </span>
            )}
            <div className="absolute top-3 right-3 h-3 w-3 rounded-full transition-colors" style={{ backgroundColor: disabled ? '#4b5563' : (isOn ? '#22c55e' : '#6b7280') }}></div>
            {icon}
            <span className="font-semibold text-sm uppercase tracking-wider">{label}</span>
        </button>
    );
};

export default DeviceControl;