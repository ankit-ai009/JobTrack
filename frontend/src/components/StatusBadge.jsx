import { COLOR, labelOf } from "../utils.js";

export default function StatusBadge({ s }) {
  return (
    <span className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold"
      style={{ color: COLOR[s], background: `color-mix(in srgb, ${COLOR[s]} 13%, transparent)` }}>{labelOf(s)}</span>
  );
}
