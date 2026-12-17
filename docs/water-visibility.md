# Reflections beyond the river

[Budget #6](https://github.com/JayDev-27/anime-world/issues/6) · [River study](river-detail.md) · [Bridge views](bridge-bounds.md)

At X 90, Y 1.65, move from Z 12 to 34 facing west and north twice (96 frames each). Check both world-space ribbons before rendering the mirror, including the 0.054 m wave envelope. Keep the original water, clipping plane, 640 × 360 target, refresh interval, collision and splash simulation. Compare frozen views looking west, on the deck, at Training Ground 3 and on the approach. Test turning back quickly and moving between river and creek.

## Chrome 159 · Apple M2 · 2560 × 1440 High

| View | Mirror draws before → after | Median / p95 / peak ms before → after | Frames over 100 ms | Final JS heap MiB |
| --- | ---: | --- | --- | --- |
| [Facing away](captures/visibility/away.jpg) | 104 → 0 | 49.9 / 66.7 / 133.3 → 33.3 / 50 / 83.3 | 1 → 0 | 134 → 137 |
| Looking north along the river | 79 → 68 | 33.3 / 50 / 199.9 → 16.7 / 33.4 / 133.3 | 1 → 1 | 126 → 140 |

Each direction covers 192 samples. The original westward mirror averaged 6,394,046 triangles even though both channels were outside the camera. The visible pass still uses the 65 ms timer, so its count varies with elapsed time. This is one comparison under variable load, not proof of sustained 60 FPS.

West, [field](captures/visibility/field.jpg) and [lane](captures/visibility/lane.jpg) PNGs matched byte for byte. Jumping from west to deck with a frozen clock retained the original west-facing reflection in the baseline, whereas the new code refreshed on re-entry. Starting each run at the [deck](captures/visibility/deck.jpg) yielded identical PNGs. Links show reduced JPEG previews. Windows and physical mobile hardware untested.
