/**
 * Pure, side-effect-free helpers for working with job postings.
 *
 * These operate on plain `Job[]` arrays (already loaded from the content
 * collection by the calling page) so they can be unit tested without the Astro
 * content runtime or a database.
 */
import type { Job } from '../types/job';

/** Return jobs sorted by posted date, newest first (does not mutate input). */
export function sortByNewest(jobs: Job[]): Job[] {
    return [...jobs].sort(
        (a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime(),
    );
}

/** Return unique department values in alphabetical order. */
export function getDepartments(jobs: Job[]): string[] {
    return [...new Set(jobs.map((job) => job.department))].sort((a, b) =>
        a.localeCompare(b),
    );
}

/** Return unique location values in alphabetical order. */
export function getLocations(jobs: Job[]): string[] {
    return [...new Set(jobs.map((job) => job.location))].sort((a, b) =>
        a.localeCompare(b),
    );
}

/** Filter jobs by department. An empty value disables this filter. */
export function filterJobsByDepartment(jobs: Job[], department: string = ''): Job[] {
    if (!department) {
        return [...jobs];
    }
    return jobs.filter((job) => job.department === department);
}

/** Filter jobs by location. An empty value disables this filter. */
export function filterJobsByLocation(jobs: Job[], location: string = ''): Job[] {
    if (!location) {
        return [...jobs];
    }
    return jobs.filter((job) => job.location === location);
}

/**
 * Filter jobs by department and location together.
 * Empty values disable their respective filters.
 */
export function filterJobs(
    jobs: Job[],
    department: string = '',
    location: string = '',
): Job[] {
    return jobs.filter(
        (job) =>
            (!department || job.department === department) &&
            (!location || job.location === location),
    );
}

/**
 * Format an ISO-8601 date as a human-readable posted date,
 * e.g. "January 5, 2027". Falls back to the raw value if unparseable.
 */
export function formatPostedDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    });
}
