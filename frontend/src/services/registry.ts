import type { ICoreServices } from '@/services/contracts/core';
import type { IExternalServices } from '@/services/contracts/external';
import { coreApiService } from '@/services/api/coreApiService';
import { withHarnessChatDemo } from '@/services/api/harnessChatDemo';
import { coreMockService } from '@/services/mock/coreMockService';
import { externalMockService } from '@/services/mock/externalMockService';

const coreMode = import.meta.env.VITE_DATA_MODE === 'api' ? 'api' : 'mock';

/**
 * 统一服务注册表（Adapter 入口）
 * 核心实连区与外部扩展区保持独立边界，UI 组件只通过此注册表与 Store 交互。
 */
export const services: {
  mode: 'mock' | 'api';
  core: ICoreServices;
  external: IExternalServices;
} = {
  mode: coreMode,
  core: import.meta.env.VITE_CHAT_MODE === 'harness-demo'
    ? withHarnessChatDemo(coreMockService)
    : coreMode === 'api' ? coreApiService : coreMockService,
  external: externalMockService,
};
