import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import InsightCard from './components/InsightCard';
import Loader from './components/Loader';
import SensorGrid from './components/SensorGrid';
import ControlPanel from './components/ControlPanel';
import EnergyCharts from './components/EnergyCharts';
import Toast from './components/Toast';
import PersonalizationInput from './components/PersonalizationInput';
import { generateEnergyInsights } from './services/geminiService';
import { listenToLatestSensorData, updateDeviceControl, fetchHistoricalSensorData } from './services/firebaseService';
import type { EnergyInsights, ControlMode, DeviceStates, SensorData, FirebaseSensorData, Recommendations, ToastType } from './types';

// SVGs for icons, defined as constants for reusability
const BarChartIcon = <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>;
const WarningIcon = <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
const LightbulbIcon = <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>;

// Configuration for displaying recommendation categories
const recommendationCategories: Array<{
    key: keyof Recommendations;
    title: string;
    className: string;
}> = [
    { key: 'safety', title: 'Safety Alerts', className: 'font-semibold text-orange-400' },
    { key: 'immediate', title: 'Immediate Savings', className: 'font-semibold text-gray-200' },
    { key: 'cost', title: 'Cost Savings', className: 'font-semibold text-gray-200' },
    { key: 'efficiency', title: 'Efficiency Tips', className: 'font-semibold text-gray-200' },
    { key: 'automation', title: 'Automation Ideas', className: 'font-semibold text-gray-200' },
    { key: 'maintenance', title: 'Maintenance Tips', className: 'font-semibold text-gray-200' },
    { key: 'upgrades', title: 'Upgrade Ideas', className: 'font-semibold text-gray-200' },
    { key: 'environmental', title: 'Environmental Impact', className: 'font-semibold text-teal-400' },
];

// Helper to format recommendations for display
const formatRecommendations = (recommendations: Recommendations): React.ReactNode => {
    const cleanText = (text: string | undefined) => (text || '').trim().toLowerCase();
    const isValid = (text: string | undefined) => text && cleanText(text) !== 'n/a' && cleanText(text) !== 'none' && cleanText(text) !== '';

    // Check if there are any valid recommendations at all. If not, show a general message.
    const hasAnyValidRecommendation = recommendationCategories.some(cat => isValid(recommendations[cat.key]));
    if (!hasAnyValidRecommendation) {
        return "No specific recommendations at this time. System is running efficiently.";
    }

    return (
        <div className="space-y-4">
            {recommendationCategories.map(({ key, title, className }) => {
                if (isValid(recommendations[key])) {
                    return (
                        <div key={key}>
                            <p className={className}>{title}:</p>
                            <p className="pl-2 text-gray-300">{recommendations[key]}</p>
                        </div>
                    );
                }
                return null;
            })}
        </div>
    );
};

const App: React.FC = () => {
    const [sensorData, setSensorData] = useState<SensorData | null>(null);
    const [latestRawData, setLatestRawData] = useState<FirebaseSensorData | null>(null);
    const [insights, setInsights] = useState<EnergyInsights | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [controlMode, setControlMode] = useState<ControlMode>('Automatic');
    const [deviceStates, setDeviceStates] = useState<DeviceStates>({ fan: false, lights: false, ac: false, projector: false });
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [toastType, setToastType] = useState<ToastType>('success');
    const [personalizationPrompt, setPersonalizationPrompt] = useState('');
    const [historicalData, setHistoricalData] = useState<FirebaseSensorData[]>([]);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    useEffect(() => {
        if (showToast) {
            const timer = setTimeout(() => setShowToast(false), 5000); // Increased duration for error messages
            return () => clearTimeout(timer);
        }
    }, [showToast]);

    useEffect(() => {
        const unsubscribe = listenToLatestSensorData(
            (data: FirebaseSensorData) => {
                const transformedData: SensorData = {
                    occupancy: data.occupancy,
                    temperature: data.temperature,
                    humidity: data.humidity,
                    lightLevel: data.lightLevel,
                    voltage: data.voltage,
                    power: data.power,
                    doorStatus: data.doorOpen ? 'Open' : 'Closed',
                };
                setSensorData(transformedData);
                setLatestRawData(data);
                setDeviceStates({
                    fan: data.fansOn,
                    lights: data.lightsOn,
                    ac: data.acOn,
                    projector: data.projectorOn,
                });
                setLastUpdated(new Date());
                setError(null);
            },
            (err) => {
                console.error("Firebase listener error:", err);
                setError(`Failed to connect to sensor data stream: ${err.message}. Please check your Firebase setup and network connection.`);
            }
        );

        fetchHistoricalSensorData(60).then(data => {
            setHistoricalData(data);
        }).catch(err => {
            console.error("Failed to fetch historical data:", err);
        });
        
        return () => unsubscribe();
    }, []);

    const handleGenerateInsights = useCallback(async () => {
        if (!latestRawData || historicalData.length < 10) {
            setToastMessage("Waiting for more sensor data before generating insights.");
            setToastType('error');
            setShowToast(true);
            return;
        }

        setIsGenerating(true);
        setError(null);
        try {
            const generatedInsights = await generateEnergyInsights(latestRawData, historicalData, personalizationPrompt);
            setInsights(generatedInsights);
        } catch (err) {
            console.error("Insight generation error:", err);
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(`AI Insight Generation Failed: ${errorMessage}`);
        } finally {
            setIsGenerating(false);
        }
    }, [latestRawData, historicalData, personalizationPrompt]);

    const handleModeChange = (newMode: ControlMode) => {
        setControlMode(newMode);
        setToastMessage(`Switched to ${newMode} mode.`);
        setToastType('success');
        setShowToast(true);
    };

    const handleDeviceToggle = async (device: keyof DeviceStates) => {
        if (controlMode !== 'Manual') return;

        const originalDeviceStates = { ...deviceStates };
        const newDeviceStates = { ...deviceStates, [device]: !deviceStates[device] };
        setDeviceStates(newDeviceStates); // Optimistic UI update

        try {
            await updateDeviceControl(device, newDeviceStates[device]);
            setToastMessage(`Successfully turned ${device} ${newDeviceStates[device] ? 'ON' : 'OFF'}.`);
            setToastType('success');
            setShowToast(true);
        } catch (error) {
            console.error(`Error updating ${device} state:`, error);
            setDeviceStates(originalDeviceStates); // Revert UI on failure
            
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            setToastMessage(`Failed to update ${device}. Reason: ${errorMessage}. Please check device connection and Firebase rules.`);
            setToastType('error');
            setShowToast(true);
        }
    };

    const powerHistoryData = {
        labels: historicalData.slice(-15).map((_, i) => `${15 - i}s ago`),
        datasets: [{
            label: 'Power (W)',
            data: historicalData.slice(-15).map(d => d.power),
            backgroundColor: 'rgba(52, 211, 153, 0.6)',
            borderColor: 'rgba(52, 211, 153, 1)',
            borderWidth: 1,
            borderRadius: 4,
        }],
    };

    const activeTimeData = {
        labels: ['Fan', 'Lights', 'A/C', 'Projector'],
        datasets: [{
            data: [
                historicalData.filter(d => d.fansOn).length,
                historicalData.filter(d => d.lightsOn).length,
                historicalData.filter(d => d.acOn).length,
                historicalData.filter(d => d.projectorOn).length,
            ],
            backgroundColor: ['#38bdf8', '#facc15', '#60a5fa', '#a78bfa'],
            borderColor: '#1f2937',
            borderWidth: 3,
        }]
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans p-4 sm:p-6 lg:p-8">
            <Toast message={toastMessage} show={showToast} type={toastType} />
            <div className="max-w-7xl mx-auto">
                <Header lastUpdated={lastUpdated} />
                {error && <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-6 shadow-lg">{error}</div>}
                
                <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-3">
                        {sensorData ? <SensorGrid sensors={sensorData} /> : <div className="text-center p-8 bg-gray-800 rounded-lg">Waiting for sensor data...</div>}
                    </div>

                    <div className="lg:col-span-2 space-y-8">
                        <ControlPanel
                            mode={controlMode}
                            onModeChange={handleModeChange}
                            devices={deviceStates}
                            onDeviceToggle={handleDeviceToggle}
                        />
                        <EnergyCharts powerHistoryData={powerHistoryData} distributionData={activeTimeData} />
                    </div>

                    <div className="lg:col-span-1 space-y-8">
                        <PersonalizationInput 
                            value={personalizationPrompt} 
                            onChange={setPersonalizationPrompt} 
                            onGenerate={handleGenerateInsights}
                            isLoading={isGenerating}
                        />
                    </div>
                    
                    <div className="lg:col-span-3 mt-8">
                        <h2 className="text-3xl font-bold mb-6 text-gray-100 tracking-tight">AI Insights</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {isGenerating ? (
                                <div className="md:col-span-3"><Loader /></div>
                            ) : insights ? (
                                <>
                                    <InsightCard title="Weekly Report" content={insights.weeklyReport} icon={BarChartIcon} />
                                    <InsightCard title="Anomaly Alerts" content={insights.alerts} icon={WarningIcon} />
                                    <div className="md:col-span-3 lg:col-span-1">
                                      <InsightCard title="AI Recommendations" content={formatRecommendations(insights.recommendations)} icon={LightbulbIcon} />
                                    </div>
                                </>
                            ) : (
                                <div className="md:col-span-3 bg-gray-800 p-6 rounded-lg text-center text-gray-400">
                                    Click "Generate Insights" to get your personalized energy report.
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default App;