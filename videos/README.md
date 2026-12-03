# Math animation

A topology explainer made with [Manim](https://www.manim.community/). The rendered video is on YouTube, and this folder holds the script.

| Video | Watch | Script |
|---|---|---|
| Alexandrov Topology | [YouTube](https://youtu.be/ZjRKjalbmog) | [alexandrov-topology/alexandrov_topology.py](alexandrov-topology/alexandrov_topology.py) |

## Alexandrov Topology
What changes when arbitrary intersections of open sets must also be open? The video goes through seven scenes:
1. the topology axioms;
2. the definition, via minimal neighbourhoods;
3. preorders and upper sets;
4. the topology of a preorder;
5. examples: (ℝ, ≤) and reachability in directed graphs;
6. the theorem that continuous maps are exactly the monotone ones;
7. a conclusion.

Render all scenes in high quality (Manim Community):
```
manim -qh alexandrov-topology/alexandrov_topology.py -a
```
