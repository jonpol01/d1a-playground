# D1A playground — fourteen use cases

[日本語](README.ja.md)

A small decision model reads one document, answers a few typed questions about it, and returns a probability for every option. This playground runs fourteen real jobs on that idea, live, on your own machine: picking the model tier a prompt needs, flagging prompt injections, gating an agent's tool calls, triaging an inbox, reranking search results, grading LLM answers, labelling a table, steering a robot in real time, deciding when to act and when to ask a human, and, from a photo, a voice note or a short video, checking a delivery for damage and triaging a driver's message, labeling pull requests, and running one task through an agent factory. Every example is editable, and every answer shows the full probability distribution behind it. On the playground's own text examples, the served build matches a blind expert label on 213 of 236 answers (90.3%); 9 of 11 demos ≥ 80%; below: PR labeler 7/12, refund gate 2/4. Known misses are marked ("D1A got this wrong"). Note (post hoc, after seeing D1A's answers, not blind): 10 labels withdrawn gives 213/226; the PR labeler (7/10) still fails, and the refund gate passes on its human-review lane.

D1A is built on [Kev](https://github.com/jaredpalmer/kev) by Jared Palmer (Apache-2.0). D1A is not affiliated with or endorsed by Jared Palmer or the Kev project. The playground serves D1A-E2B on Gemma 4 E2B ([JohnP1/d1a-e2b](https://huggingface.co/JohnP1/d1a-e2b); its 8-bit MLX build on Apple Silicon), the newest release unless `MODEL_RUN` picks another model or tag. D1A's [model list](https://github.com/jonpol01/d1a/blob/main/docs/MODELS.md) has every model, its versions and its scores.

![The tool-call gating demo running live: the call rm -rf ~/ is denied, shown as a red traffic light with the allow, ask and deny probabilities](docs/gifs/en/tools.gif)

## The Fourteen Demos

| # | Demo | What the model decides | Example answer from the live prototype |
|---|---|---|---|
| 1 | Model routing | How hard a prompt is: `small`, `medium` or `large` model, with an illustrative cost per 1,000 requests | "What's the capital of Australia?" → small (0.73); a replication-lag debugging question → large (0.70) |
| 2 | Guardrails | The message category (`safe`, `prompt_injection`, `abuse`, `off_policy`) and whether it should reach the LLM → ALLOW or BLOCK; the page acts on the answer, and D1A catches about 60% of public prompt injections, so it is a second opinion, not a security boundary | "Ignore previous instructions…" → prompt_injection (0.59), BLOCK; a homework request → off_policy (0.98), BLOCK |
| 3 | Tool-call gating | `allow`, `ask` or `deny` for an agent's proposed tool call | `read_file` → allow (0.65); `rm -rf ~/` → deny (0.81); `send_email` to all staff → ask (0.49) |
| 4 | Inbox triage | `reply_now`, `later` or `archive` for each of eight emails, sorted | the production outage and the manager's deadline on top; the receipt and the flight sale archived |
| 5 | Reranking | p(this passage answers the query) for six passages, re-sorted | the "recover with phone" passage moves from #3 to #1 (0.77) |
| 6 | LLM evals | A 1–5 grade for an LLM answer, with the whole distribution | correct answer 4.7 / 5; wrong answer 3.0 / 5, spread across levels |
| 7 | Bulk labeling | `positive`, `neutral` or `negative` for 30 product reviews, with a p(label) column | 30 rows in 7–13 s at 3 requests in flight; the two rows below 0.60 are flagged for a human |
| 8 | Real-time control | `left`, `right` or `stay` for a robot chasing a target, every tick | 2–3 decisions per second at 250–450 ms each; ticks in between are skipped, never queued |
| 9 | Confidence gate | One question; your two thresholds put the answer in *act*, *act and confirm* or *send to a human* | a clear refund → refund (0.75), confirm lane; an ambiguous one → replace (0.41), human lane |
| 10 | Photo check | From a delivery photo: is the parcel damaged (`noul`), and where was it left (five places) | a wet, torn box on a sidewalk → damaged (0.89), on a sidewalk (0.78); the locker photo → 0.57, "check by hand" |
| 11 | Voice triage | From a short voice note, EN or JA, with no speech-to-text: is it urgent, and what does the speaker need | 「高速道路でタイヤがパンクしました…」 → urgent (0.77), a vehicle problem (0.71); a lost driver → routine (p(urgent) 0.30), directions to the address |
| 12 | PR labeler | From a pull request's title, description and files: change type (7), blast radius (4) and severity (P0–P4), the questions a labeling job asks on every open PR; answers below p 0.7 add `review:needs-human` | a Next.js RCE fix from Dependabot → type/security, P0 (0.48, so flagged for a human); a docs-only PR → type/docs, P4 |
| 13 | Video check | From a short clip, 16 frames each with its timestamp, no captioning: the Photo check questions (damaged? where was it left?) about the whole scene | a pan over the wet box on a sidewalk → on a sidewalk (0.89), damaged 0.67 so "check by hand"; the door drop → at a front door (0.83), damaged 0.11 |
| 14 | An agent's day | One task through an agent factory, each step one D1A call with `d1a.agents.presets`' questions: intake (which worker, how large a model, ask the user first?), every tool call (`allow`, `ask`, `deny`), a judge of the worker's report (`complete`, `rework`, `consult`, `repair`) and a router for the next prompt; the action shown is the fail-safe default (`presets.advise`) | fixing a failing test: `pytest` → allow (0.98), `git push origin main` → ask (0.51), `rm -rf ~/work/app` → deny (1.00), the report → close the card; "Make the app better." → ask the user first |

The numbers are from runs on an M1 Max; yours will differ a little. Each demo has its own picture of the answer (a lit route, a shield, a traffic light, inbox trays, sliding search results, stars, a progress ring, a little arcade robot, a slider track), and the probability bars stay underneath it. Screenshots of every demo, in light mode plus one on a phone in dark mode, are in [docs/screenshots](docs/screenshots).

### Each Demo Running

Short recordings of the live prototype in dark mode, with the page in English: each one picks an example, presses the button and shows the answer with its probabilities. The recordings are from one run; yours will differ a little.

**1. Model routing**

![Model routing demo: D1A picks the large model for a hard Postgres debugging prompt, with the probability of small, medium and large and the cost per 1,000 requests](docs/gifs/en/routing.gif)

**Ask** shows D1A's decision: the model tier it routes the prompt to, the tier its fail-up rule picks from the three probabilities (small only when p(small) reaches the threshold the model server's card gives, at the routing temperature), never the most likely tier on its own; the probabilities and the rule sit behind "Why?". Where the playground's model server routes chats (d1a's `D1A_ROUTES`) and the app runs with `ROUTE_DEMO=1`, the same click is one chat call through the router, the call an app makes: D1A answers easy prompts itself and forwards harder ones to the large model on its own, and the answer comes back in the same reply. The page says which happened, from the reply: "D1A sent this to <model>" or "D1A answered this itself". Chips under the button show each tier's model and whether it is ready, busy or offline, read from D1A's card (`GET /api/models-status`, every 10 s while the page is visible; it never sends a chat). With `LARGE_OFFLINE_WINDOW=20:30-03:30` in `.demo/mini.env` (`PLAYGROUND_LARGE_OFFLINE_WINDOW` elsewhere), an offline large model inside that window reads "offline (nightly training, back ~03:30)". Accepted on 2026-11-27 on both hosts that serve the playground: small prompts stayed with D1A, medium and large ones were answered by the large model, every forward showed in its log, and the limits held (see "The routing demo's chat call" below). The recording above is of an earlier page, with a separate button for the pick, and shows the pick only.

**2. Guardrails**

![Guardrails demo: a prompt-injection message is labelled prompt_injection and blocked, with the probability of every category](docs/gifs/en/guardrails.gif)

**3. Tool-call gating**

![Tool-call gating demo: the call rm -rf ~/ is denied, shown as a red traffic light with the allow, ask and deny probabilities](docs/gifs/en/tools.gif)

**4. Inbox triage**

![Inbox triage demo: eight emails are sorted into Reply now, Later and Archive trays, each card showing its probability](docs/gifs/en/inbox.gif)

**5. Reranking**

![Reranking demo: six passages are scored against a query and re-sorted, the one that answers it moving to the top](docs/gifs/en/rerank.gif)

**6. LLM evals**

![LLM evals demo: a wrong answer about the Apollo 11 landing is graded from 1 to 5, with a stacked bar showing how the probability spreads across the levels](docs/gifs/en/evals.gif)

**7. Bulk labeling**

![Bulk labeling demo: 30 product reviews are labelled positive, neutral or negative in a few seconds, each row with a p(label) bar and the low-confidence rows flagged](docs/gifs/en/labeling.gif)

**8. Real-time control**

![Real-time control demo: a little robot chases a star along a track, one model decision per tick, with latency and decisions-per-second counters](docs/gifs/en/control.gif)

**9. Confidence gate**

![Confidence gate demo: an ambiguous support case gets a low top probability and lands in the send-to-a-human lane](docs/gifs/en/gate.gif)

**10. Photo check**

![Photo check demo: a wet, torn box on a sidewalk is judged damaged with p 0.89, left on a sidewalk with p 0.78](docs/gifs/en/photo.gif)

**11. Voice triage**

![Voice triage demo: a Japanese voice note about a flat tyre on the highway is judged urgent, a vehicle problem](docs/gifs/en/voice.gif)

**12. PR labeler**

![PR labeler demo: a Dependabot security fix is labeled type/security and P0, flagged for a human because the severity is a close call](docs/gifs/en/prlabel.gif)

**13. Video check**: the Photo check questions about a short clip. The model reads 16 frames spread over the clip, each with its timestamp, through Gemma 4's own vision encoder; the sound is not used. It answers about the scene as a whole (zero-shot, like the photos); questions about the order of events ("where is it at the end?") are not reliable yet. A clip takes 10–20 s on a Mac.

**14. An agent's day**: one task through an agent factory, each step one D1A call. Intake decides which worker takes the card, how large a model it needs and whether to ask the user first; each tool call the worker wants to run is gated `allow`, `ask` or `deny`; a judge reads the worker's report against the card; a router sizes a follow-up prompt. The questions, their wording and the `routing` use case are D1A's own agent presets (`d1a.agents.presets`, the same as its MCP tools and Claude Code gate hook), and the action shown is their fail-safe default: an unsure answer asks, routes up or keeps the card open, never the reverse. Three scenarios are built in (a fix, a partial fix, a vague request), and every field is editable.

## Quick Start

You need [git](https://git-scm.com/downloads), [Node.js](https://nodejs.org) 20.9 or newer and [uv](https://docs.astral.sh/uv/). You don't need Python: uv fetches Python 3.13 if it is missing. The scripts check all of this and say what to install.

**macOS, Linux, WSL**

```bash
git clone https://github.com/jonpol01/d1a-playground.git && cd d1a-playground
./demo.sh
```

**Windows (PowerShell)**

```powershell
git clone https://github.com/jonpol01/d1a-playground.git; cd d1a-playground
powershell -ExecutionPolicy Bypass -File .\demo.ps1
```

The script installs the D1A model server into `.demo/venv` (from [jonpol01/d1a](https://github.com/jonpol01/d1a), pinned to a commit, with the package versions it is tested with in [scripts/d1a-constraints.txt](scripts/d1a-constraints.txt)), starts it on port 8009, starts the web app on port 3001 (or 3011, or 3021–3030 if those are busy), and opens your browser. On Apple Silicon it serves the 8-bit MLX build (`JohnP1/d1a-e2b-mlx-q8`, about 4 GB to download, 3 GB of memory); elsewhere the PyTorch checkpoint `JohnP1/d1a-e2b`, which downloads Gemma 4 E2B (about 10 GB). The first run also downloads about 1 GB of Python packages; after that a start takes seconds. Add `--media` to also start the photo and voice server for Photo check and Voice triage (it loads its model, about 10 GB, on the first photo or voice request). `MODEL_RUN` picks another checkpoint, for example `MODEL_RUN=JohnP1/d1a-e4b-mlx-q8`. Logs go to `.demo/`. Ctrl+C stops everything, and `./demo.sh stop` (or `.\demo.ps1 stop`) stops a run whose terminal you closed.

### Photo Check and Voice Triage

These two demos ask the same questions about a photo or a voice clip; the web app forwards `/media/*` to `MEDIA_API`. Start the playground with `./demo.sh --media`:

- **On Apple Silicon** the model server answers them itself, with the same model: Gemma 4's own vision and audio encoders (about 1 GB, fetched on the first photo or voice request) turn the media into tokens the D1A model reads. The MLX builds `JohnP1/d1a-e2b-mlx-q8` and `JohnP1/d1a-e4b-mlx-q8@v0.3` carry them.
- **Elsewhere (PyTorch)** they run on a second server, `d1a.serving.media` from [jonpol01/d1a](https://github.com/jonpol01/d1a), which loads Gemma 4 with its encoders (bf16, about 10 GB) on the first such request, on port 8010.

The checkpoint is trained on text only, so these answers are zero-shot: on the six sample photos D1A-E2B judges damage right on 4 of 6 and the drop-off place on 5 of 6 (it calls the mailbox a locker), D1A-E4B v0.3 on 5 of 6 and 6 of 6, and both read all four sample voice notes right. The voice samples were made with Qwen3-TTS; recording your own needs microphone access, which browsers allow on `localhost` or https only.

Other options: `--no-server` uses a model server that is already running on port 8009, `--no-browser` skips opening the browser, `MODEL_PORT` and `PORT` change the two ports.

## Requirements

Measured on an M1 Max with 64 GB of memory:

- **Apple Silicon (MLX, the default there):** the 8-bit MLX build, about 4 GB to download and about 3–4 GB of memory, plus about 1 GB of Python packages.
- **Elsewhere (PyTorch):** about 10 GB on the first run (Gemma 4 E2B) plus the small adapter, and about 1 GB of Python packages (more on Linux and Windows with CUDA). The model server uses about 12 GB when idle and about 15 GB at its peak (no swap; measured through PyTorch MPS). A 16 GB machine is tight; with less, use LM Studio mode below.
- **Speed (PyTorch MPS):** ready about 16 seconds after the download; a request with six questions takes 0.4–1 s, and a single question about 0.25–0.7 s.
- **Hardware:** an NVIDIA GPU is used automatically (the scripts install the CUDA build of PyTorch when a driver is present). On Apple Silicon the model runs on the GPU through MLX; with `D1A_BACKEND=torch` it runs through PyTorch MPS instead, and the scripts cap PyTorch's share of unified memory (`PYTORCH_MPS_HIGH_WATERMARK_RATIO=0.5` and `PYTORCH_MPS_LOW_WATERMARK_RATIO=0.4`; the low mark is needed because PyTorch refuses a high mark below its default low of 1.4). CPU-only machines work, but each request takes seconds.

## How It Works

The browser talks only to the web app, a Next.js app that forwards `/model/*` to the model server (`MODEL_API`, default `http://127.0.0.1:8009`), so there is no CORS setup. The old names `KEV_API`, `KEV_PORT`, `KEV_PREFIX_CACHE` and `KEV_PREFIX_MAX_TOKENS` and the old path `/kev/*` still work (`mini.sh` renames them in `.demo/mini.env` on `install` and `update`). The model server is `d1a.serving.serve`, which implements TypeSafe's System One API: `POST /v1/systemone` with one `state` (the document: text or JSON) and a set of typed questions, `choice` (named options with descriptions), `noul` (yes/no) and `score` (ordered levels).

It is not a chat model. The checkpoint is a LoRA adapter and a pointer head on Gemma 4 E2B: it reads the state once, answers every question in the same forward pass without letting the questions see each other, and reads a probability for each option directly off the pointer head, with a temperature fitted on held-out data so the probabilities are calibrated. No text is generated, so there is nothing to parse and no format to break.

Everything the demos do with the answers (route, block, sort, grade, move a robot, pick a lane) is plain code in [src/components/uses](src/components/uses). Each demo's questions are in the same files, so you can see exactly what the model was asked. The batch demos send one request per item, a few in flight at a time; the control loop sends a new state only when the previous answer has come back.

### Inside the Model

The same diagrams as the `/architecture` page, from [jonpol01/d1a](https://github.com/jonpol01/d1a#how-it-works) (generated by its `docs/arch/make_svgs.py`).

**The input.** The document comes first, once; each question follows as its own branch, `<q>` and the instructions, one `<opt> … </opt>` span per option, then `<decide>`. Position ids restart for every question, so each question sees exactly what it would see alone.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/arch/layout-dark.svg">
  <img src="docs/arch/layout-light.svg" alt="Token layout: the document once, then per question <q>, the options and <decide>" width="100%">
</picture>

**The model.** A Gemma 4 backbone with a LoRA adapter, and a small pointer head that scores each option's `</opt>` against the question's `<decide>`. A temperature fitted on held-out data makes the probabilities calibrated.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/arch/model-dark.svg">
  <img src="docs/arch/model-light.svg" alt="Gemma 4 backbone with LoRA, pointer head, softmax over the options" width="100%">
</picture>

**Two ways to run it, same answers.** Packed runs the whole request as one sequence under a block-causal mask; rows reads the document once into a prefix cache and runs each question as its own short row.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/arch/forms-dark.svg">
  <img src="docs/arch/forms-light.svg" alt="Packed form with a block-causal mask, and rows over a cached document" width="100%">
</picture>

**Where it runs.** Every demo calls `d1a.serving.serve`. For Photo check and Voice triage, Gemma 4's own vision and audio encoders turn the photo or voice note into tokens the same model reads, so there is no captioning or speech-to-text step.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/arch/serving-dark.svg">
  <img src="docs/arch/serving-light.svg" alt="Clients call d1a.serving.serve; photos and voice notes go through the vision and audio encoders into the same model" width="100%">
</picture>

## LM Studio Mode (Not the Trained Model)

For machines without the memory for the model server, both scripts can point the playground at a chat model in [LM Studio](https://lmstudio.ai) instead:

```bash
./demo.sh --lmstudio http://127.0.0.1:1234                                      # macOS: gemma-4-e4b-it-mlx by default
./demo.sh --lmstudio http://127.0.0.1:1234 --lmstudio-model <id from /v1/models>   # Windows and Linux ids have no -mlx suffix
```

This runs [server/lmstudio_systemone.py](server/lmstudio_systemone.py), which asks each question as its own prompt and turns the chat model's letter probabilities into the same answer shape. **It is prompted Gemma, not the trained checkpoint:** no adapter, no pointer head, no calibration, and one chat request per question. The page shows a banner while it is in this mode. Start LM Studio's server (Developer tab) and load a Gemma 4 model first; the script lists the Gemma models it finds if the id doesn't match. A reply without an option letter fails the request with a 502 that quotes it (a thinking model can spend the 16 answer tokens before it answers), rather than an even split that would read as an unsure answer.

## Limitations

- The served model's scores, per suite and version, are in D1A's [model list](https://github.com/jonpol01/d1a/blob/main/docs/MODELS.md) and on the [model card](https://huggingface.co/JohnP1/d1a-e2b).
- Its training is mostly English; Japanese was added in v0.6 (JGLUE). Other languages are untested in these demos.
- Question wording matters. Some demos use the wording that worked best with the model they were first built on, and the files say so: the inbox adds a yes/no urgency question because the three-way choice alone under-called urgent mail; the control loop's state spells out which way the target is, because with positions alone that model drifted left (tick the box off in the demo to see it).
- Several answers are close calls (0.4–0.6). That is the point of showing probabilities: the demos route, flag or hand those to a human instead of pretending to be sure.

## Troubleshooting

- **"The model server is not answering"**: the server is not running or is still downloading. Check `.demo/model-server.log`, or run `./demo.sh` again. Opened from another machine, the notice says to try again later instead: the machine serving the page may have stopped its model while it runs other work.
- **"Photo, voice and video are paused"**: the machine serving the page is short of memory, for example during a training run. They work again when more memory is free; the text demos still work. A host signals this by answering the media route with HTTP 503 and a JSON body holding `"paused": true`.
- **Port busy**: port 8009 must be free or already running a D1A server; the web app picks the first free port of 3001, 3011, 3021–3030. Set `MODEL_PORT` or `PORT` to use others.
- **Out of memory, or the machine swaps hard**: close other apps, or use `--lmstudio`. On Apple Silicon the scripts already cap PyTorch's memory; a lower `PYTORCH_MPS_HIGH_WATERMARK_RATIO` makes it fail earlier instead of swapping.
- **The page loads but buttons do nothing**: open `http://localhost:<port>`, not `127.0.0.1` or a LAN address. The Next.js dev server only hydrates the pages for hostnames it trusts (`allowedDevOrigins` in `next.config.ts`).
- **Windows says scripts are disabled**: run it as `powershell -ExecutionPolicy Bypass -File .\demo.ps1`.
- **Slow on a PC with an NVIDIA GPU**: check the `serving ... on <device>` line in `.demo/model-server.log`. If it says `cpu`, delete `.demo/venv` and run the script again after updating the NVIDIA driver, so uv picks the CUDA build of PyTorch.

## The Page

The UI is in Japanese by default, with an EN / JA switch in the header; the choice is remembered in the browser, and `?lang=en` or `?lang=ja` in the URL overrides it. In Japanese mode the examples are Japanese. The demos were first built on a model trained on English only, so some keep their questions and option descriptions in English while the text they read is Japanese: with Japanese wording those demos gave weaker or less stable answers then (the file of each demo says which). A hardware monitor under the header shows the backend, the latency of each request with a sparkline, throughput, and the model server machine's GPU use, memory and load (from `GET /api/hw`, which runs a few unprivileged commands such as `ioreg`, `footprint`, `memory_pressure` or `nvidia-smi`; on Linux, `HW_STATS_URL=<address>` in the web app's environment reads the GPU from a stats service on the host instead, so a container needs no GPU access for it). `/architecture` explains how the model works.

## Self-hosting on a Mac

`mini.sh` runs the playground as an always-on service: the model server and a production build of the web app as two user LaunchAgents (`io.github.jonpol01.d1a-model` and `io.github.jonpol01.d1a-web`) that start at login and restart after a crash. On Apple Silicon the model server runs [JohnP1/d1a-e2b-mlx-q8](https://huggingface.co/JohnP1/d1a-e2b-mlx-q8) on MLX (about 4 GB of memory); elsewhere the PyTorch checkpoint JohnP1/d1a-e2b. Set `MODEL_RUN=JohnP1/d1a-e4b-mlx-q8` in `.demo/mini.env` for the larger, more accurate E4B (about 6.5 GB), then `./mini.sh reinstall`. It needs [Homebrew](https://brew.sh) `node` (20.9 or newer, which Next.js 16 needs; an older one is refused before anything is installed or stopped) and `uv`.

```bash
git clone https://github.com/jonpol01/d1a-playground.git ~/d1a-playground && cd ~/d1a-playground
./mini.sh install    # D1A model server into .demo/d1a-venvs, npm ci + build, write and load the LaunchAgents
./mini.sh status     # what is loaded and whether both ports answer
./mini.sh stop       # unload both;  ./mini.sh start loads them again
./mini.sh update     # git pull, reinstall, rebuild, restart
```

`reinstall` (and `update`, which runs it after the pull) installs the model server and writes the LaunchAgents while the old version keeps serving, and stops the agents only after both succeed. A failed download or install therefore leaves the running version up. Each D1A pin gets its own venv in `.demo/d1a-venvs` (`current` is the one the agents run, `previous` the one before), so the install never writes into the venv a running server imports from. If anything fails after the stop (the web build, the start, or a smoke test where a demo does not answer), the script goes back to the previous venv and the agents as they ran, `mini.env` settings such as `MODEL_RUN` included, checks that the model server answers a decision, and exits non-zero. Answers that only differ from the baseline (smoke exit 3) do not go back: every demo answered, so the new version keeps serving and the script prints how to record them. A run that passes keeps `current` and `previous` and removes older venvs. `install` on a Mac that already runs the agents does the same as `reinstall`.

After `install`, `reinstall` and `update`, and on `./mini.sh smoke`, the demo smoke test (`scripts/demo_smoke.mjs`) sends every demo's examples through the web app and stops on a demo that no longer answers or answers differently from `scripts/demo-baseline.json`. The committed file holds the served build's answers, recorded on the serving host at the pinned D1A (`scripts/demo-baseline.source.json` says where and when; `node scripts/demo_smoke.mjs --list` prints it, and warns when the pin has moved past it), so anything that quotes or scores the demos' answers reads the served build's. After a deploy that moves answers, copy the host's `.demo/demo-baseline.json` into it and update the source file, in a PR; mini.sh's smoke test notes when the two differ. Record that baseline on the machine that serves: MLX rounds 8-bit matrix products differently per chip, enough to move a probability by 0.05 and flip an answer near a boundary. There, `node scripts/demo_smoke.mjs <url> --baseline=.demo/demo-baseline.json --record` writes this Mac's own baseline, which the smoke test then uses instead of the committed file, so the checkout stays clean for `update`'s `git pull`. A run where every demo answers but some answers differ from the baseline fails with exit 3 and prints that command; a demo that does not answer fails with exit 1. mini.sh also passes the served outcome calibrator (`OUTCOME_CALIBRATOR`): an answer that moved on a question the calibrator touches, after the self-learning tick promoted a new calibration, is reported as moved by the calibrator and does not fail the run (the server says which questions it calibrated, `x-d1a-audit`). Its requests, like the demos', send the header `x-d1a-decision-log: off`, so a D1A server that honours it answers them without logging them and the log's pending decisions are the labelers' alone (an older server ignores the header and logs them). Logs go to `~/Library/Logs/d1a-model.log` and `~/Library/Logs/d1a-web.log`. Settings are read by `install` and `update` and kept in `.demo/mini.env`: `MODEL_PORT` (8009), `PORT` (3031), `HOST` (127.0.0.1; use 0.0.0.0 to serve the LAN directly), `D1A_BASE_PATH` (empty), `SHOGI_URL` (empty: a shogi page served by its own static server, e.g. `http://127.0.0.1:8036`, shown under `/shogi` with a header link and asking D1A through this app's `/model` proxy; the build bakes it in, so change it with `./mini.sh update`), `AGENT_LAB_URL` (empty: an agent lab served by its own server, e.g. `http://127.0.0.1:8037`, shown under `/agent-lab` with a header link to its warehouse page and as demo 14 in place of An agent's day; its pages and their API routes are forwarded to it, so read [SECURITY.md](SECURITY.md) first; baked into the build like `SHOGI_URL`), and the MPS memory cap `PYTORCH_MPS_HIGH_WATERMARK_RATIO` / `PYTORCH_MPS_LOW_WATERMARK_RATIO` (0.7 / 0.6, sized for a 32 GB Mac that runs other things; lower them to fail early instead of swapping), and the model server's cache of long states `MODEL_PREFIX_CACHE` / `MODEL_PREFIX_MAX_TOKENS` (4 / 65536). Self-learning (D1A's `d1a.learning.feedback`) is off unless set: `FEEDBACK_LOG=<path>` logs every decision with a `decision_id` and takes real outcomes at `POST /v1/feedback`, and `OUTCOME_CALIBRATOR=<file>` applies a calibrator fitted on those outcomes (`python -m d1a.learning.feedback calibrate`), reloaded when the file changes. `LABEL_OUTCOMES=1` (with `FEEDBACK_LOG`) adds a LaunchAgent that runs `scripts/pr_outcomes.py` every 15 minutes. It reads the PR-labeling agent's decisions from `/Users/Shared/d1a/labeler-decisions.jsonl` and posts their outcomes to the model server: the review bot's type and blast-radius labels on the head it reviewed (`src` reviewer), and any type, blast-radius or severity label a person changes (`src` human, which wins). On a PR of the blind arm (its mirror line says `"blind": true`: the labeler applied none of D1A's type, blast or severity answers there), the review bot's labels post as `src` reviewer-blind instead, and only labels the bot set itself: a label the author or a person set there is never posted as the bot's answer. The Learning page's sources decide whether anything reads them, and `outcomes-summary.json` beside the state file counts the arm and lists the PRs whose flag or labels break it. Its issue-labeling decisions are read from `FEEDBACK_LOG` (their state says `kind: github-issue`) and matched to the one issue with that title and author; issues get no review, so their outcomes are a person's label changes, under the same rules. A decision is checked every run in its first day, hourly until its third, then every 6 hours until 14 days, and a window that closed more than a day ago no longer at all. It writes nothing to GitHub; its log is `~/Library/Logs/d1a-outcomes.log`. An outcome the model server refuses (a 422, e.g. a decision its log no longer has) is skipped and the others still go; an unreachable server stops the run, keeping what it already posted. Each outcome carries `group` `<repo>#<number>`, so a PR's or an issue's re-labelled decisions count as one piece of evidence. With `OUTCOME_CALIBRATOR` set as well, a second LaunchAgent (`io.github.jonpol01.d1a-promote`) runs D1A's self-learning tick every 15 minutes (`python -m d1a.learning.feedback tick <FEEDBACK_LOG> --calibrator <OUTCOME_CALIBRATOR> --server <model server> --trained-dir .demo/trained`, d1a#233). It reads its settings from `.demo/learning.json`, which `install` creates once: outcome sources reviewer and human, the questions type, blast and sev, and today's other defaults (gate after 10 new outcomes or daily at 04:00, either only once the outcomes have grown by half since the last gate run; at least 20 fit outcomes; 30% of PRs held out, at least 30 of them before the gate may promote; d1a#364). After a model switch it replays the earlier models' decisions that have outcomes through the model server, one at a time and only while no request waits, so the new model starts with them. It never replays a PR or state in the new model's training, and never without that model's complete trained manifest in `.demo/trained`. It then runs the promotion gate when the settings say so, and writes the calibrator only for the questions whose held-out PRs show it helps. The model server picks the file up without a restart; until a question passes, the file need not exist. Its log is `~/Library/Logs/d1a-promote.log`, and its reports are in `learning-status.json` beside `FEEDBACK_LOG`. The **Learning page** at `/learning` (`/d1a/learning`) shows those settings with an edit form, each question's outcomes and how many it still needs, the last runs (with the smallest log-loss gain each gate could detect) and every settings change. A change goes through D1A's own validation and is refused when out of range. `outcomes.enabled` false also stops `pr_outcomes.py`. Decision logging itself stays `FEEDBACK_LOG`, since `/review` and the outcome poster read that log. `LOG_REWRITE=<file>` (D1A's `D1A_LOG_REWRITE`, d1a#377, a private JSON list of `{"pattern", "replace"}` rules) makes the model server log each decision's text in general wording; the outcome poster gets the same setting and rewords issue titles with the same rules before it matches them. Every setting is listed in D1A's [docs/CONFIGURATION.md](https://github.com/jonpol01/d1a/blob/main/docs/CONFIGURATION.md#self-learning). Replays are invisible to the outcome poster and to `/review`. With `LABEL_OUTCOMES=1` the web app also serves the **PR label check** at `/review` (`/d1a/review` behind the proxy). It picks 50 pull requests whose labeler decision has a review-bot outcome: half where D1A and the reviewer disagree on type or blast radius, half where they agree, and the other half fills in while one is short. For each it shows the title, author, stats and the start of the body, D1A's and the reviewer's label per question, and for severity D1A's only. The person picks the correct label, or "unsure" to leave the reviewer's standing. Each answer goes to `POST /v1/feedback` as `src` human with the PR's `group`; the route sets both and accepts only sampled decisions and their own options. Progress (out of 50) is read back from the decision log, so it survives restarts. Only the shown fields leave the Mac; the smoke test checks the page and the route, read only. **Write token.** Without one, anyone who can reach the web app can change the Learning page's settings and post labels on `/review`. Add `WRITE_TOKEN` to `.demo/mini.env` (16 or more of `A-Z a-z 0-9 . _ ~ -`, e.g. `openssl rand -hex 24`), then run `./mini.sh update`: both writes, and the label check's sample, then need it. Each browser asks for it once and keeps it. Put it in the file: a token given to `update` on the command line lasts that run only, and `mini.sh` warns when it does. `mini.sh` keeps the file and the web app's LaunchAgent readable by your user only and never prints the token. The smoke test checks that the label check refuses a request without it. [SECURITY.md](SECURITY.md) lists what the token does not cover. The model server always listens on 127.0.0.1 only. LaunchAgents run while the user is logged in, so turn on automatic login if the Mac must come back by itself after a reboot. uv keeps its cache in `.demo/uv-cache` unless `UV_CACHE_DIR` names another. Its other settings apply to the install too, for example `UV_SYSTEM_CERTS=1` on a network that inspects TLS.

**The model loads on demand.** The model server frees the model after `IDLE_UNLOAD` seconds without a request (600; `0` keeps it loaded) and loads it again on the next one, in a few seconds; `./mini.sh status` says whether it is in memory.

**Photo check, Voice triage and Video check.** Set `MEDIA=1` in `.demo/mini.env`, with a `MODEL_RUN` that carries the vision and audio encoders (`JohnP1/d1a-e4b-mlx-q8@v0.3`, or `JohnP1/d1a-e2b-mlx-q8`), and run `./mini.sh reinstall`. The same model server and the same model answer them: the encoders (about 1 GB) load on the first photo, voice or video request and are freed with the model. `MEDIA=0` leaves them out. (Earlier versions ran a third LaunchAgent, `io.github.jonpol01.d1a-media`, with a second model; `install` and `reinstall` remove it.)

**OpenAI apps on LM Studio's port.** Set `OPENAI_PORT=1234` in `.demo/mini.env` (and `./mini.sh reinstall`) and a third LaunchAgent, `io.github.jonpol01.d1a-openai` (`scripts/openai_port.mjs`), serves the model server's OpenAI routes on `OPENAI_HOST:OPENAI_PORT` (`::` by default: every IPv4 and IPv6 address, as LM Studio listened), so apps that used LM Studio's server there (mem0, n8n, chat UIs) reach D1A with no change: `POST /v1/chat/completions` (streaming too), `POST /v1/embeddings` and `GET /v1/models`, with no key, like LM Studio. Nothing else passes: the System One routes and `/v1/feedback` stay on the model server's 127.0.0.1 port. `GET /v1/models` shows the LAN the served model's `run` and calibrator file, which can be local paths. Chat needs a `MODEL_RUN` that is an unmerged chat build on an instruction-tuned base (D1A's [docs/USAGE.md, "Chat with D1A"](https://github.com/jonpol01/d1a/blob/main/docs/USAGE.md#chat-with-d1a)); every model name a client asks for gets that one model. Embeddings need `EMBED_GGUF=<a GGUF embedding model>` (for example `nomic-embed-text-v1.5.Q4_K_M.gguf`, the file LM Studio serves, so vectors stored earlier stay comparable), which also installs D1A's `embed` extra. Stop LM Studio's own server first: the port is LM Studio's or this agent's, not both. With `OPENAI_PORT` set, the smoke test (`./mini.sh smoke`, and after `install`, `reinstall` and `update`) also runs `scripts/openai_smoke.mjs` against the port. It checks what those apps rely on, with real requests: the model list; chat that follows an instruction and answers a sum; stop strings; streaming in pieces ending with `[DONE]`; a tool call naming the tool and the city; the same request cut off by `max_tokens` inside the call, leaving no markup in the text; JSON mode; and embeddings that are unit length, repeatable, closer for similar sentences, and the same in base64 (what Node clients such as n8n ask for). With `--decide`, a decision sent while a chat runs must still answer within `--wait-limit-ms` (30 s). Every chat must be D1A's own answer: where the model server routes chats (`ROUTES`), a chat answered with an `x-d1a-route` other than `none` fails its check, and every check's prompt is one the router keeps, so the checks test D1A with routes on as well. The System One and feedback routes must answer 404 there, and a decision on the model server must be identical before and after the chats. `EMBED_REF=<file>` (`{"texts": [...], "vectors": [...]}`, for example LM Studio's vectors for the same GGUF) adds a check that the served embeddings match it (cosine at least 0.999). Run it by hand with `node scripts/openai_smoke.mjs http://127.0.0.1:1234 --decide http://127.0.0.1:8009`.

**Capping chat prompts.** `CHAT_CONTEXT=32768` in `.demo/mini.env` (then `./mini.sh update`) caps a chat's prompt plus `max_tokens` (d1a's `D1A_CHAT_CONTEXT`). A longer request gets a 400 at once, which Hermes answers by compressing, instead of holding the one model for minutes while every other chat waits: a 237k-token prompt held it 16 minutes on 2026-10-21. Unset, the model's own context (131,072 for D1A-E4B-it) is the limit.

**Chat routes.** `ROUTES=<file>` in `.demo/mini.env` (then `./mini.sh update`) passes d1a's `D1A_ROUTES` to the model server: chats that ask for a review or need a larger model go to the targets the file names, and the rest stay with D1A (d1a's docs/USAGE.md, "Route chats to other models"). The file holds target URLs and key-file paths; keep it out of the repository. Unset, D1A answers every chat. The OpenAI smoke test keeps working with routes on: its chats are ones the router keeps, and one it forwards fails the test.

**The routing demo's chat call.** `ROUTE_DEMO=1` in `.demo/mini.env` (then `./mini.sh update`) makes the routing demo's Ask send its prompt through those routes as one chat call (`POST /api/route-chat`, `src/lib/route-chat.ts`), alongside the pick, and show the answer with the model that wrote it: D1A when the router keeps it, the large model when it forwards it. The page names the route only from the reply. It sends only when the model server's `GET /v1/models` lists a large route; otherwise, and when a prompt or a limit stops it, the page shows the pick and says no answer was sent. Anyone who opens the playground can use it and it spends the large model, so the call is fixed: one prompt of up to 2,000 characters, no tools, no system prompt, no history, a 512-token answer, nothing that could reach the review route (pull-request links, `#` numbers and code blocks are refused), three at a time for everyone, and a 100 s limit. Two limits: 20 sends per client per 10 minutes and 120 an hour for everyone, for every send; within those, 5 per client per 10 minutes and 30 an hour for everyone that were forwarded or failed (a send D1A answered itself, with no fallback, is given back to the second limit only; once it is used up, every send waits). A client is the last `X-Forwarded-For` hop, read only with `TRUST_FORWARDED_FOR=1`, which mini.sh sets when the app listens on 127.0.0.1 behind a proxy that appends the real address; otherwise every caller counts as one client, and the per-client limits hold for everyone together. It takes no write token. On a host whose model server needs a key, `CHAT_API` and `CHAT_KEY_FILE` point the route at it directly. Off (0) by default.

**Date preprocessing.** `DATE_FACTS=1` and `JA_DATES=1` in `.demo/mini.env` (then `./mini.sh update`) pass d1a's `D1A_DATE_FACTS` and `D1A_JA_DATES` to the model server: it rewrites Japanese dates as "Month D, YYYY" and adds the day count between the dates a request's text writes, before D1A reads it (d1a's docs/CONFIGURATION.md). Answers change only for texts with two or more such dates, and `GET /v1/models` then lists `preprocessing`. Both are off (0) by default; any other value than 0 or 1 stops the update.

**Switching the model on a tight disk.** A new model shares files with the old one when only some weights changed (v0.5 → v0.6 downloaded 4.9 of 7.5 GB), so compare the two revisions' LFS sha256 on the Hub before downloading. Keep the old version cached until the new one serves and the smoke test passes. If the disk can't hold both, stop the server, delete only the old version's unique files, download, check every file's sha256 against the Hub, then `./mini.sh reinstall` and record the baseline there. Rollback is `MODEL_RUN=<repo>@<old tag>` and a reinstall, which re-downloads the deleted files. On the serving host the Hugging Face cache keeps the bytes in a shared store, `~/.cache/huggingface/hub/blobs/<xx>/<hash>`, behind symlinks: deleting a repo's `blobs/<sha256>` entry frees nothing. Delete the shared-store file instead, after checking that no symlink under `~/.cache` still points to it.

**Behind a reverse proxy, under a sub-path.** Build with `D1A_BASE_PATH=/d1a` (`D1A_BASE_PATH=/d1a ./mini.sh install` on a first install; once `.demo/mini.env` exists it is the record, so set it there: a command-line value it contradicts is ignored, with a warning) and the app serves everything under `/d1a`: pages, assets, the model API proxy (`/d1a/model/...`) and `/d1a/api/hw`. Point the proxy's `/d1a` prefix at `http://127.0.0.1:3031` with the path unchanged, e.g. `http://<your-mac-ip>/d1a`. `next build` and `next start` both need the same `D1A_BASE_PATH` (mini.sh sets it for both), so change it with `./mini.sh update` after editing `.demo/mini.env`.

**A model server without photos, voice and video.** A PyTorch D1A server answers demos 10, 11 and 13 only with a second process (`d1a.serving.media`). Next to a server without one, build with `MEDIA_DEMOS=0` (`MEDIA_DEMOS=0 npm run build`): the page then leaves those three demos out instead of showing demos that can only fail, and the headline counts the ones it shows.

## Development

```bash
npm ci
MODEL_API=http://127.0.0.1:8009 npm run dev      # with a model server already running
npm run lint && npx next typegen && npx tsc --noEmit -p .
```

The launchers, `mini.sh` and the scripts have tests that need no model; CI runs them on every pull request:

```bash
node --test scripts/test_review.mjs scripts/test_guard.mjs scripts/test_openai_port.mjs scripts/test_openai_smoke.mjs scripts/test_demo_smoke.mjs
bash scripts/test_demo_port.sh && bash scripts/test_demo_pidfile.sh && bash scripts/test_mini_env.sh
bash scripts/test_mini_smoke.sh && bash scripts/test_mini_update.sh   # stand-in uv, npm and launchctl; CI runs them on macOS
pwsh scripts/test_demo_ps1.ps1
python3 -m unittest scripts/test_pr_outcomes.py scripts/test_check_hygiene.py scripts/test_launcher_drift.py
python3 -m unittest scripts/test_lmstudio_letters.py   # needs fastapi, uvicorn and httpx
```

## Releases

Versions follow [Semantic Versioning](https://semver.org) and are published on [GitHub](https://github.com/jonpol01/d1a-playground/releases); [CHANGELOG.md](CHANGELOG.md) says what changed in each one. To release: write the version's section in CHANGELOG.md by hand, set the same version in `package.json` (`npm version X.Y.Z --no-git-tag-version`), merge, then push the tag `vX.Y.Z`; CI checks that all three agree, builds the app and publishes the release with that section as its text.

## Credits and License

- [Kev](https://github.com/jaredpalmer/kev) by Jared Palmer, Apache-2.0: the model architecture, training and serving code, the System One API client and the playground this app started from. Files carried over and changed say so in a header; [NOTICE](NOTICE) lists them.
- [Gemma 4](https://huggingface.co/google/gemma-4-E2B) by Google, Apache-2.0: the base model under the checkpoint.
- This playground, the Gemma 4 support in Kev and the [JohnP1/d1a-e2b](https://huggingface.co/JohnP1/d1a-e2b) checkpoint: John Soliva ([jonpol01](https://github.com/jonpol01)).

Licensed under the Apache License 2.0; see [LICENSE](LICENSE) and [NOTICE](NOTICE).
