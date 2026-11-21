/**
 * @file dataConfig.js
 * Central configuration for data persistence mode.
 * 
 * Switch between 'mock' (local browser localStorage with seed data)
 * and 'supabase' (future production Postgres backend) using VITE_DATA_MODE.
 */

export const DATA_MODE = (import.meta.env.VITE_DATA_MODE || 'mock').toLowerCase();

export const IS_MOCK_MODE = DATA_MODE === 'mock';
export const IS_SUPABASE_MODE = DATA_MODE === 'supabase';

// Helper to assert whether the environment is currently running in local demo mode
export const IS_DEMO_ENVIRONMENT = true;
