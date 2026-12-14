# NFLMeta SDKs

Official [NFLMeta](https://nflmeta.org) clients for Python, JavaScript and TypeScript.
Use these libraries to make authenticated requests to the NFLMeta API. They do
not contain the NFLMeta database. Examples and tests use sample values.

## Install

- [Python](sdk/python) — `pip install nflmeta`
- [JavaScript and TypeScript](sdk/typescript) — `npm install @nflmeta/sdk`

See the [SDK guide](https://nflmeta.org/sdk) and [API documentation](https://nflmeta.org/api-docs).
Keep your API key on the server. Access and data use are governed by the
[NFLMeta terms](https://nflmeta.org/terms).

## Run the client tests

From the repository root, with Node.js and Python installed, run

```sh
npm install
npm test
PYTHONPATH=sdk/python/src python3 -m unittest discover -s sdk/python/tests
```

The [MIT license](sdk/LICENSE) covers the SDK code.
