const BodyCountCalculator = (function() {

    const init = function() {
        $('#btn-calculate').on('click', function() {
            console.log('beep');
            displayResult();
        });
    }

    const displayResult = function () {
        var bodyCount = parseInt($('#body-count').val(), 10);
        var age = parseInt($('#age').val(), 10);

        $('#result').text(getInsult(bodyCount, age));

        const resultModal = new bootstrap.Modal($('#result-modal'));

        resultModal.show();
        
        confetti({
            particleCount: 200,
            spread: 90,
            origin: { y: 0.6 },
            zIndex: 2000
        });
    }


    const getInsult = function(bodyCount, age) {

        const sex = {};

        //const age = {};

        const gender = {};

        const race = {};

        const religion = {};

        const politicalAffiliation = {};

        const frequency = {
            low: ["FRIGIDUS MAXIMUS", "PRUDE", "PRISS", "BORE", "PRIG", "INCEL", "SPIT DJ", "DICK FUMBLER", "DRYMASTER 5000", "BONER KILLER", "ST. GETSNONE"],
            mid: ["SLUTTISH", "COMMONUS BOPUS", "EATER", "MOP", "NOVICE", "CLIT SLINGER", "GIRTH GOBBLER", "RUN OF THE MILL DEGENERATE"],
            high: ["TOWN BIKE", "RAN-THROUGH", "HARLOT", "HUSSY", "BOPTIMUS PRIME", "CHARITY WHORE", "PUSSY POPPER DELUXE"]
        };


        let tier = "mid";

        if (bodyCount <= 2) tier = "low";
        else if (bodyCount >= 10) tier = "high";

        var insult = frequency[tier][Math.floor(Math.random() * frequency[tier].length)];

        return insult;
    }

    return {
        init : init
    };

})();

$(function() {
    BodyCountCalculator.init();
});
