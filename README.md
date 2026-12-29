# Lenticular Folio Studio

![Night relay original vector source](site/art/relay.svg)

An independently authored fictional graphic exhibition with a working digital vertical strip-interlacing bench. Three original equally sized frame plates share a 480×320 coordinate field. A composite shows their alternating source intervals; the phase mask exposes just the strips of one chosen frame. This is an illustrative digital partition, not a simulated lenticular lens or physical print.

## Explore

- [Frame archive](site/work.html): three individual case pages describing the original vector compositions.
- [Strip bench](site/lab.html): native controls, actual interlaced SVG crops, assignment ledger and selected strip inspection.
- [Studio methods](site/studio.html): the two display views and limits.
- [Privacy](site/privacy.html): no account, collection, uploaded imagery or storage.

The [live source preview](https://brajesh31-dev.github.io/lenticular-folio-studio/) was verified on 2026-12-29. GitHub Pages and CodeQL passed for the initial published source (see the recorded checks below).

## Start locally

Use Node20 or later to run `npm test` for the eight dependency-free tests. Serve site from an approved static HTTP server under the project prefix; bare file URLs may block module loading. The actual browser fixture uses pinned Playwright1.62.1 only for tests and an already installed Chrome executable. There is no production install, outside runtime service, account, audio, backend or export.

## Original frame plates

| Frame | Graphic identity | Source geometry |
| --- | --- | --- |
| Solar register | red disc, dark diagonal, register rules on cream | 480×320 |
| Folded tide | folded pale bands across cobalt and ochre | 480×320 |
| Night relay | interrupted acid-yellow and dark grid with red signal | 480×320 |

Each separate vector source follows the same coordinate system; no frame scaling or image displacement is applied by the strip partition. They have unrelated graphic elements and colors to make assignment visible rather than creating three renamed copies. In the two-frame configuration the first two sources take part; Night relay is excluded. The archive remains visible regardless of bench state. All visual materials are originals, not actual client designs, photos, physical specimens or imported marketplace assets.

## What the live bench calculates

Pitch is an integer number of logical columns from 4 to24. The field is 480 columns wide and 320 units high. Frame count is either two or three. Phase is a zero-based integer 0…F−1. Draft range/select controls change only the settings receipt until Apply. Reducing active frames clamps the draft phase to its new bound. Apply creates a new applied configuration only if settings changed. Undo restores one of the previous 32 retained applied configurations without replacing the independent inspection except that a now-out-of-range inspection index is clamped. Reset returns opening settings and strip0.

For strip index i, start x=iP, width min(P,480−x) and assigned source i mod F. The original source coordinate interval [x,x+w) is taken without re-scaling that interval. A nested SVG viewport is positioned at (x,0) with width w and height320, viewBox (x,0,w,320), and a full source image at original (0,0,480,320). The viewport clips the source to its matching coordinate; equal viewport and viewBox aspect ratio ensure no squeezing or horizontal offset. The final strip may be shorter but never extends beyond480.

Composite mode exposes every interval. Phase mode exposes only the assigned strips whose residue equals the selected phase; others have actual dark rectangle fills. This is a digital mask, not optical reconstruction of a full image or lens simulation. The marker overlays exactly the selected strip's position. Each strip receives its own actual SVG viewport, so the visual output and numeric counts reflect the same model. The inspector displays one-based strip number, inclusive column range, width, source and contributes/masked status. The slider selects zero-based index. The assignment ledger counts all strips and their total columns by frame regardless of view; the visible receipt separately counts only strips that contribute.

```text
 bounded draft settings → Apply / Undo
                │
    integer half-open strip partition
                │
    assigned source = strip index mod F
                │
      ┌─────────┴──────────┐
 composite all       phase matching only
      │                     │
 nested SVG crop       nested SVG crop / dark
      └────────────┬─────────┘
      actual plate + numeric assignment
                    │
       independent selected strip marker
```

## Example trials

Opening pitch8 with three frames produces sixty strips, exactly twenty per source and 160 logical columns per source. Full composite shows 60/60 and all480 columns. Choose Phase mask and phase2; before Apply the previous composite remains. Apply shows only twenty Night relay intervals, 160 columns, and the other forty strips are dark. Choose the far-right strip: number60, columns472–479, source Night relay, contributes.

Set pitch23, reduce to two frames and Apply. Phase clamps from2 to1. Twenty-one strips partition the field into twenty full 23-column intervals and one final 20-column interval. First frame receives eleven strips and 250 columns, second receives ten strips and230 columns. Mask phase1 contributes ten strips/230 columns. The inspector clamps from index59 to index20, reports columns460–479, width20, Solar register, masked. Undo restores the earlier 60-strip phase mask and retains valid index20; Reset restores the full opening composite and first strip. An identical Apply is a no-op, not a new history event.

## Verification and original provenance

An independent oracle tests every finite valid configuration: 21 pitches × five frame/phase combinations × two views =210 states. It iterates each of the 480 columns independently, checks exact membership, no overlaps/gaps, frame counts/columns, visible counts, phase union and final partial interval, and exact snapshots/bounds. Eight native suites pass locally. The prepared actual browser fixture checks real nested SVG dimensions and source coordinates, phase screenshot difference, native keyboard/touch, exact receipts, inspector clamps, Undo/Reset, no document overflow and local custom404. The hosted browser gate and Pages deployment [passed](https://github.com/brajesh31-dev/lenticular-folio-studio/actions/runs/52440596043), as did [CodeQL](https://github.com/brajesh31-dev/lenticular-folio-studio/actions/runs/52440596053). An independent live interaction reproduced the phase mask, final 20-column viewport, Undo and Reset, including the actual native frame selector returning from two to three frames. All four GitHub security alert lists showed zero open findings at the check. See the verification record for scope and caveats.

- [Formal model](docs/MODEL.md)
- [Design and original assets](docs/DESIGN.md)
- [Provenance](docs/PROVENANCE.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Verification and deployment](docs/TESTING.md)
- [Security](SECURITY.md), [Contribution](CONTRIBUTING.md), [Support](SUPPORT.md), [Notice](NOTICE.md)

The [official Framer Offscreen marketplace listing](https://www.framer.com/marketplace/templates/offscreen/) was consulted as a broad image-led editorial hierarchy reference. No template source, media, copy, plugin, marketplace files, visual composition or code were used. This independent original source preview does not claim affiliation or license transfer. No separate distribution license, package registry or release is provided.
