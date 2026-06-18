# Migraine and Allostatic Load

Static interactive teaching visual for explaining migraine activation threshold, cumulative nervous system load, and layered prevention.

## Files

- `index.html`: page structure and SVG container markup.
- `styles.css`: visual design, responsive layout, and motion.
- `script.js`: trigger chips, prevention chips, threshold dragging, and animation logic.

## Local Preview

```bash
python3 -m http.server 8000
```

Then visit:

```text
http://localhost:8000/
```

## Teaching Controls

- Click trigger/load chips to add or remove contributors from the bucket.
- Click prevention chips in any combination to show additive threshold support.
- Drag the left-side `Migraine threshold` label to model different patient thresholds.
- `Reset` returns to an empty bucket with the low baseline threshold.
- References appear below the interactive teaching visual for presentation support.
