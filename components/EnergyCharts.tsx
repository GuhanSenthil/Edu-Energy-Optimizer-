import React from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

// Define props for the component
interface EnergyChartsProps {
    powerHistoryData: any;
    distributionData: any;
}

const EnergyCharts: React.FC<EnergyChartsProps> = ({ powerHistoryData, distributionData }) => {
    // Common chart options for dark mode and styling
    // By removing the broad `ChartOptions` type, we let TypeScript infer a more specific
    // object shape which doesn't include `scales`, fixing the type error for Doughnut charts.
    const commonOptions = {
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#9ca3af', // gray-400
                    font: {
                        size: 14,
                        family: 'sans-serif'
                    },
                },
            },
            tooltip: {
                backgroundColor: '#1f2937', // gray-800
                titleColor: '#f9fafb', // gray-50
                bodyColor: '#d1d5db', // gray-300
                borderColor: '#4b5563', // gray-600
                borderWidth: 1,
                padding: 10,
                cornerRadius: 4,
                titleFont: { weight: 'bold' as const, size: 14, family: 'sans-serif' },
                bodyFont: { size: 12, family: 'sans-serif' },
            },
        },
    };
    
    const barChartOptions: ChartOptions<'bar'> = {
        ...commonOptions,
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    color: '#9ca3af',
                },
                grid: {
                    color: '#374151', // gray-700
                },
                 title: {
                    display: true,
                    text: 'Watts (W)',
                    color: '#9ca3af',
                    font: {
                        size: 14,
                        family: 'sans-serif'
                    }
                }
            },
            x: {
                ticks: {
                    color: '#9ca3af',
                },
                grid: {
                    display: false,
                },
            },
        },
        plugins: {
            ...commonOptions.plugins,
            legend: {
                position: 'top',
                align: 'end',
                labels: { ...commonOptions.plugins?.legend?.labels },
            }
        }
    };
    
    const doughnutChartOptions: ChartOptions<'doughnut'> = {
       ...commonOptions,
       cutout: '70%',
       plugins: {
           ...commonOptions.plugins,
           legend: {
               position: 'right',
               labels: {
                   ...commonOptions.plugins?.legend?.labels,
                   boxWidth: 20,
               }
           }
       }
    };

    return (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl shadow-lg p-6 md:p-8 space-y-10">
            <div>
                <h3 className="text-2xl font-semibold text-gray-200 mb-6">Recent Power Usage (W)</h3>
                <div className="relative h-96">
                    <Bar options={barChartOptions} data={powerHistoryData} />
                </div>
            </div>

            <div>
                <h3 className="text-2xl font-semibold text-gray-200 mb-6">Device Active Time Distribution (%)</h3>
                <div className="relative h-80 md:h-96 w-full max-w-md mx-auto">
                     <Doughnut options={doughnutChartOptions} data={distributionData} />
                </div>
            </div>
        </div>
    );
}

export default EnergyCharts;