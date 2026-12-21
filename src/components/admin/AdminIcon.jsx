/** Simple line icons for the admin panel (24 × 24, stroke follows the text colour). */
const PATHS = {
  dashboard: "M4 4h6.5v7H4zM13.5 4H20v4h-6.5zM13.5 11H20v9h-6.5zM4 14h6.5v6H4z",
  visitors: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.6a3.2 3.2 0 0 1 0 6.2M17.6 14.7c2.2.6 3.5 2.3 3.9 5.3",
  invitations: "M3.5 6.5h17v11h-17zM3.5 7 12 13.5 20.5 7",
  customers: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.8-4 3.7-6.3 7.5-6.3s6.7 2.3 7.5 6.3",
  requests: "M4 5h16v10.5H9.5L4 19.5zM8 9h8M8 12h5",
  templates: "M8.5 3.5h11v15h-11zM5 6.5v14h11",
  categories: "M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1 1 0 0 1 0 1.4l-7.3 7.3a1 1 0 0 1-1.4 0zM8 8h.01",
  print: "M7 8V3.5h10V8M7 17H4.5a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H17M7 13.5h10v7H7z",
  layout: "M3.5 4.5h17v15h-17zM3.5 8.5h17M3.5 15.5h17",
  showcase: "M3.5 4.5h17v15h-17zM3.5 9h17M9 9v10.5",
  contact: "M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  faqs: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9.2a2.6 2.6 0 0 1 5 1c0 1.7-2.5 2.2-2.5 3.8M12 17h.01",
  reviews: "m12 3.8 2.5 5.2 5.6.7-4.1 3.9 1 5.6-5-2.8-5 2.8 1-5.6-4.1-3.9 5.6-.7z",
  settings: "M4 7h9.5M17.5 7H20M4 17h3.5M11.5 17H20M13.5 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM7.5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z",
  external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  logout: "M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  revenue: "M4 7.5h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 7.5l11-3.5v3.5M16 13.5h.01",
  pending: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7.5V12l3 2",
  views: "M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12ZM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  rsvp: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 12.3l2.6 2.6L16 9.5",
  plans: "M4 6.5h16v12H4zM4 10h16M8 14.5h3M16 3.5v4M8 3.5v4",
  catalogue: "m12 3.5 8.5 4.5-8.5 4.5L3.5 8zM3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5",
};

export function AdminIcon({ name, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
