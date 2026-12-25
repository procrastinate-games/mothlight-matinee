# Tech stack
## Engine / runtime
Phaser 3, TypeScript and Canvas in a static HTML entry. Native HTML controls overlay the stage.
## Libraries / frameworks
Bundled fonts and soundtrack. Web Audio for effects. No runtime network.
## Tooling
Node 22.18+ and npm. Vite builds relative to the embed. Node tests plus Playwright Core on Chrome.
## Project layout
src/core owns data, reset, score and events. Scenes own time and stage lifecycle. Entities draw locally. Systems handle controls and presentation. Audio listens for events.
## Conventions
Keep stable numeric motif IDs, localized text separate, EventBus between systems, safe namespaced storage. Test inputs through the built page.
## Out-of-scope dependencies
No backend, SDK or tracking.
