# Studio formatos personalizados Implementation Plan
> For agentic workers: execute locally with TDD.
Goal: saved physical formats, geometry, template selection and safe reservations.
Architecture: pure canonical format parser and A4 layout, additive private DB catalog via current authenticated workshop Edge, React existing print workflow shares same geometry and selectors.
Spec: docs/superpowers/specs/2027-01-01-studio-formatos-design.md
Global constraints: preserve all legacy behavior; never mutate TAG/activation; no paid services; offline tests.
Review focus: oversized/invalid values, cross-owner creation, duplicate save, both faces, print exact size, preserving mixed second lot and per-card QR.
1. RED fixture for 10×18, 8×8, 20×28.7, invalid, strict ID, fit count and rounded guides. Implement format parser/packer, validate on DB.
2. RED simulated browser for account format creation and use; add list/save RPCs and Edge routing; SQL fixture tests ownership, immutability and no activation in new reservation.
3. Wire catalog to format selection, library and batch creation; print grid uses geometry. Design filters and visible automatic adaptation. New format uses direct and normal lot paths.
4. Build compiled asset; run core and browser tests (legacy + new). Candidate separate branch, no publication prior validation.
