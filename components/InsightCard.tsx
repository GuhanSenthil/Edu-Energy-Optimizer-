
import React from 'react';
import type { InsightCardProps } from '../types';

const InsightCard: React.FC<InsightCardProps> = ({ title, content, icon }) => {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6 h-full transition-transform transform hover:scale-105 duration-300">
      <div className="flex items-center mb-4">
        <div className="p-2 rounded-lg bg-gray-700/50">
          {icon}
        </div>
        <h3 className="ml-4 text-xl font-semibold text-gray-100">{title}</h3>
      </div>
      <div className="text-gray-300 whitespace-pre-wrap">{content}</div>
    </div>
  );
};

export default InsightCard;