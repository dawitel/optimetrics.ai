
# Directory Structure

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
│   │   ├── index.ts
│   │   ├── profile.ts
│   │   ├── twofa.ts
│   ├── app
│   │   ├── api
│   │   │   ├── auth
│   │   │   │   ├── [...all]
│   │   │   │   │   ├── route.ts
│   │   │   │   ├── check-email
│   │   │   │   │   ├── route.ts
│   │   │   │   ├── send-otp
│   │   │   │   │   ├── route.ts
│   │   │   │   └── verify-otp
│   │   │   │       ├── route.ts
│   │   │   └── chapa
│   │   │       └── webhook
│   │   │           ├── route.ts
│   │   ├── auth
│   │   │   ├── error
│   │   │   │   ├── page.tsx
│   │   │   ├── sign-in
│   │   │   │   ├── page.tsx
│   │   │   ├── sign-up
│   │   │   │   ├── page.tsx
│   │   │   └── verify-2fa
│   │   │       ├── page.tsx
│   │   ├── dashboard
│   │   │   ├── analysis
│   │   │   │   ├── page.tsx
│   │   │   ├── kanban
│   │   │   │   ├── page.tsx
│   │   │   ├── overview
│   │   │   │   ├── @bar_stats
│   │   │   │   │   ├── error.tsx
│   │   │   │   │   ├── loading.tsx
│   │   │   │   │   ├── page.tsx
│   │   │   │   └── @sales
│   │   │   │       ├── error.tsx
│   │   │   │       ├── loading.tsx
│   │   │   │       ├── page.tsx
│   │   │   │   ├── error.tsx
│   │   │   │   ├── layout.tsx
│   │   │   ├── product
│   │   │   │   └── [productId]
│   │   │   │       ├── page.tsx
│   │   │   │   ├── page.tsx
│   │   │   └── profile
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
│   │   │   │   ├── ProgressDisplay.tsx
│   │   │   │   ├── SiteUrlForm.tsx
│   │   │   │   ├── analysis-view-page.tsx
│   │   │   └── utils
│   │   ├── auth
│   │   │   └── components
│   │   │       ├── google-auth-button.tsx
│   │   │       ├── sigin-view.tsx
│   │   │       ├── twofa-setup-form.tsx
│   │   │       ├── user-auth-form.tsx
│   │   │       ├── user-totp-form.tsx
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
│   │   │       ├── area-graph-skeleton.tsx
│   │   │       ├── area-graph.tsx
│   │   │       ├── bar-graph-skeleton.tsx
│   │   │       ├── bar-graph.tsx
│   │   │       ├── overview.tsx
│   │   │       ├── pie-graph-skeleton.tsx
│   │   │       ├── pie-graph.tsx
│   │   │       ├── recent-sales-skeleton.tsx
│   │   │       ├── recent-sales.tsx
│   │   ├── payment
│   │   │   └── components
│   │   │       ├── PricingCard.tsx
│   │   ├── products
│   │   │   └── components
│   │   │       └── product-tables
│   │   │           ├── cell-action.tsx
│   │   │           ├── columns.tsx
│   │   │           ├── product-table-action.tsx
│   │   │           ├── use-product-table-filters.tsx
│   │   │       ├── product-form.tsx
│   │   │       ├── product-listing.tsx
│   │   │       ├── product-view-page.tsx
│   │   └── profile
│   │       ├── components
│   │       │   ├── profile-create-form.tsx
│   │       │   ├── profile-view-page.tsx
│   │       └── utils
│   │           ├── form-schema.ts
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