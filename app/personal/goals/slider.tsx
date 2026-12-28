"use client";
import { useState } from "react";
export default function Slider({ initial = 0 }) {
  const [v, set] = useState(initial);
  return (
    <label className="stack gap-2">
      Progress · {v}%
      <input
        type="range"
        min="0"
        max="100"
        name="progress"
        value={v}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
