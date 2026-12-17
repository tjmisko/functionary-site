---
type: note
title: "The compliance code no run ever reached"
dek: "We found about 6,300 lines of tested compliance code that a real run never called, and deleted most of it."
date: 2026-08-14
draft: false
---

One of our first design documents, in April, proposed that the compiler should know which regulatory regimes a tenant had switched on (GDPR, HIPAA and so on) and check every block that touched health or financial data against them. Coding agents built it at the start of May. Regime matching, constraint enforcement, decryption scopes and assessment records came to about 4,500 lines with unit tests, and five compliance blocks went into the palette.

In August we audited what actually ran. The compile step that should have called the regime matcher never did, and a comment there marked the gap. The five blocks had no entry in the factory that builds blocks at run time, so any you placed on the canvas would fail. The one gate that was wired guarded triggers whose events went into a channel nothing read. A PII validator was the only compliance check a real run could reach.

The audit called it compliance theater. A reviewer would reasonably assume code like that enforced something, which in a product sold on showing what runs is the worst place to be. It offered two options, wire all of it or delete it, and ruled out leaving it as it was. Tristan chose deletion. The PII validator and the few connected pieces stayed, and the rest can come back from git history if a customer needs it.

It took a while to go. In November one commit existed only to remove compliance mentions a merge had brought back.
