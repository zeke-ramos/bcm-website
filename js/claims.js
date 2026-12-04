/*!
 * claims.js: "Myth or data?" claims for the Psychology page.
 *
 * RULES: every claim links its sources. Summaries are written in plain words and must
 * match what the source found. Say when a finding is a correlation, and say when a source
 * comes from an organisation with a stated mission (e.g. pro-marriage think tanks).
 *
 * topics: 'straight' | 'gay' (gay and lesbian) | 'bi' | 'poly'. Keep 7 claims per topic.
 * verdict: 'true' | 'false' | 'mixed' | 'unknown'  (unknown = not enough research; not scored)
 * books: shown under the reveal; links are built in psych.js (affiliate tag added there).
 */
(function (root) {
    'use strict';

    root.BCM_CLAIMS = [
        {
            id: 'divorce', topics: ['straight'],
            claim: 'The more people you sleep with before marriage, the more likely you are to divorce.',
            verdict: 'true', verdictLabel: 'Mostly true, as a link',
            summary: 'In U.S. survey data, people whose only premarital partner was their future spouse had the lowest divorce risk. Those with 1–8 other partners came next, and those with 9 or more had the highest. The link was similar for men and women, and it held after controlling for religion, values, personality and family background.',
            caveat: 'Researchers still can\'t say why. These are survey correlations, so they can\'t show that past partners themselves cause divorce.',
            sample: 'U.S. national surveys of mostly straight adults',
            sources: [
                { title: 'Smith & Wolfinger, Re-Examining the Link Between Premarital Sex and Divorce, Journal of Family Issues (2023)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10989935/' },
                { title: 'Wolfinger, Testing common theories on premarital sex and marital stability (Institute for Family Studies, a pro-marriage think tank)', url: 'https://ifstudies.org/blog/testing-common-theories-on-the-relationship-between-premarital-sex-and-marital-stability' }
            ],
            books: [
                { title: 'The Seven Principles for Making Marriage Work', author: 'John Gottman & Nan Silver' }
            ]
        },
        {
            id: 'pairbond', topics: ['straight'],
            claim: 'A high body count ruins your ability to pair-bond.',
            verdict: 'mixed', verdictLabel: 'It\'s complicated',
            summary: 'Married people with more past partners report somewhat lower sexual quality, communication and stability on average. The popular explanation, that casual sex "uses up" bonding hormones like oxytocin, comes from rodent research. A 2023 study found prairie voles still formed lifelong bonds even when they couldn\'t respond to oxytocin.',
            caveat: 'No human study shows that bonding ability gets used up. The marriage findings are correlations, and much of that work comes from researchers at BYU, whose Wheatley Institute promotes sexual restraint before marriage.',
            sample: 'About 2,650 married U.S. adults (survey); prairie voles (lab)',
            sources: [
                { title: 'Busby, Willoughby & Carroll, Sowing wild oats: Valuable experience or a field full of weeds?, Personal Relationships (2013)', url: 'https://scholarsarchive.byu.edu/facpub/4357' },
                { title: 'UCSF: Removing the oxytocin receptor does not stop pair bonding in prairie voles (Neuron, 2023)', url: 'https://www.ucsf.edu/news/2023/01/424656/fresh-questions-about-oxytocin-love-hormone-behind-pair-bonding' }
            ],
            books: [
                { title: 'Attached', author: 'Amir Levine & Rachel Heller' },
                { title: 'Sex at Dawn', author: 'Christopher Ryan & Cacilda Jethá', note: 'the case against "natural" monogamy' }
            ]
        },
        {
            id: 'count-cheat', topics: ['straight'],
            claim: 'People with a higher body count are more likely to cheat.',
            verdict: 'true', verdictLabel: 'Mostly true, on average',
            summary: 'Several studies agree. In a 1992 national survey, a high number of prior partners raised the odds of being unfaithful. A study that followed about 1,000 unmarried adults found more previous partners predicted cheating over the next 20 months. A 2019 survey put cheating in the current marriage at 11% for people with 4 or fewer lifetime partners and 21% for those with 5 or more.',
            caveat: 'Most people with higher counts in these studies did not cheat. Attitudes toward infidelity and how happy the relationship is also predict cheating.',
            sample: 'U.S. adults in straight marriages and relationships',
            sources: [
                { title: 'Treas & Giesen, Sexual infidelity among married and cohabiting Americans, Journal of Marriage and Family (2000), summary', url: 'https://www.guttmacher.org/journals/psrh/2000/05/odds-spousal-infidelity-are-influenced-social-and-demographic-factors' },
                { title: 'Prospective study of 993 unmarried U.S. adults over 20 months (PMC3407304)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3407304' },
                { title: 'McQuivey, The road to infidelity passes through multiple sexual partners (Institute for Family Studies, 2019)', url: 'https://ifstudies.org/blog/the-road-to-infidelity-passes-through-multiple-sexual-partners' }
            ],
            books: [
                { title: 'Not "Just Friends"', author: 'Shirley P. Glass' }
            ]
        },
        {
            id: 'serial', topics: ['straight'],
            claim: 'Once a cheater, always a cheater.',
            verdict: 'mixed', verdictLabel: 'Partly: higher risk, not a sure thing',
            summary: 'Researchers followed 484 adults through two relationships. People who cheated in the first had three times the odds of cheating in the next. Being cheated on, or suspecting it, also tended to repeat.',
            caveat: '"Always" goes too far: plenty of people who cheated once did not cheat again. The sample was fairly small.',
            sample: '484 U.S. adults in mixed-gender relationships',
            sources: [
                { title: 'Knopp et al., Once a Cheater, Always a Cheater? Serial Infidelity Across Subsequent Relationships, Archives of Sexual Behavior (2017)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5709195' }
            ],
            books: [
                { title: 'The State of Affairs', author: 'Esther Perel' }
            ]
        },
        {
            id: 'jealousy', topics: ['straight'],
            claim: 'Men get more jealous about sexual cheating; women get more jealous about emotional cheating.',
            verdict: 'mixed', verdictLabel: 'True, but smaller than people think',
            summary: 'A meta-analysis of 47 samples found the difference is real, not a quirk of how the questions are worded. Another meta-analysis found men and women more alike than different: when asked to rate each kind of cheating separately, both sexes found sexual infidelity more distressing.',
            caveat: 'The gap is clearest when people must pick one option, and it comes mostly from straight samples.',
            sample: 'Dozens of studies, mostly straight students and adults',
            sources: [
                { title: 'Sagarin et al., Sex differences in jealousy: A meta-analytic examination, Evolution and Human Behavior (2012)', url: 'https://eprints.soton.ac.uk/413077' },
                { title: 'Carpenter, Meta-analyses of sex differences in responses to sexual versus emotional infidelity: Men and women are more similar than different, Psychology of Women Quarterly (2012)', url: 'https://ifp.nyu.edu/?p=190248' }
            ],
            books: [
                { title: 'The Dangerous Passion', author: 'David M. Buss' }
            ]
        },
        {
            id: 'hypergamy', topics: ['straight'],
            claim: 'Most women chase the few men at the top.',
            verdict: 'mixed', verdictLabel: 'Partly: everyone aims up',
            summary: 'On a large U.S. dating site, a clear desirability ladder did form. But both men and women mostly messaged people above them, on average about 25% more desirable than themselves. Off the apps, the old pattern of women marrying more-educated men has declined worldwide as women overtook men in education, and in some countries it has reversed.',
            caveat: 'Aiming high was a two-sex habit in this data. Some demographers argue the decline in "marrying up" is overstated once all marriages are counted.',
            sample: 'Online daters in four U.S. cities; census data from dozens of countries',
            sources: [
                { title: 'Bruch & Newman, Aspirational pursuit of mates in online dating markets, Science Advances (2018)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6082652' },
                { title: 'Esteve et al., The End of Hypergamy: Global Trends and Implications, Population and Development Review (2016)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5421994/' },
                { title: 'Population Council: The persistence of hypergamy (counter-argument)', url: 'https://popcouncil.org/insight/the-persistence-of-hypergamy/' }
            ],
            books: [
                { title: 'The Evolution of Desire', author: 'David M. Buss' },
                { title: 'Modern Romance', author: 'Aziz Ansari & Eric Klinenberg' }
            ]
        },
        {
            id: 'cnm-satisfaction', topics: ['poly'],
            claim: 'Open and poly relationships are less satisfying than monogamous ones.',
            verdict: 'false', verdictLabel: 'False, on current evidence',
            summary: 'A 2025 meta-analysis of 35 studies and about 24,500 people found no meaningful difference in relationship or sexual satisfaction between monogamous and consensually non-monogamous people. That held in both straight and LGBTQ+ samples.',
            caveat: 'Most studies used volunteers from Western countries and measured people at one point in time, so happy non-monogamous people may be overrepresented.',
            sample: '35 studies, mostly U.S., Canada and Australia',
            sources: [
                { title: 'Anderson et al., Countering the monogamy-superiority myth: a meta-analysis, The Journal of Sex Research (2025)', url: 'https://doi.org/10.1080/00224499.2025.2462988' }
            ],
            books: [
                { title: 'Polysecure', author: 'Jessica Fern' },
                { title: 'The Ethical Slut', author: 'Janet W. Hardy & Dossie Easton' }
            ]
        },
        {
            id: 'cnm-jealousy', topics: ['poly'],
            claim: 'Poly people don\'t get jealous.',
            verdict: 'false', verdictLabel: 'False: less jealousy, not none',
            summary: 'People in consensual open relationships report less jealousy than monogamous people on average, with similar satisfaction. But jealousy doesn\'t vanish. Feeling less desirable than a partner caused similar stress in both kinds of relationships, and open communication was the biggest protective factor in both.',
            caveat: 'Samples are volunteers, and people who found non-monogamy too painful may have left it before being surveyed.',
            sample: 'Online samples of monogamous and non-monogamous adults',
            sources: [
                { title: 'University of Michigan: Trust, satisfaction high in consensual open relationships', url: 'https://news.umich.edu/?p=24709' },
                { title: 'Newsweek: What goes wrong in open relationships, and what helps (study report)', url: 'https://www.newsweek.com/scientists-found-what-goes-wrong-in-open-relationships-and-what-helps-12264492' }
            ],
            books: [
                { title: 'The Jealousy Workbook', author: 'Kathy Labriola' }
            ]
        },
        {
            id: 'samesex-stability', topics: ['gay'],
            claim: 'Same-sex relationships don\'t last as long as straight ones.',
            verdict: 'mixed', verdictLabel: 'It\'s complicated',
            summary: 'A 2016 U.S. study found same-sex couples who live together are about as stable as straight couples who live together. Both are less stable than straight married couples. Among legally recognized unions, U.S. records showed lower breakup rates for same-sex couples. In one 12-year study, 29% of female couples split versus 15% of male couples.',
            caveat: 'Marriage rights and social acceptance changed quickly, so older studies may not describe couples today.',
            sample: 'U.S. survey and state records; a 12-year U.S. couples study',
            sources: [
                { title: 'Manning, Brown & Stykes, Same-Sex and Different-Sex Cohabiting Couple Relationship Stability, Demography (2016)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5095690' },
                { title: 'Rothblum, Balsam & Wickham, Longitudinal Predictors of Relationship Dissolution Among Same-Sex and Heterosexual Couples (Williams Institute summary)', url: 'https://williamsinstitute.law.ucla.edu/publications/same-sex-relationship-dissolution' }
            ],
            books: [
                { title: 'Hold Me Tight', author: 'Sue Johnson' }
            ]
        },
        {
            id: 'gay-jealousy', topics: ['gay'],
            claim: 'Gay men and lesbians show the same jealousy split as straight men and women.',
            verdict: 'false', verdictLabel: 'False',
            summary: 'The "men fear sexual cheating, women fear emotional cheating" gap shows up in straight samples. Studies find it disappears among lesbians and gay men, whether the imagined cheating is with a man or a woman.',
            caveat: 'Based on a handful of studies with modest samples.',
            sample: 'Straight, gay and lesbian adults in jealousy studies',
            sources: [
                { title: 'Sagarin et al., A Reproductive Threat-Based Model of Evolved Sex Differences in Jealousy, Evolutionary Psychology (2012)', url: 'https://doaj.org/article/4b5de44d7e5c4b1c96d7f092da1f3f59' }
            ],
            books: []
        },
        {
            id: 'men-cheat', topics: ['straight'],
            claim: 'Men cheat more than women.',
            verdict: 'mixed', verdictLabel: 'Used to be true; the gap has closed',
            summary: 'Over a lifetime, more married men than women have reported cheating in the General Social Survey: about 20% of men vs 13% of women in 2018 data. But among prime-age married adults (25–54), men\'s rate has fallen to about 11% while women\'s has stayed around 14%. Among adults under 30, women were already slightly ahead.',
            caveat: 'Self-reported cheating is probably undercounted for both sexes. The analyses come from the Institute for Family Studies, a pro-marriage think tank, using national survey data.',
            sample: 'U.S. adults who have ever been married (General Social Survey)',
            sources: [
                { title: 'Wang, Who Cheats More? The Demographics of Infidelity in America (Institute for Family Studies, 2018)', url: 'https://ifstudies.org/blog/who-cheats-more-the-demographics-of-cheating-in-america' },
                { title: 'Deseret News: Five findings about infidelity, from IFS analysis of 2021–22 data (2025)', url: 'https://www.deseret.com/family/2025/08/30/infidelity-whos-cheating-marriage-men-women-family-studies' },
                { title: 'CU Boulder: Men more apt to cheat, 2000–2016 GSS (Labrecque & Whisman)', url: 'https://www.colorado.edu/asmagazine/node/2846' }
            ],
            books: [
                { title: 'Mating in Captivity', author: 'Esther Perel' }
            ]
        },
        {
            id: 'gay-partners', topics: ['gay'],
            claim: 'Gay men have far more partners than straight men.',
            verdict: 'true', verdictLabel: 'True on average, with a big spread',
            summary: 'In U.S. national health survey data, men who had ever had sex with a man reported a median of about 17 lifetime partners, compared with about 8 for other men. But in the past year, the typical man in both groups had just one partner.',
            caveat: 'Medians hide a wide spread: a minority of men in every group account for many of the partners. The data group men by behavior (ever had a male partner), not identity.',
            sample: 'U.S. men 18–59, National Health and Nutrition Examination Survey 1999–2014',
            sources: [
                { title: 'CDC analysis of men who have sex with men in NHANES, 1999–2014 (Table 3)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6935694/table/T3' }
            ],
            books: []
        },
        {
            id: 'gay-open', topics: ['gay'],
            claim: 'Most gay male couples are in open relationships.',
            verdict: 'mixed', verdictLabel: 'About half, depending on the study',
            summary: 'In a study of 566 Bay Area gay male couples, 45% had monogamous agreements and 47% open ones. A national U.S. sample of partnered gay and bisexual men found 45% monogamous, 45% open and 10% "monogamish." Across studies, open agreements range from about a quarter to nearly two-thirds of couples.',
            caveat: 'Most samples are urban volunteers, often recruited through HIV research, which may not reflect gay men everywhere.',
            sample: 'Partnered gay and bisexual men in the U.S.',
            sources: [
                { title: 'San Francisco State: Gay Couples Study on sexual agreements (Hoff et al.)', url: 'https://www.sfsu.edu/news/prsrelea/fy10/001.html' },
                { title: 'National cohort of 1,061 HIV-negative gay and bisexual men (PMC6349557)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6349557' },
                { title: 'Review of sexual agreements among male couples (PMC7809916)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7809916' }
            ],
            books: [
                { title: 'Opening Up', author: 'Tristan Taormino' }
            ]
        },
        {
            id: 'lesbian-bed-death', topics: ['gay'],
            claim: 'Lesbian bed death is real: lesbian couples barely have sex.',
            verdict: 'mixed', verdictLabel: 'It\'s complicated',
            summary: 'Lesbian couples do report having sex less often than straight or gay male couples, a finding repeated since the 1980s. But their encounters tend to last much longer, and women in same-sex relationships report sexual satisfaction similar to everyone else.',
            caveat: 'Sex becomes less frequent over time in nearly every kind of long-term relationship, not only lesbian ones.',
            sample: 'Surveys of lesbian, gay and straight couples, U.S. and Canada',
            sources: [
                { title: 'Lehmiller: Is lesbian bed death a real thing? (summary of the research)', url: 'https://www.sexandpsychology.com/?p=888' },
                { title: 'Lehmiller: Frequency vs. duration of sex in same-sex and mixed-sex relationships (Canadian Journal of Human Sexuality study)', url: 'https://www.sexandpsychology.com/?p=1950' }
            ],
            books: [
                { title: 'Come As You Are', author: 'Emily Nagoski' }
            ]
        },
        {
            id: 'samesex-chores', topics: ['gay'],
            claim: 'Same-sex couples split housework more equally than straight couples.',
            verdict: 'true', verdictLabel: 'True',
            summary: 'Studies in the U.S., France and elsewhere consistently find same-sex couples share chores and childcare more equally, and are more likely to talk about who does what. In one U.S. survey, 74% of gay couples shared routine childcare equally, versus 38% of straight couples.',
            caveat: 'After children arrive, same-sex couples also tend to drift toward one partner earning more and the other doing more at home, though less than straight couples do.',
            sample: 'Couples surveys in the U.S., France and several other countries',
            sources: [
                { title: 'INED (France): Same-sex couples, especially female ones, share domestic chores more equally', url: 'https://www.ined.fr/en/press/same-sex-couples-especially-female-ones-share-domestic-chores-more-equally' },
                { title: 'IZA: Gay couples share chores more equally (Families and Work Institute study)', url: 'https://wol.iza.org/news/gay-couples-share-chores-more-equally-says-study' },
                { title: 'NZ Herald: What straight couples can learn from gay couples (childcare figures from the same study)', url: 'https://nzherald.co.nz/lifestyle/what-straight-couples-can-learn-from-gay-couples/2KS3E2SU6ISU4M4RVY54ERBG5Q' },
                { title: 'Cross-country study of paid and household labor in same-sex couples, Journal of GLBT Family Studies', url: 'https://www.tandfonline.com/doi/full/10.1080/1550428X.2020.1862012' }
            ],
            books: [
                { title: 'Fair Play', author: 'Eve Rodsky' }
            ]
        },
        {
            id: 'samesex-conflict', topics: ['gay'],
            claim: 'Same-sex couples fight dirtier than straight couples.',
            verdict: 'false', verdictLabel: 'False',
            summary: 'In a 12-year lab study, gay and lesbian couples raised disagreements with more humor and affection, and showed less belligerence, domineering and fear than straight couples. Overall relationship satisfaction was about the same across couple types.',
            caveat: 'This was a small, detailed lab study (about 21 gay and 21 lesbian couples).',
            sample: 'Gay, lesbian and straight couples observed in the lab',
            sources: [
                { title: 'Gottman Institute: The 12 Year Study of same-sex couples', url: 'https://www.gottman.com/blog/what-makes-same-sex-relationships-succeed-or-fail/' },
                { title: 'Gottman et al., Observing gay, lesbian and heterosexual couples\' relationships, Journal of Homosexuality (2003)', url: 'https://www.washington.edu/news/2003/10/23/gays-could-teach-straights-study-shows/' }
            ],
            books: [
                { title: 'The Seven Principles for Making Marriage Work', author: 'John Gottman & Nan Silver' }
            ]
        },
        {
            id: 'bi-phase', topics: ['bi'],
            claim: 'Bisexuality is just a phase.',
            verdict: 'false', verdictLabel: 'False',
            summary: 'A 10-year study following 79 women found no support for the "transitional stage" idea. Many changed labels over time, but more women moved toward bisexual or unlabeled identities than away from them, and bisexual women kept a stable mix of attractions.',
            caveat: 'The study was small and included only women.',
            sample: '79 lesbian, bisexual and unlabeled U.S. women, followed for 10 years',
            sources: [
                { title: 'Diamond, Female Bisexuality From Adolescence to Adulthood: Results From a 10-Year Longitudinal Study, Developmental Psychology (2008)', url: 'https://faculty.weber.edu/eamsel/Classes/Directed%20Readings%20(4830)/LGBTQ%20Readings/Diamond%20(2008).pdf' }
            ],
            books: [
                { title: 'Bi: The Hidden Culture, History, and Science of Bisexuality', author: 'Julia Shaw' }
            ]
        },
        {
            id: 'bi-men-exist', topics: ['bi'],
            claim: 'Bisexual men are really just gay (or straight).',
            verdict: 'false', verdictLabel: 'False',
            summary: 'A 2020 study pooling data from over 500 men found that bisexual-identified men showed both genital and self-reported arousal to men and women, more so than straight or gay men. The authors concluded male sexual orientation runs on a range.',
            caveat: 'Bisexual men still tended to prefer one sex somewhat, just less strongly than straight or gay men. Some researchers dispute how the results were measured.',
            sample: 'More than 500 men in arousal studies across several countries',
            sources: [
                { title: 'Jabbour et al., Robust evidence for bisexual orientation among men, PNAS (2020)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7414168' }
            ],
            books: [
                { title: 'Bi: The Hidden Culture, History, and Science of Bisexuality', author: 'Julia Shaw' }
            ]
        },
        {
            id: 'bi-opposite', topics: ['bi'],
            claim: 'Most bisexual people end up with a partner of a different sex.',
            verdict: 'true', verdictLabel: 'True',
            summary: 'Among bisexual adults who are married or partnered, 88% are with someone of the opposite sex, according to a Pew Research analysis.',
            caveat: 'Researchers point out that the pool of potential same-sex partners is far smaller, so this doesn\'t mean bisexual people prefer the opposite sex.',
            sample: 'U.S. adults (Stanford survey data analyzed by Pew, 2019)',
            sources: [
                { title: 'Pew Research: Bisexual adults are far less likely than gay men and lesbians to be "out"', url: 'https://pewresearch.org/short-reads/2019/06/18/bisexual-adults-are-far-less-likely-than-gay-men-and-lesbians-to-be-out-to-the-people-in-their-lives/' }
            ],
            books: []
        },
        {
            id: 'bi-out', topics: ['bi'],
            claim: 'Bisexual people are usually out to the people close to them.',
            verdict: 'false', verdictLabel: 'False',
            summary: 'Only 19% of bisexual adults say all or most of the important people in their lives know their orientation, and 26% aren\'t out to any of them. Among gay men and lesbians, just 4% aren\'t out to anyone important.',
            caveat: 'Many bisexual people say they haven\'t told parents because it never came up or didn\'t feel important.',
            sample: 'U.S. adults (Pew Research analysis)',
            sources: [
                { title: 'Pew Research: Bisexual adults are far less likely than gay men and lesbians to be "out"', url: 'https://pewresearch.org/short-reads/2019/06/18/bisexual-adults-are-far-less-likely-than-gay-men-and-lesbians-to-be-out-to-the-people-in-their-lives/' }
            ],
            books: []
        },
        {
            id: 'bi-equal', topics: ['bi'],
            claim: 'Bisexual people are attracted to men and women equally.',
            verdict: 'false', verdictLabel: 'Mostly false',
            summary: 'In a Pew survey, 43% of bisexual adults said they were attracted to men and women equally. About 40% said they were attracted mostly to the opposite sex, and 12% mostly to their own.',
            caveat: 'Being bisexual means attraction to more than one gender, not a 50/50 split.',
            sample: 'U.S. bisexual adults (Pew Research 2013 survey of LGBT adults)',
            sources: [
                { title: 'Pew Research: Bisexual adults are far less likely to be "out" (attraction breakdown)', url: 'https://www.pewresearch.org/?p=10743' }
            ],
            books: []
        },
        {
            id: 'bi-dating', topics: ['bi'],
            claim: 'Most straight women won\'t date a bisexual man.',
            verdict: 'true', verdictLabel: 'Mostly true',
            summary: 'In a 2026 UK poll, 66% of straight women said they wouldn\'t date a bisexual man, while just 35% of straight men said they wouldn\'t date a bisexual woman. U.S. studies find the same pattern: straight and gay people are less willing to date bisexual partners, especially bisexual men.',
            caveat: 'These measure stated willingness for hypothetical partners, not actual dating choices.',
            sample: 'UK adults (YouGov, about 6,000); U.S. online samples',
            sources: [
                { title: 'YouGov: Two thirds of straight women are unwilling to date a bisexual man (2026)', url: 'https://yougov.com/en-gb/articles/55602-two-thirds-of-straight-women-are-unwilling-to-date-a-bisexual-man' },
                { title: 'Gendered Anti-Bisexual Bias, Journal of Homosexuality (2023)', url: 'https://pubmed.ncbi.nlm.nih.gov/35112988/' }
            ],
            books: []
        },
        {
            id: 'cnm-rare', topics: ['poly'],
            claim: 'Hardly anyone actually does non-monogamy.',
            verdict: 'mixed', verdictLabel: 'Rare now, but common to have tried',
            summary: 'Only about 4–5% of people in relationships say they are currently in a consensually non-monogamous one. But in two large samples of single Americans, just over 1 in 5 said they had been in one at some point.',
            caveat: 'The "1 in 5" figure comes from single adults recruited through Match.com, and critics argue it overstates how common non-monogamy is among everyone.',
            sample: 'About 8,700 single U.S. adults; Canadian and U.S. surveys',
            sources: [
                { title: 'Haupert et al., Prevalence of Experiences With Consensual Nonmonogamous Relationships, Journal of Sex & Marital Therapy (2017)', url: 'https://pubmed.ncbi.nlm.nih.gov/27096488/' },
                { title: 'Moors et al., Desire, familiarity and engagement in polyamory, Frontiers in Psychology (2021)', url: 'https://www.frontiersin.org/articles/10.3389/fpsyg.2021.619640/full' },
                { title: 'Lehman, Have 1 in 5 Americans been in a consensual non-monogamous relationship? (critique, Institute for Family Studies)', url: 'https://ifstudies.org/blog/have-1-in-5-americans-been-in-a-consensual-non-monogamous-relationship' }
            ],
            books: [
                { title: 'More Than Two', author: 'Franklin Veaux & Eve Rickert' }
            ]
        },
        {
            id: 'cnm-sti', topics: ['poly'],
            claim: 'Open relationships are an STI time bomb.',
            verdict: 'mixed', verdictLabel: 'It\'s complicated',
            summary: 'More partners does mean more exposure. But people in agreed-upon open relationships practiced safer sex than people secretly cheating on a "monogamous" partner: cheaters\' condom use was 27–35% lower, and they tested for STIs less often.',
            caveat: 'The comparison is with cheaters, not with couples who are truly monogamous. Samples were online volunteers.',
            sample: 'About 800 U.S. adults who had sex outside their main relationship',
            sources: [
                { title: 'Conley et al., Unfaithful individuals are less likely to practice safer sex than openly nonmonogamous individuals, Journal of Sexual Medicine (2012)', url: 'https://pubmed.ncbi.nlm.nih.gov/22463058/' },
                { title: 'Conley et al., Condom use errors among sexually unfaithful and consensually nonmonogamous individuals, Sexual Health (2013)', url: 'https://publish.csiro.au/sh/SH12194' }
            ],
            books: []
        },
        {
            id: 'cnm-commitment', topics: ['poly'],
            claim: 'People in open relationships are less committed to their partners.',
            verdict: 'false', verdictLabel: 'Mostly false',
            summary: 'A 2017 study comparing consensually non-monogamous and monogamous people found no difference in commitment or satisfaction. A study of gay men found open relationships were somewhat less passionate, but no less intimate or committed.',
            caveat: 'Polyamorous people do report more commitment to a "primary" partner than to secondary ones.',
            sample: 'Online samples of a few hundred adults per study',
            sources: [
                { title: 'Rodrigues et al., sociosexuality, commitment and consensual non-monogamy, Journal of Sex Research (2017)', url: 'https://repositorio.iscte-iul.pt/bitstream/10071/17068/1/rodriguesetal2017_jsr.pdf' },
                { title: 'Hosking, Agreements about extra-dyadic sex in gay men\'s relationships', url: 'https://core.ac.uk/download/84600667.pdf' }
            ],
            books: [
                { title: 'More Than Two', author: 'Franklin Veaux & Eve Rickert' }
            ]
        },
        {
            id: 'cnm-men', topics: ['poly'],
            claim: 'Open relationships are mostly a guy thing.',
            verdict: 'mixed', verdictLabel: 'Partly',
            summary: 'Among straight people, men are more interested: in one survey of 1,000 Americans, nearly half of men and a third of women said their ideal relationship had some non-monogamy. Men are also more likely to have tried it. But among gay, lesbian and bisexual people, studies find no gender gap in interest.',
            caveat: 'Very few people of either sex want a fully open relationship; most interest is in limited forms.',
            sample: 'U.S. adults; online samples of sexual-minority young adults',
            sources: [
                { title: 'Lehmiller: Would your ideal relationship be monogamous or open? 1,000 Americans weigh in', url: 'https://www.sexandpsychology.com/?p=1374' },
                { title: 'It\'s Not Just a Gay Male Thing: Sexual minority women and men are equally attracted to consensual non-monogamy', url: 'https://core.ac.uk/works/62602342' }
            ],
            books: [
                { title: 'Opening Up', author: 'Tristan Taormino' }
            ]
        },
        {
            id: 'cnm-last', topics: ['poly'],
            claim: 'Poly relationships never last.',
            verdict: 'unknown', verdictLabel: 'Not enough research',
            summary: 'No large study has followed poly relationships over time. A small volunteer survey of 340 polyamorous adults reported primary relationships averaging about eight years, and 20% had lasted a decade or more, but that can\'t tell us how typical poly relationships fare.',
            caveat: 'Long-term studies of non-monogamous relationships simply haven\'t been done yet. This card stays unscored until they are.',
            sample: '340 polyamorous adults (online volunteer survey)',
            sources: [
                { title: 'Kauppi & Wittwer, Longevity and Intimacy in Polyamorous Relationships (student research, via Psychology Today)', url: 'https://psychologytoday.com/us/blog/all-about-sex/202110/can-polyamorous-relationships-last' }
            ],
            books: [
                { title: 'Polysecure', author: 'Jessica Fern' }
            ]
        },
        {
            id: 'bi-cheat', topics: ['bi'],
            claim: 'Bisexual people are more likely to cheat.',
            verdict: 'unknown', verdictLabel: 'Not enough research',
            summary: 'Research clearly shows the stereotype exists: people rate bisexual men as less trustworthy and less inclined to monogamy than straight or gay men. We could not find good data on whether bisexual people actually cheat more or less than anyone else.',
            caveat: 'A stereotype being common is not evidence that it is true. This card stays unscored until real data exists.',
            sample: 'Studies of attitudes toward bisexual people',
            sources: [
                { title: 'Zivony & Lobel, The invisible stereotypes of bisexual men, Archives of Sexual Behavior (2014)', url: 'https://pubmed.ncbi.nlm.nih.gov/24558124/' }
            ],
            books: [
                { title: 'Bi: Notes for a Bisexual Revolution', author: 'Shiri Eisner' }
            ]
        }
    ];
}(typeof self !== 'undefined' ? self : this));
