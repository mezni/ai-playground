# Quickstart: Frontend & UX - Agent Foundry

**Created**: 2026-12-03
**Feature**: specs/001-frontend-ux
**Purpose**: Runnable validation scenarios that prove the feature works end-to-end

## Prerequisites

Before running any validation scenarios, ensure the following are set up:

1. **Node.js**: Version 18+ recommended (compatible with React 18 / Tailwind CSS 3)
2. **pnpm**: Package manager (recommended over npm/yarn for lockfile integrity)
3. **Modern browser**: Chrome, Firefox, Safari, or Edge (latest version)
4. **Git**: For cloning/reverting any changes during validation

## Environment Setup

### 1. Clone the Agent Foundry repository (if not already done)
```bash
git clone <repository-url>
cd agent-foundry
```

### 2. Install dependencies
```bash
pnpm install
```

### 3. Build the frontend
```bash
pnpm run build
```
- This compiles React components, Tailwind CSS, and static assets
- Outputs to `dist/` or `build/` directory
- Verifies no TypeScript errors (`pnpm run type-check` optional)

### 4. Start development server
```bash
pnpm run dev
```
- Server runs at `http://localhost:3000` (or configured port)
- Hot Module Replacement (HMR) enabled for rapid iteration
- Dashboard accessible at `/dashboard` route
- Agent creation wizard at `/agents/create` route

### 5. Verify authentication setup
```bash
# For prototype profile: use email/password login
# Navigate to /login and authenticate with test credentials
# Test user: prototype profile with email/password auth per user clarification Q1 Option A
```

## Validation Scenarios

### Scenario 1: Dashboard Access & Viewport Rendering
**Purpose**: Verify SC-002 (viewport compatibility) and P1 user story (View Agent Dashboard)

**Steps**:
1. Start the development server (`pnpm run dev`)
2. Open the browser and navigate to `http://localhost:3000/dashboard`
3. Verify the dashboard interface loads within 2 seconds (SC-001 timing)
4. Open Chrome DevTools → Toggle device toolbar (Ctrl+Shift+I, then device icon)
5. Test three viewports:
   - **Mobile**: 375px width — dashboard should be fully functional, no horizontal scrolling, all primary sections visible
   - **Tablet**: 768px width — dashboard should adapt; sidebar may collapse to bottom; touch targets minimum 44px
   - **Desktop**: 1440px width — full dashboard layout with all sections; no layout breakage
6. Verify WCAG 2.1 AA color contrast: use DevTools Accessibility panel; inspect text and interactive elements; no contrast violations should be flagged (Gate 3: Safe by Default)

**Expected Outcomes**:
- Dashboard loads in under 2 seconds on all viewports
- No horizontal scrolling on any viewport
- Accessibility panel shows no critical/serious contrast violations
- Readiness score displayed within acceptable time

**Pass/Fail Criteria**:
- ✅ Pass: All three viewports render correctly; load time < 2s; no accessibility contrast violations
- ❌ Fail: Any viewport shows horizontal scrolling; load time > 2s; accessibility violations flagged

---

### Scenario 2: Agent Creation Workflow
**Purpose**: Verify SC-001 (5-min creation workflow) and P2 user story (Create New Agent)

**Steps**:
1. Ensure user is authenticated (login with prototype email/password per Q1 Option A)
2. Navigate to `http://localhost:3000/agents/create` — agent creation wizard
3. **Step 1**: Fill in required fields (agent name, role, goal)
   - Agent name: `test-agent-demo`
   - Role: `Support Agent`
   - Goal: `Answer general workspace FAQs from approved documentation`
4. **Step 2**: Click "Next" or "Continue" to proceed to model/configuration selection
5. **Step 3**: Select default model (or configure model, memory, tools as optional)
6. **Step 4**: Click "Finish" to create the agent
7. **Timeline**: Track time from dashboard entry to agent visibility; should be under 5 minutes (SC-001)

**Optional: Test abandoned flow**
7. Start the wizard, click "Cancel" or navigate away before completion
8. Verify no agent is created (check dashboard; agent should not appear)
9. Verify user is returned to dashboard without errors

**Expected Outcomes**:
- Agent created successfully in under 5 minutes
- Abandoned flow returns user to dashboard without errors
- Agent appears on dashboard with correct role and goal

**Pass/Fail Criteria**:
- ✅ Pass: Agent created under 5 min; abandon flow works cleanly
- ❌ Fail: Creation takes > 5 min; errors during wizard; agent not persisted

---

### Scenario 3: Agent Configuration & Settings
**Purpose**: Verify P3 user story (Configure Agent Settings) and FR-005 (preserve preferences)

**Steps**:
1. Create an agent via Scenario 2 (or use existing agent on dashboard)
2. Navigate to agent's settings/configuration page (typically via gear icon or "Settings" link)
3. **Test 1**: Modify the agent's theme (light ↔ dark toggle)
   - Verify UI theme switches immediately
   - Verify preference persists (refresh page; theme should persist — FR-005)
4. **Test 2**: Modify memory or retrieval settings (if applicable)
   - Toggle retrieval enabled/disabled
   - Verify setting is saved and takes effect
5. **Test 3**: Click "Reset to defaults"
   - Verify all settings revert to original values
   - Verify confirmation message displayed

**Expected Outcomes**:
- Theme toggle works immediately and persists across page reload
- Memory/retrieval settings save and take effect
- Reset function clears all modifications with confirmation

**Pass/Fail Criteria**:
- ✅ Pass: Theme persists; settings save; reset works with confirmation
- ❌ Fail: Theme does not persist; settings not saved; reset fails or errors

---

### Scenario 4: Accessibility Compliance Audit
**Purpose**: Verify SC-004 (WCAG 2.1 AA compliance) and Gate 3 (Safe by Default)

**Steps**:
1. With dashboard loaded, open Chrome DevTools → Audits tab
2. Run a Lighthouse audit with these categories selected:
   - Accessibility
   - Best Practices
   - Performance (optional but recommended)
3. Review the accessibility score and detailed results
4. Inspect specific elements for color contrast using DevTools Accessibility panel
5. Verify all form inputs, buttons, and interactive elements have sufficient contrast ratio (minimum 4.5:1 for AA, 3:1 for large text)

**Expected Outcomes**:
- Lighthouse accessibility score of 90+ (ideally 100)
- No color contrast violations below 4.5:1 ratio for normal text
- All interactive elements have adequate touch target size (44px minimum)

**Pass/Fail Criteria**:
- ✅ Pass: Accessibility score ≥ 90; no contrast violations; touch targets ≥ 44px
- ❌ Fail: Accessibility score < 90; contrast ratios below 4.5:1; touch targets too small

---

### Scenario 5: Keyboard Navigation Workflow
**Purpose**: Verify FR-003 (keyboard navigation) and P1/P2 user stories

**Steps**:
1. Navigate to dashboard using only keyboard (Tab/Shift+Tab to move focus; Enter/space to activate)
2. Tab through all interactive elements: dashboard links, buttons, navigation items
3. Navigate through agent creation wizard using only Tab (Shift+Tab to reverse); verify Tab order is logical
4. Press Escape key at any point; verify focus returns to last reasonable element or closes current modal/panel
5. Test agent creation from start to finish using only keyboard (no mouse)

**Expected Outcomes**:
- All interactive elements reachable via Tab in logical order
- Escape key dismisses modals/panels without errors
- Full agent creation workflow completable via keyboard alone

**Pass/Fail Criteria**:
- ✅ Pass: All elements reachable via Tab; Escape works; full workflow keyboard-complete
- ❌ Fail: Elements focus-trapped; Escape doesn't work; cannot complete workflow without mouse

---

## Post-Validation

### Verifying All Success Criteria

| Success Criterion | Validation Scenario | Required Result |
|---|---|---|
| SC-001 | Scenario 2 (Agent Creation) | Creation under 5 minutes |
| SC-002 | Scenario 1 (Dashboard Viewport) | All 3 viewports render correctly; no horizontal scrolling |
| SC-003 | Post-survey or System Usability Scale (SUS) | 90% of users rate usability as "positive" or above |
| SC-004 | Scenario 4 (Accessibility Audit) | Lighthouse accessibility ≥ 90; no WCAG 2.1 AA violations |

### Cleanup

After validation:
```bash
# Stop the development server (Ctrl+C in terminal)
# Optional: clear localStorage for fresh state
pnpm exec playwright test  # run full test suite if available
```

### Next Steps

If all scenarios pass:
- Specification is validated and ready for planning phase
- Proceed to `/speckit.plan` for detailed implementation planning
- Generated artifacts (research.md, data-model.md, contracts/, quickstart.md) serve as design foundation

If any scenario fails:
- Review failing scenario and update specification/design as needed
- Re-run validation after fixes
- Maximum 3 validation iterations before documenting remaining issues

---

**Note**: This quickstart guide is designed as a validation/run guide only. It documents prerequisites, setup commands, test scenarios, and expected outcomes without including full implementation code, model/service/controller bodies, migrations, or complete test suites. Implementation details belong in `tasks.md` and the implementation phase. The guide focuses on end-user-visible outcomes and measurable success criteria per the specification's quality requirements.