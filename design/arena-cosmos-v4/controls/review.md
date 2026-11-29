# Bounded review of d4c32a0 → 8d09218

## Standards

Initial report: one finding, stopped awaiting-review progress incorrectly changed from 4/4 to 0/2 and English to Regroup. The collaboration preference requires zero, unknown and incomplete to remain distinct and language coverage across lifecycle states. No additional standards violation or meaningful code smell was found. A small real Chromium probe confirmed the manual activity popover and native modal can coexist.

Resolution: stage counts now follow phase, while stopped/waiting copy follows status. A failing-then-passing JSDOM regression covers cancellation after all four rounds. Bounded re-review confirmed resolution.

## Spec

Initial report: two findings. In addition to stopped-awaiting progress, valid v2 Wiki camera persistence was bypassed by the Arena cold-preload path: `openWiki` saw the same loaded stock and did not enter its restore branch.

Resolution: `selectInstrument` restores the saved v2 camera after data load and cancels fitting. The real renderer test first failed with expected (80,60,240), actual (-0.7497,-0.7497,75.0823), then passed along with the existing graph scale and legacy-migration checks. Bounded re-review confirmed both changes. No additional scope expansion or definite model/template boundary defect found.

Final: Standards 0 unresolved; Spec 0 unresolved. This was a bounded review, not a claim that every possible interaction is covered.

## Actual-data follow-up

The first production viewport acceptance failed for the actual 800-node TSLA Wiki despite the small fixture passing. Engine-stop ran before mesh position/world-matrix synchronization, so visible-only guards alone were insufficient. The deferred fit and viewport-v3 recovery received another bounded review. Standards: no new findings. Spec: one P2, reheat must precede synchronous resume/tick; corrected in both views. The dense regression retains 70 ticks with an expired cooldown and requires both initial and settled fitting. Final static recheck clears that finding; browser and deployment results are recorded separately in TESTING and deployment.json.
