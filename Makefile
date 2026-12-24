check: typecheck lint test gallery theme registry

typecheck:
	npm run typecheck

lint:
	npm run lint

test:
	npm test

gallery:
	npm run check:gallery

theme:
	npm run check:theme

registry:
	npm run check:registry

.PHONY: check typecheck lint test gallery theme registry
