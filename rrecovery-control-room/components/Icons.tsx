const base = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const HomeIcon = () => (
  <svg viewBox="0 0 24 24" {...base}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>
);
export const ListIcon = () => (
  <svg viewBox="0 0 24 24" {...base}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
);
export const PlusIcon = () => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={2.6}><path d="M12 5v14M5 12h14" /></svg>
);
export const TargetIcon = () => (
  <svg viewBox="0 0 24 24" {...base}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></svg>
);
export const CheckIcon = () => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth={3}><path d="M5 12l5 5L20 7" /></svg>
);
export const TodoIcon = () => (
  <svg viewBox="0 0 24 24" {...base}><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M8 12l3 3 5-6" /></svg>
);
