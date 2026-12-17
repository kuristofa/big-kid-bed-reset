# Design tokens and conflicts

Source of truth for implementation: `tailwind.config.ts`. It was built from the inline
`tailwind.config` block of all 42 screens of the approved design export (internal) (parsed programmatically) plus
the design guide and `design.md`. Rule applied: where files disagree, use the value most
files use; keep the others as clearly named extras only if DESIGN.md names them.

## Resolved as in the screens (all 42 agree unless noted)

- 57 colours (canvas `#FCFAF5`, ink `#1D2433`, ink-muted `#586171`, primary `#16244f`,
  primary-container `#2d3a66`, secondary `#3f655e`, border-soft `#D9DEE5`, error `#B42318`,
  focus `#FFD966`, field-border `#7A8494`, accent `#7468A5`, success `#2F6F5E`, warning `#8A5A00`, ...).
- Inter typescale: display 32/700, headline-lg 28/700, headline-md 22/650, headline-sm 18/600,
  body-lg 17, body-md 16, body-sm 15, label 15/600, button 16/600, fine-print 13 (line heights 1.25-1.53).
- Spacing: `space-xs..space-section` (4/8/12/16/24/32/40/48/64), `gutter` 1rem, `margin` 1.25rem.
- Radius in screens: `DEFAULT` 0.25rem, `lg` 0.5rem, `xl` 0.75rem, `full` 9999px; `md`, `2xl` are Tailwind defaults.
  Usage count across screens: rounded-full 326, rounded-xl 196, rounded-lg 111, rounded-2xl 34, rounded-md 7.

## Conflicts found

| #   | Token                           | Values                                                                                                                                                                                | Decision                                                                                                                                                                                                                                                  |
| --- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `primary-fixed`                 | `#dce1ff` in 41 screens, `dce1ff` (no `#`, invalid) in f2_b_preset_configured_summary                                                                                                 | `#dce1ff`                                                                                                                                                                                                                                                 |
| 2   | `on-primary`                    | `#FFFFFF` in 29 screens, `#ffffff` in 13 (case only)                                                                                                                                  | `#FFFFFF`                                                                                                                                                                                                                                                 |
| 3   | `fontSize.label` weight         | 600 in 41 screens, 650 in f2_b_preset_configured_summary                                                                                                                              | 600 (matches DESIGN.md)                                                                                                                                                                                                                                   |
| 4   | `primary`                       | screens + the design guide: `#16244f` (and `primary-container` `#2d3a66`); `design.md`: `primary` = `#2D3A66`                                                                         | `primary` `#16244f`, `primary-container` `#2d3a66`. The brand "Deep Moon Indigo" `#2D3A66` is `primary-container`; Stitch buttons use `bg-primary-container`, so primary buttons render `#2D3A66`.                                                        |
| 5   | `secondary`                     | screens + the design guide: `#3f655e`; `design.md`: `#4E756D` ("Muted Teal")                                                                                                          | `secondary` `#3f655e`; `#4E756D` kept as extra token `secondary-muted`                                                                                                                                                                                    |
| 6   | Border radius scale             | screens: DEFAULT .25rem / lg .5rem / xl .75rem. the design guide: sm .25 / DEFAULT .5 / md .75 / lg 1 / xl 1.5rem. `design.md`: sm 8px / md 12px / lg 16px / button 14px / full 999px | Screens win (the markup uses `rounded-xl` for 12px controls and `rounded-2xl` for 16px cards). Added semantic aliases from DESIGN.md: `rounded-control` 12px, `rounded-button` 14px, `rounded-card` 16px. Stitch writes 14px buttons as `rounded-[14px]`. |
| 7   | Spacing token names             | screens: `space-xs`, `space-sm`, ...; `design.md`: `xs`, `sm`, ... (`gutter`/`margin` only in screens and the design guide)                                                           | Screen names (`space-*`)                                                                                                                                                                                                                                  |
| 8   | `design.md` vs the design guide | Different token sets (see 4-7); the design guide has a stray non-English word in the Secondary Button paragraph                                                                       | the design guide + screens are authoritative; `design.md` used for prose and the extra `#4E756D`                                                                                                                                                          |
| 9   | Touch target                    | Design-export back button is 44x44                                                                                                                                                    | Implementation uses 48x48 (task requirement: 48px targets)                                                                                                                                                                                                |

Intentional deviations from the design-export markup (not token conflicts): the app bar is `sticky` below the
persistent DEMO banner instead of `fixed`; focus uses a three-ring `box-shadow` (dark / `#FFD966` /
dark) so the focus colour stays visible on the ivory canvas; the Tailwind CDN script is replaced by
the compiled Tailwind v3 config.
