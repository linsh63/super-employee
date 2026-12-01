import type { AutomationMemoryPolicy, ExternalChannelBinding } from '@/types/domain';

/**
 * 外部接入与扩展能力服务契约（External & Extended Contracts）
 * 在服务层保持与核心实连区独立边界；前端原型期提供完整可交互能力。
 */
export interface IExternalChannelService {
  listBindings(): Promise<ExternalChannelBinding[]>;
  toggleCapability(
    bindingId: string,
    key: keyof ExternalChannelBinding['capabilities'],
  ): Promise<ExternalChannelBinding>;
  toggleConnection(bindingId: string): Promise<ExternalChannelBinding>;
}

export interface IAutomationService {
  getPolicy(): Promise<AutomationMemoryPolicy>;
  updatePolicy(patch: Partial<AutomationMemoryPolicy>): Promise<AutomationMemoryPolicy>;
}

export interface IExternalServices {
  channels: IExternalChannelService;
  automation: IAutomationService;
}
