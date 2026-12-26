export const PROJECT_TEMPLATES = [
  {
    code: "PAD 01",
    title: "Ops Dashboard",
    subtitle: "KPI grid + live filters",
    prompt:
      "Create an operations dashboard with a sidebar, tabular stat cards, a chart placeholder, and a filterable table with pagination using local state. Use clear visual grouping and a sharp dark studio aesthetic.",
  },
  {
    code: "PAD 02",
    title: "Kanban (@dnd-kit)",
    subtitle: "React 19 drag & drop",
    prompt:
      "Build a kanban board with drag-and-drop using @dnd-kit/core and @dnd-kit/sortable (or native HTML5 drag-and-drop) and support for adding, editing, and removing tasks with local state. Use consistent spacing, column widths, and crisp hover states.",
  },
  {
    code: "PAD 03",
    title: "Drop Storefront",
    subtitle: "Catalogue + live cart",
    prompt:
      "Build a dark vinyl & hardware storefront with category filters, a responsive product grid, quick-view details, and local cart logic to add and remove items with live subtotal calculation.",
  },
  {
    code: "PAD 04",
    title: "Beat Player",
    subtitle: "Playlists + transport bar",
    prompt:
      "Build a studio music player deck with a playlist sidebar, active track detail panel, queue drawer, and responsive playback transport controls using local state and dark mode.",
  },
  {
    code: "PAD 05",
    title: "File Vault",
    subtitle: "Tree explorer + actions",
    prompt:
      "Build a studio file manager with nested folder navigation, file grid, instant search, and options to rename or delete items using mock data and local state.",
  },
  {
    code: "PAD 06",
    title: "Stream Hub",
    subtitle: "Grid + modal player",
    prompt:
      "Build a video streaming homepage with a hero banner, category tabs, responsive media cards, and a modal preview player with title and description using mock data and local state. Use dark mode.",
  },
] as const;
