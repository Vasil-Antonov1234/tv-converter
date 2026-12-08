import { EOL } from "os";
import fixDateDoxcHandler from "./fixDateDoxcHandler.js";
import { fixDoxcTvHandler } from "./fixDoxcTvHandler.js";
import { handleDay } from "./handleDay.js";

export function handleFixTv(encodedTV, tv) {

    let result = "";

    if (tv === "dizi.txt") {
        result = encodedTV.replaceAll("---", "");
    };

    if (tv === "FilmBox Basic.txt") {
        result = `FilmBox Basic${EOL}${EOL}${encodedTV}`;
    };

    if (tv.endsWith(".docx")) {
        const tvArr = fixDateDoxcHandler(encodedTV);
        result = fixDoxcTvHandler(tvArr, tv);
    };

    if (tv === "disc.txt") {
        const tvArr = [];
        
        for (let row of encodedTV.split(EOL)) {
            const match = row.match(/^(понеделник|втopник|сряда|четвъртък|петък|събота|неделя)\s+(0?[1-9]|[12]\d|3[01])\.(0?[1-9]|1[0-2])\.(\d{4})$/);

            if (match) {
                row = handleDay(row);
            };

            tvArr.push(row);
        };

        result = tvArr.join(EOL);
    };

    return result;
}