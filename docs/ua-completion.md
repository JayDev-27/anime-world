# Realm 15 · School enclosure and street continuity

31 December 2026 · Local repair under [#25](https://github.com/JayDev-27/anime-world/issues/25), following the [academy study](realm-15.md). Acceptance for this repair is continuous enclosure between marked gates and two-way paved access to the existing stops. Keep the ten campaign rewards unchanged.

## Reference notes

- [Hellominju, 20 April 2021](https://www.hellominju.com/2021/04/UAHighSchool.html). Elevated school and classroom views, including the front and corridor frames indexed in the academy study. Retain the divided glass towers, deep entrance and blue framing. The campus perimeter beyond the camera is uncertain.
- [Nesnad, 10 June 2019](https://commons.wikimedia.org/wiki/File:Crossing_guard_-_Rainy_day_-_Tokyo_area_-_June_10_2019.jpeg). Street-level school crossing in Daikanyama, Tokyo. A reference for pedestrian priority and crossing placement only. Musutafu's block dimensions and road markings are design choices.

## Reverse view concept and build plan

Metres, north up. Looking south from Gamma, the road passes the pool on the east and the twin towers frame a paved court. Low plaster walls with base courses, panel reveals, metal coping and framed access gates wrap the academic facilities. Extend collision to each corner and lintel. Preserve the open H spans, classroom sliders and all transport links.

```
 z -242   -244 +-----------------gate--------+ 150
           stadium        Gamma              |
            |       pool     |               |
            |       hall   towers            |
 z   37   gate--dorm---------+--------------gate---+ 162
 z   71        +---------main gate-----------+     |
 z   96             drop off +                     |       USJ
 z  128    +-----------------+---------------------+--------+
 z  180    |              station                           |
 z  240    |-------------Musutafu---------------------------|
 z  320    +-----------------+------------------------------+
                        promenade
```

Use dark paving, concrete walks, curbs and enamel crossings. Break curbs at junctions, reserve a rail pier clear zone and move planted obstructions away from asphalt. Use the same street plan for path reservations and rendering. Test continuous wall collision, gate clearances, junctions, pool, lift, stadium and return routes on CPU. Browser review from the gate (0,102), east corner (110,90), west approach (-130,60), Gamma (18,-121), station (0,149), junction (86,240), coast (0,322) and USJ (256,128), including flight and return on foot.
