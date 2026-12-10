// Rail and breadcrumbs for this instance, for server components.
import 'server-only';
import { buildRail, buildCrumbs } from './rail.mjs';
import { systems } from './brand';

export interface RailItem { href: string; label: string; icon: string; match?: string }
export interface RailGroup { id: string; label: string; items: RailItem[] }
export interface Crumb { prefix: string; crumb: string[] }

export const rail = buildRail() as RailGroup[];
export const crumbs = buildCrumbs(systems.name) as Crumb[];
