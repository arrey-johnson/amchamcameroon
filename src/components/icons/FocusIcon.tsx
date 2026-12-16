export function FocusIcon({ name, className = "h-7 w-7" }: { name?: string | null; className?: string }) {
  const common = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, className, "aria-hidden": true as const };
  if (name === "policy" || name === "advocacy") {
    return <svg {...common}><path d="M12 3v18M5 7l7-4 7 4M4 21h16M7 7v6a3 3 0 0 0 6 0V7m-2 6a3 3 0 0 0 6 0V7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
  if (name === "value" || name === "networking") {
    return <svg {...common}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
  if (name === "missions" || name === "events") {
    return <svg {...common}><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
  if (name === "intelligence") {
    return <svg {...common}><path d="M3 3v18h18M7 15l4-4 3 3 5-6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
  if (name === "matchmaking") {
    return <svg {...common}><path d="M8 12h8m-8 0a4 4 0 1 1-4-4m4 4a4 4 0 1 0 4 4m4-4a4 4 0 1 0-4-4m4 4a4 4 0 1 1 4 4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
  if (name === "visa") {
    return <svg {...common}><path d="M4 4h16v16H4zM8 4v16M4 9h16" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
  if (name === "directory") {
    return <svg {...common}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5Z" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
  if (name === "promotion") {
    return <svg {...common}><path d="m3 11 18-8-4 18-6.5-6L3 11Zm7.5 4L9 21l2.5-3" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
  return <svg {...common}><path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
