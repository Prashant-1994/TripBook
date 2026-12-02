import type { DataSource } from './DataSource';
import { demoSource } from './demoSource';
import { supabaseSource } from './supabaseSource';

const choice = (import.meta.env.VITE_DATA_SOURCE as string | undefined) ?? 'demo';

export const data: DataSource = choice === 'supabase' ? supabaseSource : demoSource;
export type { DataSource } from './DataSource';
export * from './types';
