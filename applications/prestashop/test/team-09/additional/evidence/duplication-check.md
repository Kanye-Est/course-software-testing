# Duplication check

Checked on **November 26, 2026, at 15:10:40 (UTC+8)** against the provided PrestaShop baseline and all ten public PRs available at that time. The previous check was at 15:02:59; the only new or changed other submission was PR #10, which contains no PrestaShop files. No matching case was found. Later submissions still need to be checked before publishing.

## Baseline and our first submission

| New case | Existing coverage | Added coverage |
| --- | --- | --- |
| T09-07 | REQ-1.1 reaches the search input; REQ-1.3 submits from that input | Tab into a populated suggestion, pause, then activate it |
| T09-08 | REQ-4.2 makes one cart increment; our T09-01 adds through the product page twice | Two overlapping cart PATCH operations, with spaced clicks as a control |
| T09-09 | REQ-4.2 deletes a settled cart row | Delete while an earlier GET is in flight, then deliver the older response |

The other cases in our [first PR](https://github.com/code-philia/course-software-testing/pull/5) concern order identity, invoice selection, registration cart loss, variant navigation, and stock checks during login. None exercises these three paths.

## Other groups' PRs

File lists were checked as well as titles, because a group can submit tests for more than one application.

| PR | Current application(s) | PrestaShop files |
| --- | --- | ---: |
| [#1, Team 14](https://github.com/code-philia/course-software-testing/pull/1) | 12306 | 0 |
| [#2, Team 12](https://github.com/code-philia/course-software-testing/pull/2) | Ctrip | 0 |
| [#3, Team 18](https://github.com/code-philia/course-software-testing/pull/3) | Keep | 0 |
| [#4, Team 04](https://github.com/code-philia/course-software-testing/pull/4) | BookStack | 0 |
| [#6, Team 03](https://github.com/code-philia/course-software-testing/pull/6) | Keep | 0 |
| [#7, Team 06](https://github.com/code-philia/course-software-testing/pull/7) | 12306 | 0 |
| [#8, Team 11](https://github.com/code-philia/course-software-testing/pull/8) | Keep | 0 |
| [#9, Team 11](https://github.com/code-philia/course-software-testing/pull/9) | BookStack | 0 |
| [#10, Team 13](https://github.com/code-philia/course-software-testing/pull/10) | 12306 | 0 |

An earlier version of Team 14's PR included repeated product-page Add to cart. That case was also considered: it overlaps our T09-01, not T09-08. The earlier case fails after two completed POST additions; T09-08 passes when its cart PATCH updates are spaced and fails when they overlap.

The checked course `main` revision was `024c2bcef427351918168a0eb414cf907822b4ac`.
