import { describe, it, expect } from 'vitest';
import {
    sortByNewest,
    formatPostedDate,
    getDepartments,
    getLocations,
    filterJobsByDepartment,
    filterJobsByLocation,
    filterJobs,
} from './jobs';
import type { Job } from '../types/job';

/** Build a small job fixture for unit tests. */
function makeJob(
    slug: string,
    postedDate: string,
    department: string = 'Technology',
    location: string = 'Remote',
): Job {
    return {
        slug,
        title: `Role ${slug}`,
        department,
        location,
        type: 'Full-time',
        remote: true,
        postedDate,
        summary: 'A role.',
    };
}

describe('sortByNewest', () => {
    it('orders jobs by posted date, newest first', () => {
        const jobs = [
            makeJob('a', '2027-01-01'),
            makeJob('b', '2027-03-15'),
            makeJob('c', '2027-02-10'),
        ];
        expect(sortByNewest(jobs).map((j) => j.slug)).toEqual(['b', 'c', 'a']);
    });

    it('does not mutate the input array', () => {
        const jobs = [makeJob('a', '2027-01-01'), makeJob('b', '2027-03-15')];
        const original = jobs.map((j) => j.slug);
        sortByNewest(jobs);
        expect(jobs.map((j) => j.slug)).toEqual(original);
    });
});

describe('formatPostedDate', () => {
    it('formats an ISO date as a readable string', () => {
        expect(formatPostedDate('2027-01-05')).toBe('January 5, 2027');
    });

    it('returns the raw value when the date is unparseable', () => {
        expect(formatPostedDate('not-a-date')).toBe('not-a-date');
    });
});

describe('job filters', () => {
    const jobs = [
        makeJob('frontend', '2027-01-01', 'Technology', 'Remote'),
        makeJob('analyst', '2027-01-02', 'Finance', 'Woodinville, WA, USA'),
        makeJob('engineer', '2027-01-03', 'Technology', 'Vancouver, Canada'),
    ];

    it('returns unique departments and locations in alphabetical order', () => {
        expect(getDepartments(jobs)).toEqual(['Finance', 'Technology']);
        expect(getLocations(jobs)).toEqual([
            'Remote',
            'Vancouver, Canada',
            'Woodinville, WA, USA',
        ]);
    });

    it('filters by department', () => {
        expect(filterJobsByDepartment(jobs, 'Technology').map((job) => job.slug)).toEqual([
            'frontend',
            'engineer',
        ]);
    });

    it('filters by location', () => {
        expect(filterJobsByLocation(jobs, 'Vancouver, Canada').map((job) => job.slug)).toEqual([
            'engineer',
        ]);
    });

    it('filters by department and location together using AND semantics', () => {
        expect(filterJobs(jobs, 'Technology', 'Remote').map((job) => job.slug)).toEqual([
            'frontend',
        ]);
        expect(filterJobs(jobs, 'Technology', 'Woodinville, WA, USA')).toEqual([]);
    });

    it('treats empty filters as reset/no-filter values', () => {
        expect(filterJobs(jobs, '', '')).toEqual(jobs);
        expect(filterJobs(jobs, 'Technology', '')).toHaveLength(2);
        expect(filterJobs(jobs, '', 'Remote')).toHaveLength(1);
    });

    it('returns no jobs for unknown filter values', () => {
        expect(filterJobsByDepartment(jobs, 'Unknown')).toEqual([]);
        expect(filterJobsByLocation(jobs, 'Unknown')).toEqual([]);
        expect(filterJobs(jobs, 'Unknown', 'Remote')).toEqual([]);
    });

    it('handles an empty job array', () => {
        expect(filterJobs([], 'Technology', 'Remote')).toEqual([]);
    });
});
