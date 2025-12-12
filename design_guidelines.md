# Expense Tracker - Design Guidelines (Compacted)

## Architecture

### Authentication
**Required** - Backend sync with device management.

**Implementation:**
- SSO: Apple (iOS) + Google (Android/cross-platform), email/password fallback
- Device registration with unique keys for multi-device sync
- Account features: name/email display, device list + revoke, privacy toggle (data masking, sync), data retention (1yr default), export (CSV/JSON)
- **Delete Account**: Settings > Account > Delete Account (confirm: type "DELETE")
- Privacy Policy & Terms links
- Login: SSO buttons, email/password, "Skip for now" (local-only mode)

### Navigation
**4 Tabs + FAB:**
1. **Home** - Transactions list & summary
2. **Analytics** - Charts & insights
3. **Categories** - Category/payee management
4. **Profile** - Settings & account

**FAB** (bottom-right, above tabs):
- Primary: "Add Transaction"
- Opens bottom sheet: "Add Manually" / "Import from SMS"

**Modals/Stacks:**
- SMS Import, Transaction Detail/Edit, Onboarding, Data Consent

## Screen Specs

### 1. Onboarding (First Launch)
**3-4 full-screen swipeable cards:**
1. Welcome
2. SMS import limitations (manual paste)
3. Privacy (local-first, optional sync)
4. Notification permission

Bottom: Pagination dots + "Get Started" | Top-right: "Skip"  
**Safe Area:** Bottom: insets.bottom + Spacing.xl

### 2. Home Tab
**Header:** "Transactions" title, filter icon, collapsible search  
**Content:**
- Month summary (sticky): Total Spent (red), Received (green), Balance, date range selector
- Grouped list (by date): Bank icon/category badge, Payee (bold), Category (gray), Amount (large, colored), chevron
- Swipe: Edit (blue), Delete (red)
- Empty: Illustration + "Import from SMS" button

**Safe Area:** Top: headerHeight + xl | Bottom: tabBarHeight + fabHeight + xl

### 3. SMS Import (Modal)
**Header:** Cancel | "Import from SMS" | Import (disabled until valid)  
**Content:**
- Info: "Copy SMS from Messages app"
- Multiline input (4+ lines, auto-expand)
- Parse preview: Count badge, card list (checkboxes, default all), warnings (yellow) for unparsed
- First-time consent: "I understand masked data will be uploaded"

**Interaction:** Auto-parse (500ms debounce), progress on import, toast + Home navigation  
**Safe Area:** Top: xl | Bottom: insets.bottom + xl + button height

### 4. Add/Edit Transaction (Modal)
**Header:** Cancel | "Add/Edit Transaction" | Save (disabled until valid)  
**Form:**
- Amount (large, ₹ prefix)
- Type toggle (Debit/Credit pill)
- Category picker (icon grid)
- Payee (autocomplete)
- Date/Time, Bank/Account (optional), Notes (multiline, optional)

**Safe Area:** Top: xl | Bottom: insets.bottom + xl

### 5. Analytics Tab
**Header:** "Analytics", date range selector  
**Content:** Horizontal summary cards (Total, Avg Daily, Top Category), donut chart (category), bar chart (bank), top 5 payees, 30-day line chart  
**Safe Area:** Top: headerHeight + xl | Bottom: tabBarHeight + xl

### 6. Categories Tab
**Header:** "Categories", Edit toggle  
**Content:**
- Categories: 2-col grid (icon, name, monthly total, count)
- Payees: Search, alphabetical list (name, default category, last date)

**Safe Area:** Top: headerHeight + xl | Bottom: tabBarHeight + xl

### 7. Profile Tab
**Header:** "Profile"  
**Content:**
- User card: Avatar (app-themed preset), name, email, edit
- **Grouped sections:**
  - Sync & Devices: Toggle (Auto/Manual/Off), device list
  - Privacy: Mask toggle, retention period
  - Preferences: Currency (₹), theme, notifications
  - Data: Export, usage stats
  - Account: Privacy/Terms links, Delete (red)
  - About: Version, support, rate

**Safe Area:** Top: headerHeight + xl | Bottom: tabBarHeight + xl

## Design System

### Colors
**Primary:** Teal (#14B8A6), Teal Dark (#0D9488 pressed)  
**Semantic:** Red (#EF4444 debit/delete), Green (#10B981 credit/success), Yellow (#F59E0B warnings), Blue (#3B82F6 edit/info)  
**Neutrals (Light/Dark):** 
- Background: #FFF/#111827
- Surface: #F9FAFB/#1F2937
- Border: #E5E7EB/#374151
- Text Primary: #111827/#F9FAFB
- Text Secondary: #6B7280/#9CA3AF

### Typography
- Large Title: 34pt Bold (summaries)
- Title: 28pt Semibold (headers)
- Headline: 17pt Semibold (sections)
- Body: 17pt Regular
- Callout: 16pt Regular
- Subheadline: 15pt Regular
- Footnote: 13pt Regular
- Caption: 12pt Regular
- **Currency:** Tabular numbers

### Components

**Transaction Cards:**
- Background: White/#1F2937, radius 12px, padding 16px, subtle border (no shadow)
- Pressed: Scale 0.98, opacity 0.9

**FAB:**
- 56x56px, radius 28px, gradient (Teal → Teal Dark), white + icon (24px)
- Shadow: offset {0, 2}, opacity 0.10, radius 2
- Position: 16px from bottom-right
- Pressed: Scale 0.92

**Charts:** Primary/semantic colors, interactive tooltips (300ms ease), gradient empty states

**Icons:** Feather (@expo/vector-icons), 20/24/28px, bank fallback = colored circle + initials

**Forms:** Height 48px, radius 8px, focus (2px primary border), error (red border + helper text)

### Assets

**12 Category Icons:** Food (fork/knife), Transportation (car), Shopping (bag), Bills (lightning), Entertainment (film), Healthcare (heart), Education (book), Travel (plane), Groceries (cart), Personal Care (scissors), Investments (trending up), Other (grid)

**3 User Avatar Presets:** Geometric patterns, teal/green gradients, financial symbols (flow, balance, growth), modern/minimal

**3 Onboarding Illustrations:** SMS import flow, privacy shield, analytics preview

**Empty States:** No transactions (wallet), no analytics (chart placeholder), no categories (folder)

### Accessibility
- Touch targets: 44x44px min
- Contrast: 4.5:1 (text), 3:1 (UI)
- Dynamic Type/font scaling support
- Haptics: FAB, destructive actions
- VoiceOver/TalkBack labels on all interactive elements
- Screen reader announcements: errors, loading states

### Spacing System
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- xxl: 48px

**Safe Area Shortcuts:**
- `headerHeight`: Platform-specific (iOS ~96px, Android ~56px)
- `tabBarHeight`: ~50px + insets.bottom
- `fabHeight`: 56px

---

**Token Count Target:** ~1,950 tokens  
**Preserved:** All core guidelines, code values, accessibility rules, color/typography specs, asset requirements, safe areas, and critical dos/don'ts.