"""Half of her hair twisted back from both temples into one twist across the back of the head, the rest in calm waves to the shoulder blades."""
SEX, FRAME, COLOUR = 'woman', 'bust', 'rose pink'
REFS = []
HAIR = """A shoulder-blade length rose pink half-up style, drawn with broad smooth locks.
A short middle parting. From it on each side four broad smooth locks sweep outwards and back in long calm arches, off the free forehead, over the temples and over the tops of the ears, with soft volume above the skull. There they gather into one twisted cord: a thick, round, tidy rope of two strands with big, regular, plump turns, which runs from above each ear around the back of the head, sinks a little on its way and meets the one from the other side in the middle of the back of the head, at the height of the middle of the ears. No knot, no loose ends, no hair tie: the two ropes meet in one neat turn. Above the rope, the back of the head is smooth and calm, with a few broad locks running down from the crown and under the rope.
Below the rope the rest of the hair falls freely down the back to the shoulder blades, in about eight broad locks with two calm, long waves, ending in soft curved points of slightly different length. It lies behind the shoulders, but shows on both sides of the neck in the front view. The ears are free. No fringe. One slim curved strand falls from the temple in front of each ear to the height of the jaw."""

CUT = {0: (212, 60, 812, 760), 45: (182, 60, 812, 900), 90: (162, 60, 862, 1000), 180: (212, 60, 812, 1000)}

F, S, B = 0, 90, 180
_half = [(512, 120), (480, 121), (440, 133), (410, 148), (385, 172), (365, 205), (355, 235), (352, 270), (352, 300), (355, 340), (361, 380), (361, 400), (357, 440), (346, 500), (325, 560), (297, 612), (275, 660), (266, 705), (272, 740), (290, 775), (310, 820), (318, 880), (325, 960)]
OUTLINES = {
    0: (_half, [(1024 - x, y) for x, y in _half]),
    45: ([(500, 120), (452, 127), (400, 160), (370, 190), (353, 225), (342, 270), (340, 310), (342, 370), (340, 430), (326, 480), (300, 525), (260, 585), (220, 640), (200, 680), (195, 730), (202, 790), (222, 850), (235, 900), (240, 960)],
         [(500, 120), (540, 121), (600, 137), (650, 152), (680, 180), (700, 215), (711, 260), (705, 300), (670, 345), (610, 380), (580, 410), (570, 500), (547, 600), (534, 730), (504, 850), (490, 960)]),
    90: ([(520, 120), (480, 123), (440, 137), (400, 163), (372, 195), (352, 235), (343, 280), (342, 320), (346, 360), (345, 400), (340, 440), (330, 490), (308, 550), (275, 600), (245, 650), (230, 700), (231, 750), (245, 800), (265, 850), (278, 900), (275, 960)],
         [(520, 120), (560, 123), (610, 136), (655, 152), (690, 180), (706, 220), (707, 250), (700, 285), (660, 330), (590, 370), (520, 410), (497, 450), (490, 500), (465, 550), (420, 595), (385, 630), (362, 680), (353, 730), (352, 790), (342, 850), (335, 900), (325, 960)]),
}
# The two broad locks beside the face. They sweep over the top of the ear, where the twist takes them up.
FRONT = [
    (28, 'FS', [(497, 697, 204), (480, 695, 190), (464, 694, 200), (447, 693, 226), (437, 690, 250), (425, 682, 280), (412, 662, 308), (395, 622, 331), (376, 575, 342), (358, 532, 338)]),
    (40, 'FS', [(470, 657, 153), (440, 648, 164), (415, 638, 184), (395, 629, 210), (375, 611, 243), (364, 590, 267), (356, 562, 285), (351, 540, 293)]),
    (61, S, [(588, 148), (560, 178), (535, 210), (512, 243), (497, 268)]),
]
FRONT_TIPS = [
    ('FS', [(347, 503, 321)], [(347, 508, 302)], (342, 476, 291)),
    (S, [(510, 290), (475, 296)], [(478, 283), (458, 287)], (436, 300)),
]
# What falls from the crown and under the twist, to the middle of the back.
CROWN = [
    (45, S, [(640, 185), (600, 240), (560, 280), (515, 303), (475, 318)]),
    (62, S, [(560, 178), (525, 225), (490, 275), (450, 322)]),
    (85, S, [(500, 155), (462, 215), (432, 270), (405, 332)]),
    (100, B, [(455, 150), (420, 200), (408, 250), (412, 295), (430, 345)]),
    (108, B, [(482, 150), (464, 200), (461, 250), (467, 300), (487, 358)]),
    (112, B, [(512, 160), (512, 230), (512, 300), (512, 365)]),
]
# The loose hair, all the way round from her right to her left as painted: it is not a mirror image. The outer edges lie where the painted outline meets the form: in front of that they stand off it and swell. The outer locks part from it at 690, lower than painted: from higher up their picture winds up over itself.
LOWER = [
    (None, 'BS', [(655, 492, 303), (662, 470, 395), (670, 443, 450), (683, 412, 505), (712, 352, 595), (735, 322, 645)]),
    (None, B, [(628, 315), (636, 420), (648, 530), (669, 600), (696, 660), (712, 690)]),
    (None, B, [(583, 328), (602, 430), (612, 530), (628, 610), (650, 675), (660, 730), (651, 780), (631, 825), (615, 858)]),
    (None, B, [(538, 345), (556, 430), (570, 530), (569, 610), (554, 670), (537, 720), (533, 760), (544, 805), (553, 848), (552, 888)]),
    (None, B, [(490, 350), (499, 440), (495, 555), (478, 610), (456, 670), (442, 720), (440, 765), (450, 810), (463, 847)]),
    (None, B, [(425, 338), (427, 440), (418, 540), (402, 600), (382, 655), (369, 705), (370, 750), (385, 800), (406, 844)]),
    (None, B, [(396, 315), (388, 420), (376, 530), (355, 600), (328, 660), (314, 690)]),
    (None, 'BS', [(369, 492, 303), (362, 470, 395), (354, 443, 450), (341, 412, 505), (312, 352, 595), (289, 322, 645)]),
]
LOWER_TIPS = [
    ('BS', [(751, 307, 700), (747, 304, 755), (732, 304, 810)], [(712, 292, 745), (702, 292, 805)], (743, 304, 872)),
    ('BS', [(715, 300, 745), (692, 298, 805), (660, 302, 868)], [(619, 285, 890), (635, 298, 912)], (658, 308, 924)),
    (B, [(600, 885), (597, 912)], [(565, 915), (590, 935)], (613, 946)),
    (B, [(541, 925), (515, 949)], [(480, 880), (494, 910), (492, 938)], (480, 960)),
    (B, [(466, 880), (455, 912)], [(420, 870), (433, 900), (433, 924)], (425, 941)),
    ('BS', [(403, 285, 870), (386, 298, 900)], [(314, 300, 745), (336, 298, 805), (362, 304, 868)], (338, 310, 915)),
    ('BS', [(312, 292, 745), (327, 292, 805)], [(273, 307, 700), (277, 304, 755), (298, 304, 810)], (301, 304, 880)),
]
parting = lambda f: 7
PIECES = {
    'scalp': dict(kind='scalp', edge=[(0, 222), (5, 216), (8, 221), (14, 216), (18, 224), (24, 232), (34, 262), (45, 300)], strands=[((21, .60), (9, .97), 1.1), ((25, .70), (15, .97), 1.)]),
    'lower': dict(kind='shell', even=False, borders=LOWER, tips=LOWER_TIPS, lift=lambda a, t: -3 * max(0, 1 - t / .4), high=3, open=(True, True), shine=(640, 710), near=1),
    'crown': dict(kind='shell', borders=CROWN, lift=lambda a, t: -4 * max(0, 1 - a) * min(1, 3 * t) - 4 * max(0, t - .75) / .25, high=1.8, middle=(False, True), shine=(195, 250)),
    'front': dict(kind='shell', borders=FRONT, tips=FRONT_TIPS, over='crown', lift=lambda a, t: 2 * min(1, 3 * t) + 3 * max(0, t - 1), high=3, open=(True, False), shine=(185, 260), near=1.4),
    'twist': dict(kind='tail', way=('BS', [(346, 492, 297), (343, 462, 297), (347, 430, 307), (359, 402, 322), (383, 376, 336), (415, 358, 347), (450, 349, 356), (485, 345, 362), (513, 344, 366)]), wide=[5, 12, 14, 14.5, 14, 13.5, 13, 12, 10.5], flat=.8, locks=2, twist=900, high=4.5, blunt=True, near=1.3, shine=(0, 1)),
    'strand': dict(kind='tail', way=('FS', [(381, 562, 325), (380, 567, 370), (377, 565, 410), (371, 560, 450), (373, 562, 490), (385, 575, 527), (404, 593, 551)]), wide=[4, 5.5, 5.5, 6, 6, 4.5, .6], flat=.5, face=(-1, 0, 0), near=1.5),
    'loose': dict(kind='tail', way=('BS', [(362, 480, 380), (354, 487, 430), (336, 488, 485), (314, 482, 540), (311, 464, 572), (322, 438, 597), (336, 408, 622)]), wide=[1, 5, 6, 6, 6, 5.5, 3], flat=.5, near=1),
}
STROKES = []
