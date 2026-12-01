import type { IExternalServices } from '@/services/contracts/external';
import { SEED_AUTOMATION_POLICY, SEED_EXTERNAL_BINDINGS } from '@/services/mock/seed';
import type { AutomationMemoryPolicy, ExternalChannelBinding } from '@/types/domain';

let bindingsState: ExternalChannelBinding[] = structuredClone(SEED_EXTERNAL_BINDINGS);
let policyState: AutomationMemoryPolicy = structuredClone(SEED_AUTOMATION_POLICY);

export const externalMockService: IExternalServices = {
  channels: {
    async listBindings() {
      return structuredClone(bindingsState);
    },
    async toggleCapability(bindingId, key) {
      bindingsState = bindingsState.map((item) =>
        item.id === bindingId
          ? {
              ...item,
              capabilities: {
                ...item.capabilities,
                [key]: !item.capabilities[key],
              },
            }
          : item,
      );
      const updated = bindingsState.find((item) => item.id === bindingId);
      if (!updated) throw new Error(`未找到外部绑定: ${bindingId}`);
      return structuredClone(updated);
    },
    async toggleConnection(bindingId) {
      bindingsState = bindingsState.map((item) =>
        item.id === bindingId ? { ...item, connected: !item.connected } : item,
      );
      const updated = bindingsState.find((item) => item.id === bindingId);
      if (!updated) throw new Error(`未找到外部绑定: ${bindingId}`);
      return structuredClone(updated);
    },
  },
  automation: {
    async getPolicy() {
      return structuredClone(policyState);
    },
    async updatePolicy(patch) {
      policyState = { ...policyState, ...patch };
      return structuredClone(policyState);
    },
  },
};
