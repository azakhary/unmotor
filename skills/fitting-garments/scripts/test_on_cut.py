import unittest

import numpy as np

from on_cut import on_cut


class Panel:
    def __init__(self):
        self.P = np.array([[0., 0., 0.], [.02, 0., 0.], [0., .03, 0.], [.02, .03, 0.]])
        self.grids = [(np.array([[0, 1], [2, 3]]), None, [('cuff_l', 0, 99)])]

    def faces(self, grid):
        return grid.ravel()[[[0, 1, 3], [0, 3, 2]]]


class Attachments(unittest.TestCase):
    def test_edge_and_hardware_move_with_the_cut(self):
        panel = Panel()
        uv = [[0, 1], [.5, .5], [1, 0]]
        seats, out = on_cut(panel, 'cuff_l', uv, lift_mm=2)
        np.testing.assert_allclose(seats, [[0, .03, .002], [.01, .015, .002], [.02, 0, .002]])
        panel.P[:, 2] += .01
        moved, normals = on_cut(panel, 'cuff_l', uv, lift_mm=2)
        np.testing.assert_allclose(moved, seats + [0, 0, .01])
        np.testing.assert_allclose(normals, out)

    def test_both_halves_use_the_actual_triangle_on_a_twisted_grid(self):
        panel = Panel()
        panel.P[3, 2] = .02
        centres, _ = on_cut(panel, 'cuff_l', [[.25, .75], [.75, .25], [.5, .5]])
        np.testing.assert_allclose(centres[:, 2], [.005, .005, .01])

    def test_reject_ambiguous_and_invalid_anchors(self):
        panel = Panel()
        with self.assertRaises(ValueError):
            on_cut(panel, 'cuff_l', [[-1, .5]])
        panel.grids *= 2
        with self.assertRaises(ValueError):
            on_cut(panel, 'cuff_l', [[0, .5]])


if __name__ == '__main__':
    unittest.main()
