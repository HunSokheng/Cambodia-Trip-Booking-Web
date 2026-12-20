type RuntimeEnvironment = typeof globalThis & {
  process?: {
    env?: Record<string, string | undefined>;
  };
};

export function readRuntimeEnvironment(name: string): string | undefined {
  return (globalThis as RuntimeEnvironment).process?.env?.[name];
}
