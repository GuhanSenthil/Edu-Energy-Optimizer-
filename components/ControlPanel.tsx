import React from 'react';
import type { ControlPanelProps } from '../types';
import AutomationToggle from './AutomationToggle';
import DeviceControl from './DeviceControl';

// Icons for the controls
const iconClass = "h-8 w-8";
const FanIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} viewBox="0 0 24 24" fill="currentColor"><path d="M12,2A10,10,0,1,0,22,12,10,10,0,0,0,12,2ZM10,16.5a1,1,0,0,1-2,0V13.8a1,1,0,0,1,2,0Zm2.5-1.79a1,1,0,0,1-1.73.99l-2.5-4.33a1,1,0,0,1,1.73-1l2.5,4.33a1,1,0,0,1,0,1ZM16.5,12a1,1,0,0,1,0,2H13.8a1,1,0,0,1,0-2Z"/></svg>;
const LightIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a9 9 0 0 0-9 9c0 4.25 3.32 7.8 7.5 8.75V22h3v-2.25C17.68 18.8 21 15.25 21 11a9 9 0 0 0-9-9zm-5 9a5 5 0 0 1 10 0z"></path></svg>;
const ACIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} viewBox="0 0 24 24" fill="currentColor"><path d="m21.442 11.23-6-3.465a1 1 0 0 0-1.01 0l-6 3.465a1 1 0 0 0-.504.869V18a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5.901a1 1 0 0 0-.504-.869zM12 17.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM10 12h4v-1h-4zm7-4.148 2 1.155v.993H5v-.993l2-1.155V7h10z"></path></svg>;
const ProjectorIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2v-3.5l4 4v-11l-4 4z"></path></svg>;

const ControlPanel: React.FC<ControlPanelProps> = ({ mode, onModeChange, devices, onDeviceToggle }) => {
    const isManualMode = mode === 'Manual';

    return (
        <div>
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-100 tracking-tight">System Control</h2>
                <p className="text-gray-400 mt-2">Switch to 'Manual' to override AI suggestions.</p>
                <div className="mt-4 flex justify-center">
                    <AutomationToggle mode={mode} onModeChange={onModeChange} />
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                <DeviceControl 
                    label="Fan"
                    icon={FanIcon}
                    isOn={devices.fan}
                    onToggle={() => onDeviceToggle('fan')}
                    disabled={!isManualMode}
                    isManual={isManualMode}
                />
                <DeviceControl 
                    label="Lights"
                    icon={LightIcon}
                    isOn={devices.lights}
                    onToggle={() => onDeviceToggle('lights')}
                    disabled={!isManualMode}
                    isManual={isManualMode}
                />
                <DeviceControl 
                    label="A/C"
                    icon={ACIcon}
                    isOn={devices.ac}
                    onToggle={() => onDeviceToggle('ac')}
                    disabled={!isManualMode}
                    isManual={isManualMode}
                />
                <DeviceControl 
                    label="Projector"
                    icon={ProjectorIcon}
                    isOn={devices.projector}
                    onToggle={() => onDeviceToggle('projector')}
                    disabled={!isManualMode}
                    isManual={isManualMode}
                />
            </div>
        </div>
    );
};

export default ControlPanel;