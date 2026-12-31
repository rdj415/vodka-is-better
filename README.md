# VODKA Is Better

An independent community build maintained by **rdj415**. Original VODKA project by **skuza** and the [VODKA contributors](CONTRIBUTORS.md).

## Kestrel Preview

**VODKA Is Better 0.9.3** is an experimental Windows x64 build. **Kestrel** is the codename for this community update, named after a small falcon (пустельга). The name has no connection to any official game technology. The project is independent of the game's developer and publisher.

> [!IMPORTANT]
> **[Kestrel Preview · Setup 3.5 for Windows x64](https://github.com/rdj415/vodka-is-better/releases/tag/v0.9.3-kestrel-preview)** is a test build. The installer is **unsigned** and Windows SmartScreen may show a warning. Verify its SHA-256 before running it. The game is supplied separately.

[Download Setup 3.5](https://github.com/rdj415/vodka-is-better/releases/download/v0.9.3-kestrel-preview/VODKA-0.9.3-Kestrel-Setup-3.5.exe) · [SHA256SUMS.txt](https://github.com/rdj415/vodka-is-better/releases/download/v0.9.3-kestrel-preview/SHA256SUMS.txt) · [Release notes](https://github.com/rdj415/vodka-is-better/releases/tag/v0.9.3-kestrel-preview)

| Windows installer | Value |
| --- | --- |
| File | `VODKA-0.9.3-Kestrel-Setup-3.5.exe` |
| Size | 158,732,800 bytes |
| SHA-256 | `EF1B68858DEE36B66910AE2EB917A787FD54FCA7F841BE359CCDE3C982D1E7F7` |

For a clean install, choose an empty folder outside the game directory. To upgrade a compatible copy, close the launcher and game and select the existing application folder. The launcher needs Microsoft Edge WebView2. Open the arrow next to **Play** and choose **Big Screen Mode**.

**Big Screen now includes five tracks inside the launcher.** No separate music download is needed. Setup adds 33 wallpapers and five matching covers. You can still add your own MP3s under `big-screen/music`. Local files take priority over built-in tracks with matching names. Big Screen lists up to 128 tracks in total.

For the build-specific source, open the installer details (**Сведения**) and select **Сохранить исходники…** before installation. The public tag points to the repository documentation. The source export includes launcher and installer code, build instructions and notices. Recordings, artwork and third-party components retain their own terms.

[Frame times](#frame-rates-and-frame-times) · [Run status](#session-log) · [Memory](#ram-and-vram) · [Flights](#dynamic-benchmark) · [Graphics](#graphics-settings) · [Setup checks](#setup-and-launcher-checks) · [0.9.2 guide](#big-screen-mode) · [Credits](#license-and-credits)

The preview adds a PS5 Pro graphics profile, a two-minute Dynamic Benchmark flight and a benchmark history that keeps frame data even when a run fails validation. The launcher can download components through SOCKS5 and shows the shader cache folder before preparation. Setup 3.5 retains the existing 0.9.3 shader cache key. Reuse depends on the GPU profile and graphics settings.

### Test system

**One PC, 11 sessions, 9 with frame data, 0 scored runs.** These diagnostics come from the VODKA 0.9.3 benchmark journal for 31 December 2026 (UTC+10). They cover the preview testing period. They exclude P1 data and do not establish a performance gain, visual parity, stable 30 FPS or a minimum specification for Kestrel.

| Component | Test configuration |
| --- | --- |
| CPU and memory | Intel Core i5-12400F · 16 GB DDR4 |
| GPU | NVIDIA GeForce RTX 5060 Ti · 16 GB VRAM · driver 616.64 (32.0.16.1664) |
| Runner | VIrage 0.7.3 · current settings · VODKA 0.9.3 |
| Graphics profile | PS5 Pro on PC. The core uses `series-x` internally with `proDetail = true`. All testing took place on the PC. |
| Resolution | DLSS Ultra Quality upscaled **1472×832 → 1920×1080**. No native 1080p runs here. |
| Frame delivery | Frame Generation off · Ray Reconstruction on · Reflex Boost · frame pacing off · VSync requested off |
| Ray tracing | Hardware RT requested · Ultra BVH and reflections · Low RT directional shadows · dynamic and LOD light RT shadows on |
| Quality | Mixed High and Ultra, with Medium timecycle and volumetric lighting. Texture detail Full, texture quality High. |

### Frame rates and frame times

**Every row is diagnostic.** The 12:36 Dynamic flight averaged **29.17 FPS** with an **11.50 FPS 1% low**. Six of its 14 phases averaged at least 30 FPS. The camera log had a gap, so the flight did not qualify for a score.

| Start | Route | Avg FPS | 1% low | P95 ms | P99 ms | Max ms | Intervals | Timed s |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 05:01:16 | Reference | 32.69 | 13.93 | 44.41 | 56.57 | 288.51 | 5536 | 169.338 |
| 05:16:32 | Atlantic night | 27.53 | 11.36 | 49.96 | 62.85 | 515.15 | 8077 | 293.435 |
| 05:55:35 | Dynamic morning | 26.62 | 8.12 | 55.91 | 69.03 | 519.08 | 3193 | 119.931525 |
| 11:35:52 | Fast Drive warm-up | 29.94 | 12.91 | 49.47 | 61.44 | 306.40 | 5151 | 172.028 |
| 11:40:26 | Fast Drive attempt | 30.08 | 11.68 | 49.94 | 62.85 | 256.79 | 4052 | 134.730 |
| 12:20:06 | Downtown | 26.82 | 11.21 | 54.19 | 66.35 | 272.27 | 1610 | 60.021 |
| 12:23:36 | Abismo Key Road | 36.92 | 18.68 | 34.85 | 38.92 | 243.07 | 2217 | 60.052 |
| 12:27:55 | Atlantic day/night | 28.59 | 14.11 | 47.06 | 58.72 | 239.75 | 11893 | 415.965 |
| 12:36:49 | Dynamic midday | 29.17 | 11.50 | 49.75 | 57.32 | 270.75 | 3500 | 119.967 |

Start times identify sessions throughout the tables. The timed window covers recorded frame intervals and can be shorter than the full session. Average FPS is the interval count divided by timed seconds. **1% low** is 1,000 divided by the mean duration in milliseconds of the slowest 1% of intervals. P95 and P99 describe the 95th and 99th percentiles of interval duration. Max is the longest recorded interval.

The journal's recovered statistics supply eight rows, including the Fast Drive warm-up whose initial summary lacked a 1% low. The morning Dynamic flight has its own detailed report. Multi-stage entries pool the recorded intervals within that session. Routes, interruptions and warm-up conditions differ, so comparisons between rows cannot measure a speedup.

### Session log

| Start | Run ID | Route | Type | Status | Reason for exclusion |
| --- | --- | --- | --- | --- | --- |
| 05:00:32 | `run-rIjfSF` | Reference | Warm-up | `failed` | Background CPU/GPU load exceeded limits (exit 16). No route started. |
| 05:01:16 | `run-FKvjEL` | Reference | Warm-up | `failed` | Windows load counters stopped responding (exit 19). Three of six stages started. |
| 05:16:32 | `run-8iVGXY` | Atlantic night | Warm-up | `failed` | Windows load counters stopped responding (exit 19). |
| 05:55:26 | `run-d1jiPG` | Reference | Warm-up | `cancelled` | Cancelled before any route started. |
| 05:55:35 | `run-VEy8I7` | Dynamic morning | Attempt | `contaminated` | Camera gap, incomplete event check at 12 s and a 519.08 ms Present gap. |
| 11:35:52 | `run-u9LQdd` | Fast Drive | Warm-up | `complete` | Warm-up only. The runner excluded it from scoring. |
| 11:40:26 | `run-QZmnft` | Fast Drive | Attempt | `failed` | `camera_not_on_route` (exit 10). |
| 12:20:06 | `run-p5cVLt` | Downtown | Warm-up | `contaminated` | Background load or loss of window focus. |
| 12:23:36 | `run-y5hFbp` | Abismo Key Road | Warm-up | `contaminated` | Background load or loss of window focus. |
| 12:27:55 | `run-bXP02p` | Atlantic day/night | Warm-up | `failed` | Day completed. Windows load counters stopped responding at night (exit 19). |
| 12:36:49 | `run-x9G4Xd` | Dynamic midday | Attempt | `contaminated` | `sampling_gap_over_500ms` in camera telemetry. The frame log passed validation. |

The two early stops at 05:00:32 (36.424 s) and 05:55:26 (3.429 s) recorded no frames, effective settings or memory samples. All six Reference stages were marked `not_run` in both sessions. A completed warm-up or stage does not make the session a scored run.

### RAM and VRAM

All memory figures are **GiB** (MiB ÷ 1,024), rounded to two decimals. RAM is the sampled process mean and peak over the **entire session**. VRAM is the reported median and peak and can include other GPU use. The median budget was 15,282 MiB wherever reported. A dash means no sample was available.

| Start | Route | Session s | RAM mean | RAM peak | VRAM median | VRAM peak |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 05:01:16 | Reference | 451.738 | 5.24 | 6.55 | 6.84 | 8.02 |
| 05:16:32 | Atlantic night | 375.589 | 4.73 | 7.29 | 7.72 | 7.81 |
| 05:55:35 | Dynamic morning | 515.901 | 5.39 | 8.05 | 8.03 | 8.61 |
| 11:35:52 | Fast Drive warm-up | 273.075 | 4.46 | 8.00 | 7.36 | 7.80 |
| 11:40:26 | Fast Drive attempt | 211.934 | 5.12 | 8.57 | 7.38 | 7.63 |
| 12:20:06 | Downtown | 151.125 | 4.79 | 8.41 | — | — |
| 12:23:36 | Abismo Key Road | 137.748 | 6.96 | 8.49 | 6.16 | 6.35 |
| 12:27:55 | Atlantic day/night | 505.323 | 5.08 | 8.68 | 7.92 | 8.08 |
| 12:36:49 | Dynamic midday | 176.977 | 5.71 | 8.66 | 7.58 | 7.78 |

The highest sampled process RAM was **8.68 GiB** during Atlantic day/night. The highest reported VRAM was **8.61 GiB** during the morning flight. The GPU had 16 GB of VRAM. These measurements cannot establish compatibility with an 8 GB card.

### Route stages

The 05:01 Reference warm-up stopped during Atlantic Coast. Port Gellhorn Road, Jason's House and Fast Drive were marked `not_run`. The stage records give frame counts and percentiles. Stage-level 1% lows and maxima were unavailable for these routes.

| Start | Stage | Status | Avg FPS | P95 ms | P99 ms | Frames |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 05:01:16 | Abismo Key Road | `contaminated` | 37.55 | 33.94 | 40.81 | 2255 |
| 05:01:16 | Downtown | `contaminated` | 29.54 | 48.60 | 62.98 | 1773 |
| 05:01:16 | Atlantic Coast | `failed` | 30.60 | 46.31 | 56.52 | 1508 |
| 05:16:32 | Night | `failed` | 27.53 | 49.96 | 62.85 | 8077 |
| 11:35:52 | Day/night | `complete` | 29.94 | 49.47 | 61.44 | 5151 |
| 11:40:26 | Day/night | `failed` | 30.08 | 49.94 | 62.85 | 4052 |
| 12:20:06 | Day/night | `contaminated` | 26.82 | 54.19 | 66.35 | 1610 |
| 12:23:36 | Day/night | `contaminated` | 36.92 | 34.85 | 38.92 | 2217 |
| 12:27:55 | Day | `complete` | 28.64 | 47.90 | 60.36 | 8592 |
| 12:27:55 | Night | `failed` | 28.48 | 44.65 | 53.45 | 3301 |

### Dynamic Benchmark

Both sessions used an eight-second warm-up and a 120-second flight window. Timing uses successful DXGI Present calls (`S_OK`) and retains long intervals.

#### Morning flight

The **05:55:35** session began measuring the flight at **06:02:09.269**. Its 3,194 timestamps yielded 3,193 intervals averaging 37.56 ms. The longest 32 intervals determined the 1% low. Of 309 intervals over 50 ms, seven exceeded 100 ms.

The 519.08 ms gap between Presents occurred at 19.952–20.471 s. Camera samples also had a gap over 500 ms. The time-of-day event at 12 s provided 1.60 s of validation data against a 1.70 s minimum. Conditions settled in 0.092 s. The journal flags were `sampling_gap_over_500ms`, `event_at_12s` and `present_gap_over_500ms`. Phase boundaries below are rounded to seconds.

| Phase | Time (s) | Avg FPS | 1% low | P95 ms | P99 ms | Max ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 01 · Slow flight | 0–6 | 24.10 | 12.68 | 62.64 | 78.38 | 79.29 |
| 02 · Accelerate to 100 km/h | 6–16 | 21.59 | 4.38 | 69.48 | 84.09 | 427.92 |
| 03 · Cruise at 100 km/h | 16–26 | 22.53 | 4.45 | 60.31 | 75.58 | 519.08 |
| 04 · Accelerate to 200 km/h | 26–38 | 25.69 | 15.01 | 55.48 | 63.51 | 69.50 |
| 05 · Cruise at 200 km/h | 38–44 | 26.33 | 6.09 | 56.09 | 80.50 | 247.96 |
| 06 · Barrel roll | 44–49 | 27.28 | 14.77 | 50.75 | 66.43 | 68.95 |
| 07 · Storm begins | 49–58 | 26.74 | 6.80 | 53.91 | 72.26 | 288.55 |
| 08 · Brake | 58–60 | 27.36 | 18.38 | 51.98 | 54.41 | 54.41 |
| 09 · Slow flight in storm | 60–67 | 26.12 | 12.54 | 53.23 | 66.59 | 92.95 |
| 10 · Accelerate in storm | 67–76 | 26.71 | 16.00 | 54.04 | 61.11 | 64.40 |
| 11 · Fast flight in rain | 76–94 | 27.96 | 8.66 | 52.92 | 68.10 | 270.96 |
| 12 · Decelerate | 94–102 | 31.58 | 11.97 | 50.40 | 67.28 | 114.22 |
| 13 · Return to 100 km/h | 102–115 | 29.46 | 15.37 | 48.01 | 60.99 | 68.79 |
| 14 · Finish | 115–120 | 30.22 | 16.91 | 49.56 | 59.06 | 59.22 |

#### Midday flight

The **12:36:49** session recorded **3,500 intervals in 119.967 s**. Its longest interval was **270.75 ms**. The gap over 500 ms affected camera sampling. It does not show a half-second rendering stall. The journal provides phase percentiles but no phase maxima for this flight.

| Phase | Journal ID | Avg FPS | 1% low | P95 ms | P99 ms |
| --- | --- | ---: | ---: | ---: | ---: |
| 01 · Slow flight | `slow` | 27.50 | 6.47 | 50.22 | 56.06 |
| 02 · Accelerate to 100 km/h | `ramp100` | 26.53 | 8.26 | 51.36 | 65.26 |
| 03 · Cruise at 100 km/h | `cruise100` | 26.14 | 15.83 | 51.93 | 57.33 |
| 04 · Accelerate to 200 km/h | `ramp200` | 27.88 | 9.51 | 49.75 | 56.30 |
| 05 · Cruise at 200 km/h | `cruise200` | 31.98 | 19.75 | 44.33 | 50.47 |
| 06 · Barrel roll | `barrel` | 31.73 | 18.45 | 42.94 | 52.75 |
| 07 · Storm begins | `storm_entry` | 30.45 | 15.31 | 48.54 | 57.32 |
| 08 · Brake | `brake` | 33.12 | 23.98 | 37.72 | 41.70 |
| 09 · Slow flight in storm | `slow_wet` | 27.49 | 13.99 | 46.63 | 60.71 |
| 10 · Accelerate in storm | `ramp_wet` | 26.91 | 13.11 | 49.48 | 68.11 |
| 11 · Fast flight in rain | `fast_rain` | 29.17 | 9.81 | 51.96 | 60.66 |
| 12 · Decelerate | `decel` | 34.57 | 17.50 | 43.05 | 54.09 |
| 13 · Return to 100 km/h | `return100` | 30.94 | 16.76 | 46.99 | 54.73 |
| 14 · Finish | `finish` | 29.19 | 14.24 | 52.83 | 67.80 |

### Pipeline diagnostics

The journal also tracks pipeline state objects (PSOs). These session-wide delays can include preparation outside the timed route. They measure different events from the frame intervals above.

| Start | Uncached PSOs | Shader cache misses | PSO delays ≥50 ms | Peak PSO delay (ms) |
| --- | ---: | ---: | ---: | ---: |
| 05:01:16 | 1 | 0 | 8 | 5911 |
| 05:16:32 | 0 | 0 | 4 | 90 |
| 05:55:35 | 0 | 0 | 4 | 308 |
| 11:35:52 | 1 | 1 | 1 | 58 |
| 11:40:26 | 0 | 0 | 0 | 0 |
| 12:20:06 | 0 | 0 | 0 | 0 |
| 12:23:36 | 0 | 0 | 0 | 0 |
| 12:27:55 | 0 | 0 | 0 | 0 |
| 12:36:49 | 0 | 0 | 1 | 241 |

### Graphics settings

All nine sessions with frame data reported the same **63 effective settings** after overrides. The launcher requested `frame_rate = unlimited` and the runner logged the numeric cap `1000`. The numeric cap does not describe measured FPS. The selected frame generator was DLSS with generation switched off.

| Category | Setting | Logged value |
| --- | --- | --- |
| Display and timing | `resolution` | `1920x1080` |
| Display and timing | `upscaler` | `dlss` |
| Display and timing | `upscaler_mode` | `ultra quality` |
| Display and timing | `frame_generation` | `off` |
| Display and timing | `frame_generator` | `dlss` |
| Display and timing | `frame_rate` | `1000` |
| Display and timing | `frame_pacing` | `off` |
| Display and timing | `frame_warp` | `on` |
| Display and timing | `reflex` | `boost` |
| Display and timing | `perf_overlay` | `full` |
| Display and timing | `async_compute_enabled` | `on` |
| Display and timing | `vrs_enabled` | `off` |
| Lighting and reflections | `ray_reconstruction` | `on` |
| Lighting and reflections | `bvh_quality` | `ultra` |
| Lighting and reflections | `reflection_quality` | `ultra` |
| Lighting and reflections | `full_reflections` | `on` |
| Lighting and reflections | `mirror_quality` | `high` |
| Lighting and reflections | `lighting_quality` | `high` |
| Lighting and reflections | `global_illumination_quality` | `high` |
| Lighting and reflections | `subsurface_scatter_quality` | `high` |
| Shadows | `rt_directional_shadows` | `low` |
| Shadows | `rt_dynamic_shadows` | `on` |
| Shadows | `rt_lod_light_shadows` | `on` |
| Shadows | `directional_screen_space_shadow_quality` | `2` |
| Shadows | `directional_shadow_quality` | `high` |
| Shadows | `local_shadow_quality` | `high` |
| Shadows | `shadow_alpha_shadow_quality` | `high` |
| Shadows | `shadow_alpha_tinted_shadows` | `on` |
| Shadows | `shadow_grass_shadows` | `high` |
| Shadows | `shadow_long_shadows` | `on` |
| Shadows | `shadow_particle_shadows` | `on` |
| Shadows | `shadow_soft_shadows` | `high` |
| Textures | `texture_detail` | `full` |
| Textures | `texture_quality` | `high` |
| Textures | `texture_streaming_quality` | `high` |
| Textures | `ped_max_texture_quality` | `ultra` |
| Textures | `ped_prop_max_texture_quality` | `ultra` |
| Textures | `vehicle_max_texture_quality` | `ultra` |
| Textures | `weapon_max_texture_quality` | `high` |
| Textures | `decal_quality` | `high` |
| World and geometry | `crowd_density` | `100%` |
| World and geometry | `traffic_density` | `100%` |
| World and geometry | `draw_scale` | `100%` |
| World and geometry | `damage_models_enabled` | `on` |
| World and geometry | `vehicle_hd_count` | `2` |
| World and geometry | `map_msaa` | `on` |
| World and geometry | `decoration_resolution_shift` | `0` |
| World and geometry | `deepsurface_quality` | `high` |
| World and geometry | `pom_quality` | `high` |
| World and geometry | `tessellation` | `high` |
| World and geometry | `tree_tessellation_enabled` | `off` |
| Hair and fur | `fur_display_quality` | `high` |
| Hair and fur | `hair_gpu_memory_budget` | `high` |
| Hair and fur | `hair_simulation_quality` | `high` |
| Atmosphere and effects | `particle_quality` | `high` |
| Atmosphere and effects | `timecycle_quality` | `medium` |
| Atmosphere and effects | `volumetrics_lighting_quality` | `medium` |
| Atmosphere and effects | `volumetrics_quality` | `high` |
| Atmosphere and effects | `volumetrics_raymarch_resolution_unclamped` | `on` |
| Water | `water_lighting_quality` | `high` |
| Water | `water_quality` | `high` |
| Water | `water_simulation_quality` | `high` |
| Water | `water_surface_wave_sim_quality` | `high` |

#### Launch parameters

These **12 additional parameters** appear in the launch configuration only. The game log did not repeat them in its effective settings list. All 11 attempts used the same launch configuration.

| Launch parameter | Requested value |
| --- | --- |
| `async_compute` | `1` |
| `dlss_int8` | `off` |
| `dlss_preset` | `default` |
| `dstorage_cache_gb` | `default` |
| `hdr` | `default` |
| `kept_mips_mb` | `default` |
| `mip_bias` | `default` |
| `no_tearing` | `0` |
| `ray_tracing` | `hardware` |
| `rr_preset` | `auto` |
| `ultrawide` | `0` |
| `vsync` | `off` |

### Setup and launcher checks

**Setup 3.5 passed 30 installer checks**, including a clean install, an upgrade from 3.4 with personal files, and rollback. **31 selected Rust tests passed** across the benchmark and media library, including the portable library test run separately. All five embedded tracks matched the original MP3s byte for byte and decoded successfully. These checks did not include a live listening session in Big Screen. No new gameplay benchmarks were run for 3.5.

The following earlier results cover Setup 3.4 and its benchmark tools.

| Recorded suite | Result | Coverage |
| --- | ---: | --- |
| Setup 3.4 QA | 29/29 passed | Clean install, upgrade, migrations, source export, integrity checks, user file preservation, rollback and refusal of unsafe destinations |
| Python | 18/18 passed | Benchmark tooling tests. The saved summary gives a count without individual case names. |
| Rust | 24/24 passed | Selected launcher benchmark tests covering overrides, profile mapping, downloads, scoring, failures, cancellation and journal recovery. A further 758 tests were filtered out. |

Setup 3.4 QA verified the 201 application files and 38 images on clean install and upgrade. The upgrade fixture preserved 15 user files and their timestamps. A forced rollback after 239 writes restored the original files. The source export contained 1,570 entries. Setup 3.5 includes an updated source export with 1,573 entries.

---

**VODKA 0.9.2 documentation** follows. The requirements, downloads and build instructions below describe the earlier community build by **rdj415**.

## Big Screen Mode

Open the arrow next to **Play** and select **Big Screen Mode** to browse profiles and start the game with a controller. The launcher stays in Big Screen while shaders are prepared and returns to it when you finish playing. Press Back or Escape to bring up the exit prompt.

[Big Screen source](launcher/src/tv-mode.ts) · [Controller navigation](launcher/src/gamepad-nav.ts) · [Launcher tests](launcher/tests/tv-launcher.test.mjs)

This version also records a short local startup trace, protects saved profiles when configuration reads fail and checks saves before import.

## About VODKA

> [!CAUTION]
> Impersonators have distributed malware alongside the launcher. Check the source of any download and verify its SHA-256 checksum against `SHA256SUMS.txt` from the same trusted release before running it.

VODKA (by **skuza**) is a high-performance standalone Windows x64 fork of `larp`, an Xbox Series compatibility layer. It runs the title from a copy you supply and focuses on pushing rendered frame rates, VRAM stability, and effortless PC setup.

**This repository and its release ZIP contain no original game files, game code, game assets, saves, caches, or proprietary SDK binaries.** Supply your own copy of the Xbox Series title. The project is independent of the game's developer and publisher. The layer uses replacement HLSL written by hand or adapted from the layer's own shader translation output. See `shaders/replace/README.md` in the source tree.

## Requirements

**Version 0.9.2 only.** For the hardware used with Kestrel Preview, see [Test system](#test-system).

- **Minimum GPU** is **NVIDIA RTX** or **AMD Radeon RX 6000+ (RDNA 2+)**, with **8 GB or more of VRAM** on either family. NVIDIA RTX is the tested Windows configuration. GPUs without mesh shaders may show missing objects.
- ⚠️ AMD Radeon support is experimental (RDNA 2 or newer). Even high-end GPUs may crash, show missing textures or fail to start. Start with FSR and frame generation off.
- Selected Radeon RX 7000 cards enable the car glass shader by default. RX 6000, RX 9000 and unrecognized Radeon devices skip it because some drivers hang or crash during compilation. Car windows may appear dark or flicker when it is skipped. Set `LARP_AMD_GLASS_PREPASS=0` before starting the launcher to disable the shader on other Radeon cards.
- Windows 10 or 11 x64 and an x86-64-v3 CPU with AVX2. For experimental Linux support, see the [Linux guide](linux/README.md).
- A Direct3D 12 GPU and driver with enhanced barriers, Shader Model 6.6, Resource Binding Tier 3 for direct descriptor indexing, and support for 32-lane waves. Hardware ray tracing requires DXR. [Direct3D 12 descriptor indexing requirements](https://microsoft.github.io/DirectX-Specs/d3d/HLSL_SM_6_6_DynamicResources.html#device-capability).
- On Windows, Microsoft Direct3D 12 Agility SDK 1.620.2 beside the executable. The downloader also offers DLSS, FidelityFX, Streamline, and SDL3 for the features you use.

## Quick start

**Version 0.9.2 only.** The filenames below refer to the earlier release format.

For a per-user Windows installation, download `VODKA-Setup.exe` and `SHA256SUMS.txt` from the same release. Compare the installer hash using `Get-FileHash -Algorithm SHA256 .\VODKA-Setup.exe` before running it. Choose a dedicated VODKA folder.

For a portable installation, download `vodka-win64.zip` and `SHA256SUMS.txt` from the same release. Compare the listed hash with the output of `Get-FileHash -Algorithm SHA256 .\vodka-win64.zip`, then extract the ZIP to a writable folder outside your game directory.

To keep launcher settings beside the executable, create an empty file named `vodka-portable.txt` next to `vodka-launcher.exe` before first launch. Existing saves and settings stay where they are.

New installations follow the Windows display language. Choose **Settings → Launcher → Language** to switch languages or return to **System Default**. This setting only changes the launcher. The game has its own text and subtitle setting.

With multiple controllers connected, Auto checks for duplicate input from remapping software. This can delay PlayStation buttons and triggers by about 16 ms. Two simultaneous button presses on different controllers can look like a duplicate.

If a PlayStation controller does not respond, install **SDL3** under **System → Runtimes** and choose **SDL** under **Settings → Controls → PlayStation controller input**. Restart the game. **Native** gives the controller priority and pauses other controllers while it reports input. **Auto** respects your existing environment overrides. Switching input modes keeps your saved trigger and vibration preferences.

For high polling rates such as 8 kHz, try `LARP_MOUSE_RAW_BATCH=1` to combine queued movement on the dedicated mouse thread. This is off by default.

Set `LARP_HIDE_PAD_CURSOR=1` to hide the pointer on controller input until the mouse moves again. Leave it unset or use `LARP_HIDE_PAD_CURSOR=0` to keep the default behavior. You can also edit `bindings.ini` during play. The game reloads saved changes automatically.

### GUI launcher

Keep `vodka-launcher.exe` beside `vodka.exe`. The redesigned single-window launcher opens with H5 branding and the Dawn startup splash.

1. Choose your game folder in **Settings → Launcher → Folders**. You can also change the paths for saves, settings and the shader cache there.
2. The launcher automatically installs missing runtimes recommended for your GPU. Open **System → Runtimes** to install optional components or select **Repair** for files that fail verification. To manage downloads yourself, turn off **Install runtimes automatically** in **Settings → Launcher**.
3. In **Settings → Graphics**, choose a console profile under **Console quality** and a separate **Quality preset**. **Undo** restores only the settings affected by your last profile or preset change in this session.
4. Set resolution, HDR and the frame rate limit in **Settings → Display**. Remap keys in **Settings → Controls → Key bindings**. Changes save automatically. Select **Play** to start the game.

If the launcher reports a missing Microsoft Edge WebView2 Runtime, install or repair the Evergreen Runtime and reopen the launcher. The `vodka.exe` command line works without WebView2.

To watch the opening videos, turn off **Settings → Game → Skip intro videos** before starting the game.

### In-game settings and performance

- **F9** is the default performance overlay key. It cycles through the compact overlay, the full overlay and off. Both show the running VODKA version, FPS and frame time. The full view plots the last 120 frames and marks hitches with a dot and their duration.
- **F10** opens **Graphics**, **Display**, **Controls**, **Key bindings**, **DualSense**, **Controller** and **Advanced**. Click a tab, scroll the list and drag sliders, or use Tab and the arrow keys. On a controller, use the shoulder buttons and D-pad. The info panel shows when each change takes effect. Set the resolution in the launcher before starting the game.
- To restore one setting, choose **Reset to default**, press Delete or use X on a controller. An orange dot marks a saved value that differs from the default.

**Rain fix** is on by default on game version 1.0.2.1. It restores missing rain in free roam and leaves mission and cutscene weather alone. Turn it off under **Settings → Game → Fixes** in the launcher or set `LARP_RAIN_FIX=0` for direct launches. **F10 → Graphics → Effects → Rain fix** overrides that choice immediately. Reset it to default to follow the launcher or environment again.

**Game display** (Windows) selects the display the game opens on. **Last used** is the default. Choose **Primary display** or a connected display under **Settings → Display → Screen** in the launcher. **Auto** resolution, **Ultrawide options** and HDR follow it. For direct launches, set `LARP_DISPLAY` to `primary` or to a display's device name, such as `\\.\DISPLAY2`.

The game remembers the last display and, on Windows, the position and size of a window you move or resize. A different output aspect ratio keeps the position and fits the new size. On Wine and Proton only the display is remembered. Set `LARP_WINDOW_MEMORY=0` to skip reading and saving placement. An explicit `LARP_DISPLAY` still applies. HDR is selected at startup, so restart after moving to a different HDR or SDR display.

**Smooth frame pacing** keeps frames evenly spaced when the game runs below the frame rate limit. It is on by default and may add a little input delay. Change it under **F10 → Graphics → Smoothness and response** or **Settings → Display → Screen** in the launcher. Direct `vodka.exe` launches also accept `LARP_FRAME_PACING=0`, which overrides `frame_pacing` in `settings.ini`. On Windows, the launcher clears this variable.

Find these settings under **F10 → Display → Overlays**. The launcher also offers the overlay key, size and alerts under **Settings → Display → Overlays**.

- **Performance overlay key** changes the shortcut immediately. Choose **Off** to disable the shortcut while keeping the launch setting independent. The overlay takes priority over other shortcuts on the same key, including the **F11** alert control. **F10** stays reserved for settings. In `settings.ini`, set `panel_key = f12` or `panel_key = off` under `[picture]`. For direct launches, `LARP_PANEL_KEY` overrides this setting.
- **Performance overlay size** scales the panel from 75% to 200% (default 100%). Enable **Performance overlay** in the launcher to see the size control there. The panel shrinks to fit. For direct `vodka.exe` launches, `LARP_PANEL_SCALE` overrides the saved size. In the launcher, use the size selector.
- **Performance overlay position** moves the panel to any corner. The default is top left. Set `LARP_PANEL_POSITION` to `top-left`, `top-right`, `bottom-left` or `bottom-right` to override `panel_position`.
- **Settings menu size** scales F10 from 75% to 115% (default 100%). `LARP_MENU_SCALE` overrides `menu_scale`.
- **Overlay opacity** sets the background of the performance overlay, settings menu and notices from 40% to 100% (default 80%). `LARP_OVERLAY_OPACITY` overrides `overlay_opacity`. Both percentage overrides accept `85`, `85%` or `0.85`. F10 saves these choices in `settings.ini`.
- Open **F10 → Display → Performance alerts** to change the default **Auto** mode. Press **F11** during a warning to dismiss alerts until you restart the game. **Always** shows what limits FPS at the top of the screen. In this mode, **F11** hides or shows the bar. Choose **Off** to stop alerts.

### First-person camera

On game version 1.0.2.1, turn on **First-person view** under **F10 → Display → Camera** or **Settings → Game → Camera** in the launcher. **F7** switches views. **First-person field of view** sets the horizontal angle at 16:9 from 70° to 120°. Zoom and camera effects can change the visible angle. Use **Reset to default** in F10 to restore the original angle.

### HDR

Turn on HDR in Windows, enable **HDR** in **Settings → Display**, then restart the game. Adjust the four sliders there or under **F10 → Display → Brightness and HDR** while playing. Each slider overrides the game’s HDR menu until you reset it to default.

- **Peak brightness** (`hdr_peak_brightness`) sets the brightest highlights. Match your display's peak brightness. Choose 400 to 2000 nits in steps of 100, or 2500, 3000 or 4000. The game defaults to 1000.
- **Black level** (`hdr_black_level`) controls shadow depth. Lower values give deeper blacks.
- **Picture brightness** (`hdr_brightness`) controls overall brightness within the peak limit. Both brightness and black level range from 0 to 100 in steps of 5 and default to 50.
- **HUD brightness** (`hdr_paper_white`) sets the brightness of the HUD, menus and overlays. Choose 80, 100, 120, 150 (default), 180, 203, 250, 300, 400 or 500 nits. Direct `vodka.exe` launches also accept `LARP_HDR_PAPER_WHITE` from 80 to 500. The launcher clears this variable, so use the slider when launching from there.

If the picture starts dim, change **Picture brightness** under **F10 → Display** and change it back. The game normally gets a one-frame black level adjustment shortly after the world appears to refresh its HDR settings. Set `LARP_HDR_REFRESH=0` to disable this startup workaround for troubleshooting.

### Linux launcher

Windows and Linux use the same Tauri launcher. On Linux, install GTK 3 and WebKitGTK 4.1, extract `vodka-linux-x86_64.tar.gz` on a Linux filesystem and run `./vodka-launcher` inside the extracted `vodka` directory. In **System**, choose Proton with umu or an initialized Wine prefix for the Windows runtime, then select **Check setup**. Linux support is experimental. See the [Linux guide](linux/README.md) for dependencies, manual updates and command-line helpers.

### Command line

Open PowerShell in the extracted folder. This example downloads the Direct3D runtime, DLSS, Streamline, MFG-Unlocker (for RTX 20/30/40 DLSS Frame Generation), FidelityFX, and SDL3. Use `-Components D3D12` for the Direct3D runtime alone. The downloader verifies pinned SHA-256 digests and saves upstream license terms beside them.

```powershell
.\scripts\get-runtimes.ps1 -Components D3D12,DLSS,Streamline,MFG,FSR,SDL3
$env:LARP_DLSS_PATH = Join-Path $PWD.Path 'dlss'
$env:LARP_STREAMLINE_DIR = Join-Path $PWD.Path 'streamline'
$env:LARP_MFG_UNLOCKER = Join-Path $PWD.Path 'mfg\MFGUnlocker.dll'
$env:LARP_FSR_PATH = Join-Path $PWD.Path 'fsr'
$env:LARP_RESOLUTION = '1920x1080'
$env:LARP_FRAME_RATE = '60'
.\vodka.exe run 'F:\Games\Xbox Series Title\game_scarlett_master.exe' --execute --console series-s
```

Run `.\vodka.exe config` to see the active data and cache paths. On Windows they default to `%LOCALAPPDATA%\larp\data` and `%LOCALAPPDATA%\larp\cache`. If a `data` or `cache` folder already exists beside `vodka.exe`, as in a portable installation, that folder is used instead, and the launcher picks it up on first run too. Set `LARP_DATA_DIR` and `LARP_CACHE_DIR` to use other locations outside the source checkout.

### DLSS 5 Neural Rendering

Neural Rendering is experimental and off by default. It requires native Windows, an active upscaler and a current NVIDIA driver. Install the model under **System → Runtimes**. GeForce RTX 50 and recognized RTX PRO Blackwell workstation and laptop GPUs require a signed NVIDIA model and confirmation from NGX. GeForce RTX 20/30/40 and recognized RTX A-series and RTX Ada workstation and laptop GPUs prefer the signed model and can use the SHA-256-verified openNR fallback with driver 610.88 or newer. A model number alone, such as RTX 5000, does not identify the architecture.

### Native DLSS Frame Generation on RTX 20/30/40/50 (Built-in MFG-Unlocker)

On NVIDIA RTX GPUs (including RTX 20/30/40 series), the launcher integrates [Universal MFG-Unlocker v1.7.3](https://github.com/dashdogy/MFG-Unlocker) directly alongside NVIDIA Streamline so you get **native DLSS Frame Generation (2×–4×) + NVIDIA Reflex** with much higher visual quality than FSR Frame Generation:

```ini
upscaler = dlss
upscaler_mode = quality
frame_generator = dlss
frame_generation = 2x
reflex = on
```

Game Default (TAAU) uses the game’s own upscaler. At 1920×1080 it renders at 1280×720. Existing `upscaler = off` settings keep this behavior.

`upscaler_mode` takes `native` (DLAA with DLSS), `ultra quality`, `quality`, `balanced`, `performance` or `ultra performance`.

For Series S DLAA, select an output resolution up to 2560×1440, then choose DLSS and Native / DLAA. Auto works if it selects DLSS. Native mode is experimental on Series S and falls back to Quality if the memory checks fail.

With DLSS, FSR or XeSS, Auto selects Quality on Series S and Performance on Series X. Scaled render sizes round to whole 16-pixel tiles to keep reflection buffers aligned: at 1920×1080, Quality renders at 1280×720 and Performance renders at 960×544 on either profile (1920×1088 for Series X Performance at 3840×2160). DLAA uses the exact output resolution. The launcher shows the expected input size beside each mode. Open the performance overlay to see the game’s actual render and output sizes. Use **DLSS SR preset** for Super Resolution or **DLSS RR preset** when Ray Reconstruction is enabled.

**XeSS frame generation** requires **Intel XeSS** from **System → Runtimes**. In **Settings → Graphics**, set **Frame generation** to **2x**, then select **XeSS** under **Frame generation type** on NVIDIA or AMD. Restart the game. You can keep DLSS as your upscaler. This selects Intel’s swap chain and skips MFG Unlocker. It does not load a separate XeSS engine from an external SM86 pack.

FSR is also available for both upscaler and frame generator (`frame_generator = fsr`, `frame_generation = 2x`).

### PC recommendations and save imports

Open **System → Health → PC recommendations** to check the page file, GPU selection, driver, NVIDIA shader cache profile, hardware-accelerated GPU scheduling, game files, controller remappers, overlays, RAM, disk space and VRAM settings. **Apply all recommended** applies eligible fixes together. Page file and GPU scheduling changes require administrator approval and a restart.

To play with saves from LarpCity or another VODKA folder, open **Saves**. **Use this folder** switches to them without copying anything. **Import** copies them, and only while your current folder has no saves.

### Mods

Open **Mods → Folders** in the launcher and select **Open folder**. Copy trusted `.dll` or `.asi` files directly into the `mods` folder beside `vodka.exe`. Return to the launcher to refresh the list. Mods can access your files and run code on your PC.

Use **Mods → New profile** to start with all switches off. Enable the mods you want and their loaders. Luau scripts need both VISE and the `vise-luau.asi` plugin. Select a profile to restore its native mods, VISE loader, plugins and scripts. Changes save automatically. A new file added to an existing mod folder starts in the active profile. Enable it in other profiles as needed. A newly selected folder or newly installed loader keeps its live switches until you save a selection for it. The folders and mod data are shared. Local selections stay in `mod-profiles.json` when an older launcher saves its settings. After an interrupted switch, use **Restore mod profile** before switching again. Deleting a profile returns to **Default** and keeps the files.

Close the game before switching mods on or off. The next launch uses the enabled files. Check **System → Logs** for load errors. The optional extra folder is searched first. Duplicate names can be skipped, and ViceHook manages nearby ASI files.

**Native mods** and **VISE** are separate. Disabling native mods leaves VISE active. If VISE is installed, manage its loader, plugins and scripts in its own section. Luau scripts need `vise-luau.asi`. The launcher leaves conflicting files alone.

For command-line use, `LARP_MODS_DIR` adds a search folder and `LARP_NO_MODS=1` disables native mods. Native loading is based on LarpCity.

### Ultrawide (built-in VI-Ultrawide)

In **Settings → Display**, use **Aspect ratio** to filter **Resolution** by 16:9, 16:10, 21:9, 32:9, 3:2 or 4:3. Choose **Auto** to see all 24 sizes grouped by aspect ratio, with your display's group first. **Benchmark** offers the same sizes. The launcher shows the expected Auto output and flags black bars or downsampling.

An explicit **Resolution** (or `LARP_RESOLUTION`, for example `3440x1440`) takes precedence over `uw-options.ini`. VODKA applies the required aspect and UI fixes automatically using [VI-Ultrawide](https://github.com/outcome/VI-Ultrawide) by **outcome**, built into `vodka.exe` without a separate `dxgi.dll`.

For native display sizing and custom FOV or HUD settings, set **Resolution** to **Auto** and enable **Ultrawide options (uw-options.ini)** (or set `LARP_ULTRAWIDE=1` without an explicit resolution). The first launch with this option enabled creates `ultrawide\uw-options.ini` beside `vodka.exe`. Set `res_x` and `res_y` there to override the detected size, or adjust `fov_scale`, `hud_scale` and `disable_upscaling`. The option is off by default.

On Series X at **3440x1440** or **2560x1080** with default HUD scale, you can try `LARP_UW_MAP=plane` for blocky HDR text or oversized pause-map markers. It draws the interface into a separate buffer at the HUD layout size. Leave `hud_scale` blank. Remove the variable and restart to return to the standard layout.

### Mouse and keyboard

Use **F10 → Controls** for aim sensitivity, driving, **Extra PC keys** and **Button icons**. Open **F10 → Key bindings** to remap an action. Select its key, then press a new key or mouse button. Esc cancels and Delete clears the binding.

Extra PC keys include **H** for headlights, **G** for quick throw or detonation, **X** to switch shoulders, **Ctrl** to dive and the right mouse button to aim from a vehicle without braking. Controls are adapted from `CNF-Mouse-Keyboard`, `Night6767/NativeKeyboardandMouse`, `Darner` and `larpcity/larp` (GPL-3.0-or-later).

Keep your current controller scheme. With the default keyboard bindings, use **Shift** to run, **Space** to jump or use the handbrake, **Ctrl** to crouch or lean, **N** for the horn, and **Enter** to confirm menus. For automatic repeated taps, bind **Shift** to **Auto-sprint** under **F10 → Key bindings** and choose **Tap** under **F10 → Controls → Sprint input**. To mute controller feedback, set **Vibration & Haptics Strength** to **0** in the game's controller settings.

**Partial trigger pressure** — For a minigame that needs a steady trigger, hold **U** for LT or **O** for RT. Each starts at 50%. For a single-trigger prompt, a vehicle interaction, or a minigame that doesn't detect these keys, hold **Alt** as well (the default **RightStickMouse** modifier).

| Hold | Decrease | Increase |
| --- | --- | --- |
| **U** for LT | **7** | **8** |
| **O** for RT | **9** | **0** |

Use the top row of number keys. Release the number to keep that pressure, then release **U** or **O** to let go of the trigger. You can hold both triggers at different levels. For example, to steady engine RPM, hold **Alt + O**, tap **9** or **0** until the gauge is in range, then keep holding **Alt + O**. Existing key assignments take priority. In detected two-trigger minigames, the mouse buttons also raise pressure gradually while held and lower it on release.

**Slow walk** — Walk is unbound by default. Add `Walk = LAlt` to `bindings.ini` and hold **Left Alt** while moving on foot. Set `WalkScale` to a fraction (0.1–1.0) or percentage (10%–100%) of full stick travel. The default is 0.3. Values outside the range are clamped. Vehicles, menus, minigames and the radio keep normal movement. With this example and the default `RightStickMouse = Alt`, use **Right Alt** for mouse stick control and partial triggers.

**Gas ramp** is off by default. To ease into full throttle in cars and boats, choose **Gas ramp** under **F10 → Controls → Driving** or **Keyboard Gas Ramp** in the launcher's **Keybinds** tab. You can also set `GasRiseMs` in `bindings.ini` to the time in milliseconds to reach full throttle (try 700). Set `GasFallMs` to adjust release time (default 250). Both accept 0 to 5000 ms. Zero rise disables the ramp and zero fall releases immediately. The ramp applies only to keyboard gas mapped to an analog trigger.

With **Keyboard vehicle controls** on, pilots use **W/S** for throttle, **Shift/Ctrl** for pitch, **Q/E** for yaw and **G** for landing gear. Throttle follows the forward and back bindings. Choose two non-conflicting pitch keys under **F10 → Key bindings → Aircraft** or **Vehicles and aircraft** in the launcher to keep those keys on throttle. If either direction has no usable key, forward and back control pitch instead.

For a classic PC flight layout, enable **Aircraft bumper yaw** under **F10 → Controls → Aircraft**. Edit the active `bindings.ini`, use **F10 → Key bindings → Aircraft**, or open **Keybinds → Vehicles and aircraft** in the launcher:

```ini
AircraftYawLeft = A
AircraftYawRight = D
AircraftPitchForward = Num8
AircraftPitchBack = Num5
AircraftRollLeft = Num4
AircraftRollRight = Num6
AircraftFire = Space
AircraftGear = G
```

Yaw, pitch and landing gear bindings apply even when **Aircraft bumper yaw** is off. The switch enables separate roll and fire bindings, the tenkeyless option and controller remapping. Save the file to reload valid changes during play. `Num4` means the numeric keypad, while `4` means the top number row; enable Num Lock for the keypad. Throttle continues to follow `MoveUp` / `MoveDown` (W/S by default), so changing those shared bindings also changes movement and ground-vehicle controls.

`AircraftRollLeft`, `AircraftRollRight`, and `AircraftFire` are unbound by default in the launcher. Roll directions accept multiple keys; `AircraftFire` accepts one key. Clear the bindings to keep the original shared roll axis and fire mapping.

Set both roll directions to usable, non-conflicting keys to replace the shared left/right movement axis **only while piloting**. A/D can then supply yaw without also banking. `AircraftFire` sends aircraft weapon fire independently of the yaw keys. On foot, in ground vehicles, as a passenger and in menus, the ordinary bindings remain active. Quick Navigation keeps its menu buttons, and manual right-stick / forced on-foot modes keep their existing behavior.

With **NativeActions** enabled on supported retail build 1.0.2.1, yaw uses dedicated native flight inputs once both directions are connected. Holding the yaw key then no longer sends the virtual X/B buttons shared with phone actions; the explicit cancel binding still works. Until those routes are available, or with native actions disabled, yaw keeps the virtual-pad fallback and can still overlap phone actions.

Leaving the optional roll/fire bindings unassigned preserves the shared roll axis and fire fallback. An incomplete or conflicting roll pair falls back to the shared movement axis. Existing files and the default layout are not rewritten. Keyboard driving must be enabled; some aircraft do not have weapons or retractable landing gear.

Under **Display → Overlays**, select Off, Simple or Full. Cycling the overlay saves the mode for next time. If the file cannot be saved, the shortcut still works for this session. For direct launches, `LARP_PERF_OVERLAY` sets the starting mode and leaves the saved preference alone. You can also choose the settings menu key (F1 to F4 or F10), change the performance overlay key, or turn off the first-person shortcut to free F7. These shortcuts take priority over actions such as the horn or headlights. If the overlay uses F7, move it to another key before using F7 for first person or an action. The controller View + Menu chord also opens settings. If needed, reset `menu_key` to `default` in `settings.ini` to restore F10.

**Other shortcuts** · `F5` temporarily use on-foot controls · `F6` lock or unlock the cursor · `F7` switch views · `F8` cycle vehicle camera auto-center · `[` / `]` adjust aim sensitivity · `Alt+Enter` toggle borderless fullscreen.

`F8` cycles **Camera auto-center** through **Auto**, **Off** and **Original**, and saves the choice to `bindings.ini`. **Auto** waits 1.5 seconds after you move the mouse. **Original** keeps the game's own timing. The launcher calls these **1.5 s** and **Console**, and `bindings.ini` uses `auto` and `on`. If VODKA cannot save `bindings.ini`, the camera keeps its current mode.

**Classic PC flight layout on controllers** — Enable **Aircraft bumper yaw** in **F10 → Controls** or the launcher's **Keybinds → Vehicles and aircraft**. It is off by default. With **Extra PC keys** enabled and both native yaw routes connected on supported build 1.0.2.1, Xbox **LB/RB** or DualSense **L1/R1** turn the nose. Hold **X** or **Square** for the weapon wheel, and release to close it. **A** or **Cross** fires and confirms. **B** or **Circle** keeps its usual cancel action. Drone races keep the default controls. For a keyboard without a number pad, also enable **Aircraft tenkeyless** to use the keyboard look keys for pitch and roll.

### Photo mode export

Use the game's capture action in photo mode to save a full-size SDR PNG. The file is in the `screenshots` folder under Vodka's active data directory. Run `vodka.exe config` to see the directory, or set `LARP_DATA_DIR` to choose it. HDR10 captures are converted to SDR for the PNG.

### Effects

Find these settings under **Settings → Graphics → Effects** in the launcher and **F10 → Graphics → Effects** in game. You can also edit `settings.ini`.

- **Motion blur** (`motion_blur`) blurs camera and object movement.
- **Depth of field** (`depth_of_field` / `LARP_DEPTH_OF_FIELD=0`) keeps everything in focus when off.
- **Colour filter** (`color_filter` in `[picture]`) reduces the yellow cast in the rendered picture. **F10 → Graphics → Effects** and the launcher offer 0% (default, unchanged), 25%, 50%, 75% and 100% (strongest correction). `LARP_COLOR_FILTER=0..100` overrides the saved choice. Changes take effect live without rebuilding game shaders. The filter also affects UI drawn into the scene. Separately drawn UI stays unchanged.
- **Vignette** (`vignette` / `LARP_VIGNETTE=0`) darkens the corners. Turning it off rebuilds about 13 shaders at the next launch.
- **Aim and speed vignette** (`aim_vignette` / `LARP_AIM_VIGNETTE=0`) darkens the corners and changes exposure while aiming or driving fast. Requires version 1.0.2.1.
- **Dark screen edges** (`dark_edges` / `LARP_DARK_EDGES=0`) darkens the borders. Turn it back on if you see blocky edges.
- **Heat haze** (`heat_haze` / `LARP_HEAT_HAZE=0`) adds a shimmer above hot surfaces. Turning it off leaves the sky and atmosphere intact.

The five effects below **Motion blur** are experimental and default to **On**.

## Offline shader prewarming

To pre-translate shaders into the active `LARP_CACHE_DIR\shaders` cache before launching (also integrated into the GUI launcher):

```powershell
.\vodka.exe prepare-shaders 'F:\Games\Xbox Series Title' --pipelines
```

Choose **Settings → Advanced → Shader preparation**. **Full** is the launcher default. **Balanced** prepares compute shaders and graphics shaders used in previous draws. **Fast** translates shaders without preparing pipelines. On the command line, use `--prepare-mode full`, `--prepare-mode balanced` or `--prepare-mode fast`. The CLI defaults to Fast. The existing `--pipelines` flag selects Full and cannot be combined with `--prepare-mode`.

## Diagnosing long frames

If the launcher closes before you select **Play**, reopen it and choose **System → Logs → Open Logs Folder**. `launcher-startup.log.1` contains the preceding launch and `launcher-startup.log` covers the current one. They record the version, launch mode, start time and window and settings milestones. A missing `Exit` means the launcher did not record its exit. It cannot tell you why the process stopped. These local files are separate from Copy diagnostics.

For a repeatable GPU crash, enable **Settings → Advanced → GPU crash diagnostics** before launching again. This adds diagnostic overhead. Turn it off after collecting the log. After a graphics failure the launcher records lighter details by itself (`LARP_D3D12_DRED=hw`) until three runs have ended cleanly; **Crash details after a graphics failure** in the same place turns that off. Command-line users can set `LARP_D3D12_DRED=hw` for hardware breadcrumbs on supported devices. A value you set yourself always wins over both launcher settings.

Keep the shader cache when updating. Upgrading to v0.7.7 requires one shader rebuild. Future updates can reuse unchanged translations when your GPU profile and settings match the verified shader table. The first launch can take longer while VODKA refreshes the pipeline manifest. It loads previously used pipelines and shadow casters while there is enough free RAM and Windows commit space.

The log reports frame intervals of 65 ms or more after startup. Search for `hitch: frame interval` and `DLSS frame generation: paused`. Times are in milliseconds. The preparation, wait and presentation counters can overlap, so adding them can overstate the delay.

Each hitch report shows the time and volume of data copied from the game's memory during preparation (`copies_ms`, `copies_mb`). `copyback_ms` measures time spent comparing and copying results back, and `copyback_mb` counts the data that changed. Both pairs measure activity between consecutive presents. Worker activity can cross frame boundaries, so compare several reports from the same view before attributing a slowdown to copying or streaming.

`dlssfg_ms` measures the frame thread's call into the frame generation path. `fg_lock_ms` measures waits for presenter state, `fg_submit_ms` measures elapsed time submitting VODKA's frame generation lists and signalling their fence, and `fg_present_ms` includes both the wait for the built-in presenter's present lock and the swap chain call. The pacer can submit and present on another thread, so these times can overlap or exceed `dlssfg_ms`. Submission can also overlap `residency_ms`. The three `fg_*` fields stay zero with XeSS frame generation. None of these timings measures GPU execution or scanout. The normal presentation path still reports `present_ms`.

Optional environment variables for troubleshooting are listed below. Restart the game after changing one.

| Variable | Effect |
| --- | --- |
| `LARP_HITCH_MS=100` | Log frames of 100 ms or longer. Set to `0` to disable these reports. |
| `LARP_LOG_HITCH_DETAIL=1` | Add a `submission detail for long frame` line to each hitch report. The three parts of `prep_ms` cover initial uploads and write tracking (`prep_setup_ms`), list refreshes and snapshots (`prep_refresh_ms`), then remaining uploads and finalization (`prep_send_ms`). The `send_*_ms` values split `prep_send_ms` into tile mappings (`tiles`), streamed mips (`mips`), texture uploads and views (`textures`), locked buffer objects (`objects`), geometry (`pieces`), buffer uploads (`buffers`), copy queue submission (`copy_queue`), GPU-side copies (`card`) and the upload signal with command list closes (`close`). `submit_lock_ms` measures acquiring the submission lock. `async_submit_ms` covers CPU work after preparation through the asynchronous queue call. `sync_submit_ms` and `relay_wait_ms` separate synchronous CPU time from relay waits. The top relay reason ranks accumulated time. Work can overlap and cross frame boundaries. |
| `LARP_DSTORAGE_SHIELD=0` | Turn off the temporary priority boost for urgent storage reads. |
| `LARP_DSTORAGE_BARRIER_PRIO=0` | Turn off FIFO realtime texture-ring draining and immediate polled synchronous packfile reads. |
| `LARP_SNAPSHOT_SCATTER=0` | Copy shader data snapshots one at a time instead of filling a batch with a GPU shader. |
| `LARP_SNAPSHOT_WIPE=0` | When snapshots are copied individually, clear the padding for each one separately. This has no effect on batches filled by a GPU shader. |
| `LARP_RESET_TARGET_VIEWS=0` | Skip cleanup of unused standalone render target views after a reset. This can keep more video memory in use. |
| `LARP_PLACE_VALUES=0` | Disable an optimization that lets some Radeon compute shaders reuse calculations across branches. Changing this setting can make VODKA prepare shaders and pipelines again. |
| `LARP_HELPER_AT_ENTRY` | Set to `0` to disable the early helper-lane check used by five pixel shaders on native RDNA 3 drivers. Changing this setting can make VODKA prepare shaders and pipelines again. |
| `LARP_SCRIPT_GUARD=0` | Disable recovery from two known script crashes on game version 1.0.2.1. Use this only to reproduce a crash. |
| `LARP_RR_SPECULAR_MOTION=0` | Stop generating motion vectors for reflections when DLSS Ray Reconstruction is active. |
| `LARP_STREAM_SPEED_RULE` | Experimental. At driving speed, `title` (default) keeps the game's limit on texture upgrades, `soft` relaxes it when memory and the loading queue have room, and `off` removes it. |
| `LARP_STREAM_SCORE=1` | Log how long texture updates take and how long detail is held back. Search for `stream score`. |
| `LARP_RR_CHECK=1` | Log missing or delayed inputs to DLSS Ray Reconstruction and whether reflection motion vectors are in use. Search for `RR check`. |
| `LARP_MESH_DRAIN` | To diagnose GPU hangs, set this to a comma-separated list of 16-digit hexadecimal mesh shader hashes or `all`. This adds waits before selected mesh draws and can slow the game. |
| `LARP_HOST_RAM_FLOOR_MB=768` | Skip new optional GPU copies when free system memory drops below 768 MiB. Off by default. Host copies may take more memory and run slower. |
| `LARP_THIN_PRIORITY=normal` | Restore the previous translator thread priority and Windows power policy. |
| `LARP_THIN_PRIORITY=normal-unthrottled` | Keep translator threads at normal priority while requesting the same Windows power policy as the default demand mode. Use this to test priority inheritance separately from power throttling. |
| `LARP_REFLEX_CPU_SLEEP=always` | Let Reflex delay every game tick when it runs directly through the NVIDIA driver. By default (`auto`), VODKA skips that delay and pauses the driver's low latency mode while the processor limits the frame rate and the driver reports idle GPU time, and restores both when the GPU becomes the limit or the driver gives no report. `never` also skips it when the GPU is the limit. Frame generation keeps the delay in every mode. Has no effect when Reflex runs through Streamline. See [which Reflex setting applies](#which-reflex-setting-applies). |
| `LARP_BG_ECORES=0` | Disable background efficiency-core placement on hybrid CPUs. |
| `LARP_ADAPTIVE_MIP_LIMITS=1` | Experimental. Allow up to four times as many texture requests per frame after two slow frames. Keeps the game's page budget and returns to normal under RAM or VRAM pressure. Off by default. |
| `LARP_IN_WORLD_PIPELINE_WORKERS=2` | Limit pipeline workers after startup to two, capped by the startup worker count. |
| `LARP_D3D12_BG_MODE=no-work` | For NVIDIA crash #1176 on Windows with Developer Mode already enabled, set this before starting the launcher. After startup pipelines drain, look for `D3D12 background processing mode applied` in the log. This stops new D3D12 background shader recompiles and may reduce performance. Remove the variable and restart the launcher to undo it. |
| `LARP_LAZY_PIPELINES=1` | Skip replay of the full pipeline list. Compute, bake, cull and previously used graphics pipelines still load at startup. Leave Lazy Pipeline Compilation off for the smoothest first visit to a scene. |
| `LARP_PIPELINE_BANNER=startup` | Show compilation progress only during startup. The launcher's hide option still takes precedence. |
| `LARP_KEEP_GRAPHICS_PIPELINES=base` | Keep extra base pipelines in RAM. `all` adds quad variants. Both can increase startup time and memory use. Extra retention stops below 4 GiB of physical or commit headroom. Leave unset for selective preloading. |
| `LARP_RR_HOLD_FRAMES=0` | Do not repeat the last Ray Reconstruction picture when a frame misses its inputs. The number is the most upscaling passes in a row that may repeat it, `0` to `60` (default `8`). Whatever the number, a picture is never repeated later than two shown frames after it was made. |
| `LARP_RR_IN_ORDER=0` | With raw reflections: record Ray Reconstruction where the game asks for it instead of behind the frame's reflections. For troubleshooting only. |
| `LARP_RR_PREWARM_SR=0` | Skip early creation of the fallback upscaler on high-memory GPUs. |
| `LARP_RR_RAW=1` | Raw reflections: the game traces reflections at the full render size and hands them on unfiltered, and DLSS Ray Reconstruction cleans them. Sharper, fuller reflections, most of all on water and glass, at the cost of some FPS and VRAM. Off by default. Needs an RTX card, DLSS and Ray Reconstruction turned on at the start (`LARP_RR=1` or the setting); both stay on while raw reflections run. If a raw pass keeps failing, the game goes back to its own filters for the rest of the run, and DLSS and Ray Reconstruction can be changed again. It keeps tracing at the full render size until you quit, so most of the FPS cost stays until then. Some pipelines are prepared at the next start after a change. Same as **Raw reflections** in F10 and the launcher. While set, the variable wins, but the Windows launcher clears it. |
| `LARP_LEAN_SHADERS=<hash>,<hash>` | Run pipelines with the listed shader hashes without promoted bindings or shader replacements, on any GPU. No Prepare Shaders run is needed. Use it to find the shaders behind an artifact that `LARP_PROMOTE_BINDINGS=0` removes; see [Visual regression checks](docs/visual-regression.md#narrowing-down-promoted-binding-artifacts). |
| `LARP_ANISO_16=0` | Use the game's own anisotropic filtering instead of 16x, which is on by default. Some pipelines are prepared again at the next start after a change. Same as **16x anisotropic filtering** in F10 and the launcher. While set, the variable wins, but the Windows launcher clears it. |
| `LARP_FULL_REFLECTIONS=1` | Trace reflections at full detail at every quality level, as the game's own Ultra level does. Off by default. Costs some FPS. Does not rebuild shaders. Same as **Full-detail reflections** in F10 and the launcher. While set, the variable wins, but the Windows launcher clears it. |
| `LARP_SECONDARY_MIP_BIAS=soft` | Softer textures with upscaling, for less shimmer on fine patterns such as metal grating and fabric. The default, `sharp`, uses the sharpness the game sets for its upscaler. `off` ignores it, which looks blurrier. Does not rebuild shaders. Same as **Texture sharpness** in F10 and the launcher. While set, the variable wins, but the Windows launcher clears it. |
| `LARP_DLSS_KEEP_SR=1` | Keep Super Resolution resident alongside Ray Reconstruction on all GPUs. By default, idle Super Resolution is released after 3 s of clean Ray Reconstruction to avoid duplicate VRAM use, with a bounded 60 s to 10 min hold backoff if the game alternates rapidly (shortened under severe VRAM pressure). Set `=0` to always release on any GPU. |

### Which Reflex setting applies

Before each game tick, the first rule that matches decides whether Reflex may delay it. Frame markers continue whenever Reflex is on.

1. **Reflex is off:** there is no delay and there are no markers. DLSS Frame Generation turns Reflex on when it is set to off. XeSS Frame Generation pauses Reflex unless `LARP_REFLEX_WITH_XEFG=1` is set.
2. **Reflex runs through Streamline:** the log shows `Reflex: through Streamline`. `LARP_REFLEX_CPU_SLEEP` has no effect.
   1. `LARP_SL_REFLEX_SLEEP=1` always allows the delay and `LARP_SL_REFLEX_SLEEP=0` always skips it.
   2. The Streamline limiter is off by default. Set `LARP_SL_REFLEX_LIMIT=1` or `base` to keep the delay at the game's base frame interval, even with the Present gate enabled. Use `output` for the output interval with DLSS Frame Generation, or specify a fixed interval in microseconds (`1000` to `200000`).
   3. The delay is skipped while DLSS Frame Generation runs with MFG Unlocker or DLSS INT8. It stays on in all other cases, including native DLSS Frame Generation.
3. **Reflex runs directly through the NVIDIA driver:** frame generation that is requested or running keeps the delay, whatever `LARP_REFLEX_CPU_SLEEP` says. Otherwise `always`, `never` or `auto` decides. `LARP_SL_REFLEX_SLEEP` and `LARP_SL_REFLEX_LIMIT` have no effect.

By default, capped direct presents split the wait between the game's blocking flip and the final call to Present. Set `LARP_PRESENT_GATE=0` to keep the whole wait at the flip. This setting is independent of the Streamline limiter.

Scheduling, pipeline retention and long-frame diagnostics incorporate work from [recompdev/Tequila v0.1.0](https://github.com/recompdev/tequila/tree/b1bafc74a939a183e36f98b175cb277c15a50b1f) under the GNU GPL.

## Build from source

Install Rust via rustup, Visual Studio Build Tools with the C++ x64 workload and Windows SDK, and an x64 DirectX Shader Compiler. This checkout specifies its Rust toolchain in `rust-toolchain.toml`. Set `DXC` to select a specific compiler. The launcher also needs Node.js 24, pnpm 11 and WebView2. Install NSIS for the Windows installer.

Run checks from the repository root in PowerShell. The launcher check installs the locked dependencies and builds the web UI before compiling the Tauri tests. These checks do not require game files.

```powershell
.\scripts\check.ps1                   # Runtime and launcher
.\scripts\check.ps1 -Scope Runtime    # Runtime only
.\scripts\check.ps1 -Scope Launcher   # Launcher only
.\scripts\tests\build-release.ps1     # Temporary packaging fixtures
```

Keep `shader-replace` beside `vodka.exe` when moving a build. If you use a custom Cargo target directory, build with that directory selected to stage the matching shaders. You can also point `LARP_SHADER_REPLACE` to an existing compiled shader folder.

Keep Cargo build outputs separate for each checkout. Sharing a target directory between checkouts can reuse stale binaries. Cargo's registry cache can still be shared. Replacement shaders compile with up to four DXC workers. Use `cargo build -j 1` to compile them serially.

To package a clean checkout, run the release script. For a local test build with uncommitted changes, pass `-AllowDirty`.

```powershell
.\scripts\build-release.ps1
```

The script builds `vodka.exe` with `-C target-cpu=x86-64-v3` and bundles it with `vodka-launcher.exe` and the replacement shaders. It writes the portable folder, ZIP, installer and checksums under `dist\`. Use `-SkipInstaller` for a portable build. This also removes any previous installer from `dist\`. Use `-TargetDir` for a dedicated Cargo output directory or `-SkipBuild` to repackage an existing compatible release build. Extract the resulting ZIP outside the checkout and follow the quick start.

## License and credits

[Contributor directory](CONTRIBUTORS.md) · [Community credits](CONTRIBUTORS.md#community-credits) · [Big Screen Mode credits](CONTRIBUTORS.md#big-screen-mode)

VODKA is licensed under **GPL-3.0-or-later**. Third-party source retains its upstream notices. Publish each binary release alongside equivalent access to the complete corresponding source for that exact build at no additional charge, including its build scripts, shader sources, and launcher sources when applicable. See [LICENSE](LICENSE) and [GPLv3 section 6](https://www.gnu.org/licenses/gpl-3.0.html#section6).

- **VIctory**, by Marvisak and contributors, provides the original Xbox Series compatibility layer. [VIctory](https://github.com/Marvisak/VIctory).
- **XCL**, by ivall and contributors, served as a reference for title behavior. The resulting fixes were written in VIctory's code. [XCL](https://github.com/ivall/xcl).
- **[@frizzynero](https://github.com/nerofrizzy)** (GitHub nerofrizzy) contributed the ideas and implementation behind the shader cache write fallback and opt-in sun-shadow tile packing adapted from [Whiskey v0.1.1](https://github.com/nerofrizzy/Whiskey/releases/tag/v0.1.1).
- **oVolkra** corrected the layout of 3D texture mip levels across depth blocks in VODKA and [LarpCity](https://github.com/larpcity/larp/pull/4123).
- **wh0am-i** contributed the design for retaining warm pipeline lists across configurations.
- **borxR** contributed save read size checks.
- **YCX81** contributed launcher diagnostics for fatal missing imports.
- **CreativeNa** reported a compiler compatibility problem in two replacement shaders.
- **[VGLALALA](https://github.com/VGLALALA/vodka-rdna/pull/63)** identified five pixel shaders for the optional Radeon discard workaround.
- **[joshdude/PengVIn](https://git.gtahub.st/joshdude/PengVIn)** (GPL-3.0-or-later) provided the basis for Linux PCIe and Resizable BAR diagnostics, log search that ignores ANSI escape sequences, and the sharded texture layout cache.
- **[larp-more-better](https://github.com/larp-more-better/larp-more-better)** (GPL-3.0-or-later): **EmanuelErnesto** provided single-pass mip-0 detiling and direct plain-file DirectStorage reads (larp-more-better PR #219). VODKA also adapted v0.6.3's small-buffer packing, streaming category floors and graphics presets (the latter also from recompdev/tequila v0.3.0, `49973e7`). Later ports include resource cleanup, frame timing and descriptor waits from v0.8.0.
- **[larpalpatin/LarpCeption](https://github.com/larpalpatin/LarpCeption)** v2 (REA's `super4-gpu-only`, `35bfab6`, GPL-3.0-or-later) originated dynamic LPT scheduling with ready-phase hoisting, the lighting splits and the phase 11 scene/water/SSR split. VODKA adapted this work via **[cuddlyblanket/larp-frontier](https://git.gtahub.st/cuddlyblanket/larp-frontier)** and larp-more-better. See [Frontier's credits](https://git.gtahub.st/cuddlyblanket/larp-frontier/src/commit/2d1a38811dfb9806b04db75a51a4eaf5ba389fcc/CREDITS.md).
- **[mythical](https://git.gtahub.st/cuddlyblanket/larp-frontier/commit/96e6ddc141e05df91d8282e8d45e2327834d3d66)** wrote the screen-space reflection ray pre-pass and idle LDS read rules in larpcity/larp #4059 (GPL-3.0-or-later). VODKA adapted the rules in `whole.rs` and `idle_lds_reads.rs` via Frontier, SousaTrashBin/larp (`959b4f0`) and [VGLALALA/vodka-rdna #39](https://github.com/VGLALALA/vodka-rdna/pull/39).
- **[MrEikka/jaxe](https://git.gtahub.st/MrEikka/jaxe)** provided the XeSS frame generation port's source (`crates/jaxe-gpu/src/xefg.rs`, GPL-3.0), cube range checks via ByBogdy and half-float rounding and tests (`735b23a27d`, ported by @notgoodatstocks in #4879).
- **[ka1qux/Clancy](https://github.com/ka1qux/clancy-larp)** provided the translation manifest framework, per-profile output digests and script frame layout. **LinkoArts** contributed the entity search recovery used by the script guard.
- **megafist-dragon** contributed local shadow rules via recompdev/tequila. [Frontier credits affluentlizard](https://git.gtahub.st/cuddlyblanket/larp-frontier/commit/d46b4937e5addbca2390cfe41917d8e7376a2a9c) for its related plain-visibility shadow atlas fix. VODKA packs visibility and class together and uses the filter normalization from Zedjones.
- **[iws322112](https://github.com/larpcity/larp/pull/183)** contributed the facial animation shader adapted via lucasreis1 and vodka-rdna #51.
- **[geektechniquestudios](https://github.com/larpcity/larp/pull/2998)** developed the fog tile bounds fix, ported to VODKA by **rinsrevenge**.
- **Darner**, by TrustNo1 and contributors, provided mouse and keyboard bindings, 1:1 mouse look, map and menu hooks, and post-processing shader/hook strips (`depth_of_field`, `vignette`, `aim_vignette`, `dark_edges`, originally by way of VIda and ZiZc3's VI-Patch) ported from `v2026.12.04.01`. Darner also provided the benchmark baseline. [Darner](https://git.gtahub.st/TrustNo1/Darner).
- **larp (CNF build)** and its contributors provided the direct source base for this fork. Upstream author [roystonfernz21](https://github.com/roystonfernz21).
- **Community Enhanced larp** (`gamingwithhomie/larp`) and its contributors provided several ported correctness, stability, performance, and screen-effect toggles (save recovery, indirect-record validation, BC7 dictionary decoding, GPU buffer sync/readback, `Wait32BitValueX` mask, Chapter 1 hang fix, upload deduplication, VRAM/RT/query optimizations, and PR #591 screen-effect wiring). [gamingwithhomie/larp](https://github.com/gamingwithhomie/larp).
- **VI-Ultrawide**, by outcome, provides ultrawide and any-resolution support with a scaled HUD (v0.1.9, built in as `crates/larp-ultrawide`). [outcome/VI-Ultrawide](https://github.com/outcome/VI-Ultrawide).
- **Universal MFG-Unlocker** (`dashdogy/MFG-Unlocker`), downloaded on demand with pinned SHA-256 verification by the launcher and `scripts/get-runtimes.ps1`, unlocks native Streamline DLSS Frame Generation on RTX 20/30/40 GPUs. [dashdogy/MFG-Unlocker](https://github.com/dashdogy/MFG-Unlocker).
- **OceanDrive**, by SpaYco and contributors (GPL-3.0), provided async depth-tested geometry / depth-only / shadow / quad-mask PSO compilation, slow PSO stall diagnostics, Series S native TAAU upscaler fallback, and automatic NVIDIA shader-heap profile setup. [OceanDrive](https://oceanport.site/SpaYco/OceanDrive).
- **Upstream `larpcity/larp`** contributors (GPL-3.0-or-later) provided dozens of ported CPU/GPU/DXR/shader/correctness improvements integrated across `v0.3.0`–`v0.4.0` (including `#930`, `#1017`, `#1092`, `#1127`, `#1140`, `#1400`, `#1403`, `#1418`, `#1432`, `#1436`, `#1437`, `#1444`, `#1447`, `#1459`, `#1465`, `#1477`, `#1526`, `#1549`, `#1585`, `#1640`, `#1679`, `#1684`, `#1700`, `#1712`, `#1713`, `#1716`, `#1717`, `#1719`, `#1735`, `#1755`, `#1769`, `#1774`, `#1818`, `#1820`, `#1837`, `#1860`, `#1864`, `#1874`, `#1965`, `#2458`, `#3096`, `#3121`, `#3145`, `#3251`, `#3531`). [larpcity/larp](https://github.com/larpcity/larp).
- **GIMZZY** (`GimzzyLarpSrcV3.0.0`, GPL-3.0-or-later) provided the audio crackling fix suite (MMCSS `"Pro Audio"` + `THREAD_PRIORITY_TIME_CRITICAL`, x86_64 MXCSR FTZ+DAZ denormal flushing, 60 ms XMA decoded-ahead lead buffer, pooled XMA/Opus buffers, non-blocking refill, 50 ms dry-hold), RAM/VRAM leak & settle-hitch cures (`drivercache` NVIDIA DXCache working-set trimmer, `sweepfree`, `cardwait`, placed-view shape ring & descriptor normalization), GPU overlap/RT improvements (`sendprep`, `placeline`, `LARP_RT_FAST_TRACE`), and `larp-shader` passes (`meshexact`, `interphigh`, `f16native`).
- **[Chris346logo/dualsense-ps5-parity](https://github.com/Chris346logo/dualsense-ps5-parity)** 1.3 (GPL-3.0-or-later) provided the DualSense haptics, controller speaker, engine haptics, rumble and trigger work.
- **twinsticks** integrated and extended it for VODKA: Bluetooth haptics, touchpad, light bar, button remapping, prompts that follow the device in use and the low-memory reservation.
- **lobomfz** documented the light bar's effect target and the haptics mix group (VIctory-xmem #273). **vingt-2/dualsense-companion** (MIT), **egormanga/SAxense** and **Nielk1's TriggerEffectGenerator** informed the Bluetooth audio and trigger formats.
- **DropItLikeItsHot** (DILIH, `RicerBoy/DropItLikeItsHot`, GPL-3.0-or-later) provided `LARP_FILLED_LEVELS` (`#764`) and `DILIH_CULL_FIRST` (`cullwatch`), ported as `cullfirst` (`LARP_CULL_FIRST`) to wait for depth-pyramid and culling pipelines.
- **MiniXS** (`Androtim/MiniXS`, GPL-3.0-or-later) and **Boxon** (`CaullenOmdahl/Boxon`, GPL-3.0-or-later) provided the `descriptor::remake` / `with_host_or_pending` fixes (`#469`/`#471`) and 64-way address-striped `watch.rs` + 4 KiB dirty tracking + 2 MiB `cold_skip` + hybrid `frame.rs` spin-sleep + dynamic MMCSS `"Games"` worker boost (`MiniXS #482`).
