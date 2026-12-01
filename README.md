# Inova

An evolving pixel dog desktop companion that grows with you through real-life quests, shared memories, and unlockable rewards.

Inova is a SCOPE club final project for the theme **Evolve**. You build habits and try new experiences, your dog gains expressions and unlocks, and its support adapts to what helps you.

## Special contributors

- **Selenaur** — Costume Idea Contributor & Director of Questionable Fashion Decisions.
- **Mingfei** — Costume Idea Contributor & Chief Wardrobe Chaos Officer.

See the [Department of Questionable Fashion Decisions](CONTRIBUTORS.md) for their honorary credits. Inu did not approve the dress code.

## Current status

The November 26 integrated test build is in the `inova-complete` worktree, on `codex/inova-complete`. It includes the latest local build-out, the combined wardrobe try-on work and the teammate native-float branch. The original checkout and unapproved artwork remain preserved. Local main is the integration target; remote main is unchanged until review. See the [build-out checklist](docs/BUILD_OUT_CHECKLIST.md) and [consolidation inventory](docs/MAIN_CONSOLIDATION.md) before integrating or reusing other work.

Built with **Tauri 2 + Rust + React + TypeScript + Vite**, targeting Windows and Mac. Three builders are working toward **December 1, 2026**.

The current app includes:

- Adoption and naming, Pocket Pup pose and mood playback, sleep/wake transitions, and 20 animation clips available for Dev-mode testing. Reduced motion is supported; integrated clips and wearable alignment still need visual review.
- A transparent, always-on-top floating companion, independent home/floating placement restoration, and an expandable quest toy with manual commitment entry and quest actions.
- Separate Companion, Quests, Wardrobe, and Memories pages with pixel navigation icons. Home uses a monochrome quest icon; the floating toy retains its gold/teal artwork.
- A four-slot wardrobe for hats, glasses, socks, and body clothing, with previews and 37 fitted provisional costumes. Twenty-eight unlock through matching quest themes and nine through quest counts. Dev mode adds one-click unlocks and quest classification details. The original ten wearables also have provisional refits. See the [wardrobe batch reviews](docs/BUILD_OUT_CHECKLIST.md) for native screenshots, playback evidence, and remaining art checks.
- Shared home and floating conversation with local AI planning, a preview, and explicit first-quest acceptance. Editable quests and manual time plans use distinct states and duplicate-safe demonstration rewards; quest-linked reflections support editing, search, permissions, and deletion.
- Local Ollama planning with selectable Gemma 3 12B/4B, a service/model check, permitted reflection context, validated proposals, and an optional user-selected suggestion-length limit. See [local AI setup](docs/SETUP.md#local-ai-build-out-worktree).
- Home chat can suggest user-reviewed memories and preview a multi-step plan. The first quest requires acceptance; later steps are retained for review after completion. Conversation context is optional, and memory use requires permission. Replies and suggestions can be wrong.
- A local seven-day activity recap, which explicitly excludes older completions without recorded dates, and an outfit shuffle limited to owned items.
- Settings for sound, reduced motion, developer mode, and optional status; startup loading/retry feedback; and a shared save-and-quit flow for native X and floating Settings > Quit Inova.

The latest build-out check passed **467 app tests and four preview tests**, all 20 clip-atlas checks, source size and type checks, and the frontend production build. Selected wardrobe combinations have native Windows restart evidence. Full native playback remains open; the teammate Mac floating-window checklist passed on their earlier branch, not the whole combined build. See [implementation status](docs/IMPLEMENTATION_STATUS.md) and the [build-out handoff](docs/HANDOFF_BUILD_OUT.md) for wider feature coverage and limitations.

Local AI requires a separately installed and running Ollama service and model; chat and quest planning report an error if it is unavailable. There are no external account integrations or actual schedule optimization. Sound is synthesized; final clothing art and recorded audio remain unfinished. The integrated animations are available for testing and still need visual review in the combined build.

## Run the app

Install the [platform prerequisites](docs/SETUP.md), then:

```sh
npm ci
npm run desktop
```

For a browser interface preview without Rust, use `npm run dev`. It cannot demonstrate desktop overlay behavior. An opt-in Tailscale preview can connect browser chat and planning to Ollama on the host; see [Tailscale preview setup](docs/IMPLEMENTATION_STATUS.md#tailscale-ai-preview--november-24-2026).

To test an animation, adopt a dog, open Settings, enable **Dev mode**, and return to Companion. Select a clip below the dog and press **Play**. The selector and other direct dog controls disappear when Dev mode is off. In floating mode, hover or focus the companion to reveal the controls. The quest toy closes by clicking outside, losing focus, or pressing Escape.

Run checks with `npm run check`. Build the native app without an installer using `npm run tauri build -- --no-bundle`. Build and test the Mac app on a Mac; Windows compilation does not verify Mac behavior.

With Ollama running and a supported model installed, run `npm run evaluate:local-chat -- gemma3:4b` to check fictional chat replies, quest offers, and memory suggestions. It exits unsuccessfully when the model violates an expected quest or memory behavior; review reply tone and unsupported claims manually.

The wardrobe migrates validated older saves to schema v2 on the next successful action. Older app builds cannot read v2 saves, so avoid launching preserved worktree versions against the same desktop data. Browser preview and desktop saves are separate.

An active home-chat goal can now exceed 240 characters after clarification. Older builds may reject a profile while such a goal is in progress; see [shared agreements](docs/SHARED_CONTRACTS.md).

## Choose a work area

These are focused areas to divide among people or tackle in separate sessions. With three builders, keep only a few tasks active at once; one person can cover several areas. Owners are not assigned yet.

| Work area | Owns | Start here |
| --- | --- | --- |
| Dog artist | Base dog, expressions, approved still poses, consistent pixel style | [Artist guide](docs/ARTIST_GUIDE.md) |
| Animator | Transition frames, timing, breathing, and runtime pose/mood playback | [Animation handoff](docs/ANIMATION_CONTINUATION.md), [coverage table](docs/TRANSITION_TABLE.md) |
| Item creator and fitter | Clothing/prop artwork, catalog entries, layer order, fitting across approved poses | [Item contract](docs/WARDROBE_SPEC.md), [asset record](docs/ASSETS.md) |
| Adoption and pet interactions | Naming/selection flow, pet actions, and the events that request dog reactions | [Companion handoff](docs/tasks/A_COMPANION.md) |
| Wardrobe interface | Inventory filters, preview, worn-item controls, equip/remove feedback | [Wardrobe handoff](docs/WARDROBE_CONTINUATION.md) |
| Desktop shell and navigation | Floating/home UI, dragging, window placement, Settings, startup, and quit | [Architecture](docs/ARCHITECTURE.md), [startup handoff](docs/STARTUP_LOADING_HANDOFF.md) |
| Quests and progression | Manual commitments, quest editing/lifecycle, completion, deterministic rewards | [Quest handoff](docs/tasks/B_QUESTS.md), [shared rules](docs/SHARED_CONTRACTS.md) |
| AI and personalization | Provider connection, grounded suggestions, permitted memory context, validation and fallback | [AI requirements](docs/AGENT_REQUIREMENTS.md), [quest handoff](docs/tasks/B_QUESTS.md) |
| Memories and bookshelf | Reflections, dated books, readable entries, memory permissions and deletion | [Memory design](docs/05-memory-bookshelf-and-world.md), [world handoff](docs/tasks/C_WORLD.md) |
| Sound and effects | Bark/equip/book cues, reward reveals, visual feedback, mute and reduced motion | [Game feel](docs/03-game-feel.md), [asset record](docs/ASSETS.md) |
| Testing and release | Reproduction steps, regression checks, Windows/Mac coverage, builds and demo readiness | [Testing handoff](docs/NATIVE_UI_TEST_CONTINUATION.md), [demo checks](docs/DEMO_AND_CHECKS.md) |

Bug fixing belongs to every area: the testing owner coordinates reproductions and verification, while the affected area owns the repair. Shared state, save migrations, dependencies, and merges require coordination. See the [team plan](docs/TEAM_PLAN.md) for boundaries and next deliverables. The older A/B/C handoffs remain useful background, but no longer define the work split.

## Start here

- **Teammates and AI assistants:** read [AGENTS.md](AGENTS.md), then [AI context](docs/AI_CONTEXT.md).
- **Product and design:** follow the [document index](docs/README.md).
- **What to build first:** review the [proposed minimum scope](docs/06-must-have-scope.md).
- **Picking up implementation:** read [current status and handoff](docs/IMPLEMENTATION_STATUS.md).
- **Worktree recovery:** read the [main consolidation inventory](docs/MAIN_CONSOLIDATION.md).
- **Wardrobe continuation:** read the [saved stopping point and next steps](docs/WARDROBE_CONTINUATION.md).
- **Working together:** follow [CONTRIBUTING.md](CONTRIBUTING.md).

## The intended experience

1. Adopt and name a pixel dog in an adoption-center picker.
2. Keep it as a transparent, draggable companion above desktop windows.
3. Turn commitments into small, editable quests.
4. Record an experience, earn an unlock, and celebrate with animation and sound.
5. Mix reusable clothing and prop layers, then revisit dated memories in a bookshelf.
6. Let approved feedback shape the dog's next suggestion.

Game feel is central: clicks click, woofs bark, doors sound like doors, and rewards arrive with fanfare. Expression changes are separate from clothing and props.

## What is settled and what is open

Pixel art, desktop companionship, layered cosmetics, and strong audiovisual feedback are established preferences. Tauri, both desktop platforms, three builders, and the deadline are confirmed. Individual track owners, the final AI provider and budget, final reward balancing, account integrations, and spooky-mode triggers remain open; local Ollama is the provisional build-out provider. The [wardrobe prototype](docs/WARDROBE_SPEC.md) supports hat, glasses, socks, and body together, with anchored placeholders and developer test outfits. Reward rules remain demonstrations; the full minimum feature list is still a proposed target.

The full vision includes adulting help, exploration suggestions, optional perspective exercises, an expanding world, and possible calendar or academic integrations. See the backlog before treating an idea as required.

## Share the context with your AI

Clone this repository and ask your assistant:

> Read AGENTS.md, docs/AI_CONTEXT.md, docs/IMPLEMENTATION_STATUS.md, and the documents relevant to my task. Explain the current state, distinguish established requirements from proposals, and identify dependencies before making changes. My task is: [describe your task].

All essential context is in the repository. ChatGPT Page links are optional discussion references and may require separate access. Use [setup](docs/SETUP.md), [architecture](docs/ARCHITECTURE.md), and [team plan](docs/TEAM_PLAN.md) as the current implementation guide.
