## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Component Architecture (Atomic Design)

Always structure UI components under `src/components/` following Atomic Design:
- **`src/components/atoms/`**: Indivisible UI elements (buttons, badges, icons, inputs, typography).
- **`src/components/molecules/`**: Combinations of atoms for a simple purpose (player pill, score display, match date badge).
- **`src/components/organisms/`**: Complex sections and widgets combining molecules/atoms (attendance card, match card, squad grid).

See the full guide in `.agents/skills/atomic-design/SKILL.md`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
