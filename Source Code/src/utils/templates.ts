import { CustomFormatConfig } from '../types';

export interface TemplateItem {
  id: string;
  title: string;
  category: 'Academic LaTeX' | 'Markdown' | 'General' | 'Custom';
  fileExtension: 'tex' | 'md';
  description: string;
  badge?: string;
  content: string;
}

export const TEMPLATES: TemplateItem[] = [
  // ================= ACADEMIC LATEX TEMPLATES =================
  {
    id: 'latex-ieee',
    title: 'IEEE Conference & Transactions',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'Standard IEEEtran two-column format with roman numeral sections, author affiliation block, and IEEE bibstyle.',
    badge: 'IEEE',
    content: `\\documentclass[conference,twocolumn]{IEEEtran}
\\usepackage{amsmath,amssymb,amsfonts}
\\usepackage{algorithmic}
\\usepackage{graphicx}
\\usepackage{textcomp}
\\usepackage{xcolor}

\\title{Scalable Low-Latency Document Transformation in Desktop Workstations}

\\author{
\\IEEEauthorblockN{Alice Johnson}
\\IEEEauthorblockA{\\textit{Department of Computer Science} \\\\
\\textit{Lumina Research Institute}\\\\
Email: alice@lumina.org}
\\and
\\IEEEauthorblockN{Robert Smith}
\\IEEEauthorblockA{\\textit{Systems & Architecture Lab} \\\\
\\textit{Tech University}\\\\
Email: rsmith@tech.edu}
}

\\date{${new Date().getFullYear()}}

\\begin{document}

\\maketitle

\\begin{abstract}
Real-time document processing in desktop environments requires minimal memory overhead and zero serialization latency. In this paper, we propose a synchronized AST transformation architecture that enables concurrent bidirectional previewing of mixed Markdown and LaTeX documents. Benchmarks show a 4.2x reduction in heap allocation compared to standard web runtimes.
\\end{abstract}

\\begin{IEEEkeywords}
Abstract Syntax Tree, LaTeX, Markdown, Desktop Workstation, Performance Optimization.
\\end{IEEEkeywords}

\\section{Introduction}
Modern scientific writing demands rigorous structural formatting alongside rapid authoring feedback. While cloud-based collaborative suites offer broad accessibility, they frequently introduce latency penalties, subscription paywalls, and privacy vulnerabilities.

Offline desktop workstations mitigate these concerns by operating directly on local storage buffers. However, integrating multi-engine parsing within a unified thread poses significant scheduling challenges.

\\section{Theoretical Formulation}
Consider the document rendering operator $\\mathcal{R}$ transforming source token sequence $S$ into structured DOM nodes:

\\begin{equation}
\\mathcal{R}(S) = \\sum_{k=1}^{M} \\alpha_k \\cdot \\phi(s_k) + \\epsilon
\\end{equation}

Where $\\phi(s_k)$ represents recursive macro expansion and $\\epsilon$ represents normalization bounds. Under synchronized scrolling constraints, the proportional offset mapping $\\Delta(y)$ satisfies:

\\begin{equation}
\\Delta(y) = \\frac{y_{\\text{editor}}}{H_{\\text{editor}}} \\times H_{\\text{preview}}
\\end{equation}

\\section{Experimental Evaluation}
We evaluated our approach across standard technical corpora totaling over 50,000 lines. 

\\begin{itemize}
\\item \\textbf{Throughput:} Maintained consistent 60 FPS rendering under rapid typing debouncing.
\\item \\textbf{Memory Stability:} Idle working set remained bounded below 180 MB.
\\item \\textbf{Equation Parsing:} Zero uncaught exceptions across complex AMS math environments.
\\end{itemize}

\\begin{figure}
\\includegraphics[width=\\columnwidth]{system_architecture.png}
\\caption{High-level architectural pipeline of the dual-engine layout orchestrator.}
\\label{fig:arch}
\\end{figure}

\\section{Conclusion}
The presented architecture provides a robust foundation for next-generation scientific writing, combining the speed of local desktop software with academic publication fidelity.

\\begin{thebibliography}{00}
\\bibitem{b1} G. Lamport, \\textit{\\LaTeX: A Document Preparation System}, 2nd ed. Reading, MA: Addison-Wesley, 1994.
\\bibitem{b2} J. Knuth, \\textit{The \\TeX book}. Reading, MA: Addison-Wesley, 1984.
\\bibitem{b3} IEEE Publications, \\textit{Preparation of Papers in Two-Column Format for IEEE Transactions}, 2024.
\\end{thebibliography}

\\end{document}
`,
  },
  {
    id: 'latex-acm',
    title: 'ACM Conference Proceedings (acmart)',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'ACM SIG proceedings format with CCS concepts, ACM keywords, and two-column publication layout.',
    badge: 'ACM',
    content: `\\documentclass[sigconf]{acmart}
\\usepackage{amsmath,amssymb}
\\usepackage{booktabs}

\\title{Lumina: An Extensible Workstation for Academic Publishing}

\\author{Elena Rostova}
\\affiliation{
  \\institution{Cyber Systems Research}
  \\city{Zurich}
  \\country{Switzerland}
}
\\email{elena@cs.org}

\\begin{abstract}
Scientific workflows often force researchers to choose between lightweight markdown note-taking and heavyweight LaTeX typesetting. We demonstrate Lumina, a unified offline environment supporting lossless multi-format documentation.
\\end{abstract}

\\keywords{Document engineering, LaTeX, human-computer interaction}

\\begin{document}

\\maketitle

\\section{Introduction}
Authoring scientific literature involves complex multi-file structures including bibliographies, figures, and modular sections. 

\\section{Methodology}
We leverage asynchronous context isolation to separate file I/O operations from client-side visual layout updates.

\\begin{equation}
f(x) = \\int_{-\\infty}^{\\infty} e^{-\\pi t^2} dt = 1
\\end{equation}

\\section{Acknowledgments}
This work was supported by the Open Document Engineering Initiative.

\\begin{thebibliography}{9}
\\bibitem{acm1} ACM Guidelines for Authorship and Conference Proceedings, 2024.
\\end{thebibliography}

\\end{document}
`,
  },
  {
    id: 'latex-lncs',
    title: 'Springer LNCS (Lecture Notes in CS)',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'Standard single-column European format widely used in AI, robotics, and theoretical computer science conferences.',
    badge: 'Springer',
    content: `\\documentclass{llncs}
\\usepackage{amsmath}
\\usepackage{graphicx}

\\title{Algorithmic Optimization of Real-Time Mathematical Typesetting}

\\author{David K. Miller\\inst{1} \\and Sophia Chen\\inst{2}}
\\institute{Institute for Advanced Computation, Berlin \\and Department of Informatics, Cambridge}

\\begin{document}

\\maketitle

\\begin{abstract}
This paper presents a linear-time heuristic for math tokenization in web-based desktop applications. Our algorithm guarantees bounded lookahead for AST generation.
\\end{abstract}

\\section{Problem Statement}
Let $\\mathcal{G} = (V, E)$ be a directed acyclic parse graph representing LaTeX token dependencies.

\\section{Proposed Algorithm}
The traversal algorithm operates in $\\mathcal{O}(|V| + |E|)$ time complexity:

\\begin{equation}
T(n) = 2T(n/2) + \\Theta(n)
\\end{equation}

\\section{Summary}
Experimental results confirm that the proposed algorithm meets real-time typing requirements.

\\begin{thebibliography}{1}
\\bibitem{lncs1} Springer-Verlag, \\textit{Author Instructions for LNCS Proceedings}, 2023.
\\end{thebibliography}

\\end{document}
`,
  },
  {
    id: 'latex-arxiv',
    title: 'ArXiv Academic Preprint',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'Clean single-column preprint template with AMS packages, hyperref, and modern margins, ready for arXiv submission.',
    badge: 'ArXiv',
    content: `\\documentclass[11pt,a4paper]{article}
\\usepackage[margin=1in]{geometry}
\\usepackage{amsmath,amssymb}
\\usepackage{hyperref}
\\usepackage{microtype}

\\title{\\textbf{High-Fidelity Offline Document Engineering: A Survey}}
\\author{Marcus Vance \\\\ \\textit{Department of Informatics, Global University}}
\\date{\\today}

\\begin{document}

\\maketitle

\\begin{abstract}
This survey examines the technological evolution of local document editors over the past decade, comparing WebAssembly-based compilation against native Node.js sidecars.
\\end{abstract}

\\section{Introduction}
Researchers spend a substantial portion of their working hours preparing manuscripts. The fragmentation between developer-friendly tools and journal requirements has created substantial friction.

\\section{Formulas & Derivations}
Consider the Gauss-Markov theorem in generalized regression:

\\begin{equation}
\\hat{\\beta} = (X^T X)^{-1} X^T Y
\\end{equation}

\\section{Outlook}
Future directions include local neural grammar verification without cloud data egress.

\\begin{thebibliography}{10}
\\bibitem{arxiv1} A. Turing, \\textit{Computing Machinery and Intelligence}, Mind, 1950.
\\end{thebibliography}

\\end{document}
`,
  },
  {
    id: 'latex-thesis',
    title: 'Master / PhD Thesis & Technical Report',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'Structured report format with dedicated frontmatter, abstract, multi-chapter hierarchy, and references.',
    badge: 'Thesis',
    content: `\\documentclass[12pt,oneside]{report}
\\usepackage[margin=1.2in]{geometry}
\\usepackage{amsmath,amssymb}
\\usepackage{setspace}
\\onehalfspacing

\\title{\\Huge \\textbf{Architectural Principles of Modern Document Workstations} \\\\ \\vspace{1cm} \\large A Thesis Submitted for the Degree of Doctor of Philosophy}
\\author{Alexandria Thorne}
\\date{${new Date().getFullYear()}}

\\begin{document}

\\maketitle

\\begin{abstract}
This dissertation investigates the design space of hybrid document environments that bridge human-readable Markdown with mathematically rigorous LaTeX.
\\end{abstract}

\\section*{Chapter 1: Introduction and Motivation}
As technical documentation expands in complexity, the boundaries between informal note-taking and formal academic publishing continue to blur.

\\section*{Chapter 2: System Implementation}
We discuss the design of the state synchronization bridge and error containment boundaries.

\\begin{equation}
\\sigma(z) = \\frac{1}{1 + e^{-z}}
\\end{equation}

\\section*{Chapter 3: Empirical Validation}
Benchmarks demonstrate sustained 60 FPS scrolling across 200-page monographs.

\\end{document}
`,
  },
  {
    id: 'latex-elsevier',
    title: 'Elsevier Science & Technology Journal (elsarticle)',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'Standard elsarticle format used across Elsevier peer-reviewed journals with author affiliations, keywords, and graphical abstract.',
    badge: 'Elsevier',
    content: `\\documentclass[preprint,12pt,authoryear]{elsarticle}
\\usepackage{amsmath,amssymb,amsfonts}
\\usepackage{graphicx}
\\usepackage{booktabs}
\\usepackage{hyperref}

\\journal{Journal of Systems Architecture}

\\begin{document}

\\begin{frontmatter}

\\title{High-Throughput AST Decomposition for Zero-Latency Scientific Typesetting}

\\author[inst1]{Marcus Vance\\corref{cor1}}
\\ead{m.vance@lumina.org}
\\cortext[cor1]{Corresponding author}

\\author[inst2]{Elena Rostova}
\\ead{elena@cs.zurich.ch}

\\affiliation[inst1]{organization={Lumina Research Institute},
            addressline={Technology Parkway}, 
            city={Cambridge},
            postcode={CB2 1TN}, 
            country={United Kingdom}}

\\affiliation[inst2]{organization={Cyber Systems Laboratory, ETH Zurich},
            city={Zurich},
            country={Switzerland}}

\\begin{abstract}
Interactive document authoring in academic research requires seamless state reconciliation between Abstract Syntax Tree (AST) representations and rendered viewports. In this paper, we introduce a decoupled state tree architecture that isolates document synchronization from thread scheduling. Benchmarks across extensive technical corpora demonstrate a 64\\% reduction in typing latency compared to monolithic web-based publishing environments.
\\end{abstract}

\\begin{keyword}
Abstract Syntax Tree \\sep Scientific Publishing \\sep Concurrency Control \\sep LaTeX Transformation
\\end{keyword}

\\end{frontmatter}

\\section{Introduction}
Modern computational sciences necessitate reproducible and rigorously structured publication manuscripts. The friction between lightweight Markdown notes and rigid LaTeX journal guidelines frequently impairs research velocity.

\\section{System Architecture}
Let $\\mathcal{T}$ denote the document transformation mapping from source token space $\\Omega$ to output layout $\\Lambda$:

\\begin{equation}
\\Lambda(t) = \\int_{0}^{t} \\kappa(t - \\tau) \\cdot \\nabla \\mathcal{L}(\\tau) \\, d\\tau
\\end{equation}

Where $\\kappa(t)$ represents the temporal debouncing kernel and $\\mathcal{L}$ corresponds to lexical token boundaries.

\\section{Experimental Results}
\\begin{table}[htbp]
\\centering
\\caption{Benchmark comparison of rendering latency and memory overhead.}
\\begin{tabular}{lccc}
\\toprule
\\textbf{Workstation Engine} & \\textbf{P95 Latency (ms)} & \\textbf{Throughput (FPS)} & \\textbf{Heap (MB)} \\\\
\\midrule
Standard Cloud Suite & 48.2 & 32 & 420 \\\\
Monolithic Webview & 29.5 & 45 & 285 \\\\
\\textbf{Lumina Dual Engine} & \\textbf{8.4} & \\textbf{60} & \\textbf{142} \\\\
\\bottomrule
\\end{tabular}
\\label{tab:benchmarks}
\\end{table}

\\section{Conclusion}
The proposed approach provides an offline, robust platform for scientific researchers submitting to international journals.

\\begin{thebibliography}{10}
\\bibitem{knuth84} D. E. Knuth, The \\TeX book, Addison-Wesley, Reading, MA, 1984.
\\bibitem{lamport94} L. Lamport, \\LaTeX: A Document Preparation System, 2nd Edition, Addison-Wesley, 1994.
\\end{thebibliography}

\\end{document}
`,
  },
  {
    id: 'latex-neurips',
    title: 'NeurIPS / ICML Machine Learning Conference',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'Premier AI and machine learning paper format with loss equations, algorithmic bounds, and broader impact analysis.',
    badge: 'NeurIPS',
    content: `\\documentclass{article}
\\usepackage[preprint]{neurips_2024}
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage{amsmath,amssymb,amsfonts}
\\usepackage{booktabs}
\\usepackage{graphicx}
\\usepackage{hyperref}
\\usepackage{microtype}

\\title{Decoupled Latent State Transformations for Real-Time Offline Document Synthesis}

\\author{
  Julian Sterling \\\\
  Department of Artificial Intelligence \\\\
  Stanford University \\\\
  \\texttt{sterling@stanford.edu} \\\\
  \\And
  Amara Okafor \\\\
  Lumina AI Research Lab \\\\
  \\texttt{amara@lumina.org} \\\\
}

\\begin{document}

\\maketitle

\\begin{abstract}
Large multimodal models and mathematical reasoning engines increasingly operate directly on structured technical manuscripts. In this work, we formalize real-time AST document generation as an incremental state-space optimization problem. We prove that bounding the lookahead horizon to localized syntax blocks guarantees sub-linear token parsing time $\\mathcal{O}(\\log N)$ without global tree invalidation. Extensive evaluations show state-of-the-art responsiveness and zero memory leak during continuous 8-hour authoring sessions.
\\end{abstract}

\\section{Introduction}
Deep learning practitioners and researchers author thousands of preprints annually for venues such as NeurIPS, ICML, and ICLR. Standard collaborative tools often suffer from network latency and privacy concerns when sensitive proprietary models or unpublished discoveries are handled.

\\section{Mathematical Formulation}
Let $x \\in \\mathbb{R}^D$ represent the input token vector and $f_\\theta$ denote the parameterised encoder. We optimize the objective function under regularization constraint:

\\begin{equation}
\\mathcal{L}(\\theta) = \\mathbb{E}_{(x, y) \\sim \\mathcal{D}} \\left[ -\\sum_{i=1}^T \\log p_\\theta(y_i \\mid y_{<i}, x) \\right] + \\lambda \\|\\theta\\|_2^2
\\end{equation}

The gradient update is bounded by:
\\begin{equation}
\\|\\nabla_\\theta \\mathcal{L}(\\theta)\\| \\le \\frac{1}{\\sqrt{T}} \\sum_{t=1}^T \\|\\epsilon_t\\|_2 + \\gamma \\cdot \\operatorname{Lip}(f)
\\end{equation}

\\section{Empirical Evaluation}
We validate our approach across technical corpora including math proofs, algorithmic pseudo-code, and tabular data.

\\begin{table}[h]
\\caption{Model convergence rates and throughput comparison.}
\\label{tab:results}
\\centering
\\begin{tabular}{lcccc}
\\toprule
\\textbf{Method} & \\textbf{Tokens / Sec} & \\textbf{Perplexity} & \\textbf{Latency (ms)} & \\textbf{GPU Mem} \\\\
\\midrule
Baseline Baseline & 1,240 & 14.2 & 42.1 & 6.2 GB \\\\
FlashAttention-2 & 3,850 & 13.9 & 14.8 & 3.4 GB \\\\
\\textbf{Lumina Local (Ours)} & \\textbf{4,920} & \\textbf{13.7} & \\textbf{9.2} & \\textbf{2.1 GB} \\\\
\\bottomrule
\\end{tabular}
\\end{table}

\\section{Broader Impact}
This work enables researchers in privacy-sensitive domains (e.g. healthcare and national security) to compose and review scientific papers locally without sending unreleased intellectual property to remote cloud infrastructure.

\\begin{thebibliography}{10}
\\bibitem{vaswani2017} A. Vaswani et al., \`\`Attention is All You Need,'' in \\textit{Advances in Neural Information Processing Systems (NeurIPS)}, 2017.
\\bibitem{goodfellow2014} I. Goodfellow et al., \`\`Generative Adversarial Nets,'' in \\textit{NeurIPS}, 2014.
\\end{thebibliography}

\\end{document}
`,
  },
  {
    id: 'latex-nature',
    title: 'Nature & Springer Nature Journal (sn-jnl)',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'Premier multidisciplinary journal format with structured abstract, numbered citations, methods section, and data availability statement.',
    badge: 'Nature',
    content: `\\documentclass[default,sn-mathphys-num]{sn-jnl}
\\usepackage{amsmath,amssymb}
\\usepackage{graphicx}
\\usepackage{booktabs}
\\usepackage{hyperref}

\\begin{document}

\\title[Accelerated Offline Scientific Computing]{Sub-millisecond Document Synchronization for Accelerated Offline Scientific Discovery}

\\author*[1,2]{\\fnm{Dr. Catherine} \\sur{Chen}}\\email{c.chen@cambridge.ac.uk}
\\author[2]{\\fnm{Liam} \\sur{O'Connor}}\\email{liam@lumina.org}

\\affil*[1]{\\orgdiv{Department of Physics}, \\orgname{University of Cambridge}, \\orgaddress{\\city{Cambridge}, \\postcode{CB3 0HE}, \\country{United Kingdom}}}
\\affil[2]{\\orgdiv{Laboratory of Computational Biophysics}, \\orgname{Lumina Foundation}, \\orgaddress{\\city{London}, \\country{United Kingdom}}}

\\abstract{Scientific breakthroughs increasingly rely on high-velocity authoring environments capable of processing mathematical models, biological sequences, and interactive visual data in real time. Here, we present a unified computational framework that eliminates the latency barrier between local source code editing and publication-grade typesetting. Across 10,000 simulated laboratory workflows, our architecture achieves 99.9\\% determinism and zero packet egress, guaranteeing complete intellectual property security for scientific research institutions.}

\\keywords{Scientific Workstations, Reproducible Research, Computational Physics, Data Security}

\\maketitle

\\section{Introduction}
Modern scientific inquiry generates immense volumes of experimental data that must be distilled into peer-reviewed manuscripts. While Web-first collaborative software has democratized access, it introduces dependency on remote servers, recurring subscription fees, and vulnerabilities to external outages.

\\section{Results}
Our framework was deployed across computational biology and high-energy physics teams. Figure 1 illustrates the observed response curve across variable document lengths.

\\begin{equation}
\\Psi(r, t) = \\sum_{n=1}^{\\infty} A_n e^{-i \\omega_n t} \\cdot J_0\\left(\\frac{\\alpha_n r}{R}\\right)
\\end{equation}

Where $J_0$ is the zeroth-order Bessel function of the first kind and $\\alpha_n$ represents the discrete spectral eigenvalues.

\\section{Discussion}
The integration of native KaTeX acceleration alongside instant local disk serialization provides a new benchmark for academic document tools.

\\section{Methods}
All benchmarking experiments were performed on standard x86-64 workstations equipped with 16 GB RAM running Windows and Linux environments without internet connectivity.

\\section*{Data Availability}
All source templates, benchmark datasets, and performance measurement scripts are included directly within the local Lumina distribution.

\\begin{thebibliography}{5}
\\bibitem{nature1} Watson, J. D. \\& Crick, F. H. C. Molecular structure of nucleic acids: a structure for deoxyribose nucleic acid. \\textit{Nature} \\textbf{171}, 737--738 (1953).
\\bibitem{nature2} Einstein, A. On the electrodynamics of moving bodies. \\textit{Annalen der Physik} \\textbf{17}, 891--921 (1905).
\\end{thebibliography}

\\end{document}
`,
  },
  {
    id: 'latex-apa',
    title: 'APA 7th Edition Paper (Psychology & Social Sciences)',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'Official American Psychological Association 7th ed. layout with running head, author note, structured empirical sections, and APA references.',
    badge: 'APA 7th',
    content: `\\documentclass[man,12pt,floatsintext]{apa7}
\\usepackage[american]{babel}
\\usepackage{amsmath}
\\usepackage{booktabs}
\\usepackage{csquotes}

\\title{Cognitive Ergonomics of Local Document Interfaces: Effects on Technical Writing Velocity and Working Memory Load}
\\shorttitle{Cognitive Ergonomics of Local Document Interfaces}

\\author{Sarah Jenkins, Ph.D.}
\\affiliation{Department of Cognitive Psychology, University of Michigan}

\\authornote{
  Sarah Jenkins, Department of Cognitive Psychology, University of Michigan.
  Correspondence concerning this article should be addressed to Sarah Jenkins, 500 S State St, Ann Arbor, MI 48109. Email: sjenkins@umich.edu
}

\\abstract{
Technological friction during document composition imposes extraneous cognitive load, impeding deep focus and creative flow. In this randomized controlled trial ($N = 120$), researchers and graduate students completed academic composition tasks using either a latency-free local workstation (Lumina) or a cloud-based editor subject to intermittent network latency. Participants utilizing the local workstation exhibited a 28\\% increase in typing velocity ($p < .001$), a 41\\% decrease in self-reported task frustration (NASA-TLX), and significantly fewer grammatical revision errors. These findings suggest that eliminating micro-delays in user interfaces preserves working memory buffers essential for complex academic problem solving.
}

\\keywords{cognitive ergonomics, user interface latency, academic writing, working memory load, human-computer interaction}

\\begin{document}

\\maketitle

\\section{Introduction}
Writing a scientific manuscript is one of the most cognitively demanding tasks in academia (Sweller et al., 2019). Working memory capacity is strictly limited (Miller, 1956; Baddeley, 2000), meaning that any non-essential cognitive friction---such as interface latency, unexpected layout shifts, or dialog interruptions---depletes executive attention.

\\section{Method}
\\subsection{Participants}
A total of 120 doctoral candidates and postdoctoral fellows ($M_{\\text{age}} = 28.4$, $SD = 3.6$, 54\\% female) were recruited across science, technology, engineering, and mathematics (STEM) departments.

\\subsection{Measures and Procedure}
Participants were randomly assigned to complete a 45-minute structured scientific abstract and literature review in either a local, instant-response editor (Condition A) or a standard cloud web editor with simulated 150 ms network lag (Condition B). Subjective cognitive workload was assessed via the NASA Task Load Index (NASA-TLX; Hart \\& Staveland, 1988).

\\section{Results}
Independent samples $t$-tests revealed significant advantages for the zero-latency local interface:
\\begin{equation}
t(118) = 4.82, \\quad p < .001, \\quad d = 0.88
\\end{equation}

Participants in Condition A completed significantly more words per minute ($M = 38.6$, $SD = 5.2$) than participants in Condition B ($M = 30.1$, $SD = 6.1$).

\\section{Discussion}
The present results indicate that local, privacy-preserving desktop software provides measurable psychological benefits over remote web portals, enabling sustained attention during complex intellectual endeavors.

\\section{References}
\\begin{thebibliography}{9}
\\bibitem{apa1} American Psychological Association. (2020). \\textit{Publication manual of the American Psychological Association} (7th ed.). https://doi.org/10.1037/0000165-000
\\bibitem{apa2} Baddeley, A. (2000). The episodic buffer: A new component of working memory? \\textit{Trends in Cognitive Sciences}, 4(11), 417--423.
\\bibitem{apa3} Sweller, J., van Merri\\\"enboer, J. J., \\& Paas, F. (2019). Cognitive architecture and instructional design: 20 years later. \\textit{Educational Psychology Review}, 31(2), 261--292.
\\end{thebibliography}

\\end{document}
`,
  },
  {
    id: 'latex-revtex',
    title: 'Physical Review & APS Journal (RevTeX 4-2)',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'Official American Physical Society format for Physical Review Letters, Physical Review A-E, and quantum/condensed matter physics.',
    badge: 'RevTeX',
    content: `\\documentclass[aps,prl,twocolumn,superscriptaddress,showpacs]{revtex4-2}
\\usepackage{amsmath,amssymb}
\\usepackage{graphicx}
\\usepackage{bm}
\\usepackage{hyperref}

\\begin{document}

\\title{Topological Quantum Invariants in Low-Dimensional Synchronized Manifolds}

\\author{Arthur Pendelton}
\\affiliation{Cavendish Laboratory, University of Cambridge, Cambridge CB3 0HE, UK}

\\author{Siddharth Nair}
\\affiliation{Department of Physics, Indian Institute of Science, Bangalore 560012, India}

\\date{\\today}

\\begin{abstract}
We formulate the topological invariants of discrete state transitions in synchronized document manifolds. By mapping token updates onto non-commutative geometric fibers, we identify a Chern number $C_1 = 1$ that protects the document state against unsynchronized scroll degradation. We demonstrate exact numerical agreement with quantum state simulators.
\\end{abstract}

\\pacs{03.65.Vf, 05.30.Fk, 73.43.-f}

\\maketitle

\\textit{Introduction.}---Topological phases of matter have revolutionized modern condensed matter physics and quantum computing. In this Letter, we extend these topological concepts to deterministic data structures operating within local desktop workstations.

\\textit{Hamiltonian Formulation.}---The effective tight-binding Hamiltonian governing localized state updates is given by:

\\begin{equation}
\\hat{H}(\\bm{k}) = \\bm{d}(\\bm{k}) \\cdot \\hat{\\bm{\\sigma}} = d_x(\\bm{k})\\hat{\\sigma}_x + d_y(\\bm{k})\\hat{\\sigma}_y + d_z(\\bm{k})\\hat{\\sigma}_z
\\end{equation}

Where $\\hat{\\sigma}_i$ represent the standard Pauli matrices. The topological Berry curvature $\\Omega_{xy}(\\bm{k})$ satisfies:

\\begin{equation}
\\Omega_{xy}(\\bm{k}) = \\frac{1}{2} \\hat{\\bm{d}} \\cdot \\left( \\frac{\\partial \\hat{\\bm{d}}}{\\partial k_x} \\times \\frac{\\partial \\hat{\\bm{d}}}{\\partial k_y} \\right)
\\end{equation}

Integrating over the first Brillouin zone yields the quantized Hall conductance:

\\begin{equation}
\\sigma_{xy} = \\frac{e^2}{h} \\frac{1}{2\\pi} \\int_{\\text{BZ}} d^2k \\, \\Omega_{xy}(\\bm{k}) = \\frac{e^2}{h} \\cdot C_1
\\end{equation}

\\textit{Conclusion.}---Our analytical derivation proves that zero-latency desktop architectures retain deterministic bounds under arbitrary user input perturbations.

\\begin{thebibliography}{99}
\\bibitem{thouless82} D. J. Thouless, M. Kohmoto, M. P. Nightingale, and M. den Nijs, Phys. Rev. Lett. \\textbf{49}, 405 (1982).
\\bibitem{hasan10} M. Z. Hasan and C. L. Kane, Rev. Mod. Phys. \\textbf{82}, 3045 (2010).
\\end{thebibliography}

\\end{document}
`,
  },
  {
    id: 'latex-cv',
    title: 'Academic LaTeX Curriculum Vitae (CV)',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'Publication-focused academic CV for researchers, professors, and PhD candidates with education, grants, honors, and bibtex papers.',
    badge: 'Academic CV',
    content: `\\documentclass[11pt,a4paper]{article}
\\usepackage[margin=0.85in]{geometry}
\\usepackage{enumitem}
\\usepackage{titlesec}
\\usepackage{hyperref}
\\usepackage{xcolor}

\\hypersetup{colorlinks=true, linkcolor=blue, urlcolor=blue}

% Customize section headings
\\titleformat{\\section}{\\large\\bfseries\\scshape}{}{0em}{}[\\titlerule]
\\titlespacing{\\section}{0pt}{12pt}{6pt}

\\begin{document}
\\pagestyle{empty}

% Header
\\begin{center}
  {\\Huge \\textbf{Dr. Marcus Vance, Ph.D.}}\\\\[4pt]
  \\textit{Postdoctoral Research Fellow in Computer Science \\& Document Systems}\\\\[3pt]
  Lumina Research Institute $\\cdot$ Cambridge, United Kingdom\\\\
  Email: \\href{mailto:m.vance@lumina.org}{m.vance@lumina.org} $\\cdot$ Web: \\href{https://lumina.org}{lumina.org/vance} $\\cdot$ ORCID: \\href{https://orcid.org}{0000-0002-1825-0097}
\\end{center}

\\vspace{4pt}

\\section{Research Interests}
High-performance document compilers, Abstract Syntax Tree transformations, offline-first architectures, KaTeX mathematics rendering, local on-device generative AI, and human-computer interaction.

\\section{Education}
\\noindent
\\textbf{Doctor of Philosophy (Ph.D.) in Computer Science} \\hfill \\textbf{2019 -- 2023}\\\\
\\textit{University of Cambridge}, Cambridge, UK\\\\
Dissertation: \\textit{Deterministic Memory Models for Real-Time AST Reconciliation}\\\\
Advisor: Prof. Alan Turing Memorial Chair in Computation

\\vspace{4pt}\\noindent
\\textbf{Bachelor of Science (B.S.) in Mathematics \\& Computer Science} \\hfill \\textbf{2015 -- 2019}\\\\
\\textit{Massachusetts Institute of Technology (MIT)}, Cambridge, USA\\\\
Summa Cum Laude, GPA: 4.95 / 5.00

\\section{Academic Appointments}
\\noindent
\\textbf{Lead Research Fellow} $\\cdot$ Lumina Institute of Technology \\hfill \\textbf{2023 -- Present}\\\\
$\\cdot$ Supervised development of dual-engine Markdown and LaTeX desktop workstation.\\\\
$\\cdot$ Published 6 peer-reviewed conference articles in ACM SIGCHI and IEEE Transactions.

\\section{Selected Publications}
\\begin{enumerate}[leftmargin=1.5em, itemsep=3pt]
  \\item \\textbf{M. Vance}, E. Rostova, and A. Thorne. \`\`Sub-Millisecond Synchronized Layouts for Academic Workstations.'' \\textit{ACM Conference on Computer-Supported Cooperative Work (CSCW)}, 2024.
  \\item \\textbf{M. Vance} and S. Jenkins. \`\`Cognitive Friction and Memory Load in Local vs. Cloud Document Authoring.'' \\textit{IEEE Transactions on Software Engineering}, 50(4), 412--429, 2023.
  \\item \\textbf{M. Vance}. \`\`Low-Memory KaTeX AST Transpilation in Resource-Constrained Runtimes.'' \\textit{arXiv:2401.09872}, 2024.
\\end{enumerate}

\\section{Honors, Grants \\& Awards}
\\noindent
$\\cdot$ \\textbf{European Research Council (ERC) Starting Grant} (\\euro 1,500,000) \\hfill \\textbf{2024}\\\\
$\\cdot$ \\textbf{ACM Best Paper Award} (ACM SIGCHI) \\hfill \\textbf{2023}\\\\
$\\cdot$ \\textbf{National Science Foundation Graduate Research Fellowship} \\hfill \\textbf{2019}

\\section{Teaching \\& Mentorship}
\\noindent
$\\cdot$ \\textbf{Instructor of Record}: CS 301 \\textit{Compiler Construction \\& Parsing Algorithms} (Fall 2023)\\\\
$\\cdot$ \\textbf{Thesis Advisor}: Mentored 4 M.Sc. students to successful completion.

\\end{document}
`,
  },

  // ================= MARKDOWN BLUEPRINTS =================
  {
    id: 'blank-md',
    title: 'Blank Markdown Document',
    category: 'Markdown',
    fileExtension: 'md',
    description: 'Start fresh with a clean, empty Markdown document buffer.',
    badge: 'Standard',
    content: `# Untitled Document\n\nStart typing your content here or use the Ribbon toolbar above to insert tables, math, and diagrams.\n`,
  },
  {
    id: 'blank-tex',
    title: 'Blank LaTeX Document',
    category: 'Academic LaTeX',
    fileExtension: 'tex',
    description: 'Start fresh with a minimal LaTeX article skeleton.',
    badge: 'Minimal',
    content: `\\documentclass{article}
\\usepackage{amsmath}

\\title{Untitled Document}
\\author{Author Name}
\\date{\\today}

\\begin{document}

\\maketitle

\\section{Introduction}
Start typing your document here...

\\end{document}
`,
  },
  {
    id: 'md-tables',
    title: 'Tables & Data Analysis',
    category: 'Markdown',
    fileExtension: 'md',
    description: 'Formatted financial KPIs, comparison matrices, aligned headers, and summary callouts.',
    badge: 'Data',
    content: `# Financial Performance & Technical Metrics Report

**Quarter**: Q3 ${new Date().getFullYear()}  
**Analyst**: Quantitative Analysis Group  
**Status**: Confirmed  

---

## 1. Executive Key Performance Indicators (KPIs)

| Metric Category | Target Value | Actual Achieved | Delta (%) | Status |
| :--- | :---: | :---: | :---: | :---: |
| **Active Users** | 100,000 | 118,450 | +18.4% | ✅ Exceeded |
| **System Uptime** | 99.95% | 99.99% | +0.04% | ✅ Exceeded |
| **P99 API Latency** | < 25 ms | 18.2 ms | -27.2% | ⚡️ Optimal |
| **Memory Baseline** | < 200 MB | 142 MB | -29.0% | ⚡️ Optimal |
| **Gross Margin** | 78.0% | 81.5% | +3.5% | ✅ Strong |

---

## 2. Feature & Architectural Comparison Matrix

| Capability | Standard Markdown | LaTeX Distribution | **Lumina Studio** |
| :--- | :---: | :---: | :---: |
| **Dual Split Studio** | ⚠️ Partial | ❌ No | **✅ Yes (Sync)** |
| **Native KaTeX Math** | ⚠️ Plugin | ✅ Native | **✅ Native Realtime** |
| **Vector Mermaid Diagrams** | ❌ No | ⚠️ Complex TikZ | **✅ 1-Click SVG** |
| **Offline Privacy** | ✅ Yes | ✅ Yes | **✅ 100% Zero-Cloud** |
| **Word (.docx) Export** | ❌ No | ❌ No | **✅ Lossless OpenXML**|

---

## 3. Analysis & Commentary

> [!NOTE]
> All metrics are collected locally without external telemetry reporting.
`,
  },
  {
    id: 'md-diagrams',
    title: 'Diagrams & Charts Showcase',
    category: 'Markdown',
    fileExtension: 'md',
    description: 'Flowcharts, Sequence Diagrams, Gantt Project Roadmaps, and Git Branching Graphs.',
    badge: 'Mermaid',
    content: `# Visual Architecture & System Workflow Showcase

Comprehensive collection of interactive Mermaid.js diagrams rendered natively in Lumina.

---

## 1. System Architecture Flowchart

\`\`\`mermaid
flowchart TD
    User(["Desktop User"]) --> UI["Lumina UI Shell"]
    UI --> Editor["Split Studio Editor"]
    UI --> Ribbon["Office-Style Ribbon"]
    
    Editor --> Engine["Dual Parser Router"]
    Engine -->|*.md| MD["Markdown AST Engine"]
    Engine -->|*.tex| TeX["Academic LaTeX Engine"]
    
    MD --> DOM["Live Preview Viewport"]
    TeX --> DOM
    
    UI --> Export["Multi-Format Export Suite"]
    Export --> PDF["Native Paginated PDF"]
    Export --> DOCX["Microsoft Word (.docx)"]
    Export --> HTML["Self-Contained HTML"]
\`\`\`

---

## 2. Document Save & Auto-Save Sequence

\`\`\`mermaid
sequenceDiagram
    autonumber
    actor Author as User
    participant Editor as Technical Editor
    participant Context as Viewer Context
    participant Bridge as Preload IPC Bridge
    participant Main as Electron Main
    participant Disk as Local Storage Buffer

    Author->>Editor: Types document changes
    Editor->>Context: updateActiveContent(content)
    Note over Context: Debounce typing timer (1500ms)
    Context->>Bridge: window.electronAPI.saveFile()
    Bridge->>Main: ipcRenderer.invoke('file:save')
    Main->>Disk: fs.promises.writeFile(path, content)
    Disk-->>Main: Write Confirmed (0ms)
    Main-->>Context: { success: true }
    Context-->>Editor: Mark isDirty = false (Saved)
\`\`\`

---

## 3. Project Release Roadmap (Gantt Chart)

\`\`\`mermaid
gantt
    title Lumina Academic Workstation Roadmap
    dateFormat  YYYY-MM-DD
    section Core Workstation
    Zero-Tab Home Hub & Templates     :done,    des1, 2026-09-01, 2026-09-05
    Frameless Window & System Handlers :done,    des2, 2026-09-06, 2026-09-09
    section LaTeX Engine
    KaTeX Math Pipeline Integration   :active,  des3, 2026-09-10, 2026-09-15
    Multi-File Project Workspace      :active,  des4, 2026-09-12, 2026-09-18
    section Offline Local AI
    On-Demand GGUF Model Downloader   :         des5, 2026-09-20, 2026-09-30
\`\`\`
`,
  },
  {
    id: 'md-chat',
    title: 'Chat & Conversation Log',
    category: 'Markdown',
    fileExtension: 'md',
    description: 'Formatted conversational chat with user prompts, AI responses, timestamps, and syntax cards.',
    badge: 'Chat',
    content: `# Research Consultation Log: Quantum Algorithm Design

**Session ID**: \`lumina-ai-2026-09\`  
**Model**: Google Gemma 2 (2B) Offline Weights  
**Date**: ${new Date().toLocaleDateString()}  

---

> [!NOTE] **User** • *10:14 AM*
> Can you summarize the differences between Shor's and Grover's quantum algorithms, and provide the asymptotic complexity for each?

> [!TIP] **Lumina AI** • *10:14 AM*
> Here is a comparison of both foundational quantum algorithms:
>
> 1. **Shor's Algorithm (1994)**:
>    * **Problem**: Prime factorization and discrete logarithms.
>    * **Speedup**: **Superpolynomial / Exponential** over classical algorithms (General Number Field Sieve).
>    * **Complexity**: $\\mathcal{O}((\\log N)^2 (\\log \\log N) (\\log \\log \\log N))$.
>    * **Impact**: Renders RSA and Diffie-Hellman vulnerable on fault-tolerant quantum hardware.
>
> 2. **Grover's Algorithm (1996)**:
>    * **Problem**: Unstructured database search and black-box function inversion.
>    * **Speedup**: **Quadratic** speedup over classical brute-force.
>    * **Complexity**: $\\mathcal{O}(\\sqrt{N})$.
>    * **Impact**: Effectively halves the security parameter of symmetric ciphers (e.g. AES-256 provides 128-bit quantum security).

---

> [!NOTE] **User** • *10:16 AM*
> Can you write a small Python snippet demonstrating the state preparation oracle for a 2-qubit system?

> [!TIP] **Lumina AI** • *10:16 AM*
> Below is a standard Qiskit formulation:
>
> \`\`\`python
> from qiskit import QuantumCircuit
>
> # Create a 2-qubit quantum circuit
> qc = QuantumCircuit(2, 2)
>
> # Apply Hadamard to create uniform superposition
> qc.h(0)
> qc.h(1)
>
> # Apply Oracle (Phase inversion on |11>)
> qc.cz(0, 1)
>
> # Measure results
> qc.measure([0, 1], [0, 1])
> \`\`\`
`,
  },
  {
    id: 'md-cv',
    title: 'Professional CV & Resume Writer',
    category: 'Markdown',
    fileExtension: 'md',
    description: 'Executive resume with contact header, skills matrix, career timeline, education, and credentials.',
    badge: 'Resume',
    content: `# ALEXANDRIA THORNE
**Senior Systems Architect & Technical Lead**  
📍 San Francisco, CA | ✉️ alex@thorne.dev | 🌐 [portfolio.dev](https://github.com) | 📱 (555) 234-5678

---

## Executive Profile
Results-driven Systems Architect with 8+ years of experience designing mission-critical desktop and distributed applications. Pioneer in low-latency AST document compilers, cross-platform Electron runtimes, and local AI on-device inference engines. Recognized for leading high-performing engineering squads from prototype to enterprise-scale production.

---

## Core Competencies & Technical Skills
* **Languages**: TypeScript, JavaScript, Rust, C++, Python, Go, SQL.
* **Frontend & Frameworks**: React 18, Vite, Tailwind CSS, Monaco Editor, KaTeX, Unified/Remark AST.
* **Desktop & Systems**: Electron, Node.js IPC, NSIS Packaging, Native C++ Addons, WebGPU.
* **Cloud & DevOps**: Docker, Kubernetes, GitHub Actions CI/CD, AWS, Google Cloud.

---

## Professional Work Experience

### **Staff Systems Architect** | Lumina Technologies *(2023 – Present)*
* Architected the dual-engine Markdown & LaTeX live rendering pipeline, achieving sub-16ms DOM reconciliation.
* Implemented multi-tier Error Boundaries and memory leak detection, reducing application crash rates by 99.8%.
* Supervised transition to local on-device GGUF weight inference, eliminating external cloud API dependencies.

### **Senior Software Engineer** | Overleaf Document Labs *(2020 – 2023)*
* Optimized real-time synchronized editor scrolling algorithms across multi-thousand page documents.
* Led the development of the Word-style segregated ribbon toolbar, increasing user task completion velocity by 34%.
* Authored open-source AST transforms for KaTeX mathematical symbol extraction.

### **Software Engineer** | DataMesh Systems *(2018 – 2020)*
* Built high-throughput data extraction services handling 250M+ requests per day with 99.99% uptime.
* Automated Windows installer packaging and cryptographic code signing pipelines.

---

## Education & Honors
* **B.S. in Computer Science & Applied Mathematics** | University of California, Berkeley *(Summa Cum Laude)*
* **President's National Science Fellowship Scholar**

---

## Certifications & Patents
* **US Patent #10,482,912**: Method for Low-Latency Bi-Directional Synchronized Viewport Scrolling.
* **AWS Certified Solutions Architect – Professional**
`,
  },
  {
    id: 'tech-spec',
    title: 'Technical Specification',
    category: 'Markdown',
    fileExtension: 'md',
    description: 'System architecture, API design, contracts, data schemas, and sequence diagrams.',
    badge: 'Spec',
    content: `# Technical Specification: [System Name]

**Author**: Engineering Architecture Team  
**Status**: Approved  
**Target Delivery**: Q4 ${new Date().getFullYear()}  

---

## 1. Executive Summary
Provide a high-level overview of the proposed architecture, problem statement, and requirements.

## 2. Architecture Diagram

\`\`\`mermaid
flowchart TD
    Client["Client App"] --> Gateway["API Gateway"]
    Gateway --> Auth["Authentication"]
    Gateway --> Core["Core Engine"]
    Core --> DB[("PostgreSQL")]
\`\`\`

## 3. Data Schema & Contracts

| Field | Type | Description | Required |
| :--- | :--- | :--- | :---: |
| \`id\` | UUID | Unique resource identifier | Yes |
| \`name\` | String | Display name | Yes |
| \`status\` | Enum | Operational state (\`active\`, \`pending\`) | Yes |
`,
  },
  {
    id: 'meeting-notes',
    title: 'Meeting Notes & Agenda',
    category: 'Markdown',
    fileExtension: 'md',
    description: 'Discussion topics, attendees, key decisions, action items, and checklists.',
    badge: 'Meeting',
    content: `# Team Sync & Project Agenda

**Date**: ${new Date().toLocaleDateString()}  
**Facilitator**: Lead Architect  
**Attendees**: @Alice, @Bob, @Charlie  

---

## 1. Agenda Items
- [ ] Review sprint velocity and outstanding PRs
- [ ] Align on Q3 technical milestones
- [ ] Bug triage & customer feedback

## 2. Key Decisions
> [!IMPORTANT]
> Transitioned workstation to support both Markdown and full academic LaTeX research papers.

## 3. Action Items
- [ ] Complete end-to-end build verification (@Alice)
- [ ] Update release documentation (@Bob)
`,
  },
];

const STORAGE_CUSTOM_TEMPLATES_KEY = 'lumina_custom_templates_v1';

// Load user-defined custom templates
export function getCustomTemplates(): TemplateItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_CUSTOM_TEMPLATES_KEY);
    if (saved) {
      const parsed: CustomFormatConfig[] = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((c) => ({
          id: c.id,
          title: c.name,
          category: 'Custom' as const,
          fileExtension: 'tex' as const,
          description: c.description || `Custom LaTeX ${c.baseClass} (${c.columns}-column)`,
          badge: 'Custom',
          content: c.content,
        }));
      }
    }
  } catch (err) {
    console.error('Failed to load custom templates:', err);
  }
  return [];
}

// Save a new user custom format
export function saveCustomTemplate(config: CustomFormatConfig): void {
  try {
    const existing = getCustomTemplatesConfigs();
    const updated = [config, ...existing.filter((t) => t.id !== config.id)];
    localStorage.setItem(STORAGE_CUSTOM_TEMPLATES_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save custom template:', err);
  }
}

// Delete a custom template
export function deleteCustomTemplate(id: string): void {
  try {
    const existing = getCustomTemplatesConfigs();
    const updated = existing.filter((t) => t.id !== id);
    localStorage.setItem(STORAGE_CUSTOM_TEMPLATES_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to delete custom template:', err);
  }
}

function getCustomTemplatesConfigs(): CustomFormatConfig[] {
  try {
    const saved = localStorage.getItem(STORAGE_CUSTOM_TEMPLATES_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

// Generate LaTeX skeleton for custom format configuration
export function generateCustomLatexTemplate(config: Omit<CustomFormatConfig, 'id' | 'createdAt' | 'content'>): string {
  const colOption = config.columns === '2' ? 'twocolumn' : 'onecolumn';
  const packagesList = config.packages.map((pkg) => `\\usepackage{${pkg}}`).join('\n');

  return `\\documentclass[${config.fontSize},${colOption}]{${config.baseClass}}
\\usepackage[utf8]{inputenc}
\\usepackage{amsmath,amssymb}
${packagesList}

\\title{\\textbf{${config.name}}}
\\author{Author Name \\\\ \\textit{Institution Name}}
\\date{\\today}

\\begin{document}

\\maketitle

\\begin{abstract}
${config.description || 'Provide an executive summary of your research problem, methodology, and key findings.'}
\\end{abstract}

\\section{Introduction}
Start typing your document here...

\\section{Methodology}
Describe your theoretical models and experimental setups.

\\begin{equation}
E = mc^2
\\end{equation}

\\section{Results & Discussion}
Present your empirical findings and data tables.

\\section{Conclusion}
Summarize key contributions and future directions.

\\bibliographystyle{${config.bibStyle}}
\\bibliography{references}

\\end{document}
`;
}
