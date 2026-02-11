# Weekly Menu Planner - UI Wireframes

## Design Principles
- **Mobile-First**: Optimized for touch interactions
- **Clean & Minimal**: Focus on content, reduce clutter
- **Quick Actions**: Common tasks accessible within 2 taps
- **Visual Hierarchy**: Clear information structure
- **Accessibility**: WCAG 2.1 AA compliant

## Color Scheme
- **Primary**: #4CAF50 (Green - fresh, food-related)
- **Secondary**: #FF9800 (Orange - appetite stimulating)
- **Accent**: #2196F3 (Blue - trust, reliability)
- **Background**: #FAFAFA (Light gray)
- **Text**: #212121 (Dark gray)
- **Error**: #F44336 (Red)

---

## 1. Home Screen / Dashboard

```
┌─────────────────────────────────────┐
│  ☰  Weekly Menu Planner      👤 🔔 │
├─────────────────────────────────────┤
│                                     │
│  📅 This Week's Menu                │
│  ┌─────────────────────────────┐   │
│  │ Mon: Chicken Stir-Fry    ✓ │   │
│  │ Tue: Beef Tacos          ✓ │   │
│  │ Wed: [Add Recipe]        + │   │
│  │ Thu: [Add Recipe]        + │   │
│  │ Fri: [Add Recipe]        + │   │
│  │ Sat: [Add Recipe]        + │   │
│  │ Sun: [Add Recipe]        + │   │
│  └─────────────────────────────┘   │
│                                     │
│  [📝 View Shopping List]            │
│                                     │
│  🔍 Quick Search                    │
│  ┌─────────────────────────────┐   │
│  │ Search by protein...        │   │
│  └─────────────────────────────┘   │
│                                     │
│  ⭐ Recommended for You              │
│  ┌───────┐ ┌───────┐ ┌───────┐    │
│  │ [IMG] │ │ [IMG] │ │ [IMG] │    │
│  │Chicken│ │ Pork  │ │Veggie │    │
│  │Curry  │ │Chops  │ │Pasta  │    │
│  │⏱ 30min│ │⏱ 35min│ │⏱ 25min│    │
│  │⭐ 4.5 │ │⭐ 4.8 │ │⭐ 4.3 │    │
│  └───────┘ └───────┘ └───────┘    │
│                                     │
└─────────────────────────────────────┘
│  🏠  🔍  📅  ⭐  👤                 │
└─────────────────────────────────────┘
```

**Key Features:**
- Current week overview with completion status
- Quick access to shopping list
- Search bar for immediate recipe lookup
- Personalized recommendations
- Bottom navigation for main sections

---

## 2. Recipe Search Screen

```
┌─────────────────────────────────────┐
│  ←  Recipe Search            🔍 ⚙️  │
├─────────────────────────────────────┤
│                                     │
│  🔍 Search Filters                  │
│  ┌─────────────────────────────┐   │
│  │ Search recipes...           │   │
│  └─────────────────────────────┘   │
│                                     │
│  Main Protein:                      │
│  [🐔 Chicken] [🐄 Beef] [🐷 Pork]  │
│  [🥕 Vegetable] [🐟 Fish] [All]    │
│                                     │
│  Max Prep Time:                     │
│  ○ 30 minutes  ● 45 minutes         │
│                                     │
│  [Apply Filters]                    │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  📋 Results (24 recipes)            │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ ┌─────┐                     │   │
│  │ │[IMG]│ Chicken Tikka Masala│   │
│  │ └─────┘ ⏱ 35 min  ⭐ 4.7    │   │
│  │         🍗 Chicken  🌶️ Medium│   │
│  │         [❤️ Save] [+ Add]    │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ ┌─────┐                     │   │
│  │ │[IMG]│ Beef Stroganoff     │   │
│  │ └─────┘ ⏱ 40 min  ⭐ 4.5    │   │
│  │         🥩 Beef  🌶️ Mild     │   │
│  │         [❤️ Save] [+ Add]    │   │
│  └─────────────────────────────┘   │
│                                     │
│  [Load More...]                     │
│                                     │
└─────────────────────────────────────┘
│  🏠  🔍  📅  ⭐  👤                 │
└─────────────────────────────────────┘
```

**Key Features:**
- Prominent search bar
- Visual protein selection buttons
- Time filter (30/45 minutes)
- Recipe cards with key info
- Quick actions (Save, Add to menu)
- Infinite scroll for results

---

## 3. Recipe Detail Screen

```
┌─────────────────────────────────────┐
│  ←  Recipe Detail        ❤️ 📤 ⋮   │
├─────────────────────────────────────┤
│                                     │
│  ┌─────────────────────────────┐   │
│  │                             │   │
│  │      [Recipe Image]         │   │
│  │                             │   │
│  └─────────────────────────────┘   │
│                                     │
│  Chicken Tikka Masala              │
│  ⭐⭐⭐⭐⭐ 4.7 (234 ratings)        │
│                                     │
│  ⏱ 35 min  👥 4 servings  🌶️ Medium│
│  🍗 Chicken  🇮🇳 Indian             │
│                                     │
│  [+ Add to Menu]  [📝 Shopping List]│
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  📝 Description                     │
│  A creamy and flavorful Indian     │
│  dish with tender chicken in a     │
│  rich tomato-based sauce...        │
│                                     │
│  🛒 Ingredients (4 servings)        │
│  ☐ 500g chicken breast             │
│  ☐ 200ml yogurt                    │
│  ☐ 400g tomatoes (canned)          │
│  ☐ 2 onions                        │
│  ☐ 3 cloves garlic                 │
│  ☐ Ginger, spices...               │
│                                     │
│  [✓ All available in Danish stores]│
│                                     │
│  👨‍🍳 Instructions                    │
│  1. Marinate chicken in yogurt...  │
│  2. Sauté onions and garlic...     │
│  3. Add tomatoes and spices...     │
│  4. Cook chicken until tender...   │
│  5. Finish with cream...           │
│                                     │
│  📊 Nutrition (per serving)         │
│  Calories: 380 | Protein: 32g     │
│  Carbs: 18g | Fat: 20g            │
│                                     │
│  💬 Reviews (234)                   │
│  ⭐⭐⭐⭐⭐ "Delicious!" - Maria     │
│  ⭐⭐⭐⭐☆ "Easy to make" - Lars    │
│                                     │
└─────────────────────────────────────┘
```

**Key Features:**
- Large hero image
- Key metrics at a glance
- Add to menu button (primary action)
- Checkable ingredient list
- Danish availability indicator
- Step-by-step instructions
- Nutrition information
- User reviews and ratings

---

## 4. Weekly Menu Planner Screen

```
┌─────────────────────────────────────┐
│  ←  Weekly Menu          📅 ⚙️ 📤  │
├─────────────────────────────────────┤
│                                     │
│  Week of Feb 10-16, 2026            │
│  ◀ [This Week] ▶                    │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ MONDAY                      │   │
│  │ ┌─────┐                     │   │
│  │ │[IMG]│ Chicken Stir-Fry    │   │
│  │ └─────┘ ⏱ 30 min           │   │
│  │         [View] [✏️] [🗑️]    │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ TUESDAY                     │   │
│  │ ┌─────┐                     │   │
│  │ │[IMG]│ Beef Tacos          │   │
│  │ └─────┘ ⏱ 35 min           │   │
│  │         [View] [✏️] [🗑️]    │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ WEDNESDAY                   │   │
│  │                             │   │
│  │    [+ Add Recipe]           │   │
│  │                             │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ THURSDAY                    │   │
│  │                             │   │
│  │    [+ Add Recipe]           │   │
│  │                             │   │
│  └─────────────────────────────┘   │
│                                     │
│  [Continue for Fri, Sat, Sun...]   │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  [📝 Generate Shopping List]        │
│  [🔄 Auto-Fill Week]                │
│                                     │
└─────────────────────────────────────┘
│  🏠  🔍  📅  ⭐  👤                 │
└─────────────────────────────────────┘
```

**Key Features:**
- Week navigation (previous/next)
- Day-by-day layout
- Recipe cards with quick actions
- Empty slots with add button
- Generate shopping list action
- Auto-fill suggestions

---

## 5. Shopping List Screen

```
┌─────────────────────────────────────┐
│  ←  Shopping List        ✓ 📤 🗑️  │
├─────────────────────────────────────┤
│                                     │
│  Week of Feb 10-16, 2026            │
│                                     │
│  Progress: ████████░░ 8/10 items    │
│                                     │
│  🥩 Proteins                        │
│  ☑ 500g chicken breast              │
│  ☑ 400g ground beef                 │
│  ☐ 300g pork tenderloin             │
│                                     │
│  🥬 Vegetables                      │
│  ☑ 2 onions                         │
│  ☑ 3 bell peppers                   │
│  ☐ 200g mushrooms                   │
│  ☐ 1 head broccoli                  │
│                                     │
│  🥫 Pantry                          │
│  ☑ 400g canned tomatoes             │
│  ☐ Soy sauce                        │
│  ☐ Olive oil                        │
│                                     │
│  🧀 Dairy                           │
│  ☑ 200ml cream                      │
│  ☑ 150g cheese                      │
│                                     │
│  🌾 Grains & Pasta                  │
│  ☐ 500g rice                        │
│  ☐ 400g pasta                       │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  [+ Add Custom Item]                │
│                                     │
│  [📧 Email List] [📋 Copy]          │
│                                     │
└─────────────────────────────────────┘
│  🏠  🔍  📅  ⭐  👤                 │
└─────────────────────────────────────┘
```

**Key Features:**
- Progress indicator
- Categorized items
- Checkable items
- Add custom items
- Share/export options
- Quantities included

---

## 6. User Profile Screen

```
┌─────────────────────────────────────┐
│  ←  Profile                  ⚙️ 🚪 │
├─────────────────────────────────────┤
│                                     │
│       ┌─────────┐                   │
│       │  [👤]   │                   │
│       └─────────┘                   │
│                                     │
│       Maria Jensen                  │
│       maria@email.dk                │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  📊 Your Stats                      │
│  • 47 recipes saved                 │
│  • 12 weeks planned                 │
│  • 156 meals cooked                 │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  ⚙️ Preferences                     │
│                                     │
│  Household Size: [2 ▼]             │
│                                     │
│  Max Prep Time: [45 min ▼]         │
│                                     │
│  Dietary Restrictions:              │
│  ☐ Vegetarian                       │
│  ☐ Vegan                            │
│  ☐ Gluten-free                      │
│  ☐ Dairy-free                       │
│                                     │
│  Allergies:                         │
│  ☑ Nuts                             │
│  ☐ Shellfish                        │
│  ☐ Eggs                             │
│                                     │
│  Favorite Proteins:                 │
│  ☑ Chicken  ☑ Beef  ☐ Pork         │
│  ☑ Fish  ☑ Vegetarian               │
│                                     │
│  Language: [Dansk ▼]                │
│                                     │
│  [Save Preferences]                 │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  ⭐ Saved Recipes (47)               │
│  📖 My Cookbooks (3)                │
│  📊 Cooking History                 │
│  🔔 Notifications                   │
│  ❓ Help & Support                  │
│  📄 Privacy Policy                  │
│                                     │
└─────────────────────────────────────┘
│  🏠  🔍  📅  ⭐  👤                 │
└─────────────────────────────────────┘
```

**Key Features:**
- User avatar and info
- Usage statistics
- Dietary preferences
- Allergy management
- Favorite proteins
- Language selection
- Quick links to features

---

## 7. Add Recipe to Menu Modal

```
┌─────────────────────────────────────┐
│  Add to Menu                    ✕  │
├─────────────────────────────────────┤
│                                     │
│  Chicken Tikka Masala              │
│  ⏱ 35 min  👥 4 servings           │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  Select Week:                       │
│  ◀ [Feb 10-16, 2026] ▶             │
│                                     │
│  Select Day:                        │
│  ┌───┬───┬───┬───┬───┬───┬───┐    │
│  │Mon│Tue│Wed│Thu│Fri│Sat│Sun│    │
│  │ ✓ │ ✓ │   │   │   │   │   │    │
│  └───┴───┴───┴───┴───┴───┴───┘    │
│                                     │
│  Notes (optional):                  │
│  ┌─────────────────────────────┐   │
│  │ Add extra vegetables...     │   │
│  └─────────────────────────────┘   │
│                                     │
│  Servings: [- 4 +]                 │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  [Cancel]           [Add to Menu]  │
│                                     │
└─────────────────────────────────────┘
```

**Key Features:**
- Recipe summary
- Week selector
- Visual day picker
- Optional notes
- Serving adjustment
- Clear actions

---

## 8. Offline Indicator

```
┌─────────────────────────────────────┐
│  ⚠️ You're Offline                  │
│  Changes will sync when connected   │
└─────────────────────────────────────┘
```

**Appears at top when offline**

---

## Responsive Breakpoints

### Mobile (320px - 767px)
- Single column layout
- Bottom navigation
- Full-width cards
- Stacked filters

### Tablet (768px - 1023px)
- Two-column recipe grid
- Side navigation option
- Larger touch targets

### Desktop (1024px+)
- Three-column recipe grid
- Persistent side navigation
- Hover states
- Keyboard shortcuts

---

## Accessibility Features

1. **Screen Reader Support**
   - Semantic HTML
   - ARIA labels
   - Skip navigation links

2. **Keyboard Navigation**
   - Tab order
   - Focus indicators
   - Keyboard shortcuts

3. **Visual**
   - High contrast mode
   - Adjustable font sizes
   - Color-blind friendly palette

4. **Touch Targets**
   - Minimum 44x44px
   - Adequate spacing
   - Clear feedback

---

## Animation & Transitions

- **Page Transitions**: 300ms ease-in-out
- **Button Hover**: 150ms scale(1.05)
- **Card Hover**: 200ms shadow increase
- **Loading States**: Skeleton screens
- **Success Actions**: Checkmark animation
- **Error States**: Shake animation

---

## Interaction Patterns

### Swipe Gestures (Mobile)
- Swipe left on recipe card: Delete
- Swipe right on recipe card: Add to favorites
- Swipe down: Refresh content
- Swipe between weeks: Navigate calendar

### Long Press
- Long press recipe: Quick actions menu
- Long press day: Bulk operations

### Pull to Refresh
- Pull down on lists to refresh data

---

## Loading States

```
┌─────────────────────────────────────┐
│  Loading Recipes...                 │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ ▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░ │   │
│  │ ▓▓▓░░░░░░░░░░░░░░░░░░░░░░░ │   │
│  │ ▓▓░░░░░░░░░░░░░░░░░░░░░░░░ │   │
│  └─────────────────────────────┘   │
│                                     │
│  [Skeleton loading animation]       │
│                                     │
└─────────────────────────────────────┘
```

---

## Error States

```
┌─────────────────────────────────────┐
│         ⚠️                          │
│                                     │
│  Oops! Something went wrong         │
│                                     │
│  We couldn't load the recipes.      │
│  Please check your connection       │
│  and try again.                     │
│                                     │
│  [Try Again]                        │
│                                     │
└─────────────────────────────────────┘
```

---

## Empty States

```
┌─────────────────────────────────────┐
│         📭                          │
│                                     │
│  No recipes yet                     │
│                                     │
│  Start by searching for recipes     │
│  or browse our recommendations      │
│                                     │
│  [Browse Recipes]                   │
│                                     │
└─────────────────────────────────────┘
```

These wireframes provide a comprehensive visual guide for implementing the Weekly Menu Planner PWA with a focus on usability, accessibility, and mobile-first design.