# Validation Gates Explained

## Gate I
For each criminal record with a cache file:
1. Normalise el and the cache to lowercase letters and spaces
2. Take every word in el longer than four characters
3. Require at least half of those words to appear in the cache
4. If fewer than eight such words exist, fail on length instead

## Gate II
DEF/Opp/Cases/Steps Rules:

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
- Must be verified on austlii.edu.au or other official sources
- Each citation must be confirmed to exist

### Steps Field (steps field)
- Must contain actionable steps for legal practitioners
- Should be specific and practically implementable
- Not generic advice or restatements of law

## Gate III
JSON Data Consistency:
- All JSON files must parse correctly
- Inline raw data must match external data files
- No malformed JSON structures
- Required fields must be present

## Gate IV
Content Quality:
- Element (el) field must start with "That the accused"
- Element must be 60+ characters and contain a semicolon
- Element must not be the heading restated
- No placeholder patterns allowed
- Content must be original and non-generic

## Gate V
Citation Verification:
- All citations must be verified and show "yes" in CITES.md
- Cross-reference with official sources
- Ensure URLs are accessible and accurate
- Update verification status regularly