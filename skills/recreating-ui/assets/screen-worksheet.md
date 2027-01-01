# Screen worksheet

Adapt this page to the job. Keep the originals, versioned previews and working outputs in a project-owned review directory. Relative paths keep the review portable.

## Inputs and decision

| Input file and role | What it controls |
|---|---|
| Layout reference or approved state study | Canvas size, panel bounds, order, clipped content, labels, locks and selected state |
| Existing game capture | Materials, type, chrome, surrounding world/HUD and items to preserve |
| Exact donors and slot map | Shipping icon identity, button family, variants, rarity tint and font |
| Optional subject reference / accepted sibling screen | Specific illustration content or visual consistency across a family |

Record the viewport, safe area, scope, exact ordered image inputs, selected prompt/version, and known exceptions. For rows that perform actions, name the live value, action owner and behavior when disabled, pending or complete.

## Parts ledger

| Part / parent | Reference bbox (x0,y0,x1,y1) | Target logical W×H | States | Alias or widget | Decision / reason | Insets / scale / filter |
|---|---|---|---|---|---|---|
| Primary action / footer | | | normal, pressed, disabled | | reuse shared button | |
| Identity icon / action | | | | | fit existing sprite | |
| Content well / body | | | | | reuse, compose, extract or measure | |

Record alpha bounds separately from the padded source canvas. Mark crop coordinates as global or crop-local, and identify which height or end caps remain fixed. For a missing illustration, record target display box, maximum packed dimensions, source master, processing, final alias and original hash. Give each new texture a specific reason an existing donor does not fit.

## Interaction and motion

For a redesign, account for every old action before removing its control. Include right-click, chords, disabled states and features seen only online. Mark intentional removals.

| Action | Old entry → new entry | Key and pointer | When available | Focus, cursor and world movement | Cancel / return |
|---|---|---|---|---|---|
| | | | | | |

For motion, record the rest bounds, moving layer and pivot, event order, time to impact and settle, cue owner, reduced motion and the first frame on which input works. Test an interruption and a fast repeat.

## Review record

Save the approved target, rendered result, comparison, screen entry point, checked viewport and exercised states. List unresolved art, logic, backend or device gaps separately from passes. When the user selects a particular region or version, carry that decision forward.
