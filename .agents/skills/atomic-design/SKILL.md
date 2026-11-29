---
name: atomic-design
description: >-
  Use this skill whenever creating, refactoring, or organizing UI components in
  this project. Enforces Atomic Design principles (atoms, molecules, and organisms)
  for both React and Astro components.
---

# Atomic Design Component Architecture

All UI components in this project must follow the **Atomic Design** methodology. This ensures maximum reusability, testability, and clean separation of concerns across multiple developers.

## Directory Structure

```text
src/components/
├── atoms/          # Primitive, single-purpose UI elements
├── molecules/      # Simple functional combinations of atoms
└── organisms/      # Complex, self-contained UI sections combining molecules & atoms
```

---

## 1. Atoms (`src/components/atoms/`)

### Definition
The smallest fundamental building blocks. An atom cannot be broken down without ceasing to be functional. They do not depend on any other component.

### Characteristics
- Pure presentation / dumb components.
- Driven entirely by props.
- No business logic or external data fetching.

### Examples in Football / Penya Web
- `Button.tsx`: Base button with variants (`primary`, `secondary`, `danger`, `ghost`, `size`).
- `Badge.tsx`: Status tags (`Próximo`, `Finalizado`, `Victoria`, `Dorsal #7`).
- `Avatar.tsx`: Player photo circle or fallback initials.
- `Icon.tsx`: SVG icons (soccer ball, calendar, location pin, cards).
- `Typography.tsx` or `Heading.tsx`: Standard text styles.

---

## 2. Molecules (`src/components/molecules/`)

### Definition
Groups of atoms bonded together to form a simple, focused unit of interface.

### Characteristics
- Combines 2 or more atoms (e.g., Avatar + Text + Badge).
- Represents a single discrete purpose or widget.
- May contain minimal local UI state (e.g., active tab, hover tooltip).

### Examples in Football / Penya Web
- `PlayerCardMini.tsx`: Avatar + player name + dorsal number.
- `ScoreDisplay.tsx`: Team names + score numbers + status badge.
- `AttendanceButtonGroup.tsx`: The 3 state buttons (Voy, Duda, No puedo) grouped together.
- `MatchLocationBadge.tsx`: Pin icon + venue text.

---

## 3. Organisms (`src/components/organisms/`)

### Definition
Distinct, complex sections of the interface. They are formed by combining molecules, atoms, and sometimes other organisms.

### Characteristics
- Form complete feature blocks (e.g., Match Card, Squad Grid, Header).
- May handle interactive state, event handlers, or communicate with APIs/backend.
- Can be either an Astro component (if static or server-rendered) or a React component with `client:load`/`client:visible` (if interactive).

### Examples in Football / Penya Web
- `AttendanceCard.tsx`: Complete call-up card combining match header info, score/location molecules, and the interactive attendance buttons.
- `MatchCard.tsx` / `MatchCard.astro`: Full match card with teams, date, venue, score, and result notes.
- `SquadGrid.astro`: Grid displaying all team players categorized by position (Goalkeepers, Defenders, Midfielders, Forwards).
- `Header.astro` / `Navbar.astro`: Team crest + navigation links + status indicator.

---

## Rules When Generating New Components

1. **Ask before creating**:
   - Is it an atom (indivisible)? -> Place in `src/components/atoms/`
   - Is it a small combination of atoms? -> Place in `src/components/molecules/`
   - Is it a complete, complex functional section? -> Place in `src/components/organisms/`
2. **Never import higher into lower**:
   - Atoms MUST NOT import molecules or organisms.
   - Molecules MUST NOT import organisms.
   - Organisms can import molecules and atoms.
   - Pages and layouts can import organisms, molecules, or atoms.
3. **TypeScript & Props**:
   - Every component must define an exported `interface Props` (or `type Props`) with explicit types.
4. **Tailwind CSS**:
   - Use Tailwind utility classes directly in the component, maintaining consistent colors (e.g. `slate-900`, `emerald-500`, `teal-400`).
