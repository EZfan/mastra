---
'@mastra/rag': patch
---

Fixed character and recursive chunking failing with `RangeError: Maximum call stack size exceeded` on long passages that produce a large number of chunks. Chunks are now appended incrementally instead of being spread into a single `push` call.
