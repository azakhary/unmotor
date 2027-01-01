"""Study plan. Copy beside man_curtains.py. Retrace this starting shape against the selected sheet."""
from copy import deepcopy

import man_curtains as study

SEX = "man"
FRAME = "head"
UNEVEN = False
COLOUR = "medium chestnut"
REFS = []
HAIR = """
An adult harbour clerk's neatly centre-parted chestnut curtains. Rounded lifted crown,
small arch of visible hairline above the brows. On each side seven soft leaves sweep
from the part toward the temple. The foremost leaf curls back just above the eye.
The jaw is clear. Two short tapered sideburns lead into a soft triangular nape.
Keep a single broad broken shine at the level of the temples. Both sides match.
"""
CUT = {t: (100, 90, 960, 950) for t in (0, 45, 90, 180)}

# Preserve the study's envelope until the target has a measured outline.
OUTLINES = deepcopy(study.OUTLINES)
parting = study.parting
SHINE = (285, 415)
PIECES = {name: deepcopy(spec) for name, spec in study.PIECES.items()
          if name not in ("lens", "flick-side")}
front = PIECES["front"]
front["near"] = 1.3
front["tips"][0] = (0, [(403, 473), (407, 493), (412, 504)],
                    [(388, 471), (396, 492), (406, 505)], (417, 512))
# Keep only the front accents. A changed trace defaults to shading from its own form.
STROKES = [deepcopy(line) for line in study.STROKES if line[0] == "front"]
