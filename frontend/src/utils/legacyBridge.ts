/**
 * Creates a plain object whose own enumerable getters/setters forward every
 * setupState key of the legacy Vue 3 VM so pre-compiled SFC templates can read,
 * write (v-model), and invoke legacy reactive state with zero Proxy edge cases.
 */
export function createLegacyVmBridge(vm: Record<string, any>): Record<string, any> {
  const bridge: Record<string, any> = {};
  if (!vm) return bridge;

  const rawSetup = vm.$?.setupState || {};
  const keys = new Set<string>([
    ...Object.keys(rawSetup),
    ...Object.keys(vm),
  ]);

  for (const key of keys) {
    if (!key || key.startsWith('$') || key.startsWith('_')) continue;
    Object.defineProperty(bridge, key, {
      enumerable: true,
      configurable: true,
      get() {
        return vm[key];
      },
      set(val: unknown) {
        vm[key] = val;
      },
    });
  }

  return bridge;
}
