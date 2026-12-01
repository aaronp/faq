PORT ?= 5173
BIN := node_modules/.bin

.PHONY: dev build preview test snapshot publish bump-patch bump-minor bump-major

node_modules: package.json
	bun install
	@touch node_modules

# Serves the app with the repo beside it (so ?src=examples/... works). Save (Ctrl/⌘ S) and Auto-save
# write a ?src .md back to disk (see server.mjs). `bin/faq.mjs <file>` does the same without Vite.
dev: | node_modules
	@echo "Example: http://localhost:$(PORT)/?src=examples/acme-faq/faq.md"
	$(BIN)/vite --port $(PORT)

# The site GitHub Pages publishes, in dist/ (with examples/ and spec.md beside it).
build: test snapshot
	$(BIN)/vite build
	cp -R examples spec.md dist/
	touch dist/.nojekyll

preview: build
	$(BIN)/vite preview --port $(PORT)

test: | node_modules
	bun test

# The example's dashboard card and badge → examples/acme-faq/card.json and badge.svg
snapshot:
	node bin/faq.mjs card examples/acme-faq/faq.md
	node bin/faq.mjs badge examples/acme-faq/faq.md

# Bumps package.json, commits and tags v<version> (needs a clean tree)
bump-patch bump-minor bump-major:
	npm version $(@:bump-%=%)

# Publishes @pritzlaff/faq to npm. Bump first: make bump-patch|bump-minor|bump-major
publish: test
	npm publish
