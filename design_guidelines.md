# Design Guidelines: Personal Training Management System

## Design Approach
**Selected Framework:** Design System - Linear/Notion-inspired utility application
**Justification:** This is a productivity tool requiring efficient data entry, clear information hierarchy, and compact views for real-time workout tracking. Function over form, with clean aesthetics.

## Core Design Principles
1. **Data Density:** Maximize information visibility without clutter
2. **Quick Actions:** All CRUD operations accessible within 2 clicks
3. **Scan-ability:** Clear visual hierarchy for rapid information lookup during training sessions
4. **Mobile-First:** Trainers need this on gym floor - touch-friendly targets

## Typography System
- **Headers:** Inter or DM Sans - Bold weights (600-700)
  - H1: text-3xl md:text-4xl (Client names, page titles)
  - H2: text-xl md:text-2xl (Section headers)
  - H3: text-lg md:text-xl (Routine names, subsections)
  
- **Body:** Inter or System UI
  - Base: text-sm md:text-base (Default text)
  - Small: text-xs (Labels, metadata)
  - Data Tables: text-sm font-mono (Exercise weights/reps for clarity)

## Layout System
**Spacing Primitives:** Use Tailwind units of 2, 4, 6, and 8
- Component padding: p-4 or p-6
- Section gaps: gap-4 or gap-6
- Page margins: px-4 md:px-8
- Card spacing: space-y-6

**Grid Structure:**
- Desktop: Two-column layout (sidebar navigation + main content area)
- Tablet/Mobile: Single column, collapsible navigation

## Component Library

### Navigation
- **Sidebar (Desktop):** w-64, fixed, showing: Clientes, Rutinas, Asistencia
- **Mobile:** Bottom tab bar or hamburger menu
- **Client List:** Scrollable cards with avatar placeholder, name, WhatsApp icon

### Client Profile View
- **Header Card:** Client name, WhatsApp, age, edit/delete actions
- **Tabs:** Vista General, Rutinas Asignadas, Historial
- **Day Selector:** Horizontal scrollable pills (Lunes-Domingo)
- **Routine Assignment:** Dropdown per day with "+Crear Rutina" inline option

### Routine Builder (Core Component)
**Table Layout - Critical Design:**
```
Columns: [Ejercicio] [Series] [Reps] [Sem 1-2] [Sem 3-4] [Sem 5-6] [Sem 7-8]
- Exercise: min-w-48, drag handle icon on left
- Sets/Reps: w-16, center-aligned
- Weight columns: w-20 each, input fields with "kg" suffix
```

- **Drag Handle:** Three-line icon (☰) on hover/touch, cursor-move
- **Row Actions:** Trash icon on row hover (right side)
- **Add Exercise:** "+ Agregar Ejercicio" button below table
- **Input Fields:** Borderless on display, border on focus, inline editing

### Attendance Control
- **Week Controller:** 
  - Week counter display (Semana 1 de 8)
  - Start/Stop toggle button (prominent)
  - Calendar grid showing attended days (checkmarks)
  
- **Daily Check-in:** Simple checkbox list with dates

### PDF Export Preview
- **Summary Card:** Client info, date range, total sessions
- **Exercise Progression Table:** Same structure as builder, read-only view
- **Charts (Optional):** Simple line graphs showing weight progression per exercise

## Form Elements
- **Text Inputs:** Single-line, minimal borders, focus state with bottom border emphasis
- **Dropdowns:** Native select styled, or custom with chevron icon
- **Buttons:**
  - Primary: Rounded corners (rounded-lg), medium size (px-6 py-3)
  - Secondary: Ghost/outline style
  - Danger: For delete actions
  - Icon buttons: Square (w-10 h-10), rounded-md

## Data Display Patterns
- **Cards:** rounded-lg, subtle shadow (shadow-sm), hover lift effect (shadow-md)
- **Tables:** Alternating row backgrounds for readability, sticky headers on scroll
- **Empty States:** Centered icon + text + CTA button (e.g., "No hay clientes. Crear primer cliente")

## Interactions
- **Drag & Drop:** Visual feedback with ghost element, drop zones highlighted
- **Inline Editing:** Click to edit mode, blur to save (or explicit save/cancel)
- **Modals:** For create/edit forms, medium size (max-w-2xl), backdrop blur
- **Toasts:** Top-right notifications for actions (success/error)

## Responsive Breakpoints
- Mobile: < 640px (single column, stacked forms, simplified tables)
- Tablet: 640px - 1024px (two-column where appropriate)
- Desktop: > 1024px (full sidebar + multi-column layouts)

**Mobile Table Strategy:** Horizontal scroll for routine builder, OR card-based layout showing one exercise per card with all data

## Accessibility
- Touch targets minimum 44x44px
- Form labels always visible
- Keyboard navigation for table editing (Tab, Enter, Arrows)
- Screen reader labels for icon-only buttons
- Focus indicators on all interactive elements

**Icons:** Use Heroicons (outline style) via CDN for consistency