# AI Development Rules for TimeTracker Pro

This document outlines the core technologies and specific library usage guidelines for developing the TimeTracker Pro application. Adhering to these rules ensures consistency, maintainability, and optimal performance.

## Tech Stack Overview

The TimeTracker Pro application is built using the following key technologies:

*   **React**: The primary JavaScript library for building the user interface.
*   **TypeScript**: Used for type-safe JavaScript, enhancing code quality and developer experience.
*   **Tailwind CSS**: A utility-first CSS framework for rapid and consistent styling.
*   **shadcn/ui**: A collection of reusable UI components built on Radix UI and styled with Tailwind CSS.
*   **Supabase**: Provides backend services including authentication, database, and edge functions.
*   **Framer Motion**: A powerful library for creating declarative animations and interactive components.
*   **Recharts**: A flexible charting library for building data visualizations.
*   **Lucide React**: A library providing a set of beautiful, pixel-perfect icons.
*   **Date-fns**: A modern JavaScript date utility library for parsing, formatting, and manipulating dates.
*   **HTML5-QRCode**: Used for scanning QR codes directly within the browser.
*   **QRCode.react**: Used for generating QR codes from data.
*   **React Colorful**: A small, fast, and tree-shakable color picker component.

## Library Usage Guidelines

To maintain a consistent and efficient codebase, please follow these specific guidelines for library usage:

*   **UI Components**: Always use components from `shadcn/ui` for standard UI elements (e.g., `Button`, `Card`, `Input`, `Dialog`, `Tabs`, `Select`). Avoid creating custom basic UI components if a `shadcn/ui` equivalent exists.
*   **Styling**: All styling must be done using **Tailwind CSS** classes. Do not introduce custom CSS files, inline styles (unless absolutely necessary for dynamic values), or other CSS-in-JS solutions.
*   **Animations**: For all animations and transitions, **Framer Motion** should be used.
*   **Icons**: All icons throughout the application should be sourced from **Lucide React**.
*   **Date & Time Management**: Use **date-fns** for all operations involving dates and times, including formatting, parsing, and calculations.
*   **Backend & Authentication**: **Supabase** is the sole provider for all backend services, including user authentication, database interactions, and serverless functions.
*   **Data Visualization**: For displaying charts and graphs, **Recharts** is the designated library.
*   **QR Code Functionality**:
    *   For **scanning QR codes**, use `html5-qrcode`.
    *   For **generating QR codes**, use `qrcode.react`.
*   **Color Picking**: The `react-colorful` library should be used for any color selection UI.
*   **Routing**: While the current application uses state-based view management, if explicit routing becomes necessary, **React Router** should be implemented, and all routes should be defined within `src/App.tsx`.