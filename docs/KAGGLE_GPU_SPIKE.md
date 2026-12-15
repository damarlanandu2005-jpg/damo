# Kaggle GPU feasibility spike (branch `kaggle-spike`, from `shared-tools` d5ce89b)

Question: can the shared renderer (three.js in headless Chrome) use a Kaggle GPU, and is it faster than the GitHub runner?
**Answer: not as it stands. Chrome stays on software rendering on the Kaggle GPU image, and the frames are slower than on GitHub.**

## Runs (workflow `kaggle-spike`, run 49475296682; weaver3d, 24 frames spread over the film, full size 1080x1920)

| | GitHub runner | Kaggle GPU session (2x Tesla T4) | Kaggle CPU session |
|---|---|---|---|
| machine | 4 vCPU AMD EPYC 7763 | 4 vCPU Xeon 2.0 GHz, 31 GB | 4 vCPU Xeon 2.2 GHz, 31 GB |
| queue time | about 0 | 23 s | 23 s |
| setup (clone, node, npm, Chrome + libs) | 8 s (+ npm/Chrome in the job) | 45 s | 57 s |
| page load | 30.7 s | 39.1 s | 42.0 s |
| render, 24 frames | 168.4 s = **7.0 s/frame** | 210.3 s = **8.8 s/frame** | 228.1 s = **9.5 s/frame** |
| GPU utilisation (nvidia-smi, 1 s samples) | n/a | **0 % average, 0 % max** | n/a |
| wall time of the whole job | 207 s | 330 s | 371 s |
| GPU quota used | none | about 5.5 min of the weekly GPU allowance (wall time; not read from the account) | none |

Frames: all 48 Kaggle frames are **byte-identical** to the GitHub frames (same Chrome 158, same SwiftShader).

## Why there is no GPU rendering

WebGL renderer string reported by Chrome on the GPU session, for four launch variants:

| flags | WebGL renderer |
|---|---|
| current (`--use-angle=swiftshader`) | SwiftShader (software) |
| `--use-angle=gl-egl` | Mesa llvmpipe (software) |
| `--use-angle=vulkan` | SwiftShader (fell back) |
| `--use-angle=gl` | SwiftShader (fell back) |

Image check (run 3): `NVIDIA_DRIVER_CAPABILITIES=compute,utility` (no graphics), no `/dev/dri`, no NVIDIA Vulkan ICD (`/etc/vulkan/icd.d` empty), the only registered EGL vendor is Mesa. `libEGL_nvidia.so` and `libnvidia-glcore.so` do sit in `/usr/local/nvidia/lib64` but are not registered, and the driver is exposed for CUDA only.
Even a working GPU would not speed up everything: characters are 2D canvas drawings and every frame is JPEG-encoded on the CPU.

## Limits that matter (Kaggle, from the runs and Kaggle's published rules; not verified on the account beyond what ran)

- Two GPU sessions at once and a weekly GPU allowance, against 20 parallel free GitHub jobs. Public-repo GitHub Actions minutes cost nothing.
- Notebook internet must be on (it was) for clone and npm.
- A kernel can be pushed and its output fetched with the existing `KAGGLE_USERNAME`/`KAGGLE_KEY` secrets; nothing secret appeared in logs (usernames were masked in the workflow output).

## Conclusion and recommendation

The stop rule set before the test was "Chrome still on SwiftShader on the GPU session, or less than 3x faster". It stopped at the first check. Do not migrate the renderer to Kaggle.
Optional, low odds: one more attempt to register NVIDIA's EGL library by hand (custom EGL vendor file and `LD_LIBRARY_PATH`). Even if it worked, the 2D-canvas and JPEG parts stay on the CPU, so the gain is unproven. I'd skip it.
What is still worth building, on GitHub: a per-chunk manifest (project, commit, frame range, config hash, status, runtime) and re-running only missing chunks. GitHub can already re-run failed jobs; the manifest adds idempotent resume and no duplicate or partial video.
Kaggle remains the right place for storage (videos, voice, old renders), which is already tested.
