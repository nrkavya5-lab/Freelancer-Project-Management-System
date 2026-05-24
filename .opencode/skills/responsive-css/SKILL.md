---
name: responsive-css
description: Create responsive, attractive CSS with dark mode, animations, and mobile-first design for the Freelancer Project Tracking app. Use when styling components, creating themes, or fixing responsive layout issues.
---

# Responsive CSS Skill

## Variables (styles/variables.css)
```css
:root {
  --primary: #4F46E5;
  --primary-light: #818CF8;
  --primary-dark: #3730A3;
  --secondary: #0D9488;
  --accent: #F59E0B;
  --success: #10B981;
  --danger: #EF4444;
  --info: #3B82F6;
  --warning: #F59E0B;
  --dark: #1F2937;
  --light: #F9FAFB;
  --gray-50: #F9FAFB;
  --gray-100: #F3F4F6;
  --gray-200: #E5E7EB;
  --gray-300: #D1D5DB;
  --gray-400: #9CA3AF;
  --gray-500: #6B7280;
  --gray-600: #4B5563;
  --gray-700: #374151;
  --gray-800: #1F2937;
  --gray-900: #111827;
  --border-radius: 8px;
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow: 0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.1);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
}
```

## Breakpoints
```css
/* Mobile first */
/* sm: 576px - tablets */
/* md: 768px - small laptops */
/* lg: 992px - desktops */
/* xl: 1200px - large screens */
```

## Component Styling Rules
- Cards: white bg, border-radius, box-shadow, padding 24px
- Buttons: padding 10px 20px, border-radius 8px, transition all 0.2s
- Inputs: padding 10px 16px, border 1px solid gray-300, border-radius 8px
- Tables: striped rows, sticky header, responsive scroll on mobile
- Modals: centered, overlay backdrop with blur, max-width 600px
- Badges: small pill-shaped, colored by status

## Dark Mode
- `.dark` class on `<html>` element
- All colors shift to dark variants
- Cards become `gray-800` bg
- Text becomes `gray-100`
- Smooth transition on toggle

## Animations
```css
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { ... } }
@keyframes slideIn { from { transform: translateX(-100%); } to { ... } }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
```
- fadeIn for page transitions
- slideIn for sidebar
- pulse for loading skeletons
