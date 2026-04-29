import React from 'react';
import type { ToastProps } from '../types';

const Toast: React.FC<ToastProps> = ({ message, show, type }) => {
    const baseClasses = "fixed top-5 right-5 z-50 px-6 py-3 rounded-lg shadow-2xl text-white font-semibold transition-all duration-300 ease-in-out max-w-sm";
    
    // Conditional styling based on type
    const bgClasses = type === 'success' 
        ? "bg-green-600 border border-green-500" 
        : "bg-red-600 border border-red-500";
    
    const showClasses = "opacity-100 translate-y-0";
    const hideClasses = "opacity-0 -translate-y-5 pointer-events-none";

    return (
        <div className={`${baseClasses} ${bgClasses} ${show ? showClasses : hideClasses}`} role="alert" aria-live="assertive">
            {message}
        </div>
    );
};

export default Toast;