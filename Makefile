PORT ?= 5173
BIN := node_modules/.bin

.PHONY: dev build preview test

node_modules: package.json
	bun install
	@touch node_modules

# Serves the app with the repo beside it (so ?src=examples/... works). Save (Ctrl/⌘ S) and Auto-save
# write a ?src .md back to disk (see vite.config.js).
dev: | node_modules
	@echo "Example: http://localhost:$(PORT)/?src=examples/acme-faq/faq.md"
	$(BIN)/vite --port $(PORT)

# The site GitHub Pages publishes, in dist/ (with examples/ beside it).
build: test
	$(BIN)/vite build
	cp -R examples dist/
	touch dist/.nojekyll

preview: build
	$(BIN)/vite preview --port $(PORT)

test: | node_modules
	bun test
