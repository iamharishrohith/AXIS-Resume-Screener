# DESIGN.md — AI Resume Screener (Linear-grade "Operate" System)

## 1. Visual World & Direction
* **Mode:** `Operate` (High-density recruitment intelligence command center).
* **Reference System:** `linear.app` + `raycast.com` (from `awesome-design-md`).
* **Philosophy:** Anti-slop, zero decorative fluff, high information density, precise hairline borders, crisp typography, and purposeful motion.

---

## 2. Color Palette & Design Tokens

### Canvas & Surfaces
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--canvas` | `#030305` | Deep pitch-black base canvas |
| `--surface-1` | `#0b0c0e` | Sidebar, card backgrounds, table row base |
| `--surface-2` | `#121316` | Hovered rows, modal dialogs, drawer panels |
| `--surface-3` | `#1a1b20` | Input backgrounds, slider tracks, badges |
| `--hairline` | `#22242a` | Default 1px borders, separators |
| `--hairline-strong`| `#32353e` | Focused inputs, active borders, card outlines |

### Text & Ink
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--ink` | `#f7f8f8` | Primary text, candidate scores, headers |
| `--ink-muted` | `#9ca3af` | Secondary labels, descriptions, metadata |
| `--ink-subtle` | `#6b7280` | Tertiary captions, timestamps, placeholders |

### Semantic Accents
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--primary` | `#5e6ad2` | Signature Linear lavender CTA, active tab, focus rings |
| `--primary-hover` | `#7a85e8` | Hover state for primary actions |
| `--matched-green` | `#10b981` | 100% matched mandatory skill badge, high score (>80) |
| `--missing-red` | `#f43f5e` | Missing required qualification badge |
| `--bonus-cyan` | `#06b6d4` | Nice-to-have bonus skill badge |
| `--warning-amber` | `#f59e0b` | Mid-tier match (60-79), suspicious pattern flag |

---

## 3. Typography Hierarchy
* **UI Font:** `Geist Sans`, `Inter`, `-apple-system`, `sans-serif`
* **Data & Monospace:** `Geist Mono`, `JetBrains Mono`, `monospace` (used for hashes, scores, date ranges, and code tokens).
* **Rhythm:**
  * App Header: `16px / 600`, tracking `-0.02em`
  * Section Headers: `13px / 600`, uppercase, tracking `0.05em`, color `--ink-muted`
  * Candidate Names / Handles: `14px / 600`, tracking `-0.01em`
  * Score Displays: `18px / 700`, monospace, colored by tier
  * Badge Tags: `11px / 500`, tracking `0.01em`, padding `2px 8px`

---

## 4. Layout Architecture
* **Header Bar:** Sleek 48px command bar with live audit status, candidate count, demo loader, and export button.
* **Two-Column Split Workspace:**
  * **Left Column (360px fixed):** Job Description & Calibration Console:
    * Job Title & Requirements text area
    * Must-have & Nice-to-have skill tagger
    * Experience gate threshold (slider)
    * Score Weight Sliders (Semantic %, Skills %, Experience %)
  * **Right Column (Flex 1):** Candidate Ranking Table & Score Radar:
    * Quick filter tabs: `All`, `Top Matches (>=80%)`, `Qualified (60-79%)`, `Under-qualified (<60%)`
    * Data-dense table rows with instant expand, score gauges, matched/missing skill pills, and "Unmask" button.
* **Side Drawer (600px sliding panel):**
  * Deep candidate dossier: Score breakdown charts, chronological experience with time-decay recency tags, and full sanitized resume text.
* **De-Anonymization Modal:**
  * Strict EEOC/GDPR compliance gate requiring justification before unmasking PII.
