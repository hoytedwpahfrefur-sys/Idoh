# Chess Website Design Guidelines

## Design Approach

**Selected Approach:** Custom Game Interface with Reference Inspiration
- Primary references: Lichess.org (clean, focused gameplay) + Chess.com (modern polish)
- Focus on gameplay clarity and minimal distractions
- Design system foundation: Tailwind's utility-first approach with custom chess components

## Core Layout Strategy

**Primary Layout:** Center-focused game board with sidebar information
- Desktop: Two-column layout (8:4 ratio) - board left, game info right
- Tablet: Stacked layout - board on top, controls below
- Mobile: Full-width board with collapsible game info

**Container Structure:**
- Max-width: `max-w-7xl` for overall container
- Chess board: Square aspect ratio, responsive sizing (`min(90vw, 600px)` on mobile, up to 800px desktop)
- Sidebar: Fixed width `w-80` on desktop, full-width on mobile

## Typography Hierarchy

**Font Selection:** 
- Primary: `Inter` or `system-ui` for UI elements (via Google Fonts CDN)
- Monospace: `JetBrains Mono` for algebraic notation and move history

**Type Scale:**
- Page title: `text-3xl font-bold`
- Section headers: `text-xl font-semibold`
- Game status: `text-lg font-medium`
- Move notation: `text-sm font-mono`
- Body text: `text-base`
- Helper text: `text-sm text-gray-600`

## Spacing System

**Tailwind Units:** Limit to 2, 4, 6, 8, 12, 16
- Component padding: `p-4` or `p-6`
- Section gaps: `gap-6` or `gap-8`
- Board cell padding: `p-2`
- Button padding: `px-6 py-3`
- Container margins: `mx-auto`

## Component Library

### Chess Board Component
- 8×8 grid with alternating square pattern
- Pieces: Use Unicode chess symbols (♔♕♖♗♘♙) or icon font from Chess.com-style SVG set
- Coordinate labels (a-h, 1-8) on edges with `text-xs`
- Drag-and-drop visual feedback: elevated piece during drag, highlight valid move squares
- Last move highlight: subtle outline on origin and destination squares

### Game Controls Sidebar
**Elements:**
- Current turn indicator with large visual (e.g., "White to Move")
- Timer displays (if timed mode) with `text-2xl font-mono`
- Captured pieces display (horizontal strip showing taken pieces)
- Action buttons: "New Game", "Resign", "Offer Draw" with `px-6 py-3 rounded-lg font-medium`
- Button hierarchy: Primary action (New Game) emphasized, secondary actions subtle

### Move History Panel
- Scrollable list with `max-h-96 overflow-y-auto`
- Two-column format: White moves | Black moves
- Each move: `text-sm font-mono` with move number
- Current move highlighted
- Hover state on historical moves for navigation

### Game Status Banner
- Prominent full-width banner for check/checkmate/stalemate
- `py-4 text-center text-lg font-semibold`
- Appears above board when applicable

### Navigation Header
- Minimal top bar: Logo/title left, menu items right
- `py-4 px-6 border-b`
- Links: "Play", "Puzzles", "Learn" (if expanding later)

## Page Structure

### Game Page Layout:
1. **Header** (`h-16`): Logo and minimal nav
2. **Main Container** (`py-8`):
   - Left Column (Desktop): Chess board + coordinate labels
   - Right Column (Desktop): Game status, timer, move history, controls, captured pieces
3. **Footer** (Optional): Simple credits, `py-4 text-center text-sm`

## Interactive States

**Piece Selection:**
- Selected piece: elevated with subtle shadow
- Valid move squares: subtle background treatment
- Invalid move attempt: brief shake animation (200ms)

**Turn Indicator:**
- Active player side emphasized
- Inactive player side subdued

## Accessibility
- Keyboard navigation for board (arrow keys + Enter to select/move)
- ARIA labels for all pieces and squares
- High contrast mode support
- Screen reader announcements for moves and game state
- Focus indicators on all interactive elements with `ring-2 ring-offset-2`

## Icons
**Library:** Heroicons via CDN
- Menu icon, settings gear, info circle
- Timer icon for timed games
- Alert/check icon for game status

## Responsive Breakpoints
- Mobile: < 768px - single column, full-width board
- Tablet: 768px - 1024px - adjust board size, stack layout
- Desktop: > 1024px - two-column layout, optimal board size

## Images
**Hero Section:** None - game interface is primary focus
**Board Background:** Subtle texture (optional wood grain for traditional feel)
**Piece Graphics:** High-quality SVG chess pieces (modern flat design or traditional carved style)

## Performance Considerations
- Lazy load move history beyond 50 moves
- Debounce drag events
- Optimize piece SVGs for fast rendering
- Use CSS transforms for piece movement (not position changes)