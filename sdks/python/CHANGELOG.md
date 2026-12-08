## 0.0.3 (2026-12-08)

No user-facing changes were recorded for this release.

## 0.0.2 (2026-12-08)

### Features

- **react-core:** read and buy billing bundles on the auth domain with only a publishable key ([c2e7c8f](https://github.com/conjoin-cloud/conjoin-sdk/commit/c2e7c8f8b9a025453058363ec63774d90f73e76e))
- **python:** send each operation's declared headers and only the credential its security entry names ([c0728b2](https://github.com/conjoin-cloud/conjoin-sdk/commit/c0728b22c9e4164669fc10175134275bc29e4a34))
- **python:** generate every call from both OpenAPI documents with safe retries ([0b44311](https://github.com/conjoin-cloud/conjoin-sdk/commit/0b44311116efb12d95f6848fcf8722fda7d140e7))
- **python:** consolidate trace id implementation for python ([78d1f53](https://github.com/conjoin-cloud/conjoin-sdk/commit/78d1f534054e5156f31b57261587fa9ce4df1988))
- **ci:** add GitHub Actions workflow for Python package publishing, including version validation and support for PyPI and TestPyPI ([4b0e3bf](https://github.com/conjoin-cloud/conjoin-sdk/commit/4b0e3bf49164476590a67b058e150ae014b8c6f2))
- **python:** add example scripts  and update readme ([31aeb42](https://github.com/conjoin-cloud/conjoin-sdk/commit/31aeb42297c9f20b0d032503b3bd7cfc2e995150))
- **python:** add AI and storage resource implementations ([ec3b6ca](https://github.com/conjoin-cloud/conjoin-sdk/commit/ec3b6ca295a02fc0fd486d677a3e0e1dea7a7731))
- **python:** integrate code generation for SDK resources and enhance README documentation ([3378b73](https://github.com/conjoin-cloud/conjoin-sdk/commit/3378b73531133ea01977ac7287cfe47dd25a9313))
- **python:** implement core functionality for Conjoin SDK with sync and async clients ([760f0b1](https://github.com/conjoin-cloud/conjoin-sdk/commit/760f0b10e5dc068a286cb6cb2f395770a013561e))
- **python:** scaffold initial Python SDK ([382a1a7](https://github.com/conjoin-cloud/conjoin-sdk/commit/382a1a738bb952f173dbb08457405a614cc671f2))

### Fixes

- **sdk:** drop caller headers that repeat the version headers in any case, so that a request carries one API version ([ebcf26a](https://github.com/conjoin-cloud/conjoin-sdk/commit/ebcf26a31103f78418dd9afc181551c38a8893b8))
- **sdk:** refuse redirects so that a step-up token or portal ticket never reaches another host ([c299593](https://github.com/conjoin-cloud/conjoin-sdk/commit/c2995933788d28e2524671e3ed4078dd9f7f1e5a))
- **sdk:** send a list's next cursor where its operation takes the cursor, so POST lists page through the body ([a5d8409](https://github.com/conjoin-cloud/conjoin-sdk/commit/a5d8409572a142555ffec30b5d20a3f9dc4b00af))
- **python:** stop cursor loops during manual pagination ([d32a1f4](https://github.com/conjoin-cloud/conjoin-sdk/commit/d32a1f4e4398de536b7023c9b70c994e55080a19))
- **python:** retry truncated responses and bound buffered bodies ([e327fd1](https://github.com/conjoin-cloud/conjoin-sdk/commit/e327fd18b9b859b4ccc25d7ccb583155a57ea89f))
- **deps:** update dependency pyright to \>=1\.1\.410,\<2 ([6a0976b](https://github.com/conjoin-cloud/conjoin-sdk/commit/6a0976b2941c2b560fa5c11512f2b0a629a92b22))
- **deps:** update dependency httpx to \>=0\.28\.1,\<1 ([d92d90e](https://github.com/conjoin-cloud/conjoin-sdk/commit/d92d90ed3556b7579e3ba66eb97ccb9d1be12291))

### Refactors

- **python:** update command execution in project\.json, enhance type checking and linting configurations, and improve code readability in generated models ([ca4e501](https://github.com/conjoin-cloud/conjoin-sdk/commit/ca4e5012e3ee12026e2ea07e30176f01d50cfb94))

### Documentation

- update README files for Python and TypeScript SDKs, enhancing clarity on installation, usage, and SDK structure ([b5be011](https://github.com/conjoin-cloud/conjoin-sdk/commit/b5be01112453bc87524c75484d783f637a943b23))
- enhance contributing and README documentation for Python SDK setup, add development commands, and clarify project structure ([40ef45c](https://github.com/conjoin-cloud/conjoin-sdk/commit/40ef45c8a14c0217346d41d9bee006ea4155dd7f))

### Other Changes

- **react-core:** keep useCheckout on its main behaviour and drop card saving from the publishable-key hooks ([86438bb](https://github.com/conjoin-cloud/conjoin-sdk/commit/86438bba51042bef1ea48a622e97107b59f6fcfd))
- **sdk:** regenerate every SDK from develop, where each Messaging message has one GET read ([ea3562e](https://github.com/conjoin-cloud/conjoin-sdk/commit/ea3562efc1ffe8128a1e5f10e179eb060d2800bd))
- **sdk:** keep only the cases that catch a duplicate write or a leaked credential ([033d7f3](https://github.com/conjoin-cloud/conjoin-sdk/commit/033d7f316462aba24871dac9b01f61db03eb867c))
- **spec:** take the API documents from develop, where chat completions answer in the OpenAI format ([b2dbde0](https://github.com/conjoin-cloud/conjoin-sdk/commit/b2dbde0206c8ccdf2225434453cbf41ec20a1372))
- **sdk:** drop the body cursor for POST lists, since every Messaging list moves to GET ([b641e37](https://github.com/conjoin-cloud/conjoin-sdk/commit/b641e371f2e4b82068caf0f2fbe3f469774f88f2))
- point repository references at the conjoin-cloud organisation ([328beef](https://github.com/conjoin-cloud/conjoin-sdk/commit/328beef039ff557d438699616e9d2bd6a265d682))
- refactor release process for Python and TypeScript SDKs ([640fb75](https://github.com/conjoin-cloud/conjoin-sdk/commit/640fb7560754d3f77bba5b68d503b0f62f6cda7e))
- **puthon:** add AI inference and storage endpoint tests ([da0eff5](https://github.com/conjoin-cloud/conjoin-sdk/commit/da0eff5402b3419fdf2fd583aa723d455debed47))
