from manim import *

class IntroScene(Scene):
    def construct(self):
        title = Text("Topology Axioms", color=BLUE).to_edge(UP)
        self.play(Write(title), run_time=1.5)
        
        axioms = VGroup(
            Tex("1. $\\emptyset$ and $X$ are open"),
            Tex("2. Arbitrary unions are open"),
            Tex("3. ", "Finite", " intersections are open")
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.5).next_to(title, DOWN, buff=1)
        
        for ax in axioms:
            self.play(Write(ax), run_time=2.0)
            self.wait(1.0)
            
        finite_word = axioms[2][1]
        
        self.play(finite_word.animate.set_color(RED), run_time=1.5)
        self.wait(1.5)
        
        question_mark = Text("?", color=RED, font_size=72).move_to(finite_word)
        self.play(Transform(finite_word, question_mark), run_time=1.0)
        
        self.play(ScaleInPlace(finite_word, 1.5, rate_func=there_and_back), run_time=1.0)
        self.play(ScaleInPlace(finite_word, 1.5, rate_func=there_and_back), run_time=1.0)
        self.wait(2.5)
        
        self.play(FadeOut(axioms), FadeOut(title), run_time=1.0)
        
        main_title = Text("Alexandrov Topology", font_size=72, color=GOLD)
        self.play(Write(main_title), run_time=2.5)
        self.wait(3.0)
        self.play(FadeOut(main_title), run_time=1.0)


class DefinitionScene(Scene):
    def construct(self):
        def_title = Text("Definition 1 (Alexandrov Topology)", color=BLUE, font_size=40).to_edge(UP)
        definition = Tex(
            "A topological space $(X, \\tau)$ is an ", "\\textbf{Alexandrov space}\\\\",
            "if for any family of open sets $\\{U_\\alpha\\}_{\\alpha \\in A} \\subseteq \\tau$,\\\\",
            "their intersection $\\bigcap_{\\alpha \\in A} U_\\alpha$ is also in $\\tau$."
        ).scale(0.85)
        definition[1].set_color(GOLD)
        
        self.play(Write(def_title), run_time=1.5)
        self.play(Write(definition), run_time=4.5)
        self.wait(4.0)
        self.play(FadeOut(definition), run_time=1.0)
        
        nl = NumberLine(
            x_range=[-2, 2, 1],
            length=10,
            include_numbers=True,
            include_tip=True
        ).shift(DOWN*1.5)
        
        math_text = MathTex("\\bigcap_{n=1}^{\\infty} \\left(-\\frac{1}{n}, \\frac{1}{n}\\right) = \\{0\\}").shift(UP*1.5)
        
        self.play(Create(nl), Write(math_text), run_time=2.0)
        self.wait(2.5)
        
        intervals = VGroup()
        for i in range(1, 6):
            left = nl.n2p(-1/i)
            right = nl.n2p(1/i)
            interval = Line(left, right, color=RED, stroke_width=8).shift(UP*0.2)
            brackets = VGroup(
                MathTex("(").move_to(left).set_color(RED),
                MathTex(")").move_to(right).set_color(RED)
            ).shift(UP*0.2)
            
            grp = VGroup(interval, brackets)
            intervals.add(grp)
            
            if i == 1:
                self.play(FadeIn(grp), run_time=0.8)
            else:
                self.play(Transform(intervals[0], grp), run_time=0.8)
                
        self.wait(1.5)
        zero_dot = Dot(nl.n2p(0), color=YELLOW, radius=0.1).shift(UP*0.2)
        self.play(Transform(intervals[0], zero_dot), run_time=1.0)
        closed_text = Text("Closed set, not open!", color=RED, font_size=24).next_to(zero_dot, DOWN)
        self.play(Write(closed_text), run_time=1.5)
        self.wait(3.5)
        self.play(FadeOut(nl), FadeOut(math_text), FadeOut(intervals[0]), FadeOut(closed_text), run_time=1.0)
        
        min_nb = Tex("Every point $x \\in X$ possesses a\\\\", "\\textbf{unique smallest open neighborhood}:").scale(0.85)
        min_eq = MathTex("U_x = \\bigcap \\{ U \\in \\tau \\mid x \\in U \\}").set_color(YELLOW).next_to(min_nb, DOWN, buff=0.5)
        
        self.play(Write(min_nb), run_time=2.5)
        self.play(Write(min_eq), run_time=2.0)
        self.wait(5.0)
        self.play(FadeOut(VGroup(def_title, min_nb, min_eq)), run_time=1.0)


class PreorderScene(Scene):
    def construct(self):
        title = Text("Pre-orders", color=BLUE).to_edge(UP)
        preorder_def = VGroup(
            Tex("A binary relation $\\le$ on $X$ is a ", "\\textbf{pre-order}", " if:"),
            Tex("1. \\textbf{Reflexive: } $x \\le x$ for all $x \\in X$."),
            Tex("2. \\textbf{Transitive: } If $x \\le y$ and $y \\le z$, then $x \\le z$.")
        ).arrange(DOWN, aligned_edge=LEFT).next_to(title, DOWN, buff=0.4).scale(0.75)
        preorder_def[0][1].set_color(GOLD)
        
        self.play(Write(title), run_time=1.5)
        self.play(Write(preorder_def), run_time=4.5)
        self.wait(5.0)
        
        vertices = [1, 2, 3, 4]
        edges = [(1, 2), (1, 3), (3, 4), (2, 4), (4, 2)]
        
        node_positions = {
            1: [0, 1.5, 0],   
            2: [-1.5, 0, 0],  
            3: [1.5, 0, 0],   
            4: [0, -1.5, 0]   
        }
        
        dag = DiGraph(
            vertices, edges,
            layout=node_positions,
            labels=True, vertex_config={"radius": 0.3, "color": BLUE_E}
        ).shift(DOWN*1.0)
        
        self.play(Create(dag), run_time=2.0)
        
        edge_labels = VGroup()
        for e in edges:
            edge_obj = dag.edges[e]
            label = MathTex("\\le", font_size=24, color=GRAY).move_to(edge_obj.get_center()).shift(UP*0.2 + RIGHT*0.2)
            edge_labels.add(label)
            
        self.play(Write(edge_labels), run_time=2.0)
        self.wait(2.5)
        
        self.play(FadeOut(preorder_def), run_time=1.0)
        upper_set_def = Tex(
            "A subset $U \\subseteq X$ is an ", "\\textbf{upper set}", "\\\\",
            "if whenever $x \\in U$ and $x \\le y$, then $y \\in U$"
        ).scale(0.75).next_to(title, DOWN, buff=0.4)
        upper_set_def[1].set_color(YELLOW)
        
        self.play(Write(upper_set_def), run_time=3.0)
        self.wait(3.5)
        
        self.play(dag.vertices[2].animate.set_color(YELLOW), run_time=0.8)
        self.play(dag.edges[(2, 4)].animate.set_color(YELLOW), edge_labels[3].animate.set_color(YELLOW), run_time=0.8)
        self.play(dag.vertices[4].animate.set_color(YELLOW), run_time=0.8)
        
        highlight_label = Text("Upper set: {2, 4}", color=YELLOW, font_size=24).next_to(dag, RIGHT)
        self.play(Write(highlight_label), run_time=1.5)
        
        self.wait(4.5)
        self.play(FadeOut(VGroup(title, upper_set_def, dag, edge_labels, highlight_label)), run_time=1.0)


class EquivalenceScene(Scene):
    def construct(self):
        alt_def_title = Text("Topology from Pre-order", color=BLUE).to_edge(UP)
        alt_def = Tex(
            "\\textbf{Alternative Definition:}\\\\",
            "Given a pre-order $\\le$ on $X$, the collection of all\\\\",
            "\\textbf{upper sets} forms an Alexandrov topology $\\tau_\\le$ on $X$."
        ).scale(0.75).next_to(alt_def_title, DOWN, buff=0.4)
        
        self.play(Write(alt_def_title), run_time=1.5)
        self.play(Write(alt_def), run_time=4.0)
        self.wait(4.0)
        
        bullets = VGroup(
            Tex("$\\bullet$ $\\emptyset$ and $X$ are vacuously upper sets."),
            Tex("$\\bullet$ Any union of upper sets is an upper set."),
            Tex("$\\bullet$ The intersection of \\textbf{any} family of upper sets is still an upper set!")
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.35).scale(0.65).next_to(alt_def, DOWN, buff=0.4)
        
        for bullet in bullets:
            self.play(Write(bullet), run_time=2.0)
            self.wait(2.5)
            
        self.wait(3.5)
        self.play(FadeOut(alt_def), FadeOut(bullets), run_time=1.0)
        
        spec_title = Text("Specialization Pre-order", color=BLUE).to_edge(UP)
        self.play(Transform(alt_def_title, spec_title), run_time=1.0)
        
        spec_def = Tex(
            "If we start with an Alexandrov topology $(X, \\tau)$,\\\\",
            "define the \\textbf{specialization pre-order}:"
        ).scale(0.85).next_to(spec_title, DOWN, buff=0.4)
        spec_eq = MathTex("x \\le_\\tau y \\iff y \\in U_x").scale(1.1).set_color(YELLOW).next_to(spec_def, DOWN, buff=0.4)
        spec_desc = Tex("(Equivalently, $x \\le_\\tau y$ means every open set containing $x$ also contains $y$.)").scale(0.65).next_to(spec_eq, DOWN, buff=0.4)
        
        self.play(Write(spec_def), run_time=2.5)
        self.play(Write(spec_eq), run_time=1.8)
        self.play(FadeIn(spec_desc), run_time=1.5)
        self.wait(5.0)
        
        self.play(FadeOut(VGroup(spec_def, spec_eq, spec_desc)), run_time=1.0)
        
        left_box = Text("Alexandrov\nTopologies", color=GREEN).shift(LEFT*3)
        right_box = Text("Pre-orders", color=YELLOW).shift(RIGHT*3)
        
        arrow_rt = Arrow(left_box.get_right(), right_box.get_left(), buff=0.1)
        arrow_lt = Arrow(right_box.get_left(), left_box.get_right(), buff=0.1).shift(DOWN*0.5)
        arrow_rt.shift(UP*0.5)
        
        rt_text = MathTex("\\le_\\tau").next_to(arrow_rt, UP, buff=0.1)
        lt_text = MathTex("\\tau_\\le").next_to(arrow_lt, DOWN, buff=0.1)
        
        self.play(Write(left_box), Write(right_box), run_time=1.5)
        self.play(GrowArrow(arrow_rt), Write(rt_text), run_time=1.2)
        self.play(GrowArrow(arrow_lt), Write(lt_text), run_time=1.2)
        
        corr_text = Text("Equivalence!", color=GOLD).to_edge(DOWN).shift(UP*1)
        self.play(Write(corr_text), run_time=1.5)
        self.wait(5.0)
        self.play(FadeOut(Group(*self.mobjects)), run_time=1.0)


class ExamplesScene(Scene):
    def construct(self):
        title = Text("Examples", color=BLUE).to_edge(UP)
        self.play(Write(title), run_time=1.5)
        
        ex1_text = Tex("1. Real Numbers $\\mathbb{R}$ with standard $\\le$").next_to(title, DOWN, buff=0.4).to_edge(LEFT)
        self.play(Write(ex1_text), run_time=1.5)
        
        nl = NumberLine(x_range=[-3, 5, 1], length=10, include_numbers=True, include_tip=True).shift(UP*0.5)
        self.play(Create(nl), run_time=1.8)
        self.wait(2.5)
        
        a_dot = Dot(nl.n2p(1), color=YELLOW, radius=0.1)
        a_label = MathTex("a").next_to(a_dot, DOWN)
        self.play(FadeIn(a_dot), Write(a_label), run_time=1.2)
        
        ray = Line(nl.n2p(1), nl.n2p(5), color=YELLOW, stroke_width=8).shift(UP*0.1)
        self.play(Create(ray), run_time=1.5)
        
        ray_text = Tex("Open sets are rays: $(a, \\infty)$ or $[a, \\infty)$", color=YELLOW).next_to(nl, DOWN, buff=0.8)
        self.play(Write(ray_text), run_time=2.0)
        self.wait(5.0)
        
        self.play(FadeOut(VGroup(ex1_text, nl, a_dot, a_label, ray, ray_text)), run_time=1.0)
        
        ex2_text = Tex("2. Directed Graphs (Reachability)").next_to(title, DOWN, buff=0.4).to_edge(LEFT)
        self.play(Write(ex2_text), run_time=1.5)
        
        nodes = [1, 2, 3, 4, 5, 6]
        edges = [(1, 2), (2, 3), (1, 4), (4, 5), (2, 5), (5, 6), (6, 2)]
        
        node_positions = {
            1: [0, 2, 0],
            2: [-1.5, 0.5, 0],
            4: [1.5, 0.5, 0],
            3: [-2.5, -1, 0],
            5: [0.5, -1, 0],
            6: [1.5, -2.5, 0]
        }
        
        graph = DiGraph(
            nodes, edges,
            layout=node_positions, 
            labels=True, vertex_config={"radius": 0.3, "color": BLUE_E}
        ).shift(DOWN*0.5)
        
        self.play(Create(graph), run_time=2.5)
        self.wait(3.0)
        
        self.play(graph.vertices[2].animate.set_color(GREEN), run_time=0.8)
        self.play(
            graph.edges[(2, 3)].animate.set_color(GREEN),
            graph.edges[(2, 5)].animate.set_color(GREEN), run_time=1.0
        )
        self.play(
            graph.vertices[3].animate.set_color(GREEN),
            graph.vertices[5].animate.set_color(GREEN), run_time=0.8
        )
        self.play(
            graph.edges[(5, 6)].animate.set_color(GREEN), run_time=1.0
        )
        self.play(graph.vertices[6].animate.set_color(GREEN), run_time=0.8)
        
        reach_text = Tex("Open sets = Nodes reachable from initial set", color=GREEN).to_edge(DOWN)
        self.play(Write(reach_text), run_time=2.0)
        self.wait(5.0)
        
        self.play(FadeOut(Group(*self.mobjects)), run_time=1.0)


class TheoremScene(Scene):
    def construct(self):
        banner = Text("Theorem: Continuity = Monotonicity", color=GOLD).scale(0.85).to_edge(UP)
        self.play(Write(banner), run_time=1.5)
        
        theorem_statement = Tex(
            "Let $(X, \\tau_X)$ and $(Y, \\tau_Y)$ be Alexandrov spaces with corresponding pre-orders $\\le_X$ and $\\le_Y$.\\\\",
            "A function $f: X \\to Y$ is \\textbf{continuous}\\\\",
            "$\\iff$ $f$ is \\textbf{monotonic} ($x \\le_X y \\implies f(x) \\le_Y f(y)$)."
        ).scale(0.55).to_edge(UP).shift(DOWN*0.8)
        
        self.play(Write(theorem_statement), run_time=4.5)
        self.wait(5.0)
        
        left_col = VGroup(
            Tex("$\\impliedby$ Monotonic $\\implies$ Continuous", color=BLUE),
            Tex("$\\cdot$ Let $V \\subseteq Y$ be an open upper set."),
            Tex("$\\cdot$ Suppose $x \\in f^{-1}(V)$ and $x \\le_X y$."),
            Tex("$\\cdot$ $f(x) \\in V$ and $f(x) \\le_Y f(y)$ (monotonicity)."),
            Tex("$\\cdot$ Since $V$ is an upper set, $f(y) \\in V$."),
            Tex("$\\cdot$ Thus $y \\in f^{-1}(V)$. $f^{-1}(V)$ is open! $\\square$")
        ).arrange(DOWN, aligned_edge=LEFT).scale(0.48).to_edge(LEFT).shift(DOWN*1.2)
        
        for i, line in enumerate(left_col):
            self.play(Write(line), run_time=1.5)
            self.wait(2.0 if i > 0 else 1.0)
            
        self.wait(2.0)
        
        right_col = VGroup(
            Tex("$\\implies$ Continuous $\\implies$ Monotonic", color=GREEN),
            Tex("$\\cdot$ Let $x \\le_X y$ (which means $y \\in U_x$)."),
            Tex("$\\cdot$ $f^{-1}(U_{f(x)})$ is open in $X$ (continuity)."),
            Tex("$\\cdot$ $U_x \\subseteq f^{-1}(U_{f(x)})$ (minimality of $U_x$)."),
            Tex("$\\cdot$ $y \\in U_x \\implies y \\in f^{-1}(U_{f(x)})$."),
            Tex("$\\cdot$ $f(y) \\in U_{f(x)} \\implies f(x) \\le_Y f(y)$. $\\blacksquare$")
        ).arrange(DOWN, aligned_edge=LEFT).scale(0.48).to_edge(RIGHT).shift(DOWN*1.2)
        
        for i, line in enumerate(right_col):
            self.play(Write(line), run_time=1.5)
            self.wait(2.0 if i > 0 else 1.0)
            
        self.wait(4.5)
        self.play(FadeOut(Group(*self.mobjects)), run_time=1.0)


class ConclusionScene(Scene):
    def construct(self):
        title = Text("Conclusion", color=BLUE).to_edge(UP)
        self.play(Write(title), run_time=1.5)
        
        intro_text = Tex("By allowing arbitrary intersections of open sets:")
        intro_text.next_to(title, DOWN, buff=0.5).scale(0.85)
        self.play(Write(intro_text), run_time=1.5)
        
        summary = VGroup(
            Tex("$\\bullet$ \\textbf{Open sets} become \\textbf{upper sets}", color=YELLOW),
            Tex("$\\bullet$ \\textbf{Minimal neighborhoods} encode the \\textbf{pre-order relation}", color=GREEN),
            Tex("$\\bullet$ \\textbf{Continuous functions} become \\textbf{order-preserving maps}", color=RED_B)
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.4).scale(0.7).next_to(intro_text, DOWN, buff=0.4)
        
        for point in summary:
            self.play(FadeIn(point, shift=RIGHT), run_time=1.2)
            self.wait(2.5)
            
        question_text = Tex(
            "What other topologies can we define using\\\\",
            "pre-ordered sets, or sets with other kinds of relations?",
            color=GOLD
        ).scale(0.6).to_edge(DOWN).shift(UP*0.5)
        self.play(Write(question_text), run_time=2.5)
        
        self.wait(4.5)
        self.play(FadeOut(Group(*self.mobjects)), run_time=1.0)