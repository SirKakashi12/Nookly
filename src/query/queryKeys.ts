export const queryKeys = {
  connection: ['connection'] as const,
  communities: {
    all: ['communities'] as const,
    list: () => ['communities', 'list'] as const,
  },
};
