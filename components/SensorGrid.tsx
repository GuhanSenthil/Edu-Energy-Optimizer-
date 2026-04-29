import React from 'react';
import type { SensorData } from '../types';
import SensorDisplay from './SensorDisplay';

const iconClass = "h-8 w-8";

// Sourced from Heroicons (heroicons.com) and custom paths
const OccupancyIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>;
const TempIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.5 11.5a2.5 2.5 0 115 0V17a2.5 2.5 0 11-5 0V11.5z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5v2.25M15 4.5v2.25M6.75 6.75v2.25M17.25 6.75v2.25M9 19.5v-2.25m6 0v-2.25M6.75 17.25v-2.25m10.5 0v-2.25" /></svg>;
const HumidityIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 2.25c-5.178 0-9.375 4.197-9.375 9.375 0 4.17 2.723 7.715 6.444 8.948.23.056.468.084.706.084s.475-.028.706-.084c3.72-1.233 6.444-4.777 6.444-8.948C21.375 6.447 17.178 2.25 12 2.25zM12 17.25a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z" /></svg>;
const SunIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" /></svg>;
const BoltIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>;
const VoltageIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" stroke-opacity="0.6" /><text x="12" y="19" fontSize="10" fill="currentColor" text-anchor="middle" font-family="sans-serif" font-weight="bold">V</text></svg>;
const DoorIcon = <svg xmlns="http://www.w3.org/2000/svg" className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 21v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21m0 0h4.5V3.545M12.75 21h7.5V10.75M2.25 21h1.5m18 0h-18M2.25 9l4.5-1.636M18.75 3l-1.5.545m0 6.205l3 1m-3-1l-1.5.545m0 0l-3 1.091m0 0l-3 1.091m0 0l-3-1.091m9-5.455l3-1.091m-18 0l3 1.091m0 0l4.5 1.636M2.25 9.009l4.5-1.636" /></svg>;

// Helper function to convert occupancy number to a descriptive string
const getOccupancyString = (occupancy: number): string => {
    if (occupancy === 0) return 'None';
    if (occupancy === 1) return 'Low';
    if (occupancy === 2) return 'Medium';
    return 'High';
};

const SensorGrid: React.FC<{ sensors: SensorData }> = ({ sensors }) => {
    // In many environments, a reading of exactly 0 for temperature or humidity
    // indicates a sensor fault rather than an actual value.
    const isTempProblematic = sensors.temperature === 0;
    const isHumidityProblematic = sensors.humidity === 0;

    return (
        <div>
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-100 tracking-tight">Live Sensor Readings</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 md:gap-6 text-center">
                <SensorDisplay label="Occupancy" value={getOccupancyString(sensors.occupancy)} icon={OccupancyIcon} />
                <SensorDisplay label="Temperature" value={sensors.temperature.toFixed(1)} unit="°C" icon={TempIcon} isProblematic={isTempProblematic} />
                <SensorDisplay label="Humidity" value={sensors.humidity.toFixed(1)} unit="%" icon={HumidityIcon} isProblematic={isHumidityProblematic} />
                <SensorDisplay label="Light Level" value={sensors.lightLevel.toFixed(0)} unit="lx" icon={SunIcon} />
                <SensorDisplay label="Voltage" value={sensors.voltage.toFixed(1)} unit="V" icon={VoltageIcon} />
                <SensorDisplay label="Power" value={sensors.power.toFixed(1)} unit="W" icon={BoltIcon} />
                <SensorDisplay label="Door Status" value={sensors.doorStatus} icon={DoorIcon} />
            </div>
        </div>
    );
};

export default SensorGrid;
