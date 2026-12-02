# Motion Graphics & Animation Blueprint Template

Use this template to specify kinetic typography, UI transitions, Remotion timelines, or NLE motion packages unambiguously.

---

## 1. Target & Technical Constraints
- **Target Medium:** Web (CSS/WAAPI/React) | Remotion | Lottie | ProRes Alpha Stem
- **Canvas & Frame Rate:** (e.g., `1080x1920 @ 30 fps` or responsive viewport `60 fps`)
- **Safe Zones & Reduced Motion Strategy:**

## 2. Motion Physics & Token Sheet

| Motion Token | Properties Animated | Duration / Frames | Easing / Spring Spec | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `motion-enter` | `transform, opacity` | `280ms` (`9f`) | `cubic-bezier(0.22, 1, 0.36, 1)` | Primary reveal |
| `motion-exit` | `opacity, transform` | `160ms` (`5f`) | `cubic-bezier(0.4, 0, 1, 1)` | Clean dismissal |

## 3. Keyframe / Cue Choreography Table

| Cue | Start (`ms` / Frame) | End (`ms` / Frame) | Element / Layer | Keyframe Delta & Stagger | Hold / Exit Behavior |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `C1` | `0f` | `11f` | Container | `translateY(16px -> 0)`, `opacity(0 -> 1)` | Static hold `54f` |

## 4. Verification Status
- **Verified in Code / Spec:** Property compositing, deterministic frame math, reduced-motion fallback
- **Requires Visual / Hardware Check:** Live 60fps browser DevTools Performance trace, mobile GPU thermal check, NLE alpha composite check
