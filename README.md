# readme-starter-genie

Generate a practical README from project files.

[![CI](https://github.com/chuzu/readme-starter-genie/actions/workflows/ci.yml/badge.svg)](https://github.com/chuzu/readme-starter-genie/actions/workflows/ci.yml)

## Why

A useful README increases trust and adoption. `readme-starter-genie` inspects common files and creates a solid starter README.

## Install

```bash
npm install -g readme-starter-genie
```

## Usage

```bash
readme-starter-genie
readme-starter-genie --dir ./my-project
readme-starter-genie --output README.md --force
readme-starter-genie --print
```

## Detects

- `package.json` name, description, bin, scripts
- `requirements.txt`
- `Dockerfile`
- `.env.example`
- project tree

## Safety

Existing output files are not overwritten unless you pass `--force`.

## Demo

See [docs/DEMO.md](docs/DEMO.md) for a quick hands-on example.

## Development

```bash
npm run check
```

## License

MIT
