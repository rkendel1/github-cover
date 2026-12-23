# How to publish it

[← How this is made](how-it-works.md)

The site is a folder of files. It can go to any host that serves files over HTTPS. Nothing here has been published, and no setting outside this repository has been changed.

## See it now

You need Node 22 or later.

```bash
npm ci --ignore-scripts && npm run dev
```

It prints an address on your own computer.

## What has to be decided

1. **The address.** It goes into `profile/config.json` as `site`, for example `"https://example.com/"`, with a slash at the end. The pages, the profile and the picture for shared links use it.
2. **The words.** `node profile/approval.mjs` writes them all to `review/first-person-copy.md`. After reading them, Randy Kendel runs `node profile/approval.mjs --approve`. Any later change to a word needs a new approval.
3. **The host.** Either of the two below.

## With GitHub Pages

1. In the repository settings, under Pages, choose GitHub Actions as the source.
2. For a domain of your own, enter it there and set the DNS records that GitHub names.
3. Merge to `main`. The workflow `site.yml` builds, tests, and publishes only if the address is set and the words are approved.

## With another host

```bash
npm ci --ignore-scripts && npm run build
```

Upload `dist/`. The files must be served with their usual types, `.wasm` as `application/wasm`. The security policy is in the pages, so no header is needed. If the host can set headers, `X-Content-Type-Options: nosniff` and `Content-Security-Policy: frame-ancestors 'none'` are useful additions. The experiments work with both.

After publishing, this checks that the pages answer at the chosen address:

```bash
npm run check:live
```

## The profile

GitHub shows a profile page only from a repository that has the same name as the account. This repository has another name. Either it is renamed, or `README.md`, `assets/`, `proofs/` and `docs/` are copied to a repository with that name. Both are decisions for later. The site does not depend on either.
