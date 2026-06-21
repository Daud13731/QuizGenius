# QuizGenius - Redesigned UI Documentation

## 🎨 Design System

### Colors
- **Primary:** `#4F46E5` (Indigo)
- **Secondary:** `#0EA5E9` (Cyan)
- **Accent:** `#F59E0B` (Amber)
- **Background Light:** `#F8FAFC`
- **Background Dark:** `#0F172A`

### Typography Scale (Inter font)
- Hero headline: `64px`, weight 800
- Section titles: `48px`, weight 700
- Card titles: `20px`, weight 600
- Body text: `16px`, weight 400
- Small text: `14px`, weight 400

### Spacing
- Sections: `padding: 96px 0` (mobile: 64px)
- Cards: `border-radius: 16px` (2xl)
- Shadows: `shadow-lg`, `shadow-xl`, `shadow-2xl`

### Animations
- Fade-in-up on scroll (0.6s ease-out)
- Stagger delay: 0.1s per child
- Hover: scale(1.02), translateY(-8px)
- Button press: scale(0.98)
- Counters animate on scroll

---

## 🏗️ Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── AnimatedCounter.tsx   # Number counter animation
│   │   ├── Footer.tsx            # Site footer (4 columns)
│   │   ├── Layout.tsx            # App layout wrapper
│   │   ├── Navbar.tsx            # Glass morphism navbar
│   │   └── Skeleton.tsx          # Loading placeholders
│   ├── contexts/
│   │   ├── AuthContext.tsx       # Authentication state
│   │   └── ThemeContext.tsx      # Dark/light mode
│   ├── hooks/
│   │   └── useScrollAnimation.ts # Intersection observer hook
│   ├── pages/
│   │   ├── Home.tsx              # Hero, features, how it works, stats, testimonials
│   │   ├── Pricing.tsx           # Toggle, 3 cards, table, FAQ
│   │   ├── About.tsx             # Mission, timeline, team, AI architecture
│   │   ├── Contact.tsx           # Form + info cards
│   │   ├── Login.tsx             # Auth with role selection
│   │   ├── Register.tsx          # Sign up form
│   │   ├── teacher/
│   │   │   ├── Dashboard.tsx     # Metrics, charts, activity
│   │   │   ├── Upload.tsx        # PDF upload, AI animation, config
│   │   │   ├── Quizzes.tsx       # Table with filters, actions
│   │   │   └── Analytics.tsx     # Bar, pie, line charts, CSV export
│   │   └── student/
│   │       ├── Dashboard.tsx     # Available quizzes, recent results
│   │       ├── QuizAttempt.tsx   # Fullscreen quiz with timer & palette
│   │       └── QuizResults.tsx   # Score ring, question review
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css                 # Global styles & custom classes
│   └── utils/
│       └── api.ts               # Axios instance with interceptors
├── index.html
├── vite.config.ts               # Proxy to backend:8000
├── tailwind.config.js           # Custom colors & font
└── package.json
```

---

## ✨ Key Improvements

### Navbar
- Glass morphism effect with `backdrop-blur-12`
- Transparent on top, becomes glass on scroll
- White text on hero, dark text on light bg
- Mobile hamburger with full-screen menu

### Home Page
- Full-screen hero with animated gradient
- Floating 3D-like cards (PDF → AI Brain → Quiz)
- Gradient text "Powered by AI"
- 6 feature cards with hover lift effect
- 4-step horizontal flow with connecting line
- Stats with animated counters
- 3 testimonial cards with avatars
- Complete CTA section

### Pricing Page
- Monthly/Annual toggle with smooth animation
- 3 equal-height cards, Pro card highlighted (scale 1.05, border, badge)
- Feature comparison table with checkmarks
- Accordion FAQ with smooth open/close

### About Page
- Gradient hero with icon
- Mission section with icon list
- Vertical timeline with round dots
- Team cards with initials and LinkedIn link
- Horizontal 4-agent flow diagram

### Contact Page
- Two-column layout (form left, info right)
- Rounded inputs with focus ring
- Info cards with icons
- Social links

### Teacher Dashboard
- Fixed 260px sidebar with collapse/expand
- Active route highlighted with indigo background
- 4 metric cards with icons
- Line chart (Recharts) for last 7 days
- Recent activity feed

### Teacher Upload
- Drag & drop zone with hover effect
- AI agent progress animation (4 steps)
- Range slider for questions count
- Difficulty toggle buttons
- Question types multi-select

### Teacher Quizzes
- Search + 2 filters (subject, status)
- Data table with hover rows
- Action menu dropdown (View/Edit/Share/Delete/Publish)
- Status badges (draft/published)
- Pagination controls

### Teacher Analytics
- Date range selector
- Horizontal bar chart (avg scores)
- Donut chart (difficulty distribution)
- Line chart (engagement)
- CSV export button

### Student Dashboard
- 3 metric cards (available, completed, avg score)
- Quiz cards with hover shadow
- Recent results feed

### Quiz Attempt
- Full-width header with countdown timer
- Timer color changes: amber < 25%, red < 10%
- Option cards with selection indicator
- Prev/Next/Submit buttons
- Sticky question palette (green=answered, amber=flagged, gray=unanswered)
- Progress bar

### Quiz Results
- Animated score ring (SVG circle)
- Pass/Fail badge
- Question review cards with correct/incorrect colors
- Retry and Back buttons

---

## 🚀 Getting Started

### Start Backend
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

### Start Frontend
```bash
cd frontend
npm install
npm run dev
```

### Demo Login
- Teacher: `teacher@quizgenius.com` / `teacher123`
- Student: `student@quizgenius.com` / `student123`

---

## 📱 Mobile Responsive

All pages are fully responsive:
- Hamburger menu for mobile
- Single-column grids on screens < 768px
- Adjusted font sizes and padding
- Touch-friendly tap targets (min 44px)

---

## 🎭 Animations

- **Page load:** Fade in from bottom
- **Scroll:** Cards fade in with staggered delays
- **Hover:** Scale + shadow lift
- **Click:** Press down effect
- **Counters:** Animate from 0 to final value
- **Buttons:** Smooth transitions

---

## 🔧 Customization

### Extending the Design System

Add more colors to `tailwind.config.js`:
```js
theme: {
  extend: {
    colors: {
      primary: { ... },
      secondary: { ... },
    }
  }
}
```

### Adding New Pages

1. Create component in `src/pages/`
2. Add route to `App.tsx`
3. Wrap with `Layout` for navbar + footer

---

## ✅ Completed Features

- ✅ Fully responsive design
- ✅ Dark mode toggle
- ✅ Glass morphism navbar
- ✅ Animated hero with 3D cards
- ✅ All sections with proper spacing
- ✅ Professional pricing table
- ✅ Team timeline & architecture
- ✅ Interactive quiz attempt UI
- ✅ Real-time timer
- ✅ Animated counters
- ✅ Charts integration
- ✅ Loading skeletons
- ✅ Toast notifications
- ✅ Smooth page transitions
- ✅ Complete footer

---

Made with ❤️ by the QuizGenius team
