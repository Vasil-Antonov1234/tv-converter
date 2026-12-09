class Router {
    _routes

    constructor(routes) {
        this._routes = routes
    }

    render(route) {
        this._routes[route]();
    };

    navigate(route) {
        return this._routes[route];
    };

}

const routes = {
    "/": tvPaperView,
    "/tv-book": tvBookView,
    "/weather": weatherView,
    "/archive-view": archiveView,
    "/utils": utilsView
}

const router = new Router(routes);

// Create referemces
let paperTemplateRef = document.getElementById("paper-view");
let tvBookTemplateRef = document.getElementById("tv-book-view");
let weatherTemplateRef = document.getElementById("weather");
let archiveTemplateRef = document.getElementById("archive-view");
let utilsTemplateRef = document.getElementById("others");

const body = document.querySelector("body");
const root = document.getElementById("root");
router.render("/");
document.querySelector("#main-form").addEventListener("submit", onConvert);
const inputEl = document.querySelector(".tvText");
const outputEl = document.getElementById("outputArea");
document.getElementById("calcBtn").addEventListener("click", onCalc);
document.getElementById("resetInput").addEventListener("click", onResetInput);
document.getElementById("resetOutput").addEventListener("click", onResetOtput);
document.getElementById("resetCalc").addEventListener("click", onResetCalc);
document.getElementById("resetAll").addEventListener("click", onResetAll);
const radioContainerElement = document.querySelector(".radio-container");
const notifyContainer = document.querySelector("#notify-contayner");
const errorContainer = document.querySelector("#error");
const notifyMessageContainer = document.querySelector("#notify-message-contayner")
const messageContainer = document.querySelector("#message");
const spanClose = document.querySelector("#close-error");
spanClose.addEventListener("click", () => closeNotification(notifyContainer, spanClose));
const spanCloseMsg = document.querySelector("#close-msg");
spanCloseMsg.addEventListener("click", () => closeNotification(notifyMessageContainer, messageContainer));
document.getElementById("paper-view-link").addEventListener("click", router.navigate("/"));
document.getElementById("tv-book-view-link").addEventListener("click", router.navigate("/tv-book"));
document.getElementById("tv-weather-view-link").addEventListener("click", router.navigate("/weather"));
document.getElementById("archive-view-link").addEventListener("click", router.navigate("/archive-view"));
document.getElementById("others-view-link").addEventListener("click", router.navigate("/utils"));
const dateEl = document.querySelector("#date p");
const dateContainer = document.getElementById("date");
const getFileElement = document.getElementById("listFile");
const selectFileElement = document.getElementById("selectFile");
getFileElement.addEventListener("click", (event) => {
    event.preventDefault()
    selectFileElement.click()
});
selectFileElement.addEventListener("change", () => addFileContent("inputArea", selectFileElement));
document.getElementById("copyBtn").addEventListener("click", onCopy);

function onCopy() {
    const copyText = document.getElementById("copyBtnText");

    const outputArea = document.getElementById("outputArea");
    outputArea.select();
    navigator.clipboard.writeText(outputArea.value);

    copyText.textContent = "🗸";
    copyText.classList.add("copied");

    setTimeout(() => {
        copyText.textContent = "Copy";
        copyText.classList.remove("copied");
    }, 3000);
};

const baseURL = "http://localhost:5000";

const tvCalcConstants = {
    paper: 30,
    book: 31
};

let tvCalcValue = "paper";

let radio;
let isError = false;
let message = "error";

const red = "rgb(134, 10, 10)";
const green = "rgb(3, 82, 3)";
const yellow = "rgb(226, 187, 100)";

const spinner = document.createElement("div");
spinner.classList.add("spinner");

const movies = ["криминален", "документален", "драма", "криминален", "екшън", "приключенски", "ужаси", "комедия",
    "романтичен", "романтика", "фантастика", "трилър", "хорър", "семеен", "уестърн", "мюзикъл", "анимация"];
const episodePattern = /еп. \d+|еп.\d+|епизод \d+|епизод\d+|Епизод \d+|Епизод\d+/;
const hourPattern = /\d.\d\d /;

function onConvert(e) {
    e.preventDefault();

    const tvBookInput = document.querySelectorAll("#tv-book-form textarea")[0];
    const tvBookOutput = document.querySelectorAll("#tv-book-form textarea")[1];
    const convertButton = document.getElementById("convertBtn");
    convertButton?.setAttribute("disabled", true);

    setTimeout(() => {
        convertButton?.removeAttribute("disabled");
    }, 1000);

    isError = false;

    const formData = new FormData(e.currentTarget);
    let input = formData.get("tvText");
    radio = formData.get("tv-radio");

    if (!input) {
        message = "There is nothing to convert!";
        errorMessageHandler(message, red, "inputArea");
        errorMessageHandler(message, red, "inputBookArea");
        convertButton?.removeAttribute("disabled");
        return;
    };

    const allTvNames = {
        "БНТ 1 (bnt1.txt)": "bnt1",
        "bTV (btv.txt)": "btv",
        "NOVA TV (ntv.txt)": "novaTv",
        "NOVA NEWS (kan3.txt)": "novaNews",
        "БНТ 2 (bnt2.txt)": "bnt2",
        "БНТ 4 (bnt4.txt)": "bnt4",
        "skat (skat.txt)": "skat",
        "Diema family (df.txt)": "diemaFemily",
        "Bulgaria on air (bgonair.txt)": "bulgariaOnAir",
        "bTV action (btvaction.txt)": "btvAction",
        "bTV comedy (btvcomedy.txt)": "btvComedy",
        "bTV cinema (btvcinema.txt)": "btvCinema",
        "bTV Story (btvlady.txt)": "btvStory",
        "Dizi (dizi.txt)": "dizi",
        "Diema (diema.txt)": "diema",
        "KINO NOVA (diema2.txt)": "kinoNova",
        "БНТ 3 (bnt3.txt)": "bnt3",
        "HBO 3 (hbo3.txt)": "hbo3",
        "AXN (axn.txt)": "axn",
        "Star Channel (foxchannel.txt)": "starChanel",
        "Star Life (foxlife.txt)": "starLife",
        "Star Crime (foxcrime.txt)": "starCrime",
        "HBO (hbo.txt)": "hbo",
        "HBO 2 (hbo2.txt)": "hbo2",
        "Cinemax (cinemax.txt)": "cinemax",
        "Viasat Kino (tv1000.txt)": "viasatKino",
        "Cinemax 2 (cinemax2.txt)": "cinemax2",
        "Discovery (disc.txt)": "discovery",
        "National G (ng.txt)": "nationalG",
        "NG wild (ngw.txt)": "ngWild",
        "Viasat Nature (nature.txt)": "viasatNature",
        "Epic Drama (epicdrama.txt)": "epicDrama",
        "Viasat Explorer (explorer.txt)": "viasatExplorer",
        "Viasat History": "viasatHistory",
        "History (history.txt)": "history",
        "24kitchen (utilisima.txt)": "kitchen24",
        "Diema sport (diemasport.txt)": "diemaSport",
        "Diema sport2 (diemasport2.txt)": "diemaSport2",
        "Diema sport3 (diemasport3.txt)": "diemaSport3",
        "Nova sport (novasport.txt)": "novaSport",
        "Ring (ring.txt)": "ring",
        "Eurosport (euros.txt)": "eurosport",
        "Eurosport 2 (euros2.txt)": "eurosport2",
        "Max Sport 1 (maxsport1.txt)": "maxSport1",
        "Max Sport 2 (maxsport2.txt)": "maxSport2",
        "Max Sport 3 (maxsport3.txt)": "maxSport3",
        "Max Sport 4 (maxsport4.txt)": "maxSport4"
    }

    // if (typeof (radio) === "object") {
    //     radioContainerElement.classList.add("radio-container-notify");
    //     message = "Please select the day";
    //     spanNotify.textContent = message;
    //     spanNotify.style.display = "block";
    //     spanClose.style.display = "inline";

    //     setTimeout(hideNotification, 3000);
    //     return;
    // };

    const rows = {
        bnt1: {
            "week": 30,
            "saturday": 26,
            "sunday": 23,
            "tvBook": 38
        },
        bnt2: {
            "tvBook": 39
        },
        bnt4: {
            "tvBook": 39
        },
        skat: {
            "tvBook": 28
        },
        diemaFemily: {
            "tvBook": 28
        },
        bulgariaOnAir: {
            "tvBook": 34
        },
        btv: {
            "week": 30,
            "saturday": 20,
            "sunday": 23,
            "tvBook": 39
        },
        novaTv: {
            "week": 30,
            "saturday": 30,
            "sunday": 23,
            "tvBook": 39
        },
        novaNews: {
            "week": 30,
            "saturday": 32,
            "sunday": 23,
            "tvBook": 39
        },
        kinoNova: {
            "week": 22,
            "saturday": 18,
            "sunday": 17,
            "tvBook": 23
        },
        diema: {
            "week": 22,
            "saturday": 18,
            "sunday": 17,
            "tvBook": 23
        },
        hbo3: {
            "tvBook": 23
        },
        axn: {
            "week": 22,
            "saturday": 18,
            "sunday": 17,
            "tvBook": 38
        },
        hbo: {
            "week": 20,
            "saturday": 18,
            "sunday": 19,
            "tvBook": 30
        },
        btvComedy: {
            "week": 17,
            "saturday": 21,
            "sunday": 15,
            "tvBook": 29
        },
        btvAction: {
            "week": 18,
            "saturday": 24,
            "sunday": 17,
            "tvBook": 29
        },
        btvCinema: {
            "week": 19,
            "saturday": 24,
            "sunday": 15,
            "tvBook": 23
        },
        btvStory: {
            "tvBook": 23
        },
        dizi: {
            "tvBook": 23
        },
        ring: {
            "week": 23,
            "saturday": 20,
            "sunday": 14,
            "tvBook": 23
        },
        starLife: {
            "week": 23,
            "saturday": 19,
            "sunday": 17,
            "tvBook": 31
        },
        viasatKino: {
            "week": 23,
            "saturday": 19,
            "sunday": 17,
            "tvBook": 28
        },
        cinemax2: {
            "tvBook": 31
        },
        cinemax: {
            "week": 21,
            "saturday": 23,
            "sunday": 21,
            "tvBook": 39
        },
        starChanel: {
            "week": 21,
            "saturday": 19,
            "sunday": 19,
            "tvBook": 30
        },
        starCrime: {
            "week": 21,
            "saturday": 19,
            "sunday": 19,
            "tvBook": 28
        },
        hbo2: {
            "tvBook": 31
        },
        bnt3: {
            "tvBook": 28
        },
        nationalG: {
            "tvBook": 40
        },
        ngWild: {
            "tvBook": 30
        },
        viasatNature: {
            "tvBook": 36
        },
        epicDrama: {
            "tvBook": 36
        },
        discovery: {
            "tvBook": 54
        },
        viasatExplorer: {
            "tvBook": 44
        },
        history: {
            "tvBook": 54
        },
        kitchen24: {
            "tvBook": 54
        },
        diemaSport: {
            "tvBook": 33
        },
        diemaSport2: {
            "tvBook": 30
        },
        diemaSport3: {
            "tvBook": 27
        },
        novaSport: {
            "tvBook": 31
        },
        eurosport: {
            "tvBook": 24
        },
        eurosport2: {
            "tvBook": 25
        },
        maxSport1: {
            "tvBook": 10
        },
        maxSport2: {
            "tvBook": 25
        },
        maxSport3: {
            "tvBook": 21
        },
        maxSport4: {
            "tvBook": 25
        }
    }

    input = input.replaceAll("\x1F", "");
    input = input.replaceAll("~", "");

    let tvArr = input.split("\n");
    const matchArr = tvArr[1];

    const separatedTv = separateTv(tvArr, allTvNames);

    const weekMatch = (matchArr && (matchArr.includes("Понеделник") || matchArr.includes("Вторник")
        || matchArr.includes("Сряда") || matchArr.includes("Четвъртък")
        || matchArr.includes("Петък")));

    const saturdayMatch = (matchArr && (matchArr.includes("Събота")));
    const sundayMatch = (matchArr && (matchArr.includes("Неделя")));

    if (!weekMatch && !saturdayMatch && !sundayMatch) {
        isError = true;
    }

    // (isError && typeof (radio) === "string")
    if (isError && radio === "nothing") {
        message = "Wrong input format!";
        errorMessageHandler(message, red, "inputArea");
        convertButton.removeAttribute("disabled");
        return;
    };


    // const weekMatch = (matchArr.includes("Понеделник") && radio === "week" || matchArr.includes("Вторник") && radio === "week"
    //     || matchArr.includes("Сряда") && radio === "week" || matchArr.includes("Четвъртък") && radio === "week"
    //     || matchArr.includes("Петък") && radio === "week");

    const isMatch = isMatchHandler(radio, weekMatch, saturdayMatch, sundayMatch);

    // if (!weekMatch && !saturdayMatch && !sundayMatch && radio !== "tvBook") {
    //     const choice = confirm("The day doesn't match! Ary you sure you want to continue?");

    //     if (!choice) {
    //         return;
    //     };
    // };

    if (!isMatch) {
        const choice = confirm("The day doesn't match! Ary you sure you want to continue?");

        if (!choice) {
            convertButton.removeAttribute("disabled");
            return;
        };
    };

    addClass(inputEl, "convertIn", 1500);
    addClass(outputEl, "convertOut", 1500);

    if (tvBookOutput) {
        addClass(tvBookInput, "convertIn", 1500);
        addClass(tvBookOutput, "convertOut", 1500);
    }

    let daySelection = daySelectionHandler(radio, weekMatch, saturdayMatch, sundayMatch);

    function daySelectionHandler(radio, weekMatch, saturdayMatch, sundayMatch) {
        if (radio === "nothing" && weekMatch) {
            return "week";
        };

        if (radio === "nothing" && saturdayMatch) {
            return "saturday";
        };

        if (radio === "nothing" && sundayMatch) {
            return "sunday";
        };

        return radio;
    };

    separatedTv.bnt1 = tvFunctions.replaceTextForce(separatedTv.bnt1, "документален", "док.");
    separatedTv.bnt1 = tvFunctions.addLeadingZero(separatedTv.bnt1, /^\d.\d\d /);
    separatedTv.bnt1 = tvFunctions.deleteByHours(separatedTv.bnt1, rows.bnt1[daySelection], ["00", "01", "02", "03", "04"]);
    separatedTv.bnt1 = tvFunctions.convertAll(separatedTv.bnt1, rows.bnt1[daySelection], tvCalcConstants[tvCalcValue]);
    separatedTv.bnt1 = tvFunctions.deleteGenre(separatedTv.bnt1, rows.bnt1[daySelection]);
    separatedTv.bnt1 = tvFunctions.deleteIncluding(separatedTv.bnt1, rows.bnt1[daySelection], "/избрано/");
    separatedTv.bnt1 = tvFunctions.deleteByHourAndTextExcluding(separatedTv.bnt1, rows.bnt1[daySelection], ["05", "06"], "Денят започва", "сутрешен блок");
    separatedTv.bnt1 = tvFunctions.deleteExcluding(separatedTv.bnt1, rows.bnt1[daySelection], "пряко", tvCalcConstants[tvCalcValue]);
    separatedTv.bnt1 = tvFunctions.deleteExcluding(separatedTv.bnt1, rows.bnt1[daySelection], "токшоу", tvCalcConstants[tvCalcValue]);
    separatedTv.bnt1 = tvFunctions.deleteExcluding(separatedTv.bnt1, rows.bnt1[daySelection], "куиз шоу", tvCalcConstants[tvCalcValue]);
    separatedTv.bnt1 = tvFunctions.deleteExcluding(separatedTv.bnt1, rows.bnt1[daySelection], "предаване за култура", tvCalcConstants[tvCalcValue]);
    separatedTv.bnt1 = tvFunctions.deleteIncluding(separatedTv.bnt1, rows.bnt1[daySelection], "режисьор", tvCalcConstants[tvCalcValue]);
    separatedTv.bnt1 = tvFunctions.deleteByHourAndTextExcluding(separatedTv.bnt1, rows.bnt1[daySelection], ["07"], "Денят започва", "сутрешен блок");
    separatedTv.bnt1 = tvFunctions.deleteByHours(separatedTv.bnt1, rows.bnt1[daySelection], ["23"]);
    separatedTv.bnt1 = tvFunctions.deleteExcluding(separatedTv.bnt1, rows.bnt1[daySelection], "Имате среща с ...", tvCalcConstants[tvCalcValue]);
    separatedTv.bnt1 = tvFunctions.replaceText(separatedTv.bnt1, rows.bnt1[daySelection], "БГ киновечер: ", "");
    separatedTv.bnt1 = tvFunctions.replaceText(separatedTv.bnt1, rows.bnt1[daySelection], "забавно-познавателно семейно куиз шоу", "куиз шоу");
    separatedTv.bnt1 = tvFunctions.deleteEndComma(separatedTv.bnt1);
    separatedTv.bnt1 = tvFunctions.deleteRepetedRows1(separatedTv.bnt1, rows.bnt1[daySelection]);
    separatedTv.bnt1 = tvFunctions.deleteRow(separatedTv.bnt1, rows.bnt1[daySelection], "Телепазарен прозорец");
    separatedTv.bnt1 = tvFunctions.replaceText(separatedTv.bnt1, rows.bnt1[daySelection], "анимационен филм", "анимация");
    separatedTv.bnt2 = tvFunctions.deleteByHours(separatedTv.bnt2, rows.bnt2[daySelection], ["00", "01", "02", "03", "04", "05", "06", "07"]);
    separatedTv.bnt2 = tvFunctions.deleteExcluding(separatedTv.bnt2, rows.bnt2[daySelection], "Лека нощ, деца!", tvCalcConstants[tvCalcValue]);
    separatedTv.bnt2 = tvFunctions.deleteGenre(separatedTv.bnt2, rows.bnt2[daySelection]);
    separatedTv.bnt2 = tvFunctions.deleteIncluding(separatedTv.bnt2, rows.bnt2[daySelection], "режисьор", tvCalcConstants[tvCalcValue]);
    separatedTv.bnt2 = tvFunctions.deleteIncluding(separatedTv.bnt2, rows.bnt2[daySelection], "предаване", tvCalcConstants[tvCalcValue]);
    separatedTv.bnt2 = tvFunctions.replaceText(separatedTv.bnt2, rows.bnt2[daySelection], "сериен", "сер.");
    separatedTv.bnt2 = tvFunctions.deleteIncluding(separatedTv.bnt2, rows.bnt2[daySelection], "сер.", tvCalcConstants[tvCalcValue]);
    separatedTv.bnt2 = tvFunctions.deleteEndComma(separatedTv.bnt2);
    separatedTv.bnt3 = tvFunctions.deleteByHours(separatedTv.bnt3, rows.bnt3[daySelection], ["01", "02", "03", "04", "05", "06", "00"]);
    separatedTv.bnt3 = tvFunctions.deleteIncluding(separatedTv.bnt3, rows.bnt3[daySelection], "режисьор", tvCalcConstants[tvCalcValue]);
    separatedTv.bnt3 = tvFunctions.deleteGenre(separatedTv.bnt3, rows.bnt3[daySelection]);
    separatedTv.bnt3 = tvFunctions.deleteEndComma(separatedTv.bnt3);
    separatedTv.bnt4 = tvFunctions.deleteByHours(separatedTv.bnt4, rows.bnt4[daySelection], ["02", "03", "04"]);
    separatedTv.bnt4 = tvFunctions.deleteExcluding(separatedTv.bnt4, rows.bnt4[daySelection], "токшоу", tvCalcConstants[tvCalcValue]);
    separatedTv.btv = tvFunctions.convertAll(separatedTv.btv, rows.btv[daySelection], tvCalcConstants[tvCalcValue]);
    separatedTv.btv = tvFunctions.deleteByHours(separatedTv.btv, rows.btv[daySelection], ["01", "02", "03", "04", "05", "06", "00"]);
    separatedTv.btv = tvFunctions.deleteExcluding(separatedTv.btv, rows.btv[daySelection], "сер.", tvCalcConstants[tvCalcValue]);
    separatedTv.btv = tvFunctions.deleteExcluding(separatedTv.btv, rows.btv[daySelection], "токшоу", tvCalcConstants[tvCalcValue]);
    separatedTv.btv = tvFunctions.deleteExcluding(separatedTv.btv, rows.btv[daySelection], "куиз шоу", tvCalcConstants[tvCalcValue]);
    separatedTv.btv = tvFunctions.deleteExcluding(separatedTv.btv, rows.btv[daySelection], "забавно шоу", tvCalcConstants[tvCalcValue]);
    separatedTv.btv = tvFunctions.deleteExcluding(separatedTv.btv, rows.btv[daySelection], "поредица", tvCalcConstants[tvCalcValue]);
    separatedTv.btv = tvFunctions.deleteExcluding(separatedTv.btv, rows.btv[daySelection], "телевизионна игра", tvCalcConstants[tvCalcValue]);
    separatedTv.btv = tvFunctions.deleteGenre(separatedTv.btv, rows.btv[daySelection]);
    separatedTv.btv = tvFunctions.deletePatternIncluding(separatedTv.btv, rows.btv[daySelection], /с водеща |с водещи |с водещ /);
    separatedTv.btv = tvFunctions.deleteEndComma(separatedTv.btv);
    separatedTv.novaTv = tvFunctions.deleteByHours(separatedTv.novaTv, rows.novaTv[daySelection], ["00", "01", "02", "03", "04", "05"]);
    separatedTv.novaTv = tvFunctions.convertAll(separatedTv.novaTv, rows.novaTv[daySelection], tvCalcConstants[tvCalcValue]);
    separatedTv.novaTv = tvFunctions.replaceText(separatedTv.novaTv, rows.novaTv[daySelection], "(премиера)", "");
    separatedTv.novaTv = tvFunctions.replaceText(separatedTv.novaTv, rows.novaTv[daySelection], "с уч.", "игрален филм с уч.");
    separatedTv.novaTv = tvFunctions.deleteExcluding(separatedTv.novaTv, rows.novaTv[daySelection], "игрален филм", tvCalcConstants[tvCalcValue]);
    separatedTv.novaTv = tvFunctions.equalization(separatedTv.novaTv, rows.novaTv[daySelection], "сер.", "сериен телевизионен филм");
    separatedTv.novaTv = tvFunctions.deleteShortShow(separatedTv.novaTv, rows.novaTv[daySelection], 5);
    separatedTv.novaTv = tvFunctions.novaAll(separatedTv.novaTv, rows.novaTv[daySelection]);
    separatedTv.novaNews = tvFunctions.convertAll(separatedTv.novaNews, rows.novaNews[daySelection], tvCalcConstants[tvCalcValue]);
    separatedTv.novaNews = tvFunctions.deleteByHours(separatedTv.novaNews, rows.novaNews[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "09", "23", "00"]);
    separatedTv.novaNews = tvFunctions.deleteByHourAndText(separatedTv.novaNews, rows.novaNews[daySelection], ["11.00", "13.00", "15.00", "16.00", "18.00", "21.00"], "Новините");
    separatedTv.novaNews = tvFunctions.deleteByHourAndText(separatedTv.novaNews, rows.novaNews[daySelection], ["11.10"], "Твоят");
    separatedTv.novaNews = tvFunctions.deleteExcluding(separatedTv.novaNews, rows.novaNews[daySelection], "поредица", tvCalcConstants[tvCalcValue]);
    separatedTv.novaNews = tvFunctions.replaceText(separatedTv.novaNews, rows.novaNews[daySelection], "документална поредица", "поредица");
    separatedTv.novaNews = tvFunctions.replaceText(separatedTv.novaNews, rows.novaNews[daySelection], " на DW", "");
    separatedTv.novaNews = tvFunctions.replaceText(separatedTv.novaNews, rows.novaNews[daySelection], "(премиера) ", "");
    separatedTv.novaNews = tvFunctions.replaceText(separatedTv.novaNews, rows.novaNews[daySelection], "икономическо предаване", "предаване");
    separatedTv.novaNews = tvFunctions.replaceText(separatedTv.novaNews, rows.novaNews[daySelection], "публицистично токшоу", "токшоу");
    separatedTv.novaNews = tvFunctions.replaceText(separatedTv.novaNews, rows.novaNews[daySelection], " на NOVA NEWS", "");
    separatedTv.novaNews = tvFunctions.replaceText(separatedTv.novaNews, rows.novaNews[daySelection], " на NOVA", "");
    separatedTv.novaNews = tvFunctions.deleteExcluding(separatedTv.novaNews, rows.novaNews[daySelection], "Сутрешен блок", tvCalcConstants[tvCalcValue]);
    separatedTv.novaNews = tvFunctions.novaAll(separatedTv.novaNews, rows.novaNews[daySelection]);
    separatedTv.hbo = tvFunctions.deleteIncluding(separatedTv.hbo, rows.hbo[daySelection], "реж.", tvCalcConstants[tvCalcValue]);
    separatedTv.hbo = tvFunctions.deleteGenre(separatedTv.hbo, rows.hbo[daySelection]);
    separatedTv.hbo = tvFunctions.deleteByHours(separatedTv.hbo, rows.hbo[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.hbo = tvFunctions.deleteEndComma(separatedTv.hbo);
    separatedTv.axn = tvFunctions.deleteAfterEpisode(separatedTv.axn, rows.axn[daySelection]);
    separatedTv.axn = tvFunctions.deleteEndComma(separatedTv.axn);
    separatedTv.axn = tvFunctions.deleteByHours(separatedTv.axn, rows.axn[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.axn = tvFunctions.replaceTextForce(separatedTv.axn, "сезон", "сер.");
    separatedTv.axn = tvFunctions.deleteExcludingForce(separatedTv.axn, rows.axn[daySelection], "сер.", tvCalcConstants[tvCalcValue]);
    separatedTv.axn = tvFunctions.replaceTextForce(separatedTv.axn, "сер. ", "сезон ");
    separatedTv.axn = tvFunctions.deleteRepetedRows1(separatedTv.axn, rows.axn[daySelection]);
    separatedTv.axn = tvFunctions.equalization(separatedTv.axn, rows.axn[daySelection], "еп.", "епизод");
    separatedTv.axn = tvFunctions.equalization(separatedTv.axn, rows.axn[daySelection], ";", " - ");
    separatedTv.kinoNova = tvFunctions.deleteByHours(separatedTv.kinoNova, rows.kinoNova[daySelection], ["01", "02", "03", "04", "05", "06", "07"]);
    separatedTv.kinoNova = tvFunctions.deleteGenre(separatedTv.kinoNova, rows.kinoNova[daySelection]);
    separatedTv.kinoNova = tvFunctions.deleteEndComma(separatedTv.kinoNova);
    separatedTv.diema = tvFunctions.deleteGenre(separatedTv.diema, rows.diema[daySelection]);
    separatedTv.diema = tvFunctions.deleteByHours(separatedTv.diema, rows.diema[daySelection], ["01", "02", "03", "04", "05", "06", "07"]);
    separatedTv.diema = tvFunctions.deleteEndComma(separatedTv.diema);
    separatedTv.hbo3 = tvFunctions.replaceTextForce(separatedTv.hbo3, "„", "");
    separatedTv.hbo3 = tvFunctions.replaceTextForce(separatedTv.hbo3, "”", "");
    separatedTv.hbo3 = tvFunctions.deleteByHours(separatedTv.hbo3, rows.hbo3[daySelection], ["01", "02", "03", "04", "05", "06", "07"]);
    separatedTv.hbo3 = tvFunctions.deleteGenre(separatedTv.hbo3, rows.hbo3[daySelection]);
    separatedTv.hbo3 = tvFunctions.deleteEndComma(separatedTv.hbo3);
    separatedTv.hbo3 = tvFunctions.deleteExcluding(separatedTv.hbo3, rows.hbo3[daySelection], "еп.", tvCalcConstants[tvCalcValue]);
    separatedTv.btvAction = tvFunctions.deleteGenre(separatedTv.btvAction, rows.btvAction[daySelection]);
    separatedTv.btvAction = tvFunctions.deleteByHours(separatedTv.btvAction, rows.btvAction[daySelection], ["01", "02", "03", "04", "05", "06", "07"]);
    separatedTv.btvAction = tvFunctions.deleteExcludingForce(separatedTv.btvAction, rows.btvAction[daySelection], "сер.", tvCalcConstants[tvCalcValue]);
    separatedTv.btvAction = tvFunctions.deleteRepetedRows1(separatedTv.btvAction, rows.btvAction[daySelection]);
    separatedTv.btvAction = tvFunctions.deleteExcludingForce(separatedTv.btvAction, rows.btvAction[daySelection], "предаване,", tvCalcConstants[tvCalcValue]);
    separatedTv.btvAction = tvFunctions.deleteSpecific(separatedTv.btvAction, "екстремно");
    separatedTv.btvAction = tvFunctions.deleteExcluding(separatedTv.btvAction, rows.btvAction[daySelection], "предаване", tvCalcConstants[tvCalcValue]);
    separatedTv.btvAction = tvFunctions.deleteExcluding(separatedTv.btvAction, rows.btvAction[daySelection], "телевизионна игра", tvCalcConstants[tvCalcValue]);
    separatedTv.btvAction = tvFunctions.deleteEndComma(separatedTv.btvAction);
    separatedTv.btvAction = tvFunctions.replaceText(separatedTv.btvAction, rows.btvAction[daySelection], "ПРЕМИЕРА: ", "");
    separatedTv.btvAction = tvFunctions.replaceText(separatedTv.btvAction, rows.btvAction[daySelection], "Премиера: ", "");
    separatedTv.btvAction = tvFunctions.replaceText(separatedTv.btvAction, rows.btvAction[daySelection], "документална поредица", "поредица");
    separatedTv.btvAction = tvFunctions.deleteByHours(separatedTv.btvAction, rows.btvAction[daySelection], ["00", "23"]);
    separatedTv.btvComedy = tvFunctions.deleteGenre(separatedTv.btvComedy, rows.btvComedy[daySelection]);
    separatedTv.btvComedy = tvFunctions.deleteExcludingForce(separatedTv.btvComedy, rows.btvComedy[daySelection], "сер.", tvCalcConstants[tvCalcValue]);
    separatedTv.btvComedy = tvFunctions.deleteExcludingForce(separatedTv.btvComedy, rows.btvComedy[daySelection], "сер.,", tvCalcConstants[tvCalcValue]);
    separatedTv.btvComedy = tvFunctions.deleteRepetedRows1(separatedTv.btvComedy, rows.btvComedy[daySelection]);
    separatedTv.btvComedy = tvFunctions.replaceTextForce(separatedTv.btvComedy, "Премиера: ", "");
    separatedTv.btvComedy = tvFunctions.deleteByHours(separatedTv.btvComedy, rows.btvComedy[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.btvComedy = tvFunctions.replaceText(separatedTv.btvComedy, rows.btvComedy[daySelection], "сериал,", "");
    separatedTv.btvComedy = tvFunctions.replacePattern(separatedTv.btvComedy, rows.btvComedy[daySelection], /с\.\d,/, "");
    separatedTv.btvComedy = tvFunctions.replacePattern(separatedTv.btvComedy, rows.btvComedy[daySelection], /с\.\d\d,/, "");
    separatedTv.btvComedy = tvFunctions.deleteAfterEpisode(separatedTv.btvComedy, rows.btvComedy[daySelection]);
    separatedTv.btvComedy = tvFunctions.replacePattern(separatedTv.btvComedy, rows.btvComedy[daySelection], /еп\.\d\d/, "сер.");
    separatedTv.btvComedy = tvFunctions.replacePattern(separatedTv.btvComedy, rows.btvComedy[daySelection], /еп\.\d/, "сер.");
    separatedTv.btvComedy = tvFunctions.replaceText(separatedTv.btvComedy, rows.btvComedy[daySelection], "  ", " ");
    separatedTv.btvComedy = tvFunctions.deleteRepetedRows1(separatedTv.btvComedy, rows.btvComedy[daySelection]);
    separatedTv.btvComedy = tvFunctions.deleteEndComma(separatedTv.btvComedy);
    separatedTv.btvCinema = tvFunctions.deleteGenre(separatedTv.btvCinema, rows.btvCinema[daySelection]);
    separatedTv.btvCinema = tvFunctions.deleteByHours(separatedTv.btvCinema, rows.btvCinema[daySelection], ["01", "02", "03", "04", "05", "06", "07", "00"]);
    separatedTv.btvCinema = tvFunctions.deleteExcludingForce(separatedTv.btvCinema, rows.btvCinema[daySelection], "сер.", tvCalcConstants[tvCalcValue]);
    separatedTv.btvCinema = tvFunctions.deleteRepetedRows1(separatedTv.btvCinema, rows.btvCinema[daySelection]);
    separatedTv.btvCinema = tvFunctions.deleteEndComma(separatedTv.btvCinema);
    separatedTv.dizi = tvFunctions.replaceTextForce(separatedTv.dizi, "Episode", "Епизод");
    separatedTv.dizi = tvFunctions.deleteAfterEpisode(separatedTv.dizi, rows.dizi[daySelection]);
    separatedTv.dizi = tvFunctions.deleteByHours(separatedTv.dizi, rows.dizi[daySelection], ["01", "02", "03", "04", "05", "06", "07", "00"]);
    separatedTv.dizi = tvFunctions.deleteGenre(separatedTv.dizi, rows.dizi[daySelection]);
    separatedTv.dizi = tvFunctions.replaceText(separatedTv.dizi, rows.dizi[daySelection], "Епизод", "еп.");
    separatedTv.dizi = tvFunctions.replacePattern(separatedTv.dizi, rows.dizi[daySelection], /Сезон \d -/, "");
    separatedTv.dizi = tvFunctions.replaceMultipleSpaces(separatedTv.dizi);
    separatedTv.dizi = tvFunctions.replaceTextForce(separatedTv.dizi, "\t", " ");
    separatedTv.dizi = tvFunctions.deleteEndComma(separatedTv.dizi);
    separatedTv.starLife = tvFunctions.replaceTextForce(separatedTv.starLife, " Drama ", " драма ");
    separatedTv.starLife = tvFunctions.replaceTextForce(separatedTv.starLife, " Crime ", " криминален ");
    separatedTv.starLife = tvFunctions.replaceTextForce(separatedTv.starLife, " Comedy ", " комедия ");
    separatedTv.starLife = tvFunctions.replaceTextForce(separatedTv.starLife, " Romance ", " романтичен ");
    separatedTv.starLife = tvFunctions.deleteByHours(separatedTv.starLife, rows.starLife[daySelection], ["01", "02", "03", "04", "05", "06", "07", "00"]);
    separatedTv.starLife = tvFunctions.deleteAfterEpisode(separatedTv.starLife, rows.starLife[daySelection]);
    separatedTv.starLife = tvFunctions.deletePatternIncluding(separatedTv.starLife, rows.starLife[daySelection], /еп. \d+/);
    separatedTv.starLife = tvFunctions.deleteRepetedRows1(separatedTv.starLife, rows.starLife[daySelection]);
    separatedTv.starLife = tvFunctions.deleteEndComma(separatedTv.starLife);
    separatedTv.starLife = tvFunctions.equalization(separatedTv.starLife, rows.starLife[daySelection], "еп.", "сериен игрален филм еп.");
    separatedTv.ring = tvFunctions.replaceText(separatedTv.ring, rows.ring[daySelection], "документална поредица", "поредица");
    separatedTv.ring = tvFunctions.replaceText(separatedTv.ring, rows.ring[daySelection], "ПРЯКО", "");
    separatedTv.ring = tvFunctions.deleteExcluding(separatedTv.ring, rows.ring[daySelection], "обзор", tvCalcConstants[tvCalcValue]);
    separatedTv.ring = tvFunctions.deleteByHours(separatedTv.ring, rows.ring[daySelection], ["03", "04", "05", "06"]);
    separatedTv.ring = tvFunctions.replaceText(separatedTv.ring, rows.ring[daySelection], " : ", " ");
    separatedTv.cinemax = tvFunctions.deleteGenre(separatedTv.cinemax, rows.cinemax[daySelection]);
    separatedTv.cinemax = tvFunctions.deleteByHours(separatedTv.cinemax, rows.cinemax[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08"])
    separatedTv.cinemax = tvFunctions.deleteEndComma(separatedTv.cinemax);
    separatedTv.viasatKino = tvFunctions.replaceTextForce(separatedTv.viasatKino, "/", " ");
    separatedTv.viasatKino = tvFunctions.deleteGenre(separatedTv.viasatKino, rows.viasatKino[daySelection]);
    separatedTv.viasatKino = tvFunctions.deleteByHours(separatedTv.viasatKino, rows.viasatKino[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "09", "00"]);
    separatedTv.cinemax2 = tvFunctions.deletePatternIncluding(separatedTv.cinemax2, rows.cinemax2[daySelection], /, \d\d\d\d;/);
    separatedTv.cinemax2 = tvFunctions.deleteAfterEpisode(separatedTv.cinemax2, rows.cinemax2[daySelection]);
    separatedTv.starChanel = tvFunctions.deleteByHours(separatedTv.starChanel, rows.starChanel[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08"]);
    separatedTv.starChanel = tvFunctions.equalization(separatedTv.starChanel, rows.starChanel[daySelection], "еп.", "сериен игрален филм еп.");
    separatedTv.starCrime = tvFunctions.replaceTextForce(separatedTv.starCrime, " Drama ", " драма ");
    separatedTv.starCrime = tvFunctions.replaceTextForce(separatedTv.starCrime, " Crime ", " криминален ");
    separatedTv.starCrime = tvFunctions.replaceTextForce(separatedTv.starCrime, " Comedy ", " комедия ");
    separatedTv.starCrime = tvFunctions.replaceTextForce(separatedTv.starCrime, " Romance ", " романтичен ");
    separatedTv.starCrime = tvFunctions.deleteByHours(separatedTv.starCrime, rows.starCrime[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08"]);
    separatedTv.starCrime = tvFunctions.replaceTextForce(separatedTv.starCrime, "еп.", "сер.");
    separatedTv.starCrime = tvFunctions.deleteRepetedRows1(separatedTv.starCrime, rows.starCrime[daySelection]);
    separatedTv.skat = tvFunctions.deleteSpecific(separatedTv.skat, "(повторение)");
    separatedTv.skat = tvFunctions.deleteByHours(separatedTv.skat, rows.skat[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.skat = tvFunctions.deleteExcluding(separatedTv.skat, rows.skat[daySelection], "Новини", tvCalcConstants[tvCalcValue]);
    separatedTv.skat = tvFunctions.replaceText(separatedTv.skat, rows.skat[daySelection], "публицистично", "");
    separatedTv.skat = tvFunctions.deleteExcluding(separatedTv.skat, rows.skat[daySelection], "предаване", tvCalcConstants[tvCalcValue]);
    separatedTv.skat = tvFunctions.deleteIncluding(separatedTv.skat, rows.skat[daySelection], "-", tvCalcConstants[tvCalcValue]);
    separatedTv.diemaFemily = tvFunctions.deleteByHours(separatedTv.diemaFemily, rows.diemaFemily[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.diemaFemily = tvFunctions.deleteGenre(separatedTv.diemaFemily, rows.diemaFemily[daySelection]);
    separatedTv.bulgariaOnAir = tvFunctions.deleteByHours(separatedTv.bulgariaOnAir, rows.bulgariaOnAir[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.bulgariaOnAir = tvFunctions.deleteGenre(separatedTv.bulgariaOnAir, rows.bulgariaOnAir[daySelection]);
    separatedTv.bulgariaOnAir = tvFunctions.deleteRow(separatedTv.bulgariaOnAir, rows.bulgariaOnAir[daySelection], "Телепазарен прозорец");
    separatedTv.btvStory = tvFunctions.deleteByHours(separatedTv.btvStory, rows.btvStory[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.btvStory = tvFunctions.deleteExcluding(separatedTv.btvStory, rows.btvStory[daySelection], "сер.", tvCalcConstants[tvCalcValue]);
    separatedTv.btvStory = tvFunctions.replaceTextForce(separatedTv.btvStory, "Премиера: ", "");
    separatedTv.btvStory = tvFunctions.deleteRepetedRows1(separatedTv.btvStory, rows.btvStory[daySelection]);
    separatedTv.btvStory = tvFunctions.deleteGenre(separatedTv.btvStory, rows.btvStory[daySelection]);
    separatedTv.btvStory = tvFunctions.replaceText(separatedTv.btvStory, rows.btvStory[daySelection], "сериал,", "");
    separatedTv.hbo2 = tvFunctions.deleteByHours(separatedTv.hbo2, rows.hbo2[daySelection], ["01", "02", "03", "04", "05", "06", "07", "00"]);
    separatedTv.hbo2 = tvFunctions.deletePatternIncluding(separatedTv.hbo2, rows.hbo2[daySelection], /\[\d\d\+\]/);
    separatedTv.hbo2 = tvFunctions.deleteGenre(separatedTv.hbo2, rows.hbo2[daySelection]);
    separatedTv.hbo2 = tvFunctions.deleteEndComma(separatedTv.hbo2, rows.hbo2[daySelection]);
    separatedTv.discovery = tvFunctions.discoveryFix(separatedTv.discovery);
    separatedTv.discovery = tvFunctions.deleteByHours(separatedTv.discovery, rows.discovery[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.discovery = tvFunctions.replaceTextForce(separatedTv.discovery, "_==", " ");
    separatedTv.discovery = tvFunctions.replaceTextForce(separatedTv.discovery, ":", " -")
    separatedTv.discovery = tvFunctions.replaceTextForce(separatedTv.discovery, "(", "")
    separatedTv.discovery = tvFunctions.replaceTextForce(separatedTv.discovery, ")", "")
    separatedTv.discovery = tvFunctions.deleteIncluding(separatedTv.discovery, rows.discovery[daySelection], "-", tvCalcConstants[tvCalcValue]);
    separatedTv.nationalG = tvFunctions.deleteByHours(separatedTv.nationalG, rows.nationalG[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.ngWild = tvFunctions.deleteByHours(separatedTv.ngWild, rows.ngWild[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.viasatNature = tvFunctions.deleteByHours(separatedTv.viasatNature, rows.viasatNature[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.epicDrama = tvFunctions.deleteByHours(separatedTv.epicDrama, rows.epicDrama[daySelection], ["01", "02", "03", "04", "05", "06", "07", "00"]);
    separatedTv.epicDrama = tvFunctions.deletePatternIncluding(separatedTv.epicDrama, rows.epicDrama[daySelection], /еп. \d+/);
    separatedTv.viasatExplorer = tvFunctions.deleteByHours(separatedTv.viasatExplorer, rows.viasatExplorer[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.history = tvFunctions.deleteByHours(separatedTv.history, rows.history[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.kitchen24 = tvFunctions.deleteByHours(separatedTv.kitchen24, rows.kitchen24[daySelection], ["01", "02", "03", "04", "05", "06", "07", "08", "00"]);
    separatedTv.kitchen24 = tvFunctions.replaceTextForce(separatedTv.kitchen24, "Factual Entertainment ", "");
    separatedTv.kitchen24 = tvFunctions.replaceTextForce(separatedTv.kitchen24, "Cooking ", "");
    separatedTv.diemaSport = tvFunctions.deleteExcluding(separatedTv.diemaSport, rows.diemaSport[daySelection], "Обзор", tvCalcConstants[tvCalcValue]);
    separatedTv.diemaSport = tvFunctions.deleteExcluding(separatedTv.diemaSport, rows.diemaSport[daySelection], "обзор", tvCalcConstants[tvCalcValue]);
    separatedTv.diemaSport = tvFunctions.deleteExcluding(separatedTv.diemaSport, rows.diemaSport[daySelection], "efbet Лига", tvCalcConstants[tvCalcValue]);
    separatedTv.diemaSport = tvFunctions.deletePatternIncluding(separatedTv.diemaSport, rows.diemaSport[daySelection], /\d{4}\/\d{4}/);
    separatedTv.diemaSport = tvFunctions.deletePatternIncluding(separatedTv.diemaSport, rows.diemaSport[daySelection], /\d{2}\.\d{2} Програмна пауза/);
    separatedTv.diemaSport = tvFunctions.replaceText(separatedTv.diemaSport, rows.diemaSport[daySelection], "Световното първенство", "СП");
    separatedTv.diemaSport2 = tvFunctions.deletePatternIncluding(separatedTv.diemaSport2, rows.diemaSport2[daySelection], /\d{4}\/\d{4}/);
    separatedTv.diemaSport2 = tvFunctions.deletePatternIncluding(separatedTv.diemaSport2, rows.diemaSport2[daySelection], /\d{2}\.\d{2} Програмна пауза/);
    separatedTv.diemaSport2 = tvFunctions.replaceText(separatedTv.diemaSport2, rows.diemaSport2[daySelection], " /n/", "");
    separatedTv.diemaSport2 = tvFunctions.replaceText(separatedTv.diemaSport2, rows.diemaSport2[daySelection], "/n/", "");
    separatedTv.diemaSport2 = tvFunctions.replaceText(separatedTv.diemaSport2, rows.diemaSport2[daySelection], "Световното първенство", "СП");
    separatedTv.diemaSport3 = tvFunctions.deleteAllExludingSpecific(separatedTv.diemaSport3, rows.diemaSport3[daySelection], "Формула 1");
    separatedTv.diemaSport3 = tvFunctions.deleteAllExludingSpecific(separatedTv.diemaSport3, rows.diemaSport3[daySelection], "Формула 2");
    separatedTv.diemaSport3 = tvFunctions.deleteAllExludingSpecific(separatedTv.diemaSport3, rows.diemaSport3[daySelection], "Формула 3");
    separatedTv.diemaSport3 = tvFunctions.deleteRepetedRows1(separatedTv.diemaSport3, rows.diemaSport3[daySelection]);
    separatedTv.diemaSport3 = tvFunctions.replaceText(separatedTv.diemaSport3, rows.diemaSport3[daySelection], " /n/", "");
    separatedTv.diemaSport3 = tvFunctions.replaceText(separatedTv.diemaSport3, rows.diemaSport3[daySelection], "/n/", "");
    separatedTv.diemaSport3 = tvFunctions.deletePatternIncluding(separatedTv.diemaSport3, rows.diemaSport3[daySelection], /\d{4}\/\d{4}/);
    separatedTv.diemaSport3 = tvFunctions.replaceText(separatedTv.diemaSport3, rows.diemaSport3[daySelection], "Световното първенство", "СП");
    separatedTv.novaSport = tvFunctions.replaceText(separatedTv.novaSport, rows.novaSport[daySelection], " /n/", "");
    separatedTv.novaSport = tvFunctions.replaceText(separatedTv.novaSport, rows.novaSport[daySelection], "/n/", "");
    separatedTv.eurosport = tvFunctions.replaceText(separatedTv.eurosport, rows.eurosport[daySelection], ":", " :");
    separatedTv.eurosport = tvFunctions.deleteIncluding(separatedTv.eurosport, rows.eurosport[daySelection], ":", tvCalcConstants[tvCalcValue]);
    separatedTv.eurosport = tvFunctions.deleteRepetedRows1(separatedTv.eurosport, rows.eurosport[daySelection]);
    separatedTv.eurosport2 = tvFunctions.replaceText(separatedTv.eurosport2, rows.eurosport2[daySelection], ":", " :");
    separatedTv.eurosport2 = tvFunctions.deleteIncluding(separatedTv.eurosport2, rows.eurosport2[daySelection], ":", tvCalcConstants[tvCalcValue]);
    separatedTv.eurosport2 = tvFunctions.deleteRepetedRows1(separatedTv.eurosport2, rows.eurosport2[daySelection]);
    separatedTv.maxSport1 = tvFunctions.removeRepeatedPhrases(separatedTv.maxSport1);
    separatedTv.maxSport1 = tvFunctions.replaceText(separatedTv.maxSport1, rows.maxSport1[daySelection], "ПРЯКО", "");
    separatedTv.maxSport1 = tvFunctions.replaceText(separatedTv.maxSport1, rows.maxSport1[daySelection], " ,", "");
    separatedTv.maxSport1 = tvFunctions.deleteExcluding(separatedTv.maxSport1, rows.maxSport1[daySelection], "ATP 1000", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport1 = tvFunctions.deleteRepetedRows1(separatedTv.maxSport1, rows.maxSport1[daySelection]);
    separatedTv.maxSport1 = tvFunctions.deleteExcluding(separatedTv.maxSport1, rows.maxSport1[daySelection], "Moto GP", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport1 = tvFunctions.deleteExcluding(separatedTv.maxSport1, rows.maxSport1[daySelection], "Moto 2", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport1 = tvFunctions.deleteExcluding(separatedTv.maxSport1, rows.maxSport1[daySelection], "Moto 3", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport1 = tvFunctions.deleteExcluding(separatedTv.maxSport1, rows.maxSport1[daySelection], "Moto E", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport1 = tvFunctions.deleteExcluding(separatedTv.maxSport1, rows.maxSport1[daySelection], "Nascar Cup Series", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport1 = tvFunctions.deleteExcluding(separatedTv.maxSport1, rows.maxSport1[daySelection], "Световен рали шампионат", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport1 = tvFunctions.deleteExcluding(separatedTv.maxSport1, rows.maxSport1[daySelection], "Европейски рали шампионат", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport1 = tvFunctions.deleteRepetedRows1(separatedTv.maxSport1, rows.maxSport1[daySelection]);
    separatedTv.maxSport2 = tvFunctions.removeRepeatedPhrases(separatedTv.maxSport2);
    separatedTv.maxSport2 = tvFunctions.deleteExcluding(separatedTv.maxSport2, rows.maxSport2[daySelection], "Moto GP", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport2 = tvFunctions.deleteExcluding(separatedTv.maxSport2, rows.maxSport2[daySelection], "Moto 2", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport2 = tvFunctions.deleteExcluding(separatedTv.maxSport2, rows.maxSport2[daySelection], "Moto 3", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport2 = tvFunctions.deleteExcluding(separatedTv.maxSport2, rows.maxSport2[daySelection], "Световен рали шампионат", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport2 = tvFunctions.deleteExcluding(separatedTv.maxSport2, rows.maxSport2[daySelection], "UFC Fight Night", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport2 = tvFunctions.deleteExcluding(separatedTv.maxSport2, rows.maxSport2[daySelection], "Nascar Cup Series", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport2 = tvFunctions.deleteRepetedRows1(separatedTv.maxSport2, rows.maxSport2[daySelection]);
    separatedTv.maxSport3 = tvFunctions.removeRepeatedPhrases(separatedTv.maxSport3);
    separatedTv.maxSport3 = tvFunctions.removeRepeatedPhrases(separatedTv.maxSport3);
    separatedTv.maxSport3 = tvFunctions.deleteExcluding(separatedTv.maxSport3, rows.maxSport3[daySelection], "Moto GP", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport3 = tvFunctions.deleteExcluding(separatedTv.maxSport3, rows.maxSport3[daySelection], "Moto 2", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport3 = tvFunctions.deleteExcluding(separatedTv.maxSport3, rows.maxSport3[daySelection], "Moto 3", tvCalcConstants[tvCalcValue]);
    separatedTv.maxSport3 = tvFunctions.deleteRepetedRows1(separatedTv.maxSport3, rows.maxSport3[daySelection]);
    separatedTv.maxSport4 = tvFunctions.removeRepeatedPhrases(separatedTv.maxSport4);
    separatedTv.maxSport4 = tvFunctions.replaceText(separatedTv.maxSport4, rows.maxSport4[daySelection], "ПРЯКО", "");
    separatedTv.maxSport4 = tvFunctions.replaceText(separatedTv.maxSport4, rows.maxSport4[daySelection], " ,", " ");
    separatedTv.maxSport4 = tvFunctions.deleteRow(separatedTv.maxSport4, rows.maxSport4[daySelection], 'Студио "Футбол"');

    let output = "";
    const selectionChoice = selectionChoiceHandler(radio, weekMatch, saturdayMatch, sundayMatch);

    if (selectionChoice === "week") {
        output = separatedTv.bnt1.join("\n") + "\n\n"
            + separatedTv.btv.join("\n") + "\n\n"
            + separatedTv.novaTv.join("\n") + "\n\n"
            + separatedTv.novaNews.join("\n") + "\n\n"
            + separatedTv.hbo.join("\n") + "\n\n"
            + separatedTv.axn.join("\n") + "\n\n"
            + separatedTv.kinoNova.join("\n") + "\n\n"
            + separatedTv.diema.join("\n") + "\n\n"
            + separatedTv.btvAction.join("\n") + "\n\n"
            + separatedTv.btvComedy.join("\n") + "\n\n"
            + separatedTv.btvCinema.join("\n") + "\n\n"
            + separatedTv.starLife.join("\n") + "\n\n"
            + separatedTv.viasatKino.join("\n") + "\n\n"
            + separatedTv.ring.join("\n") + "\n\n";

        outputEl.value = output.trim();
    } else if (selectionChoice === "saturday") {
        output = separatedTv.bnt1.join("\n") + "\n\n"
            + separatedTv.btv.join("\n") + "\n\n"
            + separatedTv.novaTv.join("\n") + "\n\n"
            + separatedTv.cinemax.join("\n") + "\n\n"
            + separatedTv.kinoNova.join("\n") + "\n\n"
            + separatedTv.diema.join("\n") + "\n\n"
            + separatedTv.axn.join("\n") + "\n\n"
            + separatedTv.hbo.join("\n") + "\n\n"
            + separatedTv.viasatKino.join("\n") + "\n\n"
            + separatedTv.starChanel.join("\n") + "\n\n"
            + separatedTv.starLife.join("\n") + "\n\n"
            + separatedTv.starCrime.join("\n") + "\n\n"
            + separatedTv.novaNews.join("\n") + "\n\n"
            + separatedTv.btvAction.join("\n") + "\n\n"
            + separatedTv.btvComedy.join("\n") + "\n\n"
            + separatedTv.btvCinema.join("\n") + "\n\n";

        outputEl.value = output.trim();
    } else if (selectionChoice === "sunday") {
        output = separatedTv.bnt1.join("\n") + "\n\n"
            + separatedTv.btv.join("\n") + "\n\n"
            + separatedTv.novaTv.join("\n") + "\n\n"
            + separatedTv.novaNews.join("\n") + "\n\n"
            + separatedTv.hbo.join("\n") + "\n\n"
            + separatedTv.axn.join("\n") + "\n\n"
            + separatedTv.kinoNova.join("\n") + "\n\n"
            + separatedTv.diema.join("\n") + "\n\n"
            + separatedTv.btvAction.join("\n") + "\n\n"
            + separatedTv.btvComedy.join("\n") + "\n\n"
            + separatedTv.btvCinema.join("\n") + "\n\n"
            + separatedTv.starLife.join("\n") + "\n\n"
            + separatedTv.viasatKino.join("\n") + "\n\n"
            + separatedTv.ring.join("\n") + "\n\n";

        outputEl.value = output.trim();
    } else if (selectionChoice === "tvBook") {
        output = separatedTv.bnt1.join("\n") + "\n\n"
            + separatedTv.btv.join("\n") + "\n\n"
            + separatedTv.novaTv.join("\n") + "\n\n"
            + separatedTv.novaNews.join("\n") + "\n\n"
            + separatedTv.bnt2.join("\n") + "\n\n"
            + separatedTv.bnt4.join("\n") + "\n\n"
            + separatedTv.skat.join("\n") + "\n\n"
            + separatedTv.diemaFemily.join("\n") + "\n\n"
            + separatedTv.bulgariaOnAir.join("\n") + "\n\n"
            + separatedTv.btvAction.join("\n") + "\n\n"
            + separatedTv.btvComedy.join("\n") + "\n\n"
            + separatedTv.btvCinema.join("\n") + "\n\n"
            + separatedTv.btvStory.join("\n") + "\n\n"
            + separatedTv.dizi.join("\n") + "\n\n"
            + separatedTv.kinoNova.join("\n") + "\n\n"
            + separatedTv.diema.join("\n") + "\n\n"
            + separatedTv.hbo3.join("\n") + "\n\n"
            + separatedTv.axn.join("\n") + "\n\n"
            + separatedTv.starChanel.join("\n") + "\n\n"
            + separatedTv.starLife.join("\n") + "\n\n"
            + separatedTv.starCrime.join("\n") + "\n\n"
            + separatedTv.hbo.join("\n") + "\n\n"
            + separatedTv.hbo2.join("\n") + "\n\n"
            + separatedTv.cinemax.join("\n") + "\n\n"
            + separatedTv.viasatKino.join("\n") + "\n\n"
            + separatedTv.cinemax2.join("\n") + "\n\n"
            + separatedTv.nationalG.join("\n") + "\n\n"
            + separatedTv.ngWild.join("\n") + "\n\n"
            + separatedTv.viasatNature.join("\n") + "\n\n"
            + separatedTv.bnt3.join("\n") + "\n\n"
            + separatedTv.epicDrama.join("\n") + "\n\n"
            + separatedTv.discovery.join("\n") + "\n\n"
            + separatedTv.viasatExplorer.join("\n") + "\n\n"
            + separatedTv.history.join("\n") + "\n\n"
            + separatedTv.kitchen24.join("\n") + "\n\n"
            + separatedTv.diemaSport.join("\n") + "\n\n"
            + separatedTv.diemaSport2.join("\n") + "\n\n"
            + separatedTv.diemaSport3.join("\n") + "\n\n"
            + separatedTv.novaSport.join("\n") + "\n\n"
            + separatedTv.ring.join("\n") + "\n\n"
            + separatedTv.eurosport.join("\n") + "\n\n"
            + separatedTv.eurosport2.join("\n") + "\n\n"
            + separatedTv.maxSport1.join("\n") + "\n\n"
            + separatedTv.maxSport2.join("\n") + "\n\n"
            + separatedTv.maxSport3.join("\n") + "\n\n"
            + separatedTv.maxSport4.join("\n") + "\n\n";

        tvBookOutput.value = output.trim();
    };

    const dateElBook = document.querySelector("#dateBook p");
    const dateElBookContainer = document.getElementById("dateBook");

    if (dateElBook) {
        addClass(dateElBook, "moveDown", 1000);
    } else {
        addClass(dateEl, "moveDown", 1000);
    }


    if (tvBookInput) {
        setTimeout(() => {
            tvBookInput.value = "";
        }, 500);
    };

    setTimeout(() => {
        inputEl.value = "";
    }, 500);

    const isCorrectDayInput = isCorrectDayInputHandler(matchArr);

    if (dateElBookContainer) {
        dateElBookContainer.style.display = "inline";

        if (isCorrectDayInput) {
            dateElBook.textContent = matchArr;
        };

        if (!isCorrectDayInput) {
            dateElBook.textContent = "Day: undefined!"
        };
    }

    if (dateContainer && dateEl) {
        if (isCorrectDayInput) {
            dateEl.textContent = matchArr;
        };

        if (!isCorrectDayInput) {
            dateEl.textContent = "Day: undefined!"
        };

        dateContainer.style.display = "inline";
    }

}

function onCalc(event) {
    event.preventDefault();

    let calcArea = undefined;
    let calcChars = undefined;
    let calcRows = undefined;


    if (!calcArea) {
        calcArea = document.getElementById("calcAreaBook");
        calcChars = document.getElementById("calcCharsTvBook");
        calcRows = document.getElementById("calcRowsTvBook");
    };

    if (!calcArea) {
        calcArea = document.getElementById("calcArea");
        calcChars = document.getElementById("calcChars");
        calcRows = document.getElementById("calcRows");
    };

    let input = calcArea.value;
    input = input.replaceAll("\x1F", "");
    const rows = utils.calcReturnsCount1(input.split("\n"), tvCalcConstants[tvCalcValue]);
    calcChars.textContent = `Characters count: ${input.length}`;
    calcRows.textContent = `Rows count: ${rows}`;
};


function onResetAll(event) {
    event.preventDefault();

    document.getElementById("inputArea").value = "";
    document.getElementById("outputArea").value = "";
    document.getElementById("calcArea").value = "";
    dateContainer.style.display = "none";
};

function onResetInput() {
    document.getElementById("inputArea").value = "";
};

function onResetOtput() {
    document.getElementById("outputArea").value = "";
    dateContainer.style.display = "none";
};

function onResetCalc(event) {

    event.preventDefault();

    let calcArea = undefined;
    let calcChars = undefined;
    let calcRows = undefined;

    if (!calcArea) {
        calcArea = document.getElementById("calcArea");
        calcChars = document.getElementById("calcChars");
        calcRows = document.getElementById("calcRows");
    };

    if (!calcArea) {
        calcArea = document.getElementById("calcAreaBook");
        calcChars = document.getElementById("calcCharsTvBook");
        calcRows = document.getElementById("calcRowsTvBook");
    };

    calcArea.value = "";
    calcChars.textContent = "Characters count: 0";
    calcRows.textContent = "Rows count: 0"
};

const tvFunctions = {
    deleteByHours(arr, rows, hoursArr) {

        const result = arr;

        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);



        for (let i = 0; i < 7; i++) {
            let row = result[i];


            if (returnsCount > rows) {
                for (let hour of hoursArr) {

                    if (row.startsWith(hour)) {
                        result.splice(i, 1)
                        i--;
                        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                        break;
                    }
                }
            } else {
                break;
            };
        };



        for (let j = result.length - 1; j > result.length / 2; j--) {
            let row = result[j];

            if (returnsCount > rows) {
                for (let hour of hoursArr) {

                    if (row.startsWith(hour)) {
                        result.splice(j, 1)
                        // j++;
                        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                        break;
                    }
                }
            } else {
                break;
            };
        };


        return result;
    },

    deleteByHourAndText(arr, rows, hours, text) {
        const result = arr;
        let returnsCount = utils.calcReturnsCount1(arr, tvCalcConstants[tvCalcValue]);


        if (returnsCount > rows) {
            for (let i = 0; i < result.length; i++) {
                let row = result[i];
                let rowArr = row.split(" ");

                if (returnsCount > rows) {
                    let hour = rowArr[0];

                    if (hours.includes(hour) && rowArr[1] === text) {
                        result.splice(i, 1);
                        i--;
                        returnsCount = utils.calcReturnsCount1(arr, tvCalcConstants[tvCalcValue]);
                    }
                } else {
                    break;
                }
            }
        }

        return result;
    },

    deleteByHourAndTextExcluding(arr, rows, hours, text, text2, text3) {
        const result = arr;
        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);


        if (returnsCount > rows) {
            for (let i = 0; i < result.length; i++) {
                let row = result[i];
                let rowArr = row.split(" ");

                if (returnsCount > rows) {
                    let hour = rowArr.shift();
                    const rest = rowArr.join(" ");
                    const isIncludes = rest.includes(text) || rest.includes(text2) || rest.includes(text3);
                    let isHour = false;

                    hours.forEach((x) => {
                        if (hour.startsWith(x)) {
                            isHour = true;
                        };
                    });

                    if (isHour && !isIncludes) {
                        result.splice(i, 1);
                        i--;
                        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                    }
                } else {
                    break;
                }
            }
        }

        return result;
    },

    replaceText(arr, rows, text, newText) {
        let result = arr;
        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {

                if (returnsCount > rows) {
                    let row = result[i];
                    row = row.replaceAll(text, newText);
                    row = row.replaceAll("  ", " ");
                    result.splice(i, 1, row);
                    returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                } else {
                    break;
                }
            };
        };

        return result;
    },

    replacePattern(arr, rows, pattern, newText) {

        let result = arr;
        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {

                let row = result[i];
                const match = row.match(pattern)

                if (match) {
                    row = row.split(match).join(newText)
                    result.splice(i, 1, row);
                    returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue])
                }

                if (returnsCount <= rows) {
                    break;
                };
            };
        };

        return result;
    },

    addLeadingZero(arr, pattern) {
        let result = arr;

        for (let i = 0; i < result.length; i++) {

            let row = result[i];
            const match = row.match(pattern);

            if (match) {
                row = `0${row}`;
                result.splice(i, 1, row);
            };
        };

        return result;
    },

    replaceTextForce(arr, text, newText) {
        let result = [];

        for (let row of arr) {
            row = row.replaceAll(text, newText);
            row = row.replaceAll("  ", " ");
            result.push(row);
        };

        return result;
    },

    deleteSpecific(arr, text) {
        let result = [];
        for (let row of arr) {
            row = row.replace(text, "");
            row = row.replace("  ", " ");
            result.push(row);
        };

        return result;
    },

    deleteRepetedRows1(arr, rows) {
        let result = arr;
        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {
            let el1 = "";
            let el2 = "";

            for (i = 0; i < result.length; i++) {

                if (returnsCount <= rows) {
                    break;
                }

                let row = result[i];

                let match = row.match(hourPattern);

                let rowArr = row.split(match);

                if (!el1) {
                    el1 = rowArr[1];
                    continue;
                };

                if (el1) {
                    el2 = rowArr[1];
                };

                if (el1 && el2) {

                    if (el1 === el2) {
                        result.splice(i, 1);
                        el2 = "";
                        i--;
                        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                    } else {
                        el1 = el2;
                        el2 = "";
                    }
                }
            }
        }

        return result;
    },

    deleteEndComma(arr) {
        const result = []

        for (let row of arr) {
            result.push(utils.removeComma(row))
        };

        return result;
    },

    deleteGenre(arr, rows) {
        const result = arr;
        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);


        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {
                let row = result[i];
                let rowArr = row.split(" ");

                if (returnsCount > rows) {

                    for (let j = 0; j < rowArr.length; j++) {
                        let word = rowArr[j];
                        word = word.replace(",", "");

                        if (movies.includes(word)) {
                            rowArr.splice(j + 1, rowArr.length - 1);
                            result.splice(i, 1, rowArr.join(" "));
                            returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                            break;
                        };
                    };

                } else {
                    break;
                };

            };

        }

        return result;
    },

    deleteAfterEpisode(arr, rows) {
        const result = arr;
        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);


        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {
                let row = result[i];
                const match = row.match(episodePattern);

                if (match) {
                    let rowArr = row.split(match);
                    row = `${rowArr[0]}${match}`;
                    // row = rowArr[0] + " " + match;
                    result[i] = row;
                    // result.splice(i, 1, row);
                    returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                };

                if (returnsCount <= rows) {
                    break;
                };
            };

        };

        return result;
    },

    deletePatternIncluding(arr, rows, pattern) {
        const result = arr;
        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {
                let row = result[i];
                const match = row.match(pattern);

                if (match) {
                    let rowArr = row.split(match);
                    row = rowArr[0];
                    result.splice(i, 1, row);
                    returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                };

                if (returnsCount <= rows) {
                    break;
                };
            };

        };

        return utils.deleteEmptyReturns(result);
    },

    deleteExcluding(arr, rows, text, rowCharCount) {
        const result = arr;

        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {
                let row = result[i];

                if (returnsCount > rows) {

                    if (row.includes(text) && row.length > rowCharCount) {
                        row = utils.delTextExcluding(row, text);
                        result.splice(i, 1, row);
                        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                    };

                } else {
                    break;
                };
            };
        };
        return result;
    },

    convertAll(arr, rows, rowCharCount) {
        const result = arr;

        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {
                let row = result[i];

                returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

                if (returnsCount > rows) {

                    if (row.includes("режисьор") && row.length > rowCharCount) {
                        row = utils.delTextIncluding(row, "режисьор");
                        result.splice(i, 1, row);
                    };

                } else {
                    break;
                }
            };
        };

        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {
                let row = result[i];

                returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

                if (returnsCount > rows) {
                    if (row.includes("сутрешен блок") && row.length > rows) {
                        row = utils.delTextExcluding(row, "сутрешен блок");
                        result.splice(i, 1, row);
                    };
                } else {
                    break;
                };
            };
        };

        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {
                let row = result[i];

                returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

                if (returnsCount > rows) {

                    if (row.includes("филм") && row.length > rowCharCount) {
                        row = utils.delTextExcluding(row, "филм");
                        result.splice(i, 1, row);
                    };
                } else {
                    break;
                };
            };
        };

        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        for (let i = 0; i < result.length; i++) {
            let el = result[i];
            el = utils.removeComma(el);
            result.splice(i, 1, el);
        }

        return result;

    },

    deleteIncluding(arr, rows, text, rowCharCount) {
        const result = arr;

        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {
                let row = result[i];

                if (returnsCount > rows) {

                    if (row.includes(text) && row.length > rowCharCount) {
                        row = utils.delTextIncluding(row, text);
                        result.splice(i, 1, row);
                        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                    };

                } else {
                    break;
                };
            };
        };

        return result;
    },

    equalization(arr, rows, text, newText) {
        let result = arr;
        result = result.filter((x) => x !== "");
        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount < rows) {
            for (let i = 0; i < result.length; i++) {

                if (returnsCount < rows) {
                    let row = result[i];
                    row = row.replace(text, newText);
                    row = row.replace("  ", " ");
                    result.splice(i, 1, row);
                    returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                } else {
                    break;
                }
            };
        }

        return result
    },

    deleteShortShow(tvArr, rows, time) {
        let result = tvArr;

        result = result.filter((x) => x !== "");
        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {
            for (let i = 0; i < result.length; i++) {

                returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

                if (returnsCount <= rows) {
                    return result;
                }

                let rowFirst = result[i];
                const rowArrFirs = rowFirst.split(" ");
                const hourFirst = rowArrFirs[0];

                const hoursFirst = Number(hourFirst.split(".")[0]);
                const minutesFirst = Number(hourFirst.split(".")[1]);

                const timeStampFirst = (hoursFirst * 60) + minutesFirst;

                let rowSecond = result[i + 1];

                if (rowSecond) {
                    const rowArrSecond = rowSecond.split(" ");
                    const hourSecond = rowArrSecond[0];

                    const hoursSecond = Number(hourSecond.split(".")[0]);
                    const minutesSecond = Number(hourSecond.split(".")[1]);

                    const timeStampSecond = (hoursSecond * 60) + minutesSecond;

                    const diff = timeStampSecond - timeStampFirst;

                    if (diff <= time) {
                        result.splice(i, 1);
                    };

                };
            }
        };

        return result;
    },

    novaAll(novaTvArr, rows) {
        let result = novaFix(novaTvArr, rows, "Като две капки вода", "предаване на NOVA");
        result = novaFix(result, rows, "Сделка или не", "предаване на NOVA");
        result = novaFix(result, rows, "Семейни войни", "предаване на NOVA");
        result = novaFix(result, rows, "Пресечна точка", "публицистичното предаване");
        result = novaFix(result, rows, "Hell’s Kitchen", "риалити");
        result = novaFix(result, rows, "Кошмари в кухнята", "риалити");
        result = novaFix(result, rows, "Шеф под прикритие", "риалити");
        result = novaFix(result, rows, "Събуди се", "предаване на NOVA");
        result = novaFix(result, rows, "Съдебен спор", "съдебно шоу");
        result = novaFix(result, rows, "Изживей България", "предаване на NOVA");
        result = novaFix(result, rows, "Ничия земя", "предаване на NOVA");
        result = novaFix(result, rows, "Темата на NOVA", "предаване на NOVA");
        result = novaFix(result, rows, "Борба до ключ", "риалити");
        result = novaFix(result, rows, "Да хванеш гората", "предаване на NOVA");
        result = novaFix(result, rows, "На фокус с Лора Крумова", "предаване");
        result = novaFix(result, rows, "На фокус след новините", "предаване");
        result = novaFix(result, rows, "The Floor", "телевизионна игра");
        result = novaFix(result, rows, "Иконостас", "Православно предаване");

        result = novaFix(result, rows, "Ревизия", "предаване");
        result = novaFix(result, rows, "Денят на живо", "предаване");
        result = novaFix(result, rows, "Офанзива с Любо Огнянов", "предаване");
        result = novaTvSeriesHandler(result, rows);
        result = novaMovieHandler(result, rows);

        return result;
    },

    deleteExcludingForce(arr, rows, text) {
        const result = arr;

        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {
                let row = result[i];

                if (returnsCount > rows) {

                    if (row.includes(text)) {
                        row = utils.delTextExcluding(row, text);
                        result.splice(i, 1, row);
                        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                    };

                } else {
                    break;
                };
            };
        };
        return result;
    },

    replaceMultipleSpaces(arr) {

        let result = arr.join("/n");

        result = result.split("  ").filter((x) => x !== "").join("").split("/n");

        return result;
    },

    deleteRow(arr, rows, text) {
        const result = arr;
        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {
            for (let i = 0; i < result.length; i++) {
                let row = result[i];
                let foundIndex = row.search(text);

                if (foundIndex !== -1) {
                    result.splice(i, 1);
                    i--;
                }
                returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

                if (returnsCount <= rows) {
                    break;
                }
            }
        }

        return result;
    },

    deleteAllExludingSpecific(arr, rows, text) {
        const result = arr;
        let returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount > rows) {

            for (let i = 0; i < result.length; i++) {
                let row = result[i];
                const isFound = row.search(text) !== -1;

                if (isFound) {
                    const rowArr = row.split(" ");
                    const hour = rowArr.shift();
                    row = `${hour} ${text}`;
                    result.splice(i, 1, row);
                    returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);
                };

                if (returnsCount <= rows) {
                    break;
                };
            };
        };

        return result;
    },

    removeRepeatedPhrases(arr) {
        const result = arr;

        for (let k = 2; k < result.length; k++) {
            const originalParagraph = result[k];
            let paragraph = result[k];
            paragraph = paragraph.replaceAll(",", "");
            const paragraphArr = paragraph.split(" ");
            let startIndex = -1;
            let endIndex = 0;
            let indexDifference = -1;
            let hasStartIndex = false;
            let isInARow = false;
            let counter = 0;
            let isModifiet = false;

            for (let i = 1; i < paragraphArr.length; i++) {
                let word = paragraphArr[i];

                if (!endIndex) {
                    counter = i;
                }

                for (let j = endIndex + 1 + counter; j < paragraphArr.length; j++) {
                    let nexWord = paragraphArr[j];

                    if (word === nexWord && !hasStartIndex) {
                        paragraphArr.splice(startIndex + 1, indexDifference + 1);
                        indexDifference > -1 ? isModifiet = true : "";
                        indexDifference = -1;
                        isInARow = false;

                        startIndex = i;
                        hasStartIndex = true;
                        endIndex = j;
                        counter = 0;
                        break;
                    };

                    if (i === startIndex + 1 && word === nexWord && hasStartIndex && !isInARow) {
                        startIndex = i;
                        endIndex = j;
                        indexDifference = endIndex - startIndex;
                        isInARow = true;
                        break;
                    };

                    if (word === nexWord && isInARow) {
                        startIndex = i;
                        endIndex = j;
                        indexDifference = endIndex - startIndex;
                        break;
                    } else {
                        isInARow = false;
                        hasStartIndex = false;
                    }
                };
            };

            if (indexDifference && hasStartIndex && isInARow) {
                paragraphArr.splice(startIndex + 1, indexDifference + 1);
                isModifiet = true;
            };

            if (isModifiet) {
                paragraph = paragraphArr.join(" ");
                result.splice(k, 1, paragraph);

            };

        };

        return result;
    },

    discoveryFix(arr) {

        let firstRows = 0;
        const result = [];
        let isStartOfTheRow = true;
        let currentRow = [];
        const hourPattern = /^[0-9][0-9]\.[0-9][0-9]/;
        const pattern = /\[[a-zA-Z0-9 \-]+\]/;
        const pattern1 = /\([A-Za-z \/'":\-0-1\.?!,]+\)/;

        for (const row of arr) {
            const match1 = row.match(pattern1);

            if (match1 && firstRows > 1) {
                continue;
            };

            if (firstRows < 2) {
                firstRows++;
                result.push(row);
                continue;
            };

            const match = row.match(hourPattern);

            if (match) {

                if (isStartOfTheRow) {
                    isStartOfTheRow = false;
                    currentRow.push(row.replace(pattern, ""));
                    continue;
                };

                result.push(currentRow.join(" "));
                currentRow = [];
                currentRow.push(row.replace(pattern, ""));
                continue;

            };

            currentRow.push(row.replace(pattern, ""));
        }
        return result;

    }
}

// Utils
const utils = {
    async request(url, method = "GET", body) {
        const options = {
            method
        }

        if (body) {
            options.headers = {
                "content-type": "application/json"
            };

            options.body = JSON.stringify(body);
        };

        try {
            const response = await fetch(`${baseURL}${url}`, options);

            if (!response.ok) {
                const result = await response.json();
                throw result;
            }

            const result = await response.json();

            return result;
        } catch (error) {
            throw error
        };
    },

    deleteEmptyReturns(arr) {
        let text = arr.join("\n");
        text = text.replaceAll("\n\n", "\n");
        arr = text.split("\n");

        return arr;
    },

    delTextIncluding(el, text) {

        const elArr = el.split(" ");

        for (let i = 0; i < elArr.length; i++) {
            const token = elArr[i];

            if (token === text || token === text + ":") {
                elArr.splice(i, elArr.length - 1);
            };
        };

        return elArr.join(" ");
    },

    delTextExcluding(row, text) {

        row = row.replace(text, text + "~")

        const result = row.split("~");

        return result[0];
    },

    removeComma(el) {
        let result = el.trim();

        if (result.endsWith(",") || result.endsWith(";")) {
            elArr = result.split("");
            elArr.splice(elArr.length - 1, 1);

            result = elArr.join("");
        };

        return result;
    },

    calcReturnsCount1(arr, value) {
        let rowsCount = 0;

        if (arr[0] !== "") {
            rowsCount = arr.length;
        };

        const lowChars = ["!", ".", ",", "„", "”"];
        const bigChars = ["Щ", "Ю", "М", "Ж", "М", "Ф"]

        for (let row of arr) {
            let paragraphCharsCount = 0;
            let currentRows = 0;

            for (let i = 0; i < row.length; i++) {
                let char = row[i];

                if (i === 0 || i === 1 || i === 2 || i === 3 || i === 4 || i === 5) {
                    continue;
                }

                if (lowChars.includes(char)) {
                    paragraphCharsCount += 0.5;
                } else if (bigChars.includes(char)) {
                    paragraphCharsCount += 1.5;
                } else {
                    paragraphCharsCount += 1;
                };
            };

            if (paragraphCharsCount > value) {
                currentRows = Math.ceil(paragraphCharsCount / value);
                rowsCount += currentRows - 1;
            };


            paragraphCharsCount = 0;
            currentRows = 0;
        };

        return rowsCount;
    },

    activeLinkHandler(event) {
        const allHrefs = document.querySelectorAll("nav a");
        allHrefs.forEach((x) => x.classList.remove("isActive"));
        event.currentTarget.classList.add("isActive");
    },

    onExtractArchive() {
        let inputDate = document.getElementById("input-date").value;
        const message = document.getElementById("issue");
        const issueSign = document.getElementById("date-and-issue");
        const error = document.getElementById("error");
        error.classList.remove("display-on");
        message.classList.remove("display-off");
        issueSign.classList.remove("display-on");

        if (!inputDate) {
            return;
        };

        const minute = 1000 * 60;
        const hour = minute * 60;
        const day = hour * 24;

        const firstIssue = new Date("11 25 2002");
        let firstIssueMilissec = Date.parse(firstIssue);
        let firstIssueDays = Math.round(firstIssueMilissec / day);

        let now = Date.now();
        let nowDate = new Date(now);
        let string = nowDate.toDateString();
        let nowDateMillisec = Date.parse(string);
        let nowDateDays = Math.round(nowDateMillisec / day);

        let daysFromFirstIssueToNow = nowDateDays - firstIssueDays;

        let issueDate = new Date(inputDate);
        let issueDateMillisec = Date.parse(issueDate);
        let issueInputDateDays = Math.round(issueDateMillisec / day);

        if (issueInputDateDays > nowDateDays + 1) {

            addClass(error, "display-on");
            addClass(message, "display-off");
            return;

        }

        let diff = nowDateDays - issueInputDateDays;

        let issue;
        let holidays = ["01 01 2020", "01 01 2021", "09 05 2021", "12 25 2021", "12 26 2021",
            "12 27 2021", "01 01 2022", "01 02 2022", "04 24 2022", "04 25 2022",
            "12 25 2022", "12 26 2022", "12 27 2022", "01 01 2023", "01 02 2023",
            "04 16 2023", "04 17 2023", "05 07 2023", "12 24 2023", "12 25 2023",
            "12 26 2023", "12 31 2023", "01 01 2024", "05 05 2024", "05 06 2024",
            "12 25 2024", "12 26 2024", "01 01 2025", "04 20 2025", "04 21 2025", "07 09 2025",
            "12 25 2025", "12 26 2025", "01 01 2026", "01 02 2026", "04 12 2026", "04 13 2026",
            "09 06 2026"
        ];
        let holidaysDays = [];
        let counterHolidays = 0;

        for (let el of holidays) {
            let currentDate = new Date(el);
            let currentDateMillisec = Date.parse(currentDate);
            let currentDateDays = Math.round(currentDateMillisec / day);
            holidaysDays.push(currentDateDays);
        }

        if (holidaysDays.includes(issueInputDateDays)) {

            message.textContent = "Holiday! Try another date.";
            message.style.display = "block";
            return;

        }

        for (let el of holidaysDays) {

            if (el >= issueInputDateDays && el <= nowDateDays) {
                counterHolidays++;
            };

        };

        daysFromFirstIssueToNow -= 1033;
        daysFromFirstIssueToNow -= holidays.length;

        diff -= counterHolidays;
        issue = daysFromFirstIssueToNow - diff - 1;

        if (issue < 0) {
            issue = 0;
        }

        message.textContent = `${issue}`;

        addClass(issueSign, "display-on");
        addClass(message, "display-on", 1000);

        return;

    }
}

function separateTv(arr, allTvNames) {
    let separatedTv = {
        bnt1: [],
        btv: [],
        novaTv: [],
        novaNews: [],
        bnt2: [],
        bnt4: [],
        skat: [],
        diemaFemily: [],
        bulgariaOnAir: [],
        btvAction: [],
        btvComedy: [],
        btvCinema: [],
        btvStory: [],
        dizi: [],
        kinoNova: [],
        diema: [],
        hbo3: [],
        axn: [],
        starChanel: [],
        starLife: [],
        starCrime: [],
        hbo: [],
        hbo2: [],
        cinemax: [],
        viasatKino: [],
        cinemax2: [],
        nationalG: [],
        ngWild: [],
        viasatNature: [],
        bnt3: [],
        epicDrama: [],
        discovery: [],
        viasatExplorer: [],
        viasatHistory: [],
        history: [],
        kitchen24: [],
        diemaSport: [],
        diemaSport2: [],
        diemaSport3: [],
        novaSport: [],
        ring: [],
        eurosport: [],
        eurosport2: [],
        maxSport1: [],
        maxSport2: [],
        maxSport3: [],
        maxSport4: []
    };
    let currentTV = "";

    for (let currentRow of arr) {

        if (Object.keys(allTvNames).includes(currentRow)) {
            currentTV = allTvNames[currentRow]
        }

        if (currentTV === "") {
            isError = true;
        } else {
            separatedTv[currentTV].push(currentRow);
        };

    };
    return separatedTv;
};

function novaFix(novaTvArr, rows, fraze, description) {
    let result = novaTvArr;

    result = result.filter((x) => x !== "");
    let returnsCount = 0;


    for (let i = 0; i < result.length; i++) {
        let row = result[i];

        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount <= rows) {
            return result;
        };

        if (row.includes(fraze)) {
            const checkShowName = row.split(" ")[1];

            if (!fraze.startsWith(checkShowName)) {
                continue;
            }

            let newFraze = row.split(" ")[0];
            row = `${newFraze} ${fraze} - ${description}`;
            result.splice(i, 1, row)
        };
    };

    return result;
};

function novaTvSeriesHandler(novaTvArr, rows) {
    let result = novaTvArr;

    result = result.filter((x) => x !== "");
    let returnsCount = 0;

    for (let i = 0; i < result.length; i++) {
        let row = result[i];

        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount <= rows) {
            return result;
        };

        const isTvSeries =
            row.includes("Сериалът") ||
            row.includes("сериалът") ||
            row.includes("сезон") ||
            row.includes("епизод");

        const isTvShow =
            row.includes("водещи") ||
            row.includes("водещ") ||
            row.includes("риалити") ||
            row.includes("предаване") ||
            row.includes("студиото") ||
            row.includes("студио");


        if (isTvSeries && !isTvShow) {

            let newRow = row.split(" - ")[0];
            newRow = `${newRow} - сериал`;
            result.splice(i, 1, newRow);
        }
    }

    return result;
}

function novaMovieHandler(novaTvArr, rows) {
    let result = novaTvArr;

    result = result.filter((x) => x !== "");
    let returnsCount = 0;

    for (let i = 0; i < result.length; i++) {
        let row = result[i];

        returnsCount = utils.calcReturnsCount1(result, tvCalcConstants[tvCalcValue]);

        if (returnsCount <= rows) {
            return result;
        };

        const isTvShow =
            row.includes("водещи") ||
            row.includes("водещ") ||
            row.includes("Водещ") ||
            row.includes("Водещият") ||
            row.includes("водещият") ||
            row.includes("риалити") ||
            row.includes("предаване") ||
            row.includes("Предаване") ||
            row.includes("студиото") ||
            row.includes("студио")

        if (row.length > 85 && !isTvShow) {
            let newRow = row.split(" - ")[0];
            newRow = `${newRow} - игрален филм`;

            result.splice(i, 1, newRow);
        }
    }

    return result;
}

function hideNotification(currentElement) {
    document.getElementById(currentElement)?.classList.remove("radio-container-notify");
    // radioContainerElement.classList.remove("radio-container-notify");
    radioContainerElement.classList.add("radio-container");
    inputEl.classList.remove("tvTextWrong");
    inputEl.classList.remove("radio-container-notify");
    inputEl.classList.add("tvText");
    notifyContainer.style.display = "none";
    spanClose.style.display = "none";
    notifyMessageContainer.style.display = "none";
    messageContainer.style.display = "none";
}

function hideNotificationInput() {
    inputEl.classList.remove("radio-container-notify");
    inputEl.classList.add("tvText");
    notifyContainer.style.display = "none";
    spanClose.style.display = "none";
    notifyMessageContainer.style.display = "none";
    messageContainer.style.display = "none";
}

function closeNotification(divElement, spanElement) {
    // notifyContainer.style.display = "none";
    // spanClose.style.display = "none";
    // notifyMessageContainer.style.display = "none";
    // messageContainer.style.display = "none";
    divElement.style.display = "none";
    spanElement.style.display = "none";
};

let isFirstRenderTvBookView = false;

// Templates and views
function tvBookTemplate(element) {

    if (element) {
        return element;
    };

    const container = document.createElement("div");
    container.setAttribute("id", "tv-book-view");

    container.innerHTML = `
        <img src="./images/tv-book-background.jpg" alt="" class="background tv-book-background">        
        
        

        <section class="input-wraper">
            <div class="input-container">
                <form id="tv-book-form" class="main-form main-form-book">
                    <div class="paper-view-header">
                        <div class="radio-container">
                            <input type="radio" id="tvBook" name="tv-radio" value="tvBook" checked>
                        </div>                    
                    </div>
                    <div class="select-file-button-container">
                        <button class="selectFileBook button" id="listFileBook">Select file</button>
                        <input type="file" id="selectFileBook" accept=".txt" style="display: none">
                    </div>
                    <div class="input">
                        <textarea name="tvText" id="inputBookArea" class="tvText"
                            placeholder="Paste your text here or click the 'Select File' button to choose"></textarea>    
                        <button type="submit" class="convertBtnBook button mainBtn" id="convertBtnTvBook">Convert</button>
                        <div class="tvText-output-wrapper">
                            <span id="dateBook" class="dateBook">
                                <p>Day</p>
                            </span>
                            <textarea name="output" id="outputArea" class="tvText tvText-output"
                                placeholder="The converted text will appear here"></textarea>
                                <div class="calcReset button copyBtn" id="copyBtn">
                                    <span id="copyBtnText">Copy</span>
                                </div>
                        </div>
                        <div class="calc-container">
                            <h2 id="calcCharsTvBook" class="calcChars">Characters count: 0</h2>
                            <h2 id="calcRowsTvBook" class="calcRows">Rows count: 0</h2>
                            <textarea name="calc" id="calcAreaBook" class="calcText"></textarea>
                            <button class="calcBtn button" id="calcBtnTvBook">Calculate chars</button>
                            <button class="calcReset button" id="resetCalcTvBook">Clear</button>
                        </div>
                    </div>
                </form>
            </div>
        
            <div id="tvRenameContainer" class="rename-container">
                <section id="renameWrapper" class="rename-wrapper">
                    <button id="rename" class="tvRename button">Make report</button>
                    <span class="renamedTvMessage" id="renamedTvMessage"></span>
                </section>
                <section id="dates-wrapper" class="dates-wrapper">
                    <div id="custom-date-checkbox-container" class="custom-date-checkbox-container">
                        

                        <div class="switch-container">
                            <h3 class="copy-all-title">custom dates</h3>
                            <div class="copy-all-labesl-wrapper">
                                <h2 class="copy-all-sub-title-cd no">CLOSE</h2>
                                <h2 class="copy-all-sub-title-cd yes">OPEN</h2>
                            </div>
                            <label class="copy-all-switch" for="custom-dates-checkbox">
                                <input class="copy-all-check" type="checkbox" id="custom-dates-checkbox" name="custom-dates-checkbox">
                                <span class="copy-all-slider" id="show-hide-custom-dates" ></span>
                            </label>
                        </div>
                    </div>
                    <div id="date-interval-container" class="date-interval-container">
                        <label for="startDate">Start date: </label>
                        <input type="date" id="startDate">
                        <label for="endDate">Final date: </label>
                        <input type="date" id="endDate">
                    </div>
                    <div class="custom-dates-cover" id="custom-dates-cover">CUSTOM DATES</div>
                </section>
            </div>

            <div class="reportMessageTitleContainer">
                <span class="reportMessageTitle" id="missingFilesCount">Missing files: 0</span>
                <span class="reportMessageTitle1" id="missingDataCount">Missing data: 0</span>
            </div>

            <form id="submitTvData" class="outputTvDate">
                <select name="day" id="day">
                    <option value="Понеделник" name="day">Понеделник</option>
                    <option value="Вторник" name="day">Вторник</option>
                    <option value="Сряда" name="day">Сряда</option>
                    <option value="Четвъртък" name="day">Четвъртък</option>
                    <option value="Петък" name="day">Петък</option>
                    <option value="Събота" name="day">Събота</option>
                    <option value="Неделя" name="day">Неделя</option>
                </select>
                <input type="text" name="date" id="tvBookInputDate" placeholder="examle: 01.01.2024">
                <button class="submitAddTvData button" id="submitAddTvDataBtv">Generate file</button>
            </form>
            <div class="loading-wrapper">
                <div class="loading-line-wrapper">
                    <div class="loading-line" id="loading-line"></div>
                    <span class="percentage" id="percentage"></span>
                </div>    
            </div>
            <button class="submitAddTvData button" id="generateAllTv">Generate All</button>
            <div class="message-container">
                <div class="report-msg" id="report-msg"></div>

                <div>
                    <textarea id="responseMessage" class="responseMessage"></textarea>
                    <textarea id="missingFilesMessage" class="responseMessage"></textarea>
                    <textarea id="missingDataMessega" class="responseMessage"></textarea>
                </div>
            </div>
            <article id="translatedTvState" class="translatedTvState"></article>
        </section>
    `;
    return container;
};

function paperTemplate(element) {

    if (element) {
        return element;
    }

    const container = document.createElement("div");
    container.setAttribute("id", "paper-view");
    container.classList.add("paper-view");

    container.innerHTML = `
    <img src="./images/tv-background-3.jpg" alt="" class="background tv-background">
        <div id="main-container">
            <section class="input-wraper">
                <div class="input-container">
                    <form id="main-form" class="main-form">                    
                        <div class="paper-view-header">
                            <div class="radio-container">
                                <span>Choose a day <span>(optional):</span></span>
                                <select name="tv-radio" id="tvWeek">
                                    <option value="nothing">Day selection</option>
                                    <option value="week">Понеделник-Петък</option>
                                    <option value="saturday">Събота</option>
                                    <option value="sunday">Неделя</option>
                                </select>
                                <details>
                                    <summary>Show more...</summary>
                                    <div class="summary">The selected day option has the highest priority and overwrites the
                                        automatically detected!
                                    </div>
                                </details>
                            </div>
                            <button class="reset-all button" id="resetAll">Clear All</button>
                        </div>
                        <div class="select-file-button-container">
                            <button class="selectFile button" id="listFile">Select file</button>
                            <input type="file" id="selectFile" accept=".txt" style="display: none">
                        </div>

                        <div class="input">
                            <textarea name="tvText" id="inputArea" class="tvText"
                                placeholder="Paste your text here or click the 'Select file' button to choose"></textarea>
                            <button type="submit" id="convertBtn" class="convertBtn button mainBtn">Convert</button>
                            <div class="tvText-output-wrapper">
                                <span id="date" class="date">
                                    <p>Day</p>
                                </span>
                                <textarea name="output" id="outputArea" class="tvText tvText-output"
                                placeholder="The converted text will appear here"></textarea>
                                <div class="calcReset button copyBtn" id="copyBtn">
                                    <span id="copyBtnText">Copy</span>
                                </div>
                            </div>
                                <div class="calc-container">
                                    <h2 id="calcChars" class="calcChars">Characters count: 0</h2>
                                    <h2 id="calcRows" class="calcRows">Rows count: 0</h2>
                                    <textarea name="calc" id="calcArea" class="calcText"></textarea>
                                    <button class="button calcBtn" id="calcBtn">Calculate chars</button>
                                    <button class="calcReset button" id="resetCalc">Clear</button>
                                </div>
                        </div>
                    </form>


                </div>
            </section>

            <section class="buttons">
                <button class="clear1 button" id="resetInput">Clear</button>
                <button class="clear2 button" id="resetOutput">Clear</button>
            </section>

        </div>
    `;

    return container;
};

function weatherTemplate(element) {

    if (element) {
        return element;
    };

    const container = document.createElement("div");
    container.setAttribute("id", "weather");

    container.innerHTML = `
        <img src="./images/weather-forecast.jpg" alt="" class="background weather-background">
        <div class="weather-container">
            <textarea name="input" id=input class="weatherText tvText"></textarea>
            <div id="buttons-container">
              <button id="getBtnBG" class="reset button">Convert</button>
            </div>
        </div>

        <textarea name="currency" value="test" id="exchangeRatesInput">const currencyList = document.querySelectorAll(".center");
        const currencyListArr = Array.from(currencyList);

        const usd = currencyListArr[0].textContent;
        const usdPref = currencyListArr[1].textContent;
        const gbp = currencyListArr[12].textContent;
        const gbpPref = currencyListArr[13].textContent;
        const chf = currencyListArr[27].textContent;
        const chfPref = currencyListArr[28].textContent;
        const jpy = currencyListArr[3].textContent;
        const jpyPref = currencyListArr[4].textContent;

        document.write("Централен курс на БНБ: " + usd + " = " + usdPref + "; " + gbp + " = " + gbpPref + "; " + chf + " = " + chfPref + "; " + jpy + " = " + jpyPref)</textarea>
        <button id="exchangeRates" class="copyCode button">Copy code/ exchange rates</button>
    `

    return container;
}

function utilsTemplate(element) {

    if (element) {
        return element;
    };

    const container = document.createElement("div");
    container.setAttribute("id", "others");

    container.innerHTML = `
    <img src="./images/settings-background.webp" alt="" class="background">
    <div class="utils-wrapper">
        <h2 class="subTitle">Find and replace multiple files</h2>
        <form class="othersForm" id="findReplaceForm">
            <input type="text" name="path" id="path" placeholder="Folder path*">
            <input type="text" name="find" id="find" placeholder="Find*">
            <input type="text" name="changeTo" id="changeTo" placeholder="Replace">
            <input type="text" name="extension" id="extension" placeholder="File extension (Optional)">
            <button class="selectFile button" id="findReplaceButton">Change</button>
            <span class="renamedTvMessage" id="renamedFilesMessage"></span>
            <div class="spinner" id="spinner"></div>
        </form>
        <hr>
        <h2 class="subTitle">Copy issue</h2>
        <form class="othersForm" id="copyIssueForm">
            <div class="copy-issue-ctr">
                <select name="app-type" id="application" class="weekendLabel">
                    <option value="currentIssue" name="currentIssue">Current issue</option>        
                    <option value="Weekend" name="application">Weekend</option>
                    <option value="ZlatnoVreme" name="application">Zlatno vreme</option>
                    <option value="Agro" name="application">Agro</option>
                    <option value="Viara" name="application">Viara</option>
                    <option value="Nedelnik" name="application">Nedelnik</option>
                </select>
                <input type="text" name="current-issue-or-application-number" id="issue" class="issue issue-number" placeholder="Current issue/get DPFs from*">
                <input type="text" id="weekend" class="issue" name="old-photos" placeholder="Photos(Opt)">
                <input type="text" id="app-folder-name" class="issue" name="application-folder-name" placeholder="Application folder name">
                <div class="switch-container">
                    <h3 class="copy-all-title">Copy all files</h3>
                    <div class="copy-all-labesl-wrapper">
                        <h2 class="copy-all-sub-title no">OFF</h2>
                        <h2 class="copy-all-sub-title yes">ON</h2>
                    </div>
                    <label class="copy-all-switch" for="copy-all">
                        <input class="copy-all-check" type="checkbox" id="copy-all" name="copyAll">
                        <span class="copy-all-slider"></span>
                    </label>
                </div>
            </div>
            <div class="copy-issue-ctr">
                <button class="selectFile button" id="copyIssue">Copy</button>
                <textarea id="copyIssueMessage" class="copyIssueMessage"></textarea>
            </div>            
        </form>
        <hr class="mt">
        <h2 class="subTitle">Rename PDF files</h2>
        <form class="othersForm" id="renamePdfFiles">
            <input type="text" name="pathToPDF" id="pathToPDF" placeholder="Folder path*">
            <input type="text" name="currentDayNumber" id="currentDayNumber" placeholder="PDF files number*">
            <button class="selectFile button" id="renamePdf">Rename</button>
        </form>
    </div>
    `

    return container;
};

function archiveTemplate(element) {

    if (element) {
        return element;
    }

    const container = document.createElement("div");
    container.setAttribute("id", "archive-view");

    container.innerHTML = `
    <img src="./images/archive11.png" alt="" class="background">    
    <div class="archive-wrapper">
        <section class="cont-archive">
            <input type="date" id="input-date" placeholder="mm dd yy" class="input-archive" />
            <button type="submit" id="button" class="btn-archive">Extract</button>
        </section>
        <section class="output-content-archive">
            <p class="date-issue-archive" id="date-and-issue">issue number: </p>
            <h3 class="issue-number-archive" id="issue"></h3>
            <p class="date-and-issue-archive" id="error">The input date must be in the past!</p>
        </section>
    </div>
    `;

    return container;
}

function render(template) {
    const rootElement = document.getElementById("root");
    rootElement.replaceChildren(template);
};

function tvBookView(event) {
    utils.activeLinkHandler(event);
    root.classList.remove("weather");
    root.classList.remove("others");
    root.replaceChildren(tvBookTemplate(tvBookTemplateRef));
    tvBookTemplateRef = document.getElementById("tv-book-view");

    const customDatesSwitchElement = document.getElementById("show-hide-custom-dates");
    const dateContainerElement = document.getElementById("date-interval-container");

    tvCalcValue = "book";
    document.querySelector("#tv-book-form").addEventListener("submit", onConvert);
    document.querySelector("#tvBook").style.display = "none";
    document.getElementById("calcBtnTvBook").addEventListener("click", onCalc);
    document.getElementById("resetCalcTvBook").addEventListener("click", onResetCalc);
    document.getElementById("rename").addEventListener("click", onTvRename);
    document.getElementById("submitTvData").addEventListener("submit", onSubmitTvData);
    document.getElementById("generateAllTv").addEventListener("click", onGenerateAllTV);
    const getFileElementBook = document.getElementById("listFileBook");
    const selectFileElementBook = document.getElementById("selectFileBook");
    const coverEl = document.getElementById("custom-dates-cover");

    if (!isFirstRenderTvBookView) {
        getFileElementBook.addEventListener("click", (event) => {
            event.preventDefault();
            selectFileElementBook.click();
        });
        selectFileElementBook.addEventListener("change", () => addFileContent("inputBookArea", selectFileElementBook));

        customDatesSwitchElement.addEventListener("click", onSwitchCoustomDates);
        document.getElementById("copyBtn").addEventListener("click", onCopy);

        isFirstRenderTvBookView = true;
    };

    let customDateState = false;

    function onSwitchCoustomDates() {

        customDateState = !customDateState
        coverEl.style.display = customDateState ? "none" : "flex";

        if (customDateState) {
            dateContainerElement.style.display = "inline-block";

        } else {
            dateContainerElement.style.display = "none";

            document.getElementById("startDate").value = "";
            document.getElementById("endDate").value = "";
        }
    };
};

function tvPaperView(event) {

    if (!paperTemplateRef) {
        render(paperTemplate());
        paperTemplateRef = document.getElementById("paper-view");

        return;
    };

    utils.activeLinkHandler(event);
    root.classList.remove("tv-book");
    root.classList.remove("weather");
    root.classList.remove("others");

    root.replaceChildren(paperTemplate(paperTemplateRef));

    paperTemplateRef = document.getElementById("paper-view");
    tvCalcValue = "paper";
}

function archiveView(event) {
    root.replaceChildren(archiveTemplate(archiveTemplateRef));
    archiveTemplateRef = document.getElementById("archive-view");
    utils.activeLinkHandler(event);

    document.getElementById("button").removeEventListener("click", utils.onExtractArchive);
    document.getElementById("button").addEventListener("click", utils.onExtractArchive);
}

function weatherView(event) {
    utils.activeLinkHandler(event);
    root.classList.remove("tv-book");
    root.classList.remove("others");
    root.replaceChildren(weatherTemplate(weatherTemplateRef));
    weatherTemplateRef = document.getElementById("weather");

    document.getElementById("getBtnBG").addEventListener("click", onWeatherConvert);
    document.querySelector("#exchangeRates").addEventListener("click", exchangeRates);
    document.getElementById("exchangeRatesInput").style.display = "none";
}

let isPending = false;

function utilsView(event) {

    root.replaceChildren(utilsTemplate(utilsTemplateRef));
    utilsTemplateRef = document.getElementById("others");
    utils.activeLinkHandler(event);
    root.classList.add("others");

    document.getElementById("findReplaceForm").addEventListener("submit", onFindAndReplace);
    document.getElementById("copyIssueForm").addEventListener("submit", onCopyIssue);
    // document.getElementById("application").addEventListener("change", onShowIssue);
    document.getElementById("renamePdfFiles").addEventListener("submit", onRenamePdfFiles);
};

// Functions
async function onRenamePdfFiles(event) {
    event.preventDefault();
    const button = document.getElementById("renamePdf");
    button.setAttribute("disabled", true);
    isPending = true;

    const formData = new FormData(event.currentTarget);
    const path = formData.get("pathToPDF");
    const number = formData.get("currentDayNumber");

    if (!path) {
        errorMessageHandler("PDF's path folder is reqiured!", red, "pathToPDF");
        button.removeAttribute("disabled");
        return;
    };

    if (!number) {
        errorMessageHandler("PDF's file number is required!", red, "currentDayNumber");
        button.removeAttribute("disabled");
        return;
    };

    if (isPending) {
        // message.value = "Loading...";
        document.getElementById("renamePdfFiles").appendChild(spinner);
        spinner.style.display = "inline-block";
    };

    try {
        const result = await utils.request("/utils/remane-pdf", "POST", { path, number });
        errorMessageHandler(result.result, green);
    } catch (error) {
        errorMessageHandler(error, red)
    } finally {
        button.removeAttribute("disabled");
        spinner.remove();
        isPending = false;
    }
}

function onShowIssue() {
    const applicationIssue = document.getElementById("weekend");
    const currentIssue = document.getElementById("issue");
    const choice = document.getElementById("application").value;

    if (choice !== "currentIssue" && choice !== "Weekend") {

        currentIssue.setAttribute("disabled", true);
        currentIssue.value = "";

        applicationIssue.style.display = "inline-block"
    };

    if (choice === "currentIssue" || choice === "Weekend") {
        applicationIssue.style.display = "none";
        applicationIssue.value = "";
        currentIssue.removeAttribute("disabled");
    };

    // if (choice === "Weekend") {
    //     currentIssue.removeAttribute("disabled");
    // }
}

async function onFindAndReplace(event) {
    event.preventDefault();

    isPending = true;
    const message = document.getElementById("renamedFilesMessage");

    const findReplaceButton = document.getElementById("findReplaceButton");

    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData);

    if (!data.path) {
        return errorMessageHandler("Folder path is required!", red, "path");
    };

    if (!data.find) {
        return errorMessageHandler("Find is required!", red, "find");
    };

    findReplaceButton.setAttribute("disabled", true);

    if (isPending) {
        message.textContent = "Loading...";
        message.style.color = "black";
        message.style.display = "inline-block";

        document.getElementById("findReplaceForm").appendChild(spinner);
        spinner.style.display = "inline-block";
    }


    try {
        const result = await utils.request("/utils/rename-many", "POST", data);

        message.textContent = result;
        message.style.display = "inline-block";
        message.style.color = green;

        errorMessageHandler(result, green);
    } catch (error) {
        message.textContent = error;
        message.style.color = red;
        message.style.display = "inline-block";

        errorMessageHandler(error, red);
    } finally {
        findReplaceButton.removeAttribute("disabled");
        spinner.remove();
    }

}

async function onCopyIssue(event) {
    event.preventDefault();

    // const choice = document.getElementById("application").value;
    const message = document.getElementById("copyIssueMessage");
    message.value = "";
    message.style.color = "black";

    isPending = true;

    const copyIssueButton = document.getElementById("copyIssue");

    const formData = new FormData(event.currentTarget);

    const applicationType = formData.get("app-type");
    const currentIssueOrAppNumber = formData.get("current-issue-or-application-number");
    const photoOldNumber = formData.get("old-photos");
    const applicationFolderName = formData.get("application-folder-name");
    const copyAllFiles = formData.get("copyAll");

    if (!currentIssueOrAppNumber && (applicationType === "currentIssue" || applicationType === "Weekend")) {
        return errorMessageHandler("Issue number is required!", red, "issue");
    };

    if ((applicationType !== "currentIssue" && applicationType !== "Weekend") && !photoOldNumber) {
        return errorMessageHandler("Photo old is required!", red, "weekend");
    };

    if ((applicationType !== "currentIssue" && applicationType !== "Weekend") && !currentIssueOrAppNumber) {
        const choice = confirm("There is no newspaper issue number given! Do you want to continue without copy the PDF files?");

        if (!choice) {
            return;
        };

    };

    if (applicationType === "currentIssue" && (applicationFolderName.endsWith("w") || applicationFolderName.endsWith("W"))) {
        const choice = confirm("If you want to copy the weekend edition of the newspaper, please select 'Weekend' option from the drop-down menu. Otherwise, check the newspapper issue. Do you want to continue anyway?");

        if (!choice) {
            return;
        };
    }

    if (applicationType === "Weekend" && (!applicationFolderName.endsWith("w") && !applicationFolderName.endsWith("W"))) {
        const choice = confirm("This newspaper issue does not met the criteria of an weekend edition number. Do you want to continue anyway?");

        if (!choice) {
            return;
        };
    };

    copyIssueButton.setAttribute("disabled", true);

    if (isPending) {
        message.value = "Loading...";
        document.getElementById("copyIssueForm").appendChild(spinner);
        spinner.style.display = "inline-block";
    };


    try {

        const result = await utils.request("/issue-addons/copy", "POST", {
            currentIssueOrAppNumber,
            applicationType,
            photoOldNumber,
            copyAllFiles,
            applicationFolderName
        });

        message.value = result.copyFiles;
        message.style.color = green;
        errorMessageHandler(result.copyFiles, green);

        if (result.existing) {

            setTimeout(() => {
                message.style.color = "darkgoldenrod";
                message.value = `${result.copyFiles}\n${result.existing}`;
                errorMessageHandler("", yellow, "", result.existing);
            }, 1000);

        };

    } catch (error) {
        message.value = error;
        message.style.color = red;

        errorMessageHandler(error, red);
    } finally {
        copyIssueButton.removeAttribute("disabled");
        spinner.remove();
    };
}

function onWeatherConvert() {
    const inputEl = document.getElementById("input");
    let input = inputEl.value;
    input = input.replaceAll(". ", ".");
    const inputArr = input.split("\n");

    const result = [];

    addClass(inputEl, "rotate", 1000);

    if (inputArr[0].startsWith("София")) {

        for (let i = 0; i < inputArr.length; i++) {
            let el = inputArr[i];
            const elConverted = replaceSpaces(el);


            const elArr = elConverted.split(" ");
            const finalEl = elArr.splice(1, 2);
            result.push(finalEl);
        }

        let output = result.join("\n");
        output = output.replaceAll("\t\n", "\n");
        output = output.replaceAll(",", "");

        inputEl.value = output.trim();
    } else if (inputArr[0].startsWith("н.")) {
        for (let i = 0; i < inputArr.length; i++) {
            let el = inputArr[i];
            const elConverted = replaceSpaces(el);


            const elArr = elConverted.split(" ");
            elArr.splice(2, 1);
            elArr.shift();
            const finalEl = elArr.splice(0, 3);

            result.push(finalEl);
        }

        let output = result.join("\n");
        output = output.replaceAll("\t\n", "\n");
        output = output.replaceAll("\n\t", "\n");
        output = output.replaceAll(",", "");

        inputEl.value = output.trim();
    } else {
        return;
    }
}

function exchangeRates() {
    const code = document.getElementById("exchangeRatesInput");
    code.select();

    navigator.clipboard.writeText(code.value);
    window.location.replace("https://www.bnb.bg/Statistics/StExternalSector/StExchangeRates/StERForeignCurrencies/index.htm");
}

function replaceSpaces(text) {
    let index = text.search("  ");

    while (index >= 0) {
        text = text.replace("  ", " ");

        index = text.search("  ");
    }

    return text
};

let allTvForGenerate = null;

async function onTvRename(event) {
    const makeReportButton = event.currentTarget;
    makeReportButton.setAttribute("disabled", true);

    const tvMessage = document.getElementById("responseMessage");
    const missingFilesMessage = document.getElementById("missingFilesMessage");
    const missingFilesMessageCount = document.getElementById("missingFilesCount");
    const missingDataMessage = document.getElementById("missingDataMessega");
    const missingDataMessageCount = document.getElementById("missingDataCount");
    const translatedTvState = document.getElementById("translatedTvState");

    const customStartDate = document.getElementById("startDate").value;
    const customFinalDate = document.getElementById("endDate").value;
    const date1 = new Date(customStartDate);
    const date2 = new Date(customFinalDate);
    const currentDate = new Date();

    if (currentDate.getDay() !== 1 && currentDate.getDay() !== 2 && (isNaN(date1.getDate()) || isNaN(date2.getDate()))) {
        return errorMessageHandler("Please select dates manualy!", red, "dates-wrapper");
    };

    if (date1 > date2) {
        return errorMessageHandler("Starting date must be befor ending date!", red);
    }

    const oneDayLong = 86400000;

    if (oneDayLong * 7 < date2 - date1) {
        const daysCount = (date2 - date1) / oneDayLong;

        const choice = confirm(`Too long period of time! Are you sure you want a report for ${daysCount} days`);

        if (!choice) {
            return;
        }
    }

    const message = document.getElementById("renamedTvMessage");

    isPending = true;

    if (isPending) {
        message.textContent = "Loading...";
        message.style.display = "inline";
        message.style.color = "black";

        document.getElementById("renameWrapper").appendChild(spinner);
        spinner.style.display = "inline-block";
    }

    try {

        const result = await utils.request("/tv/base-decode-report", "POST", { customStartDate, customFinalDate });

        allTvForGenerate = result.datesToCheck;

        message.textContent = `${result.renamedFilesCount} files have been renamed`
        message.style.display = "inline";
        message.style.color = green;

        errorMessageHandler(`${result.renamedFilesCount} files have been renamed`, green);

        missingFilesMessage.textContent = `${result.missingFiles.join("\n")}`;
        missingFilesMessageCount.textContent = `Missing files: ${result.missingFiles.length}`
        missingFilesMessageCount.style.color = result.missingFiles.length === 0 ? green : red;

        missingDataMessage.value = result.missingData;
        missingDataMessageCount.textContent = `Missing data: ${result.allMissindData}`;
        missingDataMessageCount.style.color = result.allMissindData > 0 ? red : green;

        tvMessage.value = `Report for \n${result.datesToCheck.join("\n")}`;

        translatedTvState.textContent = `dizi.txt - ${result.translatedTvState}`
        translatedTvState.style.backgroundColor = result.translatedTvState === "cached" ? red : green;
        width = 1;
        percentageCounter = 0;

    } catch (error) {
        message.textContent = error.message;
        message.style.color = red;

        errorMessageHandler(error, red)
    } finally {
        isPending = false;
        spinner.remove();
        makeReportButton.removeAttribute("disabled");
    };
};

let width = 1;
let percentageCounter = 0;

async function onGenerateAllTV() {

    if (width > 1) {
        return
    };

    if (!allTvForGenerate || allTvForGenerate.length === 0) {
        return errorMessageHandler("Create a report before generating the files", red, "tvRenameContainer");
    };

    const makeReportButton = document.getElementById("rename");
    makeReportButton.setAttribute("disabled", true);
    const generateButton = document.getElementById("generateAllTv");
    const loadingLine = document.getElementById("loading-line");
    const percentageSpan = document.getElementById("percentage");

    generateButton.setAttribute("disabled", true);

    try {
        const response = await utils.request("/tv/create-all", "POST", allTvForGenerate);
        document.getElementById("report-msg").querySelectorAll("*").forEach((x) => x.remove());

        loadingLine.style.display = "block";

        const interval = setInterval(() => {
            loadingLine.style.width = `${width}px`;
            width += 1.05;
        }, 15);

        const intervalPercentage = setInterval(() => {
            percentageSpan.textContent = `${percentageCounter}%`;
            percentageCounter++;
        }, 30)

        setTimeout(() => {
            clearInterval(interval);
            clearInterval(intervalPercentage);
            percentageSpan.textContent = `100%`;
        }, 3000);

        allTvForGenerate.forEach((x) => {
            setTimeout(() => {
                const span = document.createElement("span");
                span.classList.add("span-report-msg");
                span.textContent = `✅ ${x}`
                document.getElementById("report-msg").appendChild(span);
            }, 500 * allTvForGenerate.indexOf(x));
        })

        setTimeout(() => {
            generateButton.removeAttribute("disabled");
            makeReportButton.removeAttribute("disabled");
        }, 5000);
    } catch (error) {
        errorMessageHandler(error, red);
    }
};

async function onSubmitTvData(event) {
    event.preventDefault();
    isPending = true;

    const message = document.getElementById("renamedTvMessage");

    const submitTvDataButton = document.getElementById("submitAddTvDataBtv");

    const formData = new FormData(event.currentTarget);

    const data = Object.fromEntries(formData);

    if (!data.day || !data.date) {
        return errorMessageHandler("Day and date is required!", red, "tvBookInputDate");
    };

    const regex = /^\d\d.\d\d.\d\d\d\d$/

    const match = data.date.match(regex);

    if (!match) {
        return errorMessageHandler(`Invalid date format! Should be: 'dd.mm.year' receive: '${data.date}'`, red, "tvBookInputDate");
    };

    const dateTokens = data.date.split(".");

    if (dateTokens[0] < 1 || dateTokens[0] > 31) {
        return errorMessageHandler(`Invalid day! \n Should be between 1 and 31 receive" '${dateTokens[0]}'`, red, "tvBookInputDate");
    };

    if (dateTokens[1] < 1 || dateTokens[1] > 12) {
        return errorMessageHandler(`Ivalid month! \n Should be between 1 and 12 receive: '${dateTokens[1]}'`, red, "tvBookInputDate");
    };

    submitTvDataButton.setAttribute("disabled", true);

    if (isPending) {
        message.textContent = "Loading...";
        message.style.display = "inline";
        message.style.color = "black";

        document.getElementById("renameWrapper").appendChild(spinner);
        spinner.style.display = "inline-block";
    }

    try {

        const result = await utils.request("/tv/create-one", "POST", data);

        if (typeof (result) === "string") {
            return errorMessageHandler(result, green);
        };

        const reportMessage = result.join("\n");
        const reportMissingFilesMessage = result.filter((x) => x.includes("File is missing!"));
        const reportMissingDataMessage = result.filter((x) => x.includes("NO DATA!"))

        const tvMessage = document.getElementById("responseMessage");
        const missingFilesMessage = document.getElementById("missingFilesMessage");
        const missingDataMessage = document.getElementById("missingDataMessega");

        const missingFilesCount = document.getElementById("missingFilesCount");
        missingFilesCount.textContent = `Missing files: ${reportMissingFilesMessage.length}`;

        const missingDataCount = document.getElementById("missingDataCount");
        missingDataCount.textContent = `Missing data: ${reportMissingDataMessage.length}`;

        if (reportMissingFilesMessage.length > 0) {
            missingFilesCount.style.color = red;
        } else {
            missingFilesCount.style.color = green;
        }

        if (reportMissingDataMessage.length > 0) {
            missingDataCount.style.color = red;
        } else {
            missingDataCount.style.color = green;
        };

        tvMessage.value = reportMessage;
        missingFilesMessage.value = reportMissingFilesMessage.join("\n");
        missingDataMessage.value = reportMissingDataMessage.join("\n");

        const fileName = document.getElementById("tvBookInputDate").value;

        message.textContent = `A file for "${fileName}" has been generated!`;
        message.style.color = green;

        errorMessageHandler(`A file for "${fileName}" has been generated!`, green);

    } catch (error) {

        if (error === "Failed to fetch") {
            message.textContent = `${error}. \nThe server is probably not working!`;
            message.style.display = "block-inline";
            message.style.color = red;
            return;
        }

        message.textContent = error;
    } finally {
        // message.textContent = "";
        isPending = false;
        submitTvDataButton.removeAttribute("disabled");
        spinner.remove();
    }
};

function addFileContent(input, selectElememt) {
    const inputArea = document.getElementById(input);
    const file = selectElememt.files[0];

    const outputArea = document.getElementById("outputArea");
    outputArea.value = "";

    if (!file) {
        return;
    };

    const reader = new FileReader();

    reader.onload = (event) => {
        inputArea.value = event.target.result;
    };

    reader.readAsText(file);
}

function selectionChoiceHandler(radio, weekMatch, saturdayMatch, sundayMatch) {
    if (radio === "tvBook") {
        return "tvBook";
    };

    if (radio === "week" || (radio === "nothing" && weekMatch)) {
        return "week";
    };

    if (radio === "saturday" || (radio === "nothing" && saturdayMatch)) {
        return "saturday";
    };

    if (radio === "sunday" || (radio === "nothing" && sundayMatch)) {
        return "sunday";
    };
}

function isMatchHandler(radio, weekMatch, saturdayMatch, sundayMatch) {
    if (radio === "tvBook" ||
        radio === "nothing" ||
        (radio === "week" && weekMatch) ||
        (radio === "saturday" && saturdayMatch) ||
        (radio === "sunday" && sundayMatch)) {
        return true;
    }

    return false;
}

function isCorrectDayInputHandler(matchArr) {
    if (matchArr && (matchArr.startsWith("Понеделник") ||
        matchArr.startsWith("Вторник") ||
        matchArr.startsWith("Сряда") ||
        matchArr.startsWith("Четвъртък") ||
        matchArr.startsWith("Петък") ||
        matchArr.startsWith("Събота") ||
        matchArr.startsWith("Неделя")
        && matchArr.length < 30)) {
        return true;
    };

    return false;
};

function errorMessageHandler(message, color, currentElement, additionalMessage) {

    if (message) {
        document.getElementById(currentElement)?.classList.add("radio-container-notify");
        errorContainer.textContent = message;
        notifyContainer.style.display = "flex";
        notifyContainer.style.background = color;
        spanClose.style.display = "flex";
    };

    if (additionalMessage) {
        messageContainer.textContent = additionalMessage;
        notifyMessageContainer.style.display = "flex";
        notifyMessageContainer.style.background = "darkgoldenrod";
        spanClose.style.display = "flex";
    };

    setTimeout(() => hideNotification(currentElement), 5000);
}

function addClass(element, className, time) {
    element.classList.add(className);

    if (time) {
        setTimeout(() => {
            element.classList.remove(className)
        }, time);
    }
}
