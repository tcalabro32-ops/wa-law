import { readFileSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";

// Read criminal records from the data file
const criminalRecords = JSON.parse(readFileSync("public/data/criminal.json", "utf8"));

const WEAR = "Bring the prosecution notice, any bail papers and letters from the court.";

function clean(s) {
  return (s || "")
    .replace(/\s+/g, " ")
    .replace(/^[\s—–;:,.]+/, "")
    .replace(/[\s;,]+$/, "")
    .trim();
}

function penOf(q) {
  const m = q.match(/is liable[^.]{0,320}/i) || q.match(/shall be liable[^.]{0,320}/i) || q.match(/liable[^.]{0,320}/i);
  if (!m) return "";
  let t = m[0].replace(/^(?:and )?(?:is|shall be|are) /i, "").replace(/^liable[, ]*/i, "");
  const s = q.match(/Summary conviction penalty:[^.]{0,200}\./i);
  if (s && !t.includes("Summary conviction")) t = t.replace(/[;,]\s*$/, "") + ". " + s[0];
  t = clean(t);
  if (t.length > 360) {
    const wide = t.slice(0, 420);
    const stop = Math.max(wide.lastIndexOf(". "), wide.lastIndexOf("; "));
    t = stop > 150 ? wide.slice(0, stop + 1) : t.slice(0, 360).replace(/\s\S*$/, "") + "…";
  }
  t = t.replace(/(^|[.;]\s+)([a-z])/g, (x, a, b) => (a === "." || a === ";" ? a + " " + b.toUpperCase() : x));
  return t.replace(/[;\s]+$/, "") + (/[.!…]$/.test(t) ? "" : ".");
}

function limbsOf(q) {
  const stop = q.search(/(?:shall be|is|are) guilty|commits (?:a crime|an offence)/i);
  const head = stop > 0 ? q.slice(0, stop) : q;
  const clause = clean(head.replace(/^.*?\bwho\b/i, "")).replace(/^(?:\(\d+[A-Z]?\)|\([a-z]{1,2}\))\s*/, "").replace(/^([A-Z])/, (c) => c.toLowerCase()).replace(/[\s,]+(?:he|she|it|they)$/i, "");
  const list = [];
  const isList = /\bwho\s*[—–]\s*\(a\)/i.test(head);
  if (isList) {
    const re = /\(([a-z]{1,2})\)\s*([^;]+?)(?=;\s*(?:\([a-z]{1,2}\)|or|and)|$)/gi;
    let m;
    while ((m = re.exec(head)) && list.length < 6) {
      const t = clean(m[2]);
      if (t.length > 12) list.push(t.charAt(0).toLowerCase() + t.slice(1));
    }
  }
  return { clause, list, hasWho: /\bwho\b/i.test(head), head };
}

function plain(q) {
  const { clause, list } = limbsOf(q);
  if (list.length >= 2) {
    return "You commit this offence if you are the person who does any of the following: " + list.join("; ") + ".".slice(0, 1) === "." ? "" : "";
  }
  return "";
}

const OV = {
  "s 68": { pl: "Carrying a weapon, or pretending to, in a way that is likely to frighten someone is a crime, whether or not you use it.", el: ["That you had a weapon or instrument, or pretended to", "That the circumstances were likely to cause fear", "That there was no lawful excuse"], wear: "Bring the prosecution notice and any statement about where the weapon was and who saw it." },
  "s 74A": { pl: "Swearing, shouting or acting up in a public place, or in a police station or lock-up, is an offence.", el: ["That you behaved in a disorderly manner", "That it happened in a public place, or in the sight or hearing of someone in one, or in a station or lock-up"], aka: ["disorderly behaviour", "offensive language"] },
  "s 74B": { pl: "Throwing something at a moving car, or shining a laser at the driver, is a crime if it is likely to cause fear or alarm.", el: ["That you caused an object to be directed at or near the path of a vehicle, or aimed a laser or beam at it", "That a person was driving", "That it was likely to cause fear or alarm"], aka: ["laser offence", "throwing at cars"] },
  "s 75B": { pl: "Organising a party or gathering of 12 or more people that gets out of control makes the organiser criminally liable.", el: ["That you organised the gathering", "That 12 or more people gathered", "That the gathering became out of control", "That you failed to take the required steps"], aka: ["out-of-control gathering"] },
  "s 82": { pl: "Giving a bribe to a public officer, or a public officer taking one, is a crime on both sides of the transaction.", el: ["That a bribe was given, offered or promised, or sought or received", "That the recipient was a public officer", "That it was connected to their office"], aka: ["bribe", "bribery of a public officer"] },
  "s 83": { pl: "A public officer who acts on inside knowledge, acts where they have a private interest, or acts corruptly in their job commits this crime.", el: ["That you were a public officer", "That you acted on inside knowledge, or with a private interest, or corruptly", "That you had no lawful authority or reasonable excuse"], wear: "Bring the prosecution notice and any records showing the interest or the decision." },
  "s 279": { pl: "Killing someone is murder if you meant to kill, meant to cause an injury likely to endanger life, or killed during an unlawful purpose that endangered life. The penalty is 20 years, or life if the killing was in the course of an aggravated home burglary.", el: ["That you killed a person", "That you intended to kill, or intended an injury likely to endanger life, or the death happened in the prosecution of an unlawful purpose likely to endanger life"], pen: "imprisonment for 20 years, or life in the aggravated home burglary case", aka: ["murder"], tr: "The intent can be to kill anyone, not only the person who died. Alternative verdicts under s 280 and 281 are open." },
  "s 280": { pl: "Killing someone without the intent required for murder is manslaughter. It covers carelessness, excessive self-defence and unlawful acts that go wrong.", el: ["That you killed a person", "That the killing was unlawful", "That it was not murder"], pen: "imprisonment for life", aka: ["manslaughter"], tr: "The prosecution does not have to prove intent. Voluntariness and the unlawful act still must be proved." },
  "s 281": { pl: "Assaulting someone who then dies from the assault, directly or indirectly, is a crime carrying 20 years.", el: ["That you assaulted a person", "That the person died", "That the death resulted directly or indirectly from the assault"], pen: "imprisonment for 20 years" },
  "s 283": { pl: "Trying to kill someone but failing is a crime with the same maximum as murder: life.", el: ["That you did an act towards killing a person", "That the act went beyond mere preparation", "That death did not result"], pen: "imprisonment for life", aka: ["attempted murder"] },
  "s 284": { pl: "Causing death or grievous bodily harm by driving something that is not a motor vehicle or vessel, such as a horse or a machine, is a crime.", el: ["That you drove or controlled the thing", "That the driving was culpable", "That death or grievous bodily harm resulted"], pen: "10 years if death is caused; see the section for the other tiers" },
  "s 291": { pl: "Hiding the birth of a dead child by disposing of the body, or concealing it, is a crime.", el: ["That a woman was delivered of a child", "That the child was dead", "That you concealed the birth by disposal or concealment of the body"], pen: "imprisonment for 2 years", aka: ["concealment of birth"] },
  "s 292": { pl: "Making someone insensible or helpless, by drink or drugs, so you can commit an indictable offence is a crime.", el: ["That you made the person insensible or helpless", "That you did it in order to commit an indictable offence"], pen: "imprisonment for 20 years", aka: ["stupefying", "drink spiking to steal"] },
  "s 294": { pl: "Doing an act intended to cause grievous bodily harm, or to stop your own arrest, is a crime.", el: ["That you did the act", "That you intended grievous bodily harm, or intended to prevent arrest"], pen: "imprisonment for 20 years" },
  "s 297": { pl: "Causing grievous bodily harm, meaning an injury that endangers life or causes serious disfigurement or permanent harm, is a crime.", el: ["That you caused an injury", "That the injury was grievous bodily harm", "That it was unlawful"], pen: "imprisonment for 10 years", aka: ["GBH"] },
  "s 301": { pl: "Wounding, or doing an act likely to cause serious bodily harm, is a crime even if the harm does not eventuate.", el: ["That you wounded the person, or did an act likely to cause serious bodily harm", "That it was unlawful"], pen: "7 years with aggravation; 5 years otherwise; 3 years and $36 000 summarily" },
  "s 304": { pl: "Doing an unlawful act, or omitting a duty, that causes bodily harm or puts life in danger is a crime.", el: ["That you did the act or omitted the duty", "That it was unlawful", "That bodily harm or danger to life resulted"], pen: "imprisonment for 7 years" },
  "s 306": { pl: "Performing female genital mutilation on a child, with limited exceptions, is a crime carrying 20 years.", el: ["That the procedure was performed", "That the person was a child", "That no statutory exception applied"], pen: "imprisonment for 20 years", aka: ["FGM"] },
  "s 313": { pl: "Any unlawful assault is common assault: 18 months and $18 000, or 3 years and $36 000 in circumstances of aggravation.", el: ["That you applied force, or threatened it", "That the person did not consent", "That it was unlawful"], pen: "18 months and $18 000; 3 years and $36 000 with aggravation", aka: ["common assault", "assault"], tr: "A threat alone can be an assault if it puts the person in fear of immediate force." },
  "s 317": { pl: "An assault that causes bodily harm is a crime carrying up to 7 years, more with aggravation.", el: ["That you assaulted the person", "That the assault caused bodily harm"], pen: "7 years with aggravation; 5 years otherwise; 3 years and $36 000 summarily" },
  "s 317A": { pl: "Assaulting with intent to do grievous bodily harm, to resist arrest, or to commit a crime is a crime.", el: ["That you assaulted the person", "That you had the relevant intent"], pen: "7 years with aggravation; 5 years otherwise; 3 years and $36 000 summarily" },
  "s 320": { pl: "Sexual penetration of a child under 13 is a crime carrying 20 years, whether or not the child consented.", el: ["That penetration occurred", "That the child was under 13"], pen: "imprisonment for 20 years", aka: ["child sex offence", "under 13"] },
  "s 321": { pl: "Sexual penetration of a child of 13 or over, and under 16, is a crime carrying 14 years.", el: ["That penetration occurred", "That the child was 13 or over and under 16"], pen: "imprisonment for 14 years" },
  "s 321A": { pl: "A persistent course of sexual conduct with a child under 16 is charged as one offence, so no single act needs a date.", el: ["That there was sexual conduct on more than one occasion", "That the child was under 16", "That the conduct was persistent"], pen: "imprisonment for 20 years", aka: ["persistent sexual conduct"] },
  "s 323": { pl: "An unlawful and indecent assault on a person is a crime carrying 5 years.", el: ["That there was an assault", "That it was indecent", "That it was unlawful"], pen: "imprisonment for 5 years", aka: ["indecent assault"] },
  "s 324": { pl: "An indecent assault committed in circumstances of aggravation is aggravated indecent assault, with a higher maximum.", el: ["That there was an indecent assault", "That a circumstance of aggravation existed"], pen: "imprisonment for 7 years; 3 years and $36 000 summarily" },
  "s 325": { pl: "Sexual penetration without consent is a crime carrying 14 years. Consent must be freely given and can be withdrawn.", el: ["That penetration occurred", "That the person did not consent", "That you knew or ought to have known there was no consent"], pen: "imprisonment for 14 years", aka: ["rape", "sexual penetration without consent"], tr: "The prosecution must exclude consent. Saying 'she didn't say no' is not enough." },
  "s 326": { pl: "Sexual penetration without consent in circumstances of aggravation, such as violence or a weapon, carries 20 years.", el: ["That penetration occurred without consent", "That there was a circumstance of aggravation"], pen: "imprisonment for 20 years", aka: ["aggravated rape"] },
  "s 327": { pl: "Sexual coercion is using pressure short of force, such as threats or false pretences, to get another person to submit to a sexual act.", el: ["That the act happened", "That it was brought about by the means set out in the section"], pen: "imprisonment for 14 years", aka: ["sexual coercion"] },
  "s 329": { pl: "Sexual offences against a relative, including a de facto step-child, carry up to 3 years for the summary form and more on indictment.", el: ["That the act occurred", "That the parties were relatives"], pen: "20 years if the child is under 16; 10 years if 16 or over" },
  "s 109": { pl: "If someone contravenes an order about the jury, the judge may discharge the jury, and the person who breached the order commits an offence.", el: ["That an order about the jury was made", "That the person contravened it"], pen: "a fine of $12 000 or imprisonment for 12 months", wear: "Bring the prosecution notice and the order said to be breached." },
  "s 111": { pl: "Jurors must not separate, leave the court officer's charge or talk to outsiders during a trial, and a juror who breaks the rule commits an offence.", el: ["That you were a juror", "That you separated, left custody or communicated, without permission"], pen: "a fine of $12 000 or imprisonment for 12 months", wear: "Bring the prosecution notice and any note of what the juror did." },
  "Sch 3 cl 4(8)": { pl: "Putting something in a written statement that you know is false, or do not believe, commits a crime.", el: ["That you made or adopted the statement", "That it contained something you knew was false or did not believe"], pen: "imprisonment for 7 years" },
  "s 330": { pl: "Sexually penetrating someone so mentally impaired that they cannot understand the act, or guard against sexual exploitation, is a crime even though they may not resist.", el: ["That penetration occurred", "That the person was an incapable person", "That you knew or ought to have known of the impairment"], pen: "imprisonment for 14 years", aka: ["incapable person"] },
  "s 332": { pl: "Taking or detaining a person with intent to take them out of their family, or to demand something for their return, is kidnapping.", el: ["That you took or detained the person", "That you had the relevant intent"], pen: "imprisonment for 20 years", aka: ["kidnapping"] },
  "s 338E": { pl: "Repeatedly following, contacting or watching someone so that they feel intimidated is stalking.", el: ["That you pursued the person", "That the pursuit was repeated", "That you intended intimidation or the person felt it"], pen: "8 years with aggravation; 3 years otherwise", aka: ["stalking"] },
  "s 343": { pl: "Taking a child from their parent or guardian is child stealing unless a statutory exception applies.", el: ["That you took the child", "That the child was under 16", "That you did so with intent to deprive the parent or guardian"], pen: "imprisonment for 20 years" },
  "s 344": { pl: "A parent or carer who leaves a child under 16 without a suitable arrangement for their care commits this crime.", el: ["That you were the parent or carer", "That the child was under 16", "That you deserted the child"], pen: "imprisonment for one year" },
  "s 378": { pl: "Stealing anything capable of being stolen is a crime. Seven years applies when no other punishment is set. Special cases, such as stealing a will, carry more.", el: ["That the thing was capable of being stolen", "That it belonged to someone else", "That you took it or converted it with intent to steal"], pen: "7 years generally; more in the special cases", aka: ["stealing", "theft", "larceny"], tr: "Special case provisions in the section raise the penalty sharply depending on what was stolen." },
  "s 392": { pl: "Robbery is stealing with violence, or a threat of violence, used to get the thing or to overcome resistance. Life applies if armed.", el: ["That you stole a thing", "That you used or threatened violence", "That the violence was immediately before, at, or after the stealing", "That it was to obtain the thing or overcome resistance"], pen: "14 years; life if armed or pretending to be", aka: ["robbery"], tr: "Violence to property, not just a person, is enough to make a theft a robbery." },
  "s 393": { pl: "Assault with intent to rob is using or threatening violence to steal, even where the theft fails.", el: ["That you intended to steal", "That you used or threatened violence", "That the violence was for obtaining the thing or overcoming resistance"], pen: "life if armed and aggravated; 14 years if armed or aggravated; 10 years otherwise", aka: ["attempted robbery"] },
  "s 396": { pl: "Demanding property with a threat, intending to steal, is a crime even if nothing is handed over.", el: ["That you demanded property", "That you used a threat", "That you intended to steal"], pen: "imprisonment for 3 years" },
  "s 397": { pl: "Demanding property by threat with intent to extort or gain carries 14 years.", el: ["That you made a demand", "That you used a threat", "That you intended to extort or gain"], pen: "imprisonment for 14 years", aka: ["extortion"] },
  "s 398": { pl: "Threatening someone, or their property, with intent to extort money or a benefit carries 20 years.", el: ["That you made the threat", "That you intended to extort"], pen: "imprisonment for 20 years", aka: ["blackmail", "extortion"] },
  "s 401": { pl: "Burglary is entering or being in someone's place without consent with intent to commit an offence there. The maximum depends on whether it is a home and whether there is aggravation.", el: ["That you entered or were in the place", "That it was another person's place", "That you lacked consent", "That you intended to commit an offence there"], pen: "14 years generally; 18 or 20 years for a home, aggravated or not", aka: ["burglary"], tr: "Being found inside is enough; there is no need to prove forced entry." },
  "s 407": { pl: "Being found armed, or with an instrument of housebreaking, with intent to commit a crime is an offence in itself.", el: ["That you were found in the place", "That you were armed or carrying an implement", "That you intended to commit a crime"], pen: "imprisonment for 3 years" },
  "s 409": { pl: "Fraud is obtaining property or a benefit by deception, or inducing someone to part with it, with intent to gain.", el: ["That you used a deception", "That the other person was deceived", "That property or a benefit passed, or the person acted on it", "That you intended to gain"], pen: "imprisonment for 7 years", aka: ["fraud", "obtaining by deception"] },
  "s 414": { pl: "Receiving property you know was stolen, or obtained by an indictable offence, is a crime separate from the stealing.", el: ["That the property was stolen or unlawfully obtained", "That you received it", "That you knew it was unlawfully obtained"], pen: "the penalty for the original offence or 14 years, whichever is less" },
  "s 417": { pl: "Having stolen or unlawfully obtained property in your possession, with a reasonable belief it was, is an offence.", el: ["That you possessed the property", "That it was stolen or unlawfully obtained", "That you had reason to believe so"], pen: "7 years; 2 years and $24 000 summarily; more under s 417A" },
  "s 444": { pl: "Destroying or damaging property is criminal damage. Fire carries life; other damage carries 10 years, or 14 with aggravation.", el: ["That you destroyed or damaged property", "That it belonged to another", "That the act was wilful and unlawful"], pen: "life if by fire; 10 to 14 years otherwise", aka: ["criminal damage", "property damage"] },
  "s 445": { pl: "Damaging property is also an offence in the summary form, where the value is lower.", el: ["That you damaged property", "That it was another's", "That the act was wilful and unlawful"], pen: "imprisonment for 2 years and a fine of $24 000" },
  "s 473": { pl: "Forging a document, and uttering a forged document knowing it is forged, are both covered by this crime.", el: ["That the document was false or altered", "That you made it, or passed it off", "That you knew it was forged"], pen: "imprisonment for 7 years", aka: ["forgery", "uttering"] },
  "s 490": { pl: "Making, using or supplying identification material, such as a licence or a PIN, with intent to commit an indictable offence, is a crime.", el: ["That the thing was identification material", "That you made, used or supplied it", "That you intended an indictable offence"], pen: "imprisonment for 5 years" },
  "s 529": { pl: "An agent who corruptly takes a secret commission, or asks for one, for doing or not doing something for their principal, commits this offence.", el: ["That you were an agent", "That you received or solicited a valuable consideration", "That you did so corruptly"], pen: "see s 538: corporation $250 000, otherwise 7 years, plus repayment", aka: ["secret commission"] },
  "s 552": { pl: "Attempting to commit an indictable offence, doing more than preparation, is itself a crime punished by reference to the finished offence.", el: ["That you intended to commit the offence", "That you did an act beyond preparation"], pen: "14 years if the offence carries life; otherwise half the penalty for that offence" },
  "s 557": { pl: "Making or having explosives in suspicious circumstances, without a lawful purpose, is a crime.", el: ["That the substance was an explosive", "That you made or possessed it", "That the circumstances were suspicious"], pen: "imprisonment for 14 years and forfeiture" },
  "s 563A": { pl: "Property laundering is dealing with the proceeds of crime, directly or indirectly, to conceal their source.", el: ["That the property was the proceeds of crime", "That you dealt with it", "That you knew or believed it was proceeds"], pen: "imprisonment for 20 years", aka: ["money laundering"] },
  "s 7": { pl: "Anyone who actually does the act, helps it, aids it, or counsels or procures it is treated as a principal to the offence.", el: ["That the offence was committed", "That you did the act, aided, enabled or counselled it"], pen: "the same penalty as the offence itself" },
  "s 48": { pl: "Administering, or taking, an unlawful oath that binds a person to sedition, crime, a breach of the peace or an unlawful association is a crime.", el: ["That an oath or engagement was administered or taken", "That it purported to bind the person to one of the listed purposes"], pen: "imprisonment for 7 years" },
  "s 81": { pl: "A public officer, or government contractor, who discloses official information without authority commits this crime.", el: ["That you were an officer or contractor", "That the information was official", "That you disclosed it without authority"], pen: "imprisonment for 3 years" },
  "s 204A": { q: "(2)A person who, with intent to commit a crime, shows offensive material to a child under the age of 16 years is guilty of a crime and is liable to imprisonment for 5 years. (4)It is a defence to a charge under subsection (2) to prove that the accused believed on reasonable grounds that the child was of or over the age of 16 years.", pl: "Showing offensive material to a child under 16, intending to commit a crime with or on them, is a crime.", el: ["That you showed offensive material", "That the child was under 16", "That you intended to commit a crime"], pen: "imprisonment for 5 years", aka: ["showing offensive material"] },
  "s 204B": { q: "(2)An adult who uses electronic communication with intent to procure a person under 16 to engage in sexual activity, or to expose them to indecent matter, is guilty of a crime and is liable to imprisonment for 5 years. (3)A higher penalty applies where the child is under 13.", pl: "An adult who grooms a child under 16 online, to procure sex or expose them to indecent matter, commits this crime.", el: ["That you were an adult", "That you used electronic communication", "That the child was under 16", "That you intended to procure sex or expose them to indecent matter"], pen: "imprisonment for 5 years; more if the child is under 13", aka: ["online grooming"] },
  "s 318": { q: "(1)Any person who assaults a public officer performing their functions, a person performing a public function, a person aiding them, a transport driver or operator, an ambulance officer, a fire or emergency volunteer, a hospital worker or health provider, or a person protecting property, is guilty of a crime and is liable — (l)if armed or in company, to imprisonment for 10 years; or (m)in any other case, to imprisonment for 7 years. Summary conviction penalty: 3 years and $36 000.", pl: "Assaulting a public officer, emergency worker, health worker or transport driver doing their job is serious assault, punished more than common assault.", el: ["That you assaulted the person", "That they were performing one of the protected roles", "That the assault was connected to that role"], pen: "10 years if armed or in company; 7 years otherwise; 3 years and $36 000 summarily", aka: ["serious assault", "assault on a public officer"] },
  "s 440A": { q: "(2)For the purposes of this section a person unlawfully uses a restricted-access computer system if the person uses it when not properly authorised, or uses it other than in accordance with their authorisation. (3)A person who unlawfully uses a restricted-access computer system is guilty of a crime.", pl: "Using a password-protected computer system without authority, or outside your authority, is a crime. The penalty rises with the value involved.", el: ["That the system was restricted-access", "That you used it without or beyond authority"], pen: "see the tiers: higher where the benefit or loss is over $5 000", aka: ["computer hacking", "unauthorised access"] },
  "s 557K": { q: "(6)A child sex offender who, without reasonable excuse, is in or near a school, kindergarten, child care centre, or a public place where children are regularly present and are there at the time, is guilty of an offence and is liable to imprisonment for 2 years and a fine of $24 000.", pl: "A registered child sex offender who hangs around a school, child care centre or place where children are present, without excuse, commits an offence.", el: ["That you are a child sex offender", "That you were in or near a listed place", "That children were present", "That you had no reasonable excuse"], pen: "imprisonment for 2 years and a fine of $24 000", aka: ["child sex offender proximity offence"] },
  "s 530": { pen: "see s 538: corporation $250 000, otherwise 7 years, plus repayment" },
  "s 531": { pen: "see s 538: corporation $250 000, otherwise 7 years, plus repayment" },
  "s 531": { pl: "A gift or offer to an agent's spouse, de facto partner, parent, child, partner, clerk or employee counts as a gift to the agent, and so does anything they receive or ask for on the agent's behalf.", el: ["That valuable consideration was given, offered, received or solicited", "That the recipient was a relation, partner, clerk or employee of the agent", "That the giver had business relations with the principal"], pen: "see s 538: corporation $250 000, otherwise 7 years, plus repayment" },
  "s 532": { pen: "see s 538: corporation $250 000, otherwise 7 years, plus repayment" },
  "s 533": { pen: "see s 538: corporation $250 000, otherwise 7 years, plus repayment" },
  "s 534": { pen: "see s 538: corporation $250 000, otherwise 7 years, plus repayment" },
  "s 535": { pen: "see s 538: corporation $250 000, otherwise 7 years, plus repayment" },
  "s 536": { pen: "see s 538: corporation $250 000, otherwise 7 years, plus repayment" },
  "s 537": { pen: "see s 538: corporation $250 000, otherwise 7 years, plus repayment" },
  "s 137": { pl: "Not an offence: this sets out what an arrested person must be given, including medical treatment, privacy from the media and a call to a relative or friend.", el: ["That you were arrested", "That the right was refused"], pen: "No penalty: this is a right, not a charge" },
  "s 138": { pl: "Not an offence: an arrested suspect must be told the offence, cautioned before interview and given a chance to call a lawyer.", el: ["That you were a suspect", "That the right was refused"], pen: "No penalty: this is a right, not a charge" },
  "s 140": { pl: "Not an offence: police may hold you for 6 hours from arrest, and a magistrate may extend that by up to 8 hours.", el: ["That you were detained", "That the time limit was exceeded"], pen: "No penalty: this is a time limit, not a charge" },
};

const updatedRecords = criminalRecords.map((p) => {
  if (!p.q) return p;
  if (!p.s) return p;
  const o = (p.c === "code" || p.c === "cia" || p.c === "crim") ? OV[p.s] : null;
  const base = p.q.startsWith(p.h + " ") ? p.q.slice(p.h.length).trim() : p.q;
  const { clause, list, hasWho, head } = limbsOf(o && o.q ? o.q : base);

  const stripEnd = (s) => clean(s).replace(/[\s,]+(?:he|she|it|they)$/i, "");
  const ifHead = clean(head).replace(/^.*?\bIf\b[,\s]*/i, "");

  let pl = o && o.pl;
  if (!pl) {
    if (list.length >= 2) pl = "You commit this offence if you are the person who does any of the following: " + list.join("; ") + ".";
    else if (hasWho && clause) pl = "You commit this offence if you are the person who " + clause + ".";
    else if (/^If\b/i.test(head) || ifHead !== clean(head)) pl = "You commit this offence if " + stripEnd(ifHead) + ".";
    else pl = "You commit this offence where: " + stripEnd(head) + ".";
  }
  pl = pl.replace(/\.\.$/, ".").slice(0, 900);

  const el = o && o.el ? o.el : list.length >= 2 ? list.map((x) => "That you " + x).slice(0, 6) : hasWho && clause ? ["That you were the person who " + clause.replace(/[;,]$/, "") + "."] : ["That the facts set out in the section are proved"];
  const pen = ((o && o.pen) || p.pen || penOf(o && o.q ? o.q : base)).replace(/[;\s]+$/, "").replace(/([^.!…])$/, "$1.");
  const wear = (o && o.wear) || p.wear || WEAR;
  const aka = (o && o.aka) || p.aka || [];
  const tr = o && o.tr;

  return { ...p, ...(o && o.q ? { q: o.q } : {}), pl, el, pen, wear, aka, ...(tr ? { tr } : {}) };
});

// Save the updated records back to the data file
writeFileSync("public/data/criminal.json", JSON.stringify(updatedRecords, null, 2));

const blank = updatedRecords.filter((p) => p.a === "criminal" && (!p.pl || !p.el.length || !p.pen)).length;
console.log("Updated", updatedRecords.length, "criminal records");
console.log("Criminal blanks:", blank);

// Also update the main index.html file with the updated records
const allDataFiles = [
  "criminal", "traffic", "family", "bail", "tenancy", "consumer", 
  "work", "debt", "courts", "government", "health", "housing", "land"
];

let allRecords = [];
for (const area of allDataFiles) {
  const areaRecords = JSON.parse(readFileSync(`public/data/${area}.json`, "utf8"));
  allRecords = allRecords.concat(areaRecords);
}

// Update criminal records in the main array
const updatedAllRecords = allRecords.map(record => {
  if (record.a === "criminal") {
    // Find the updated version from our criminal records
    const updated = updatedRecords.find(r => 
      r.c === record.c && r.s === record.s);
    return updated || record;
  }
  return record;
});

// Write back to the main index.html file
const html = readFileSync("public/index.html", "utf8");
const start = html.indexOf("const RAW=[");
const end = html.indexOf("\n];", start);
const rawLines = updatedAllRecords.map(p => JSON.stringify(p) + ",");
const newHtml = html.slice(0, start) + "const RAW=[\n" + rawLines.join("\n") + html.slice(end);
writeFileSync("public/index.html", newHtml);

console.log("Updated index.html with", updatedAllRecords.length, "records");