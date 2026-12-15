.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara921 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara921 demo

grafico:
	./bin/ara921 grafico assets/grafico.svg

serve:
	./bin/ara921 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara921 grafico /tmp/ara921-grafico-check.svg
	diff assets/grafico.svg /tmp/ara921-grafico-check.svg
	./bin/ara921 demo > /dev/null

clean:
	rm -rf node_modules dist
