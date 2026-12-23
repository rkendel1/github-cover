---
title: FeltDB
asks: What is FeltDB? | What does FeltDB do? | How does FeltDB handle concurrent writes? | Why build a database? | What are the limits of FeltDB?
terms: database durable state transactions storage version concurrency offline browser
sources: FeltDB | https://feltdb.com || @feltdb/core on npm | https://www.npmjs.com/package/@feltdb/core || Boundry stack map | https://boundry.company/stack/
---
FeltDB is a database for durable application state. A write is acknowledged only once it is durable, several changes commit together or not at all, and every record carries a version so two writers cannot silently overwrite each other. The same API runs in the browser, in Node, on a server or managed. It is published on npm as @feltdb/core and is in public preview. It does not promise exactly-once side effects outside the database.
