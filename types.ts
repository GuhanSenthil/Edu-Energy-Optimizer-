import type React from 'react';

// Data structure coming directly from Firebase
export interface FirebaseSensorData {
    timestamp?: number;
    temperature: number;
    humidity: number;
    motion: boolean;
    distance: number;
    current: number;
    voltage: number;
    power: number;
    lightLevel: number;
    occupancy: number; // 0, 1, 2, 3...
    fansOn: boolean;
    acOn: boolean;
    projectorOn: boolean;
    lightsOn: boolean;
    doorOpen: boolean;
    insights: string; // Basic insight from device
}

// Processed sensor data for UI display
export interface SensorData {
    occupancy: number; // e.g., 'None', 'Low', 'Medium'
    temperature: number;
    humidity: number;
    lightLevel: number;
    voltage: number;
    power: number;
    doorStatus: string;
}

// AI-generated content
export interface Recommendations {
  immediate: string;
  efficiency: string;
  automation: string;
  cost: string;
  maintenance: string;
  upgrades: string;
  safety: string;
  environmental: string;
}

export interface EnergyInsights {
  weeklyReport: string;
  alerts: string;
  recommendations: Recommendations;
}

export interface InsightCardProps {
  title: string;
  content: React.ReactNode;
  icon: React.ReactNode;
}

export type ControlMode = 'Automatic' | 'Manual';

export interface DeviceStates {
    fan: boolean;
    lights: boolean;
    ac: boolean;
    projector: boolean;
}

export interface ControlPanelProps {
    mode: ControlMode;
    onModeChange: (mode: ControlMode) => void;
    devices: DeviceStates;
    onDeviceToggle: (device: keyof DeviceStates) => void;
}

export interface AutomationToggleProps {
    mode: ControlMode;
    onModeChange: (mode: ControlMode) => void;
}

export interface DeviceControlProps {
    label: string;
    icon: React.ReactNode;
    isOn: boolean;
    onToggle: () => void;
    disabled: boolean;
    isManual: boolean;
}

// FIX: Add missing type definitions for DeviceStatusProps and DeviceStatusDisplayProps.
export interface DeviceStatusProps {
    devices: DeviceStates;
}

export interface DeviceStatusDisplayProps {
    label: string;
    isOn: boolean;
    icon: React.ReactNode;
}

export type ToastType = 'success' | 'error';

export interface ToastProps {
  message: string;
  show: boolean;
  type: ToastType;
}

export interface PersonalizationInputProps {
    value: string;
    onChange: (value: string) => void;
    onGenerate: () => void;
    isLoading: boolean;
}