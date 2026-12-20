# Third-party assets, code and license register — Paralaxe

Updated: 2026-12-20  
Purpose: trace external materials in the game distribution and research candidates. This register is an engineering record, not legal advice. Each resource must retain its source license and required notices in the repository and shipped app.

## Status legend

- **APROVADO** — original license/permission is recorded and its stated use matches the intended integration.
- **APROVADO COM CONDIÇÕES** — usage is allowed subject to attribution, preserving notices, restrictions or same-license terms.
- **PENDENTE** — license or compatibility needs further review before incorporation.
- **REJEITADO** — not compatible with the intended commercial distribution.

## Integrated resources

| Resource | Category | Author / owner | Original source | License / evidence | Obtained | Intended use | Changes | Attribution | Distribution / conditions | Status |
|---|---|---|---|---|---|---|---|---|---|
| Dark Ages UI (existing) | UI frame/ornaments | Hypnobius | https://hypnobius.itch.io/dark-ages-ui | Author license preserved at `aplicativos/jogo/publico/arte/interface/dark-ages/LICENSE.txt`; details and previous audit in `CREDITOS.md` | Existing project asset; date of original acquisition recorded in prior docs | RPG panels and frame decoration | Existing crop/adaptation; current redesign changes CSS only | Credit Hypnobius, see `CREDITOS.md` and in-game catalog | Keep author license/notice; do not assume CC0/MIT | APROVADO COM CONDIÇÕES |
| Shikashi’s Fantasy Icons Pack v2 | Icons | Matt Firth (shikashipx); source artwork credits game-icons.net authors | https://shikashipx.itch.io/shikashis-fantasy-icons-pack | CC BY 4.0 stated by author page; original v2 notice references underlying CC BY 3.0, preserved locally | Existing project asset; prior audit in `CREDITOS.md` | Item, resource and profession icons | Crops already used in game | Credit Matt Firth and retain underlying authorship/licensing caveat | Attribution required; per-icon original author mapping remains documented as unresolved in `CREDITOS.md` | APROVADO COM CONDIÇÕES |
| Kenney UI Pack (candidate, not integrated) | UI sprites/vector sources | Kenney | https://kenney-assets.itch.io/ui-pack | CC0 1.0 Universal, commercial use explicitly allowed on source page | Researched 2026-12-20; not downloaded | Candidate for future UI prototyping only | None | Credit appreciated, not required | CC0 allows commercial projects; no files shipped from this pack in this redesign | APROVADO (candidate only; no distribution) |
| Public LottieFiles animation (candidate policy) | Motion / vector animation | Individual creator varies by animation | https://lottiefiles.com/page/license | Lottie Simple License; use only per individual animation's page/download terms | Research reviewed 2026-12-20; no animation selected/downloaded | Possible future reward/unlock microanimation | Not applicable | Attribution optional but encouraged; if credited, visible to end users | Public file and modified derivatives must remain subject to same license; no added restrictive terms; avoid external CDN dependency | PENDENTE (specific animation not selected) |
| LottieFiles premium/creator output (not integrated) | Animation/service | Design Barn Inc. and individual creator | https://lottiefiles.com/page/terms-and-conditions | Service terms distinguish public files from plan-generated assets; Free/Individual services restrict commercial use, Team/Enterprise commercial tiers permit it | Research reviewed 2026-12-20; not acquired | Not used | None | Depends on specific license/plan | No purchase, subscription, or premium asset downloaded | REJEITADO for free/individual plan-created content in commercial game; paid plan would require explicit user authorization |

## Code and inspiration

- No third-party code, component library, or new runtime dependency was copied or added in this redesign.
- The existing project already records small MIT/ISC/MIT-licensed adaptations and complete notices in `CREDITOS.md` and `aplicativos/jogo/publico/creditos/`; retain those notices and update both records for any future reuse.
- Visual inspiration is not asset reuse: this redesign uses semantic CSS tokens, gradients, spacing, focus treatment, and responsive composition authored for Paralaxe.

## Source verification notes (2026-12-20)

- Kenney UI Pack product page describes 400+ sprites and vector sources, CC0 1.0 Universal and commercial permission: https://kenney-assets.itch.io/ui-pack
- Lottie Simple License grants commercial use, modification and distribution of public downloadable animations while requiring the distributed file/derivative to remain under its terms: https://lottiefiles.com/page/license
- LottieFiles help says public/free animations use Lottie Simple License; premium and plan-created content have separate rules: https://help.lottiefiles.com/animation-licensing-basics-
- LottieFiles current terms state Free and Individual plan-created content is non-commercial, while Team/Enterprise tiers are permitted for commercial use: https://lottiefiles.com/page/terms-and-conditions

## Asset intake checklist

Before adding any resource:
1. Open the creator's original page and the license file for the exact downloadable item.
2. Record author, original URL, license URL/version and acquisition date.
3. Confirm commercial use, adaptation, redistribution in web bundles/APK, attribution, and copyleft obligations.
4. Preserve original LICENSE/NOTICE and package metadata in the asset folder.
5. Inspect file type, dimensions, animation frames, external references, scripts, dependencies and security.
6. Optimize with a reproducible process; keep the original source and record output changes.
7. Add attribution to `CREDITOS.md`, the in-game credits catalog, and the distributed notice if required.
8. Run `pnpm verificar:creditos`, tests, build and web/Android asset loading checks.
9. Mark **APROVADO** only after the exact file and license—not just a search result—are verified.

No unlicensed GIF, film/TV/anime asset, scraped animation, hotlinked external file, or paid asset has been integrated by this redesign.
