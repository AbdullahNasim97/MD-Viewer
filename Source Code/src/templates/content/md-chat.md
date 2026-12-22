# Research Consultation Log: Quantum Algorithm Design

**Session ID**: `lumina-ai-2026-09`  
**Model**: Google Gemma 2 (2B) Offline Weights  
**Date**: 23/12/2026  

---

> [!NOTE] **User** • *10:14 AM*
> Can you summarize the differences between Shor's and Grover's quantum algorithms, and provide the asymptotic complexity for each?

> [!TIP] **Lumina AI** • *10:14 AM*
> Here is a comparison of both foundational quantum algorithms:
>
> 1. **Shor's Algorithm (1994)**:
>    * **Problem**: Prime factorization and discrete logarithms.
>    * **Speedup**: **Superpolynomial / Exponential** over classical algorithms (General Number Field Sieve).
>    * **Complexity**: $\mathcal{O}((\log N)^2 (\log \log N) (\log \log \log N))$.
>    * **Impact**: Renders RSA and Diffie-Hellman vulnerable on fault-tolerant quantum hardware.
>
> 2. **Grover's Algorithm (1996)**:
>    * **Problem**: Unstructured database search and black-box function inversion.
>    * **Speedup**: **Quadratic** speedup over classical brute-force.
>    * **Complexity**: $\mathcal{O}(\sqrt{N})$.
>    * **Impact**: Effectively halves the security parameter of symmetric ciphers (e.g. AES-256 provides 128-bit quantum security).

---

> [!NOTE] **User** • *10:16 AM*
> Can you write a small Python snippet demonstrating the state preparation oracle for a 2-qubit system?

> [!TIP] **Lumina AI** • *10:16 AM*
> Below is a standard Qiskit formulation:
>
> ```python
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
> ```
