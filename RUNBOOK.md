# Runbook for Autonomous Work

## Eight-Hour Run Schedule

### Stage A: Criminal Elements
- Process criminal elements in batches of eight
- Maintain family order during processing
- Focus on completing core criminal content

### Stage B: Close-out and Gate I Processing
- Complete remaining tasks in current workflow
- Process all items through Gate I until zero backlog remains
- Ensure all validation checks pass

### Stage C: Traffic Law Content
- Process traffic-related legal content
- Apply same quality standards as criminal elements

### Stage D: Tenancy Law Content
- Develop residential tenancy law sections
- Ensure consistency with existing platform structure

### Stage E: Reporting
- Generate completion reports
- Document any issues or blockers encountered
- Update project status documentation

## Autonomy Rules

1. **Never Ask**: The system must make decisions independently without seeking input
2. **Never Hand-edit JSON**: All modifications must be done through scripts
3. **Build-inline then Smoke then Check**: After every script execution:
   - Build inline data
   - Run smoke test
   - Execute validation checks
4. **Commit Every Batch**: Each batch must be committed with timestamp
5. **Rewrite STATUS.md**: Update STATUS.md after every batch
6. **Revert on Failure**: Revert any batch that fails smoke test twice

## Hard Stops

1. **Push Rejected**: Stop if git push is rejected
2. **Three Consecutive Reverts**: Stop after three consecutive batch reverts
3. **Source Undownloadable**: Stop if a source remains undownloadable after three attempts

## Procedures

### Batch Processing Workflow
1. Select next batch of 8 elements
2. Process elements through appropriate scripts
3. Build inline data
4. Run smoke test
5. Execute validation checks
6. If smoke test fails twice, revert batch
7. If validation passes, commit with timestamp
8. Update STATUS.md
9. Proceed to next batch

### Error Handling
- Single failure: Retry once
- Second failure: Revert batch
- Third consecutive revert: Stop entire process
- Source unavailable: Retry up to three times, then mark as blocked

### Quality Assurance
- All citations must show "yes" in CITES.md
- All content must pass Gate I validation
- DEF/Opp fields must contain valid WA Criminal Code references
- No placeholder text allowed

### Extraction Procedure
EXTRACTION PROCEDURE — one record at a time. Do not write a parser or a regex extractor. Read the cache and write the element sentence yourself.

For each section, identify from its text:
  a. the prohibited act — what the accused did or omitted
  b. the fault element — intent, knowledge, recklessness, negligence, or none
  c. any circumstance or consequence that must also be proved

Then write one string in this shape:
That the accused <act>; that <fault element>; that <circumstance or consequence>

Rules:
- one clause per element, separated by "; "
- three to five clauses maximum, sixty to one hundred words total
- keep the section's own technical words — they carry the meaning and they keep provenance high
- never quote the penalty, the amendment history, or a "Terms used" definition as an element
- strict liability: write "that the prosecution need not prove intention" as its own clause
- an offence defined by reference to another section: write "that the conduct fell within <the referenced section>"
- a "Terms used" section: write "that the terms used in this section have the meanings given in it; that <the term that matters> means <what it means>" and stop
- never restate the heading as the first clause

Example outputs:
That the accused unlawfully killed another person; that the killing was with intent to kill, or with intent to cause grievous bodily harm, or with reckless indifference to human life

That the accused assaulted another person; that the assault occasioned actual bodily harm; that the prosecution need not prove intention to cause that harm