/*!
 * data.js: sourced datasets used by the calculators.
 *
 * RULES FOR THIS FILE
 *  - Only add numbers you have checked against the cited source.
 *  - Keep `source`, `population`, `years` and `caveats` next to every dataset.
 *  - Do not add placeholder numbers here; unsourced figures belong nowhere on the site.
 */
(function (root) {
    'use strict';

    root.BCM_DATA = {
        hsv2: {
            id: 'hsv2',
            name: 'Herpes simplex virus type 2 (HSV-2) seroprevalence',
            source: {
                title: 'Seroprevalence of Herpes Simplex Virus Type 2 Among Persons Aged 14–49 Years, United States, 2005–2008',
                publisher: 'Centers for Disease Control and Prevention, MMWR',
                date: 'April 23, 2010',
                url: 'https://www.cdc.gov/mmwr/preview/mmwrhtml/mm5915a3.htm',
                survey: 'National Health and Nutrition Examination Survey (NHANES)'
            },
            population: 'U.S. civilian, non-institutionalized people aged 14–49',
            years: '2005–2008',
            measure: 'Share of the group with HSV-2 antibodies in blood tests (%)',
            caveats: [
                'Excludes people who reported never having had sex from the partner-count rows.',
                'Prevalence is not personal risk, and it does not describe other infections.',
                'Starred figures have a relative standard error above 30% and are less reliable.'
            ],
            overall: { all: 16.2, ci: '14.6–17.9' },
            // Partner bands. "tier" is this site's own grouping, not a CDC classification.
            byPartners: [
                { label: '1',    min: 1,  max: 1,        tier: 'Lower',  all: 3.9,  ci: [2.5, 6.3],   women: '5.4',  men: '1.7*' },
                { label: '2–4',  min: 2,  max: 4,        tier: 'Middle', all: 14.0, ci: [12.1, 16.2], women: '18.8', men: '7.3' },
                { label: '5–9',  min: 5,  max: 9,        tier: 'Middle', all: 16.3, ci: [13.4, 19.6], women: '21.8', men: '10.1' },
                { label: '10+',  min: 10, max: Infinity, tier: 'Higher', all: 26.7, ci: [23.2, 30.4], women: '37.1', men: '19.1' }
            ],
            byAge: [
                { label: '14–19', min: 14, max: 19, all: 1.4,  ci: [1.0, 2.0] },
                { label: '20–29', min: 20, max: 29, all: 10.5, ci: [9.0, 12.3] },
                { label: '30–39', min: 30, max: 39, all: 19.6, ci: [16.7, 22.9] },
                { label: '40–49', min: 40, max: 49, all: 26.1, ci: [22.7, 29.7] }
            ]
        }
    };
}(typeof self !== 'undefined' ? self : this));
