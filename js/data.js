/*!
 * data.js: sourced datasets used by the calculators.
 *
 * RULES FOR THIS FILE
 *  - Only add numbers you have checked against the cited source.
 *  - Keep `source`, `population`, `years` and caveats next to every dataset.
 *  - Do not add placeholder numbers here; unsourced figures belong nowhere on the site.
 *
 * Partner bins use the source's own groupings (min/max are inclusive lifetime partner counts;
 * max: Infinity means "or more"). `flag` marks estimates the source calls less reliable.
 */
(function (root) {
    'use strict';

    var INF = Infinity;

    // ---------- Prevalence by lifetime sex partners ----------
    var byPartners = [
        {
            dp: 1, id: 'hsv2', name: 'HSV-2 (genital herpes virus)', short: 'HSV-2', color: '#ff5d73',
            measure: 'Antibodies (any past infection; lifelong)',
            population: 'Ages 14–49, everyone who had ever had sex', years: '2005–2008',
            source: { title: 'Seroprevalence of Herpes Simplex Virus Type 2 Among Persons Aged 14–49 Years, United States, 2005–2008',
                      publisher: 'CDC, MMWR 59(15)', url: 'https://www.cdc.gov/mmwr/preview/mmwrhtml/mm5915a3.htm' },
            bins: [
                { min: 1,  max: 1,   v: 3.9,  ci: [2.5, 6.3] },
                { min: 2,  max: 4,   v: 14.0, ci: [12.1, 16.2] },
                { min: 5,  max: 9,   v: 16.3, ci: [13.4, 19.6] },
                { min: 10, max: INF, v: 26.7, ci: [23.2, 30.4] }
            ],
            note: 'Same source by sex (10+ partners): women 37.1%, men 19.1%.'
        },
        {
            dp: 1, id: 'hpvF', name: 'HPV, any genital type (women)', short: 'HPV (women)', color: '#c792ea',
            measure: 'Current infection (DNA test)',
            population: 'Women 14–59 who had ever had sex', years: '2013–2014',
            source: { title: 'Prevalence of Genital Human Papillomavirus Among Sexually Experienced Males and Females Aged 14–59 Years, United States, 2013–2014',
                      publisher: 'Lewis et al., Journal of Infectious Diseases 2018', url: 'https://stacks.cdc.gov/view/cdc/55681/cdc_55681_DS1.pdf' },
            bins: [
                { min: 1,  max: 1,   v: 12.6, ci: [8.9, 17.6] },
                { min: 2,  max: 5,   v: 36.1, ci: [31.0, 41.6] },
                { min: 6,  max: 9,   v: 50.0, ci: [43.5, 56.6] },
                { min: 10, max: 15,  v: 50.9, ci: [43.8, 58.1] },
                { min: 16, max: INF, v: 67.5, ci: [57.6, 76.0] }
            ],
            note: 'Most HPV infections clear on their own; vaccination prevents the types that cause most cancers.'
        },
        {
            dp: 1, id: 'hpvM', name: 'HPV, any genital type (men)', short: 'HPV (men)', color: '#c792ea', dash: [6, 4],
            measure: 'Current infection (DNA test)',
            population: 'Men 14–59 who had ever had sex', years: '2013–2014',
            source: { title: 'Prevalence of Genital Human Papillomavirus Among Sexually Experienced Males and Females Aged 14–59 Years, United States, 2013–2014',
                      publisher: 'Lewis et al., Journal of Infectious Diseases 2018', url: 'https://stacks.cdc.gov/view/cdc/55681/cdc_55681_DS1.pdf' },
            bins: [
                { min: 1,  max: 1,   v: 10.2, ci: [6.2, 16.3] },
                { min: 2,  max: 5,   v: 31.1, ci: [25.3, 37.6] },
                { min: 6,  max: 9,   v: 50.6, ci: [42.0, 59.2] },
                { min: 10, max: 15,  v: 60.1, ci: [47.9, 71.2] },
                { min: 16, max: INF, v: 67.4, ci: [59.7, 74.3] }
            ]
        },
        {
            dp: 2, id: 'chlamydia', name: 'Chlamydia', short: 'Chlamydia', color: '#4fc3d9',
            measure: 'Current infection (urine test)',
            population: 'Ages 18–39', years: '2011–2016',
            source: { title: 'Trends in chlamydia prevalence in the United States, 2005–2016',
                      publisher: 'Scientific Reports 2024', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11116379/' },
            bins: [
                { min: 0, max: 0,   v: 0.84, ci: [0.08, 1.60] },
                { min: 1, max: 1,   v: 0.42, ci: [0.00, 0.84] },
                { min: 2, max: 5,   v: 2.29, ci: [1.60, 2.99] },
                { min: 6, max: INF, v: 2.22, ci: [1.62, 2.81] }
            ],
            note: 'Curable with antibiotics. The 0- and 1-partner estimates rest on very few cases.'
        },
        {
            dp: 1, id: 'trich', name: 'Trichomoniasis', short: 'Trichomoniasis', color: '#6fd6a0',
            measure: 'Current infection (urine test)',
            population: 'Ages 18–59', years: '2013–2014',
            source: { title: 'Prevalence and Correlates of Trichomonas vaginalis Infection Among Men and Women in the United States',
                      publisher: 'Clinical Infectious Diseases 2018', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6031067' },
            bins: [
                { min: 0, max: 5,   v: 0.8, ci: [0.4, 1.8], flag: true },
                { min: 6, max: INF, v: 1.3, ci: [0.8, 2.1] }
            ],
            note: 'Curable. Flagged estimate has a relative standard error of 35–45% (less reliable).'
        },
        {
            dp: 1, id: 'mgen', name: 'Mycoplasma genitalium', short: 'M. genitalium', color: '#ffc857',
            measure: 'Current infection (urine test)',
            population: 'Ages 14–59', years: '2017–2018',
            source: { title: 'Prevalence of Urogenital Mycoplasma genitalium Infection, United States, 2017 to 2018',
                      publisher: 'Sexually Transmitted Diseases 2021', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10955328' },
            bins: [
                { min: 0,  max: 4,   v: 1.0, ci: [0.3, 2.4] },
                { min: 5,  max: 9,   v: 1.7, ci: [1.0, 2.9] },
                { min: 10, max: INF, v: 3.0, ci: [1.8, 4.6] }
            ],
            note: 'Less well known; often has no symptoms. Treatable, though antibiotic resistance is common.'
        },
        {
            dp: 2, id: 'hiv', name: 'HIV', short: 'HIV', color: '#ff8a5b',
            measure: 'Antibodies (infection)',
            population: 'Ages 18–59, living in households', years: '2007–2012',
            source: { title: 'HIV Infection in U.S. Household Population Aged 18–59: Data From NHANES, 2007–2012',
                      publisher: 'NCHS, National Health Statistics Reports No. 83', url: 'https://www.cdc.gov/nchs/data/nhsr/nhsr083.pdf' },
            bins: [
                { min: 0,  max: 4,   v: 0.14, ci: [0.08, 0.25] },
                { min: 5,  max: 9,   v: 0.21, ci: [0.09, 0.41], flag: true },
                { min: 10, max: INF, v: 0.68, ci: [0.31, 1.29] }
            ],
            note: 'Flagged estimate is based on fewer than 10 infected people. Treatment that keeps the virus undetectable prevents sexual transmission.'
        }
    ];

    // ---------- Overall prevalence only (no partner breakdown published) ----------
    var overallOnly = [
        { name: 'HSV-1 (oral and genital herpes virus)', v: 47.8, ci: [42.8, 52.8], population: 'Ages 14–49', years: '2015–2016',
          measure: 'Antibodies', note: 'Often picked up in childhood through non-sexual contact such as kissing, so partner counts say little about it.',
          source: { title: 'NCHS Data Brief No. 304', url: 'https://www.cdc.gov/nchs/products/databriefs/db304.htm' } },
        { name: 'Syphilis', v: 0.71, ci: [0.51, 0.96], population: 'Ages 18–49', years: '2001–2004',
          measure: 'Antibodies', note: 'Old data. National surveys no longer test for it, while reported cases have risen since.',
          source: { title: 'Prevalence of syphilis seroreactivity in the United States: data from NHANES 2001–2004 (Gottlieb et al., Sexually Transmitted Diseases 2008)', url: 'https://ghdx.healthdata.org/node/146418' } },
        { name: 'Gonorrhea', v: 0.27, ci: [0.13, 0.47], population: 'Ages 14–39', years: '1999–2008',
          measure: 'Current infection', note: 'Too few cases for partner breakdowns; national survey testing stopped in 2008.',
          source: { title: 'Prevalence of Neisseria gonorrhoeae among persons 14 to 39 years of age, United States, 1999 to 2008', url: 'https://pubmed.ncbi.nlm.nih.gov/23407466/' } }
    ];

    // ---------- Transmission, for the exposure explorer ----------
    // q: prevalence among partners, by partner sex (%). Only infections with a sourced transmission figure appear.
    // mode 'act': per-act probability (per 10,000 acts), by direction.
    // mode 'partner': per-partnership probability given an infected partner (%), by direction.
    // mode 'acquire': per-new-partner chance of acquiring, partner status already included (%).
    var transmission = [
        { id: 'hpv', name: 'HPV', color: '#c792ea', mode: 'acquire',
          perPartner: { fromMen: 28.5, fromWomen: null },
          q: null,
          detail: '28.5% per new (secondary) partnership over a year, from a U.S. cohort of young women. No equivalent figure for men.',
          sources: [
            { title: 'Chesson et al., The Estimated Lifetime Probability of Acquiring HPV in the United States, STD 2014', url: 'https://pmc.ncbi.nlm.nih.gov/articles/6745688' }
          ] },
        { id: 'chlamydia', name: 'Chlamydia', color: '#4fc3d9', mode: 'partner',
          perPartner: { fromMen: 34.9, fromWomen: 4.6 },
          q: { men: 1.94, women: 1.83 },
          detail: 'Per partnership with an infected partner (U.S. estimate): 34.9% man→woman, 4.6% woman→man. Prevalence 2011–2016, ages 18–39.',
          sources: [
            { title: 'Lewis, White & Price, Per-partnership transmission probabilities for chlamydia, IJE 2021', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8128448' },
            { title: 'Trends in chlamydia prevalence in the United States, Sci Rep 2024', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11116379/' }
          ] },
        { id: 'hsv2', name: 'HSV-2', color: '#ff5d73', mode: 'act',
          perAct: { fromMen: 8.9, fromWomen: 1.5 },
          q: { men: 8.2, women: 15.9 },
          detail: 'Per act with an infected partner: 8.9 per 10,000 (man→woman), 1.5 per 10,000 (woman→man), U.S. couples. Prevalence 2015–2016, ages 14–49.',
          sources: [
            { title: 'Wald et al., Effect of condoms on reducing the transmission of HSV-2 from men to women, JAMA 2001', url: 'https://pubmed.ncbi.nlm.nih.gov/11427138/' },
            { title: 'NCHS Data Brief No. 304 (prevalence by sex)', url: 'https://www.cdc.gov/nchs/data/databriefs/db304_table.pdf' }
          ] },
        { id: 'hiv', name: 'HIV', color: '#ff8a5b', mode: 'act',
          perAct: { fromMen: 8, fromWomen: 4 },
          q: { men: 0.61, women: 0.16 },
          detail: 'Per act of vaginal sex with an infected partner not on treatment: 8 per 10,000 (receptive), 4 per 10,000 (insertive). Prevalence 2007–2012, ages 18–59.',
          sources: [
            { title: 'CDC, HIV Risk and Prevention Estimates', url: 'https://www.cdc.gov/hiv/risk/estimates/riskbehaviors.html' },
            { title: 'NCHS, National Health Statistics Reports No. 83', url: 'https://www.cdc.gov/nchs/data/nhsr/nhsr083.pdf' }
          ] }
    ];

    root.BCM_DATA = { byPartners: byPartners, overallOnly: overallOnly, transmission: transmission };
}(typeof self !== 'undefined' ? self : this));
