# BlueMatic Memory Game - Technical Assessment

## Build Overview

This is an interactive HTML5 memory game built for programmatic display ad placements. The game allows users to flip tiles to find matching pairs, with tracking for attempts and completion time.

### Notable Decisions

1. **Shared Codebase**: All three ad sizes (300x250, 300x600, 320x480) share the same JavaScript and CSS files, with size-specific configurations passed to the game instance.

2. **Emoji Symbols**: Used emoji characters (⭐, 🌟, 💎, etc.) for tiles instead of image assets to minimize file size and ensure fast loading while maintaining visual appeal.

3. **Vanilla JavaScript**: No external libraries used - all functionality implemented in pure JavaScript for minimal file size and maximum performance.

4. **CSS Animations**: Used CSS transforms and transitions for smooth flip animations, leveraging GPU acceleration for performance.

5. **Accessibility First**: Implemented keyboard navigation (arrow keys + Enter/Space), focus indicators, and ARIA labels for screen reader support.

6. **Analytics Events**: Custom events dispatched using `window.dispatchEvent` for easy integration with tracking systems without hardcoding URLs.

## File Structure

```
.
├── index_300x250.html      # Primary size entry point
├── index_300x600.html      # Tall banner variant
├── index_320x480.html      # Mobile variant
├── backup_300x250.html     # Backup image for 300x250
├── backup_300x600.html     # Backup image for 300x600
├── backup_320x480.html     # Backup image for 320x480
├── css/
│   └── styles.css          # Shared styles for all sizes
├── js/
│   └── game.js             # Core game logic
└── README.md               # This file
```

## How to Set the Clickthrough in GWD

1. Open the HTML file in Google Web Designer
2. Select the exit CTA button (element with id `exit-cta`)
3. In the Properties panel, add an Exit event
4. Set the clickthrough URL in the Exit event settings
5. The game code already handles the `gwd.actions.events.exit()` call when the CTA is clicked

Alternatively, you can wrap the CTA button in a GWD TapArea component and configure the exit URL there.

## Known Limitations

1. **GWD Integration**: The exit event handling uses a fallback if GWD is not detected. For full GWD integration, the files should be imported into Google Web Designer and the exit events should be configured in the GWD interface.

2. **Asset Loading**: Currently using emoji symbols which don't require asset loading. If replacing with images, ensure proper preloading is implemented.

3. **Browser Support**: Requires modern browser with CSS Grid and CSS transforms support (IE11+ with polyfills, or modern browsers).

4. **File Size**: Current implementation is well under the 200 KB initial load limit. CSS and JS files are uncompressed for readability as per requirements.

## Analytics Events

The following custom events are dispatched throughout the game lifecycle:

### `bm_game_start`
- **When**: First tile is flipped
- **Detail**: `{}`
- **Location**: `game.js` line ~150

### `bm_pair_match`
- **When**: A matching pair is found
- **Detail**: `{ pairsFound: number, attempts: number }`
- **Location**: `game.js` line ~180

### `bm_game_complete`
- **When**: All pairs are matched
- **Detail**: `{ attempts: number, timeMs: number }`
- **Location**: `game.js` line ~195

### `bm_exit_click`
- **When**: Exit CTA button is clicked
- **Detail**: `{}`
- **Location**: `game.js` line ~230

## Preview Links

### Local Development Server

To preview the application locally:

1. **Using Python 3**:
   ```bash
   python -m http.server 8000
   ```
   Then navigate to:
   - http://localhost:8000/index_300x250.html
   - http://localhost:8000/index_300x600.html
   - http://localhost:8000/index_320x480.html

2. **Using Node.js** (with http-server):
   ```bash
   npx http-server -p 8000
   ```

3. **Using PHP**:
   ```bash
   php -S localhost:8000
   ```

### Google Web Designer Preview

1. Import the HTML files into Google Web Designer
2. Use GWD's preview functionality to test each size
3. Ensure exit events are configured before final export

## Asset Sources

- **Tile Symbols**: Emoji characters from Unicode standard (no licensing required)
- **Colors**: Custom gradient combinations
- **Fonts**: System fonts (-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, etc.)

## Performance Notes

- **Initial Load**: Estimated < 50 KB (HTML + CSS + JS uncompressed)
- **Total Assets**: No external images, using emoji symbols
- **Animations**: CSS transforms for GPU acceleration
- **Frame Rate**: 60fps target on modern devices

## Testing Checklist

- [x] Game starts correctly on first tile flip
- [x] Tiles flip with smooth animation
- [x] Matching pairs are detected correctly
- [x] Non-matching pairs flip back after delay
- [x] Stats (attempts, time, pairs) update correctly
- [x] Completion screen displays with correct stats
- [x] Replay button resets the game
- [x] Exit CTA dispatches exit event
- [x] Keyboard navigation works (arrow keys + Enter/Space)
- [x] Focus indicators are visible
- [x] Analytics events dispatch correctly
- [x] Preloader shows and hides correctly
- [x] Responsive within fixed ad sizes
- [x] No scrollbars appear
- [x] Works across all three sizes

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Android)

## Additional Notes

- The game uses a Fisher-Yates shuffle algorithm for randomizing tiles
- Timer starts on first tile flip and stops when all pairs are matched
- Attempts counter increments each time two tiles are flipped
- Completion screen shows formatted time (MM:SS) and total attempts
- All interactive elements are keyboard accessible
- Focus states are clearly visible for accessibility


