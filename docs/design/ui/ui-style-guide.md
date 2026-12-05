# UI style guide

The web application uses the tokens in the [shared stylesheet](../../../frontend/static/css/main.css).
The [Sprint 5 mock-ups](core-scenario-mockups.md) record the earlier design.

## Web application

Clinical and calm, easy to read at a glance in an ambulance. A navy frame, white cards on a cool grey page, one
accent blue for actions; green, amber and red are used only for status. The design target for normal-sized text is a
contrast ratio of at least 4.5:1.

| Token       | Hex       | Use                                            |
|-------------|-----------|------------------------------------------------|
| `--navy`    | `#14233F` | Header and menu, main text                     |
| `--accent`  | `#1E5AA8` | Buttons, links and selected tabs               |
| `--page`    | `#F4F6F9` | Page background                                |
| `--line`    | `#DDE3EB` | Card borders and table lines                   |
| `--muted`   | `#56647B` | Labels and secondary text                      |
| `--normal`  | `#1B7A43` | Normal                                         |
| `--warning` | `#8A5800` | Warning (lines `#C48A12`)                      |
| `--alert`   | `#B42318` | Alert                                          |
| `--grey`    | `#536074` | No data, offline, last reading                 |
| `--fault`   | `#6B3FA0` | Sensor fault                                   |

- Typeface: IBM Plex Sans 400–700, self-hosted in `frontend/static/css/fonts` (SIL Open Font Licence), tabular numbers.
- Sentence case for all labels, buttons, tabs and status words.
- Radius 14 px for cards, 8 px for controls, round pills for status tags. No shadows except pop-ups.
- The inside temperature panel has a tinted background, a status icon and word, and a large temperature.
- A date selector sits between previous and next arrows. Blue text and an underline mark the selected view.
- The keyboard focus outline is 3 px wide and uses `--focus` (`#424952`).
- The [accessibility criteria](../accessibility/accessibility-criteria.md) set a 44 × 44 px touch target.
