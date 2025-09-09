import { get as getExpenditures } from './expenditures.repository.mjs';
import { getTemplate } from './get-template.module.mjs';
import { sortExpenditures } from './sortExpenditures.module.mjs';
import { mapExpendituresToHTML } from './mapExpendituresToHTML.mjs';
import {groupExpendituresByMerchant} from "./groupByMerchant.mjs";
import { roundAmounts } from './roundAmounts.module.mjs';

export async function getExpendituresHtml(outputFolder) {
    const expenditures = await getExpenditures(outputFolder);
    const template = await getTemplate();
    const expendituresGroupedByMerchant = groupExpendituresByMerchant(expenditures);
    const expendituresSorted = sortExpenditures(expendituresGroupedByMerchant);
    const expendituresRounded = roundAmounts(expendituresSorted);
    const expendituresHtml = mapExpendituresToHTML(expendituresRounded);
    return template.replace('{{EXPENDITURES}}', expendituresHtml);
}
