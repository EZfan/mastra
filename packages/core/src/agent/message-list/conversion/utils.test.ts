import { describe, expect, it } from 'vitest';

import type { MessageInput } from '../types';
import { messagesAreEqual } from './utils';

// Role is part of message identity: identical id/content/parts with different
// roles must not compare equal, or MessageList can drop a real role change as
// a duplicate. Each format below is shaped so TypeDetector routes it to its
// own branch of messagesAreEqual.
const formats: Array<{
  name: string;
  message: (role: 'user' | 'assistant', text: string) => MessageInput;
}> = [
  {
    name: 'MastraDBMessage',
    message: (role, text) => ({
      id: 'm1',
      role,
      createdAt: new Date(0),
      content: { format: 2 as const, parts: [{ type: 'text' as const, text }] },
    }),
  },
  {
    name: 'AIV4 UI message',
    message: (role, text) => ({ id: 'm1', role, content: text, parts: [{ type: 'text' as const, text }] }),
  },
  {
    name: 'AIV4 Core message',
    // A tool-call part with `args` is the v4 shape; v5 uses `input`.
    message: (role, text) => ({
      role,
      content: [{ type: 'tool-call' as const, toolCallId: 'call-1', toolName: text, args: {} }],
    }),
  },
  {
    name: 'AIV5 UI message',
    // A reasoning part carrying `text` is the v5 shape; v4 uses `reasoning`.
    message: (role, text) => ({ id: 'm1', role, parts: [{ type: 'reasoning' as const, text }] }),
  },
  {
    name: 'AIV5 Model message',
    message: (role, text) => ({ role, content: text }),
  },
];

describe('messagesAreEqual', () => {
  it.each(formats)('$name: different roles with identical content are not equal', ({ message }) => {
    expect(messagesAreEqual(message('user', 'hi'), message('assistant', 'hi'))).toBe(false);
  });

  it.each(formats)('$name: same role and identical content are equal', ({ message }) => {
    expect(messagesAreEqual(message('user', 'hi'), message('user', 'hi'))).toBe(true);
    expect(messagesAreEqual(message('assistant', 'hi'), message('assistant', 'hi'))).toBe(true);
  });

  it.each(formats)('$name: same role with different content are not equal', ({ message }) => {
    expect(messagesAreEqual(message('user', 'hi'), message('user', 'bye'))).toBe(false);
  });
});
