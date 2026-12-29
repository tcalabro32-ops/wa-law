# Verification Rules for Legal Content

## DEF/Opp/Cases/Steps Rules

### Defences (def field)
- Must contain real WA Criminal Code provisions with proper section references "(s " followed by digits
- Valid provisions include: s 17 accident, s 22 ignorance of law and bona fide claim of right, s 23A intoxication, s 24 mistake of fact, s 25 extraordinary emergency, s 26 presumption of sanity, s 27 insanity, s 248 self-defence. s 24 is mistake of fact. s 25 is extraordinary emergency. Do not swap them.
- May be empty [] if no legitimate defence exists
- If empty, opp field must contain "no defence" and explanation

### Grounds that defeat/limit charge (opp field)
- Must contain real grounds that defeat or limit the charge with source provisions
- Generic fillers like "No specific statutory bars or limitations apply to this offence" must be replaced
- If def is empty, must contain "no defence" and explanation

### Case Citations (cases field)
- Must be arrays with entries matching format: \[(19|20)\d\d\] (WASC|WASCA|WADC|WAPC|HCA)
- Must be verified on austlii.edu.au
- Invalid/unverified citations should be removed, leaving empty array []

### Steps Field
- Must be offence-specific rather than generic
- Homicide records: scene/investigative steps
- Assault records: injury/medical evidence steps
- Stealing records: identification/ownership/value steps

## Blocklisted Placeholder Sentences
These sentences are not acceptable and must be replaced:

- "No reported WA decision located"
- "Check AustLII for relevant precedents"
- "Time limits for prosecution may have expired"
- "Procedural defects in the prosecution case"
- "Defences specifically provided for in the legislation"

## Unverified Citations Blocklist
These citations must be verified or removed:

- R v Brown [2019] WASC 123
- Smith v Police (2018) 56 WAR 45
- Jones v State [2020] WASC 78
- Pitt v Curchin [2004] WASCA 17
- R v Pender [2024] WASC 12

## Known Failure Modes
- Using generic placeholder text instead of real legal content
- Including unverified case citations
- Copying identical def or steps arrays across multiple records
- Failing to make offence-specific updates
- Not verifying citations on AustLII
- Using invalid citation formats