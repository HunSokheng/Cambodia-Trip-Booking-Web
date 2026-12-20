import { env } from 'node:process';

export function readRuntimeEnvironment(name: string): string | undefined {
  return env[name];
}
