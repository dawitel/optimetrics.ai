
# Directory Structure

├── .husky
│   └── _
│       ├── .gitignore
│       ├── applypatch-msg
│       ├── commit-msg
│       ├── h
│       ├── husky.sh
│       ├── post-applypatch
│       ├── post-checkout
│       ├── post-commit
│       ├── post-merge
│       ├── post-rewrite
│       ├── pre-applypatch
│       ├── pre-auto-gc
│       ├── pre-commit
│       ├── pre-merge-commit
│       ├── pre-push
│       ├── pre-rebase
│       ├── prepare-commit-msg
├── prisma
│   ├── schema.prisma
│   ├── seed.ts
├── public
│   └── users
│       ├── jane.jpg
│       ├── lisa.jpg
│       ├── mark.jpg
│   ├── next.svg
│   ├── vercel.svg
├── src
│   ├── actions
│   │   ├── authAction.ts
│   │   ├── feedback-actions.ts
│   │   ├── index.ts
│   │   ├── notifications.ts
│   │   ├── profile.ts
│   │   ├── project.ts
│   │   ├── report.ts
│   │   ├── twofa.ts
│   ├── app
│   │   ├── api
│   │   │   ├── auth
│   │   │   │   └── [...all]
│   │   │   │       ├── route.ts
│   │   │   ├── chapa
│   │   │   │   └── webhook
│   │   │   │       ├── route.ts
│   │   │   └── export
│   │   │       └── pdf
│   │   │           ├── route.ts
│   │   ├── auth
│   │   │   ├── error
│   │   │   │   ├── page.tsx
│   │   │   ├── sign-in
│   │   │   │   ├── page.tsx
│   │   │   ├── sign-up
│   │   │   │   ├── page.tsx
│   │   │   ├── verify-2fa
│   │   │   │   ├── page.tsx
│   │   │   └── verify-totp
│   │   │       ├── page.tsx
│   │   ├── dashboard
│   │   │   ├── analysis
│   │   │   │   └── [id]
│   │   │   │       ├── page.tsx
│   │   │   │   ├── page.tsx
│   │   │   ├── feedback
│   │   │   │   └── [id]
│   │   │   │       ├── page.tsx
│   │   │   │   ├── page.tsx
│   │   │   ├── overview
│   │   │   │   ├── error.tsx
│   │   │   │   ├── page.tsx
│   │   │   ├── profile
│   │   │   │   ├── page.tsx
│   │   │   └── reports
│   │   │       └── [id]
│   │   │           ├── page.tsx
│   │   │       ├── page.tsx
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   └── pricing
│   │       ├── page.tsx
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   ├── page.tsx
│   ├── components
│   │   ├── auth
│   │   │   ├── sign-in-form.tsx
│   │   │   ├── sign-out-form.tsx
│   │   │   ├── sign-up-form.tsx
│   │   ├── charts
│   │   │   ├── BarGraph.tsx
│   │   ├── kbar
│   │   │   ├── index.tsx
│   │   │   ├── render-result.tsx
│   │   │   ├── result-item.tsx
│   │   │   ├── use-theme-switching.tsx
│   │   ├── landing-page
│   │   │   ├── FAQSection.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── HeroSection.tsx
│   │   │   ├── PricingSection.tsx
│   │   │   ├── RatingsSection.tsx
│   │   ├── layout
│   │   │   └── ThemeToggle
│   │   │       ├── theme-provider.tsx
│   │   │       ├── theme-toggle.tsx
│   │   │   ├── app-sidebar.tsx
│   │   │   ├── header.tsx
│   │   │   ├── page-container.tsx
│   │   │   ├── providers.tsx
│   │   │   ├── user-nav.tsx
│   │   ├── modal
│   │   │   ├── alert-modal.tsx
│   │   ├── navbar
│   │   │   ├── index.tsx
│   │   ├── providers
│   │   │   ├── theme-provider.tsx
│   │   └── ui
│   │       └── table
│   │           ├── data-table-filter-box.tsx
│   │           ├── data-table-reset-filter.tsx
│   │           ├── data-table-search.tsx
│   │           ├── data-table-skeleton.tsx
│   │           ├── data-table.tsx
│   │       ├── accordion.tsx
│   │       ├── alert-dialog.tsx
│   │       ├── alert.tsx
│   │       ├── avatar.tsx
│   │       ├── badge.tsx
│   │       ├── breadcrumb.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── chart.tsx
│   │       ├── checkbox.tsx
│   │       ├── collapsible.tsx
│   │       ├── command.tsx
│   │       ├── dialog.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── form.tsx
│   │       ├── heading.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── modal.tsx
│   │       ├── popover.tsx
│   │       ├── progress.tsx
│   │       ├── radio-group.tsx
│   │       ├── scroll-area.tsx
│   │       ├── select.tsx
│   │       ├── separator.tsx
│   │       ├── sheet.tsx
│   │       ├── sidebar.tsx
│   │       ├── skeleton.tsx
│   │       ├── slider.tsx
│   │       ├── sonner.tsx
│   │       ├── switch.tsx
│   │       ├── table.tsx
│   │       ├── tabs.tsx
│   │       ├── textarea.tsx
│   │       ├── tooltip.tsx
│   │   ├── Notifications.tsx
│   │   ├── breadcrumbs.tsx
│   │   ├── file-uploader.tsx
│   │   ├── form-card-skeleton.tsx
│   │   ├── icons.tsx
│   │   ├── loader.tsx
│   │   ├── mode-toggle.tsx
│   │   ├── nav-main.tsx
│   │   ├── nav-projects.tsx
│   │   ├── nav-user.tsx
│   │   ├── search-input.tsx
│   │   ├── team-switcher.tsx
│   ├── constants
│   │   ├── data.ts
│   │   ├── landing-page.ts
│   │   ├── mock-api.ts
│   ├── context
│   │   ├── UserContext.tsx
│   ├── features
│   │   ├── analysis
│   │   │   ├── components
│   │   │   │   ├── AnalysisClient.tsx
│   │   │   │   ├── ProgressDisplay.tsx
│   │   │   │   ├── ReviewProgressDisplay.tsx
│   │   │   │   ├── SiteUrlForm.tsx
│   │   │   │   ├── analysis-view-page.tsx
│   │   │   └── utils
│   │   ├── auth
│   │   │   └── components
│   │   │       ├── google-auth-button.tsx
│   │   │       ├── sigin-view.tsx
│   │   │       ├── twofa-setup-form.tsx
│   │   │       ├── twofa-verify-form.tsx
│   │   │       ├── user-auth-form.tsx
│   │   │       ├── user-totp-form.tsx
│   │   ├── feedback
│   │   │   └── components
│   │   │       ├── FeedbackClient.tsx
│   │   │       ├── FeedbackViewClient.tsx
│   │   ├── kanban
│   │   │   ├── components
│   │   │   │   ├── board-column.tsx
│   │   │   │   ├── column-action.tsx
│   │   │   │   ├── kanban-board.tsx
│   │   │   │   ├── kanban-view-page.tsx
│   │   │   │   ├── new-section-dialog.tsx
│   │   │   │   ├── new-task-dialog.tsx
│   │   │   │   ├── task-card.tsx
│   │   │   └── utils
│   │   │       ├── index.ts
│   │   │       ├── store.ts
│   │   ├── overview
│   │   │   └── components
│   │   │       ├── CardSkeleton.tsx
│   │   │       ├── ClientOverView.tsx
│   │   │       ├── bar-graph-skeleton.tsx
│   │   │       ├── bar-graph.tsx
│   │   │       ├── recent-reviews-skeleton.tsx
│   │   │       ├── recent-reviews.tsx
│   │   ├── payment
│   │   │   └── components
│   │   │       ├── PricingCard.tsx
│   │   │       ├── upgrade-plan-button.tsx
│   │   ├── profile
│   │   │   ├── components
│   │   │   │   ├── profile-card.tsx
│   │   │   │   ├── two-fa-modal.tsx
│   │   │   └── utils
│   │   │       ├── form-schema.ts
│   │   └── reports
│   │       └── components
│   │           ├── ReportViewClient.tsx
│   │           ├── ReportsClient.tsx
│   ├── hooks
│   │   ├── use-breadcrumbs.tsx
│   │   ├── use-callback-ref.tsx
│   │   ├── use-controllable-state.tsx
│   │   ├── use-debounce.tsx
│   │   ├── use-mobile.tsx
│   │   ├── use-multistep-form.tsx
│   └── lib
│       ├── auth-client.ts
│       ├── auth-schema.ts
│       ├── auth.ts
│       ├── db.ts
│       ├── logger.ts
│       ├── searchparams.ts
│       ├── types.ts
│       ├── utils.ts
│   ├── middleware.ts
└── types
    ├── index.ts
├── .env
├── .eslintrc.json
├── .gitignore
├── Makefile
├── README.md
├── components.json
├── next-env.d.ts
├── next.config.js
├── package.json
├── pnpm-lock.yaml
├── postcss.config.js
├── tsconfig.json

# End Directory Structure