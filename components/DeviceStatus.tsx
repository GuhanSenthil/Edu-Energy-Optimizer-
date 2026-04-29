import React from 'react';
import type { DeviceStatusProps, DeviceStatusDisplayProps, DeviceStates } from '../types';

// Icons for the controls, matching ControlPanel
const iconClass = "h-8 w-8";
const FanIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} viewBox="0 0 24 24" fill="currentColor"><path d="M12,2A10,10,0,1,0,22,12,10,10,0,0,0,12,2ZM10,16.5a1,1,0,0,1-2,0V13.8a1,1,0,0,1,2,0Zm2.5-1.79a1,1,0,0,1-1.73.99l-2.5-4.33a1,1,0,0,1,1.73-1l2.5,4.33a1,1,0,0,1,0,1ZM16.5,12a1,1,0,0,1,0,2H13.8a1,1,0,0,1,0-2Z"/></svg>;
const LightIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a9 9 0 0 0-9 9c0 4.25 3.32 7.8 7.5 8.75V22h3v-2.25C17.68 18.8 21 15.25 21 11a9 9 0 0 0-9-9zm-5 9a5 5 0 0 1 10 0z"></path></svg>;
const ACIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} viewBox="0 0 24 24" fill="currentColor"><path d="m21.442 11.23-6-3.465a1 1 0 0 0-1.01 0l-6 3.465a1 1 0 0 0-.504.869V18a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5.901a1 1 0 0 0-.504-.869zM12 17.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM10 12h4v-1h-4zm7-4.148 2 1.155v.993H5v-.993l2-1.155V7h10z"></path></svg>;
const ProjectorIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2v-3.5l4 4v-11l-4 4z"></path></svg>;

const deviceConfig: { [key in keyof DeviceStates]: { label: string, icon: React.ReactNode } } = {
    fan: { label: 'Fan', icon: FanIcon },
    lights: { label: 'Lights', icon: LightIcon },
    ac: { label: 'A/C', icon: ACIcon },
    projector: { label: 'Projector', icon: ProjectorIcon }
};

const DeviceStatusDisplay: React.FC<DeviceStatusDisplayProps> = ({ label, isOn, icon }) => {
    const statusText = isOn ? 'ON' : 'OFF';
    const statusColor = isOn ? 'bg-green-500' : 'bg-gray-500';
    const textColor = isOn ? 'text-green-300' : 'text-gray-400';

    return (
        <div className={`bg-gray-800 border border-gray-700 rounded-xl p-4 flex items-center justify-between transition-colors duration-300 ${textColor}`}>
            <div className="flex items-center space-x-4">
                {icon}
                <span className="font-semibold text-lg">{label}</span>
            </div>
            <div className="flex items-center space-x-2">
                <div className={`h-3 w-3 rounded-full ${statusColor}`}></div>
                <span className="font-bold text-sm uppercase tracking-wider">{statusText}</span>
            </div>
        </div>
    );
};

const DeviceStatus: React.FC<DeviceStatusProps> = ({ devices }) => {
    return (
        <div>
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-100 tracking-tight">Live Device Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                {(Object.keys(devices) as Array<keyof DeviceStates>).map(key => (
                    <DeviceStatusDisplay
                        key={key}
                        label={deviceConfig[key].label}
                        isOn={devices[key]}
                        icon={deviceConfig[key].icon}
                    />
                ))}
            </div>
        </div>
    );
};

export default DeviceStatus;
