import React from 'react';
import type { PersonalizationInputProps } from '../types';

const PersonalizationInput: React.FC<PersonalizationInputProps> = ({ value, onChange, onGenerate, isLoading }) => {
    return (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
            <label htmlFor="ai-prompt" className="block text-xl font-semibold text-gray-100 mb-3">
                AI Personalization
            </label>
            <p className="text-gray-400 mb-4 text-sm">
                Enter keywords to focus the AI's recommendations (e.g., "maximize cost savings", "improve student comfort").
            </p>
            <input
                id="ai-prompt"
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Enter focus keywords here..."
                className="w-full bg-gray-900 border-2 border-gray-600 rounded-lg px-4 py-3 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                aria-label="AI personalization input"
                disabled={isLoading}
            />
            <button
                onClick={onGenerate}
                disabled={isLoading}
                className="mt-4 w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-green-500"
            >
                {isLoading ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Generating...
                    </>
                ) : (
                    'Generate Insights'
                )}
            </button>
        </div>
    );
};

export default PersonalizationInput;