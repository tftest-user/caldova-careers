import { describe, it, expect } from 'vitest';
import {
    filterJobs,
    formatPostedDate,
    getDepartments,
    getLocations,
    resetJobFilters,
    sortByNewest,
} from './jobs';
import type { Job } from '../types/job';

function makeJob(slug: string, postedDate: string): Job {
    return {
        slug,
        title: `Role ${slug}`,
        department: 'Technology',
        location: 'Remote',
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

    describe('job filters', () => {
        const jobs: Job[] = [
            { ...makeJob('finance-woodinville', '2027-01-01'), department: 'Finance', location: 'Woodinville, WA, USA' },
            { ...makeJob('technology-remote', '2027-02-01'), department: 'Technology', location: 'Remote (US & Canada)' },
            { ...makeJob('technology-vancouver', '2027-03-01'), department: 'Technology', location: 'Vancouver, Canada' },
        ];

        it('filters by department', () => {
            expect(filterJobs(jobs, 'Technology').map((job) => job.slug))
                .toEqual(['technology-remote', 'technology-vancouver']);
        });

        it('filters by location', () => {
            expect(filterJobs(jobs, '', 'Woodinville, WA, USA').map((job) => job.slug))
                .toEqual(['finance-woodinville']);
        });

        it('combines department and location filters with AND behavior', () => {
            expect(filterJobs(jobs, 'Technology', 'Vancouver, Canada').map((job) => job.slug))
                .toEqual(['technology-vancouver']);
        });

        it('returns no jobs for unknown or unmatched combinations', () => {
            expect(filterJobs(jobs, 'Unknown')).toEqual([]);
            expect(filterJobs(jobs, 'Finance', 'Remote (US & Canada)')).toEqual([]);
        });

        it('returns no jobs for an empty jobs array', () => {
            expect(filterJobs([], 'Technology', 'Remote (US & Canada)')).toEqual([]);
        });

        it('uses empty selections to clear individual filters', () => {
            expect(filterJobs(jobs, '', '').map((job) => job.slug)).toEqual([
                'finance-woodinville',
                'technology-remote',
                'technology-vancouver',
            ]);
        });

        it('restores the complete list', () => {
            expect(resetJobFilters(jobs)).toEqual(jobs);
            expect(resetJobFilters(jobs)).not.toBe(jobs);
        });

        it('derives sorted unique department and location options', () => {
            expect(getDepartments([...jobs, { ...jobs[1], slug: 'another-technology-role' }]))
                .toEqual(['Finance', 'Technology']);
            expect(getLocations(jobs)).toEqual([
                'Remote (US & Canada)',
                'Vancouver, Canada',
                'Woodinville, WA, USA',
            ]);
        });
    });

    it('returns the raw value when the date is unparseable', () => {
        expect(formatPostedDate('not-a-date')).toBe('not-a-date');
    });
});
