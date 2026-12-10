# Realism

A prototype is often idealized. The video should show the product on its real platform, as that platform looks **today**.

## Do
When you film a working prototype as it is, the prototype wins: don't redraw its platform. If it looks older than the platform today, write the differences in `STYLE.md` as a question for the owner.

- Find the current OS or browser version and its design guidelines before building the world around the product:
  - macOS and iOS: Apple Human Interface Guidelines
  - Android: Material Design
  - Windows: Fluent
  - Web: the product's own site in a current browser, with real browser chrome or none
- Look at real screenshots of the current version, not your memory of it. Window corners, title bars, menu bars and materials change between OS versions.
- Write the platform facts you used, with links, into `STYLE.md` under "Platform".

## Common traps
- **See-through content.** Glass and blur belong to controls and navigation (menus, popovers, toolbars), not to content windows. A prototype with translucent windows should be shown with opaque ones.
- **Inactive windows.** Only one window is focused. Others have muted controls and lighter shadows.
- **Dimming by opacity.** Fading a window's opacity makes it see-through. Dim with a dark layer above it instead.
- **Fake data.** Use believable content in the product's own domain: real-looking file names, numbers and names. No lorem ipsum.
- **Copyrighted assets.** System wallpapers, fonts and icons belong to the platform owner. Use them in a private render if your license allows; don't commit them to a public repo.
