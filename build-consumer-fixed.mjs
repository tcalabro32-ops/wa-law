import { readFileSync, writeFileSync } from "node:fs";

const W = {
  goods: "Bring the receipt, the goods and any photos.",
  court: "Bring the court papers and the regulator's notice.",
  contract: "Bring the contract, the receipt and any emails.",
  general: "Bring the advertisement, the contract and any messages.",
};
const of = (n) => (n >= 224 && n <= 253 ? W.court : n >= 254 ? W.contract : n >= 151 && n <= 223 ? W.goods : W.general);

// Explicit write-ups for the provisions a reader is most likely to need.
const F = {
  "s 1": { pl: "The ACL (WA) applies as a WA law through the Fair Trading Act and its application law.", el: ["That the supply, conduct or contract is in trade or commerce"], pen: "No penalty; it is the application section.", wear: W.general },
  "s 2": { pl: "This section defines the terms used across the Schedule, including acquire, supply, goods and services.", el: ["That a defined term is in issue"], pen: "No penalty; it is the definition section.", wear: W.general },
  "s 5": { pl: "Covers when donations count as supplies or acquisitions.", el: ["That goods or services were donated", "That the donation is treated as a supply"], wear: W.general },  "s 16": { pl: "Says a bad part of a contract can be cut out without killing the rest.", el: ["That a term or part is invalid", "That the rest can still stand"] },
  "s 66": { pl: "A supplier must display the required consumer notices where they can be seen.", el: ["That the business supplies goods or services", "That the notice was not displayed"] },
  "s 67": { pl: "Says which law applies when another law conflicts with this Schedule.", el: ["That another law conflicts"] },
  "s 86": { pl: "Bans supplying goods or services during the termination period of an unsolicited agreement.", el: ["That an unsolicited agreement was terminated", "That supply continued"] },
  "s 90": { pl: "A consumer cannot waive the rights given by this Division.", el: ["That a purported waiver was signed"] },
  "s 157": { pl: "Bait advertising is an offence.", el: ["That goods were advertised", "That they were not available in reasonable quantities"] },
  "s 167": { pl: "Referral selling is an offence unless the benefit is disclosed and depends on the sale.", el: ["That a referral offer was made", "That the disclosure rule was broken"] },
  "s 169": { pl: "A supplier must display the required consumer notices where they can be seen.", el: ["That the business supplies goods or services", "That the notice was not displayed"] },
  "s 179": { pl: "Bans supplying goods or services during the termination period of an unsolicited agreement.", el: ["That an unsolicited agreement was terminated", "That supply continued"] },
  "s 183": { pl: "A consumer cannot waive the rights given by this Division.", el: ["That a purported waiver was signed"] },
  "s 226": { pl: "It is a defence that the contravention was a reasonable mistake or another person's act.", el: ["That the cause was a reasonable mistake or another's conduct"] },
  "s 264": { pl: "Replacement goods carry the same guarantees as the originals.", el: ["That goods were replaced", "That the replacement failed a guarantee"] },  "s 3(10)": { el: ["That the goods or services were acquired", "That the supplier claims you are not a consumer"], pen: "No penalty; it is a presumption.", wear: "Bring the receipt and the advertisement." },
  "s 4": { pl: "A representation about a future matter must be based on reasonable grounds.", el: ["That a representation was made about a future matter", "That there were no reasonable grounds"], pen: "Civil penalty; the amount is set by s 224.", wear: W.general },
  "s 6": { pl: "Two bodies corporate are related if one holds or controls the other, or both are under common control.", el: ["That the two bodies are related as defined"], pen: "No penalty; it is a definition.", wear: W.general },
  "s 7": { pl: "The manufacturer is the grower, producer, importer or brand owner, not only the seller.", el: ["That the person falls into one of the listed categories"], pen: "No penalty; it is a definition.", wear: W.general },
  "s 10": { pl: "A person must not assert a right to payment for unsolicited goods or services.", el: ["That goods or services were unsolicited", "That payment was asserted"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 18": { pl: "A person must not, in trade or commerce, engage in misleading or deceptive conduct.", el: ["That the conduct was in trade or commerce", "That it was misleading or deceptive, or likely to mislead"], pen: "Civil penalty; the amount is set by s 224.", wear: W.general },
  "s 20": { pl: "Unconscionable conduct under the general law is banned, not only the statutory version.", el: ["That a party was at a special disadvantage", "That the stronger party took unconscientious advantage"], pen: "Civil penalty; the amount is set by s 224.", wear: W.contract },
  "s 21": { pl: "A person must not, in trade or commerce, act unconscionably in supplying or acquiring goods or services.", el: ["That the conduct was in connection with goods or services", "That the conduct was unconscionable in all the circumstances"], pen: "Civil penalty; the amount is set by s 224.", wear: W.contract },
  "s 22A": { pl: "A representation about a future matter is presumed misleading if there were no reasonable grounds.", el: ["That a representation was made about a future matter", "That the maker had no reasonable grounds"], pen: "Civil penalty; the amount is set by s 224.", wear: W.general },
  "s 23": { pl: "A term in a standard form consumer or small business contract is void if it is unfair.", el: ["That the contract is standard form and consumer or small business", "That the term is unfair under s 24", "That the term is not a main subject matter or price term"], pen: "Civil penalty; the amount is set by s 224.", wear: W.contract },
  "s 24": { pl: "A term is unfair if it causes a significant imbalance, is not reasonably necessary and would cause detriment.", el: ["That there is a significant imbalance in the parties' rights", "That the term is not reasonably necessary to protect the supplier", "That the term would cause detriment if enforced"], pen: "Civil penalty; the amount is set by s 224.", wear: W.contract },
  "s 25": { pl: "This section lists examples of terms that may be unfair, such as unilateral variation or exit fees.", el: ["That the contract contains one of the listed kinds of term"], pen: "Civil penalty; the amount is set by s 224.", wear: W.contract },
  "s 27": { pl: "A standard form contract is presumed where one party prepared it and the other had no real say.", el: ["That the contract was prepared by one party", "That the other party had no effective opportunity to negotiate"], pen: "No penalty; it is a presumption.", wear: W.contract },
  "s 29": { pl: "A person must not make false or misleading representations about goods or services in trade or commerce.", el: ["That a representation was made about goods or services", "That it was false or misleading", "That it was made in trade or commerce"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 30": { pl: "False or misleading representations about the sale of land are banned.", el: ["That a representation was made about land", "That it was false or misleading"], pen: "Offence; the penalty is set by s 224.", wear: W.contract },
  "s 31": { pl: "Misleading conduct about employment, including the type of work and its conditions, is banned.", el: ["That a representation was made about employment", "That it was misleading"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 32": { pl: "Offering rebates, gifts or prizes must be done honestly, and the offer must be honoured.", el: ["That a rebate, gift or prize was offered", "That the offer was misleading or not honoured"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 33": { pl: "Misleading conduct about the nature, manufacture or characteristics of goods is banned.", el: ["That a representation was made about the goods", "That it was misleading"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 34": { pl: "Misleading conduct about the nature or characteristics of services is banned.", el: ["That a representation was made about the services", "That it was misleading"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 35": { pl: "Bait advertising is banned: advertised goods must be available in reasonable quantities at the advertised price.", el: ["That goods or services were advertised at a price", "That they were not available in reasonable quantities", "That the shortage was not disclosed"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 36": { pl: "A supplier must not accept payment if it does not intend to supply, or cannot supply in time.", el: ["That payment was accepted", "That there was no intention or capacity to supply in time"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 39": { pl: "A person must not send an unsolicited credit or debit card, apart from a renewal.", el: ["That a card was sent", "That it was not requested and not a renewal"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 40": { pl: "A person must not assert a right to payment for unsolicited goods or services.", el: ["That the goods or services were unsolicited", "That payment was demanded"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 44": { pl: "Taking part in a pyramid scheme is banned.", el: ["That the scheme is a pyramid scheme", "That the person participated"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 47": { pl: "Multiple pricing is banned: one price must be displayed for each item.", el: ["That more than one price was displayed", "That the prices differed"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 48": { pl: "A single total price must be stated for goods or services, including all charges.", el: ["That a price was stated", "That the single price was not stated"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 49": { pl: "Referral selling is banned unless the benefit is disclosed and depends on the sale.", el: ["That a referral selling offer was made", "That the required disclosure was missing"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 50": { pl: "A person must not use physical force, undue harassment or coercion in trade or commerce.", el: ["That force, harassment or coercion was used", "That it was in connection with goods or services"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 51": { pl: "A supplier guarantees that it has the right to sell the goods.", el: ["That goods were supplied", "That the supplier did not have clear title"], pen: "No penalty; a guarantee is enforced through s 259.", wear: W.goods },
  "s 52": { pl: "A consumer guarantees quiet possession, free from a claim by a third party.", el: ["That the consumer's possession was disturbed", "That a third party had a lawful claim"], pen: "No penalty; a guarantee is enforced through s 259.", wear: W.goods },
  "s 53": { pl: "Goods must be free of undisclosed securities, charges or encumbrances.", el: ["That a security or charge existed", "That it was not disclosed"], pen: "No penalty; a guarantee is enforced through s 259.", wear: W.goods },
  "s 54": { pl: "Goods must be of acceptable quality: fit for purpose, safe, durable and free from defects.", el: ["That goods were supplied to a consumer", "That they were not of acceptable quality"], pen: "No penalty; the consumer remedies are in s 259.", wear: W.goods },
  "s 55": { pl: "Goods must be reasonably fit for any purpose the consumer disclosed, or the supplier claimed.", el: ["That a purpose was disclosed or a representation made", "That the goods were not fit for it"], pen: "No penalty; the consumer remedies are in s 259.", wear: W.goods },
  "s 56": { pl: "Goods must match their description.", el: ["That goods were supplied by description", "That they did not match it"], pen: "No penalty; the consumer remedies are in s 259.", wear: W.goods },
  "s 57": { pl: "Goods supplied by sample or demonstration must match the sample and be free of hidden defects.", el: ["That goods were supplied by sample or on demonstration", "That they did not match, or had a hidden defect"], pen: "No penalty; the consumer remedies are in s 259.", wear: W.goods },
  "s 58": { pl: "The supplier guarantees repairs and spare parts are available for a reasonable time.", el: ["That the goods need repair or parts", "That they were not reasonably available"], pen: "No penalty; the consumer remedies are in s 259.", wear: W.goods },
  "s 59": { pl: "Express warranties must be honoured.", el: ["That a warranty was given", "That it was not honoured"], pen: "No penalty; the consumer remedies are in s 259.", wear: W.goods },
  "s 60": { pl: "Services must be supplied with due care and skill.", el: ["That a service was supplied to a consumer", "That care and skill fell short"], pen: "No penalty; the remedies are in s 267.", wear: W.general },
  "s 61": { pl: "Services must be fit for the purpose the consumer made known, or the result the supplier promised.", el: ["That a purpose or result was made known", "That the service was not fit for it"], pen: "No penalty; the remedies are in s 267.", wear: W.general },
  "s 62": { pl: "Services must be supplied within a reasonable time where no time is fixed.", el: ["That no time was agreed", "That the delay was unreasonable"], pen: "No penalty; the remedies are in s 267.", wear: W.general },
  "s 64": { pl: "The consumer guarantees cannot be excluded or limited by a contract term.", el: ["That a term purports to exclude or restrict a guarantee"], pen: "No penalty; the term is void.", wear: W.contract },
  "s 64A": { pl: "Liability for a failure to comply with a guarantee can sometimes be limited, but not for consumer goods.", el: ["That the goods or services were not of a kind for personal use", "That the limitation is fair and reasonable"], pen: "No penalty; it limits liability.", wear: W.contract },
  "s 73": { pl: "Door-to-door sales are limited to set permitted hours.", el: ["That an unsolicited agreement was negotiated", "That the visit was outside the permitted hours"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 96": { pl: "A lay-by agreement must be in writing and signed, and must state the terms.", el: ["That a lay-by agreement was made", "That it was not in writing or was incomplete"], pen: "Offence; the penalty is set by s 224.", wear: W.contract },
  "s 99B": { pl: "A gift card must be redeemable for at least 3 years.", el: ["That a gift card was supplied", "That it expires sooner than 3 years"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 99D": { pl: "Gift card terms must not allow post-supply fees.", el: ["That a gift card was supplied", "That a post-supply fee applies"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 100": { pl: "A supplier must give a proof of transaction within 7 days if asked.", el: ["That goods or services were supplied", "That a proof of transaction was requested and not given"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 101": { pl: "A consumer can ask for an itemised bill, and the supplier must give one within 7 days.", el: ["That a bill was requested", "That an itemised bill was not given"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 106": { pl: "Supplying consumer goods that do not comply with a safety standard is banned.", el: ["That a safety standard applied", "That the goods did not comply", "That they were supplied"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 107": { pl: "Supplying product related services that do not comply with a safety standard is banned.", el: ["That a safety standard applied", "That the service did not comply", "That it was supplied"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 118": { pl: "Supplying consumer goods covered by a ban is banned.", el: ["That a ban applied to the goods", "That they were supplied while banned"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 122": { pl: "The regulator can order a compulsory recall of unsafe consumer goods.", el: ["That the goods are unsafe", "That a recall notice was issued", "That it was not complied with"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 127": { pl: "A supplier must comply with a recall notice.", el: ["That a recall notice was served", "That it was not complied with"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 131": { pl: "A supplier must report consumer goods linked to a death or serious injury within 2 days.", el: ["That the goods caused death or serious injury", "That the report was not given in time"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 136": { pl: "Supplying goods that do not comply with an information standard is banned.", el: ["That an information standard applied", "That the goods did not comply"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 151": { pl: "The offence version of s 29: false or misleading representations about goods or services.", el: ["That a representation was made in trade or commerce", "That it was false or misleading"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 165": { pl: "Multiple pricing, with different prices displayed, is an offence.", el: ["That more than one price was displayed", "That the prices differed"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 188": { pl: "A lay-by agreement must be in writing and signed, and must state the terms.", el: ["That a lay-by agreement was made", "That it was not in writing or was incomplete"], pen: "Offence; the penalty is set by s 224.", wear: W.contract },
  "s 191A": { pl: "A gift card must be redeemable for at least 3 years.", el: ["That a gift card was supplied", "That it expires sooner than 3 years"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 191C": { pl: "Gift card terms must not allow post-supply fees.", el: ["That a gift card was supplied", "That a post-supply fee applies"], pen: "Offence; the penalty is set by s 224.", wear: W.general },
  "s 192": { pl: "A warranty against defects must meet the prescribed form and content.", el: ["That a warranty was given", "That it does not meet the prescribed requirements"], pen: "Offence; the penalty is set by s 224.", wear: W.contract },
  "s 194": { pl: "Supplying consumer goods that do not comply with a safety standard is an offence.", el: ["That a safety standard applied", "That the goods did not comply"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 199": { pl: "A supplier must comply with a recall order.", el: ["That a recall order was made", "That it was not complied with"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 203": { pl: "Supplying goods that do not comply with an information standard is an offence.", el: ["That an information standard applied", "That the goods did not comply"], pen: "Offence; the penalty is set by s 224.", wear: W.goods },
  "s 206": { pl: "Giving false or misleading information to the regulator is an offence.", el: ["That information was given", "That it was false or misleading"], pen: "Offence; the penalty is set by s 224.", wear: W.court },
  "s 212": { pl: "A prosecution must be started within 3 years of the offence.", el: ["That the offence is against a provision of this Schedule", "That 3 years have passed"], pen: "No penalty; it is a time limit.", wear: W.court },
  "s 217": { pl: "Criminal proceedings do not lie for a breach of Chapter 2 or 3 alone; the civil penalty in s 224 applies.", el: ["That the breach is of Chapter 2 or 3"], pen: "No penalty; the penalty is civil under s 224.", wear: W.court },
  "s 224": { pl: "The court can order a pecuniary penalty for a contravention, with higher amounts for bodies corporate.", el: ["That a listed provision was contravened", "That the contravention was serious enough to warrant a penalty"], pen: "Penalty: (a)if the person is a body corporate - $50,000,000; or (b)if the person is not a body corporate - $2,500,000.", wear: W.court },
  "s 225": { pl: "A pecuniary penalty can be ordered alongside a criminal offence, but not twice for the same conduct.", el: ["That the same conduct is both an offence and a civil contravention"], pen: "No penalty; it explains how the two overlap.", wear: W.court },
  "s 232": { pl: "The court can grant an injunction to restrain or require conduct.", el: ["That a contravention is happening or likely", "That an injunction is just"], pen: "No penalty; it is a remedy.", wear: W.court },
  "s 236": { pl: "A person who suffers loss because of a contravention can sue for damages.", el: ["That a contravention occurred", "That loss was suffered because of it"], pen: "No penalty; it is a damages action.", wear: W.court },
  "s 237": { pl: "The court can make compensation and other orders on the application of an injured person or the regulator.", el: ["That loss was suffered because of a contravention", "That an order is just"], pen: "No penalty; it is a compensation action.", wear: W.court },
  "s 243": { pl: "The court can make a range of orders, including declaring a term void, varying a contract or refunding money.", el: ["That a contravention or unfair term is established"], pen: "No penalty; it lists the orders available.", wear: W.contract },
  "s 259": { pl: "A consumer can reject goods that fail a guarantee and get a refund or replacement.", el: ["That goods failed a guarantee", "That the failure is a major failure, or the supplier did not fix it", "That the rejection is within the time allowed"], pen: "No penalty; it is the consumer's remedy.", wear: W.goods },
  "s 260": { pl: "A failure is major if the goods cannot be repaired easily, are unsafe, or are very different from the description.", el: ["That the goods failed a guarantee", "That the failure meets one of the listed major failure tests"], pen: "No penalty; it defines a major failure.", wear: W.goods },
  "s 261": { pl: "A supplier may choose to repair, replace or refund, but must do so within a reasonable time.", el: ["That goods failed a guarantee", "That the remedy was not provided in time"], pen: "No penalty; it sets the remedy process.", wear: W.goods },
  "s 262": { pl: "A consumer cannot reject goods for a failure they caused, or after the rejection period ends.", el: ["That the rejection was made", "That one of the exclusion grounds applies"], pen: "No penalty; it limits rejection.", wear: W.goods },
  "s 263": { pl: "After a rejection the supplier must refund, and the consumer must return the goods.", el: ["That goods were rejected", "That a refund or return step was not taken"], pen: "No penalty; it sets the consequences.", wear: W.goods },
  "s 267": { pl: "A consumer can cancel a service that fails a guarantee and get a refund for the unused part.", el: ["That a service failed a guarantee", "That the failure is major, or was not fixed", "That the cancellation is within time"], pen: "No penalty; it is the consumer's remedy.", wear: W.general },
  "s 268": { pl: "A service failure is major if it cannot be fixed easily or creates a substantial change.", el: ["That the service failed a guarantee", "That the failure meets a listed major failure test"], pen: "No penalty; it defines a major failure.", wear: W.general },
  "s 269": { pl: "A consumer can terminate a services contract for a major failure and recover the price of the unused part.", el: ["That a service failed a guarantee", "That the failure is major"], pen: "No penalty; it sets termination rights.", wear: W.contract },
  "s 271": { pl: "A consumer can sue the manufacturer for damages if goods fail the quality, description or sample guarantees.", el: ["That the goods failed a guarantee", "That loss was suffered"], pen: "No penalty; it is a damages action.", wear: W.goods },
  "s 18-dupe": {},
};

const generic = (h, n) => {
  const head = h.replace(/\s+/g, " ").trim();
  const low = head.charAt(0).toLowerCase() + head.slice(1);
  const one = (pl) => ({ pl: pl.replace(/etc\.\./g, "etc.").replace(/\.\./g, "."), el: ["That the section applies to the facts"] });
  if (/^Overview/.test(head)) return one("Gives an overview of this Part.");
  if (/^Definitions/.test(head)) return one("Defines the terms used in this Division.");
  if (/^References to/.test(head)) return one("Defines references to " + low.replace(/^references to\s*/, "") + ".");
  if (/^Meaning of/.test(head)) return one("Defines " + low.replace(/^meaning of\s*/, "") + " for this Schedule.");
  const app = head.match(/^Application of (?:this (?:Part|Division|Schedule)|Schedule)?\s*(?:to|in relation to)\s+(.*)$/);
  if (app) return one("Applies to " + (app[1].charAt(0).toLowerCase() + app[1].slice(1)) + ".");
  if (/^Application of /.test(head)) return one("Applies " + low.replace(/^application of\s*/, "") + ".");
  if (/^This Part does not apply to /.test(head)) return one("Says which " + low.replace(/^this Part does not apply to\s*/, "") + " this Part does not cover.");
  if (/^When (.*) appl(y|ies)$/.test(head)) return one("Says when " + low.replace(/^when\s*/, "").replace(/\s*appl(y|ies)$/, "") + " applies.");
  if (/^When /.test(head)) return one("Covers " + low.replace(/^when\s*/, "") + ".");
  if (/^Places in which /.test(head)) return one("Says where " + low.replace(/^places in which\s*/, "") + ".");
  if (/^Guarantee/.test(head)) return one("The supplier guarantees " + low.replace(/^guarantee(s)? (as to|relating to|for)?\s*/, "") + ".");
  if (/^(False or misleading|Misleading)/.test(head) && n >= 151) return one("It is an offence: " + low + ".");
  if (/^(Supplying|Supply of)/.test(head)) return one("It is an offence to " + low.replace(/^supplying( etc\.)?\s*/, "supply ") + ".");
  if (/^Requirements? for /.test(head)) return one("Sets out the requirements for " + low.replace(/^requirements? for\s*/, "") + ".");
  if (/^Requirements? relating to /.test(head)) return one("Sets out the requirements for " + low.replace(/^requirements? relating to\s*/, "") + ".");
  if (/^Requirement to /.test(head)) return one("Requires you to " + low.replace(/^requirement to\s*/, "") + ".");
  if (/^Obligations? and rights of /.test(head)) return one("Sets out the obligations and rights of " + low.replace(/^obligations? and rights of\s*/, "") + ".");
  if (/^Obligations? of /.test(head)) return one("Sets out the obligations of " + low.replace(/^obligations? of\s*/, "") + ".");
  if (/^must /.test(head)) return one("Requires that " + low.replace(/^must\s*/, "") + ".");
  if (/^(Terminating|Termination of)/.test(head)) return one("Sets out how to end " + low.replace(/^(terminating|termination of)\s*/, "") + ".");
  if (/^(Effect of|Consequences? of)/.test(head)) return one("Explains the effect of " + low.replace(/^(effect of|consequences? of)\s*/, "") + ".");
  if (/^(Prohibition on|Prohibition)/.test(head)) return one("Bans " + low.replace(/^prohibition (on\s*)?/, "") + ".");
  if (/^Revocation of /.test(head)) return one("Sets out how to revoke " + low.replace(/^revocation of\s*/, "") + ".");
  if (/^Contents of /.test(head)) return one("Sets out what " + low.replace(/^contents of\s*/, "") + " must contain.");
  if (/^(Interaction of|Interaction with)/.test(head)) return one("Explains how they interact: " + low.replace(/^interaction (of|with)\s*/, "") + ".");
  if (/^Notification (requirements?|by)/.test(head)) return one("Sets out the notification rule: " + low + ".");
  if (/^Penalt/.test(head)) return one("Sets the penalty for " + low + ".");
  if (/^Liability/.test(head)) {
    const rest = low.replace(/^liability( etc\.)?\s*(of|under|for|joint and several)?\s*/, "");
    return one(rest ? "Sets who is liable for " + (rest.startsWith("recipient") ? "the " + rest : rest) + "." : "Sets who is liable; liability is joint and several.");
  }
  if (/^(Action|Compensation|Injunctions?|Orders|Declarations?)/.test(head)) return one("Sets out " + low + " as a remedy.");
  return one("Covers " + low + ".");
};

// Read the consumer records from the data file
const consumerRecords = JSON.parse(readFileSync("public/data/consumer.json", "utf8"));

// Update records with plain text fields
const updatedRecords = consumerRecords.map(record => {
  const section = record.s;
  const n = parseFloat(section.replace(/^s /, ""));
  
  if (record.c === "fta") {
    return { ...record, el: ["That the ACL text applies in WA"], pen: "No penalty; it is the application section.", wear: W.general, ver: "UNVERIFIED" };
  }
  
  if (record.a !== "consumer" || record.c !== "acl") return record;
  
  const o = F[section] || generic(record.h, n);
  return {
    ...record,
    pl: section.includes("(") && record.pl ? record.pl : o.pl || record.pl || "",
    el: record.el && record.el.length ? record.el : o.el || [],
    pen: record.pen && record.pen !== "No penalty; it is a consumer provision." ? record.pen : o.pen || record.pen,
    wear: record.wear || o.wear || of(n),
    aka: record.aka || [],
  };
});

// Save the updated records
writeFileSync("public/data/consumer.json", JSON.stringify(updatedRecords, null, 2));
console.log("Updated", updatedRecords.length, "consumer records with plain text");

// Also update the main index.html file
const allDataFiles = [
  "criminal", "traffic", "family", "bail", "tenancy", "consumer", 
  "work", "debt", "courts", "government", "health", "housing", "land"
];

let allRecords = [];
for (const area of allDataFiles) {
  if (area === "consumer") {
    allRecords = allRecords.concat(updatedRecords);
  } else {
    const areaRecords = JSON.parse(readFileSync(`public/data/${area}.json`, "utf8"));
    allRecords = allRecords.concat(areaRecords);
  }
}

// Write back to the main index.html file
const html = readFileSync("public/index.html", "utf8");
const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
const rawLines = allRecords.map(p => JSON.stringify(p) + ",");
const newHtml = html.slice(0, start) + "const RAW=[\n" + rawLines.join("\n") + html.slice(end);
writeFileSync("public/index.html", newHtml);

console.log("Updated index.html with", allRecords.length, "records");

// Show statistics
const C = updatedRecords;
console.log("consumer", C.length, "nopl", C.filter((p) => !p.pl).length, "noel", C.filter((p) => !p.el || !p.el.length).length, "nopen", C.filter((p) => !p.pen).length, "nowear", C.filter((p) => !p.wear).length);
const genericN = C.filter((p) => /^(Deals with|Sets |The section requires)/.test(p.pl)).length;
console.log("generic", genericN, "specific", C.length - genericN);