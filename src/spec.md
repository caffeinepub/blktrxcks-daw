# Specification

## Summary
**Goal:** Upgrade the authenticated DAW workspace into a Logic/GarageBand-style multi-panel layout and add full MIDI clip editing/recording/playback plus global and per-track I/O routing controls.

**Planned changes:**
- Restructure the Workspace UI into a 3-panel DAW layout: left track list, main stacked arrangement timeline aligned/sync-scrolled with the track list, and a bottom panel that switches between Piano Roll, Mixer, and Editors while transport stays accessible.
- Add a frontend track data model and UI wiring to create, rename, select, and reorder tracks, including track type (audio/midi/instrument) and routing settings.
- Implement global audio input/output device selectors (with clear fallback messaging when output device switching isn’t supported by the browser).
- Add per-track input/output routing overrides that default to global settings, with UI indicators and graceful disabling/explanations where per-track output routing isn’t possible.
- Implement MIDI clip regions on the arrangement timeline for MIDI/instrument tracks: create, select, move, resize, and delete; selecting a clip focuses the Piano Roll.
- Build a full Piano Roll editor for the selected MIDI clip supporting note draw/select/move/resize/delete, velocity editing, and quantize on a tempo-aligned grid.
- Add MIDI input recording into the active MIDI clip using Web MIDI, including track arming, device selection (global and optional per-track), and graceful handling when Web MIDI is unavailable.
- Implement MIDI playback of clips in time with transport using an in-browser sound source (basic synth acceptable).

**User-visible outcome:** Users can work in a DAW-style workspace with a track list, aligned arrangement lanes, and a bottom editor; create/manage tracks; choose global and per-track I/O routing; create and edit MIDI clips in a full piano roll; record MIDI into clips; and hear MIDI playback during transport.
