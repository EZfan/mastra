---
'@mastra/core': patch
---

Fixed `messagesAreEqual` treating messages with different roles as equal when their id and content or parts matched. A role change is now detected as a message change instead of being dropped as a duplicate.
