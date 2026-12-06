import type { ChatStreamUpdate } from '@/types/domain';

export const DEMO_REPLAYS: Record<string, { elapsedMs: number; frames: Array<{ ms: number; update: ChatStreamUpdate }> }> = {
  "demo-answer-02-02": {
    "frames": [
      {
        "ms": 14611,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "running"
        }
      },
      {
        "ms": 19694,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "completed",
          "request_type": "work"
        }
      },
      {
        "ms": 24808,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "running"
        }
      },
      {
        "ms": 24837,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 25679,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "running"
        }
      },
      {
        "ms": 25710,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 25723,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "running"
        }
      },
      {
        "ms": 27709,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "completed"
        }
      },
      {
        "ms": 27728,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 34416,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "completed",
          "evidence_count": 10
        }
      },
      {
        "ms": 34421,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 34515,
        "update": {
          "type": "progress",
          "stage": "reading_sources",
          "status": "completed",
          "source_names": [
            "团队通用 · 历史参考 3（003）.md",
            "团队通用 · 历史参考 2（002）.md",
            "团队通用 · 历史参考 1（001）.md",
            "未Juan文档.md"
          ]
        }
      },
      {
        "ms": 37622,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 37628,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "running"
        }
      },
      {
        "ms": 40070,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "completed"
        }
      },
      {
        "ms": 40164,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "running"
        }
      },
      {
        "ms": 41155,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "completed"
        }
      },
      {
        "ms": 41209,
        "update": {
          "type": "summary",
          "text": "账号须待HR入职审批完成后由IT开通，无固定日期；工位和门禁由Admin域分配。"
        }
      },
      {
        "ms": 41209,
        "update": {
          "type": "part",
          "text": "账号开通没有固定时间点：按跨域规则，HR 域完成入职（onboarding）流程后，IT 域须同步开通系统账号和邮箱；IT 账号开通必须等 HR 入职审批完成，不可提前创建。所以具体日期取决于你的入职审批何时走完。",
          "citationIds": [
            "02-02-ref-1"
          ],
          "citations": [
            {
              "id": "02-02-ref-1",
              "targetId": "demo-source-4f9d9a8c2d1f",
              "targetType": "document",
              "sourceTitle": "团队通用 · 历史参考 3（003）.md",
              "snippet": "- 新员工入职时，HR 域完成 onboarding 流程后，IT 域须同步开通系统账号和邮箱。",
              "projectName": "通用"
            }
          ],
          "role": "point"
        }
      },
      {
        "ms": 41209,
        "update": {
          "type": "part",
          "text": "工位和门禁找 Admin 域：入职时由 Admin 域分配工位、门禁卡和办公设备；工位分配前需确认你的部门和办公地点信息（来自 Base 域）。",
          "citationIds": [
            "02-02-ref-1"
          ],
          "citations": [
            {
              "id": "02-02-ref-1",
              "targetId": "demo-source-4f9d9a8c2d1f",
              "targetType": "document",
              "sourceTitle": "团队通用 · 历史参考 3（003）.md",
              "snippet": "- 新员工入职时，HR 域完成 onboarding 流程后，IT 域须同步开通系统账号和邮箱。",
              "projectName": "通用"
            }
          ],
          "role": "point"
        }
      }
    ],
    "elapsedMs": 41233
  },
  "demo-answer-03-03": {
    "frames": [
      {
        "ms": 14571,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "running"
        }
      },
      {
        "ms": 19693,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "completed",
          "request_type": "work"
        }
      },
      {
        "ms": 24807,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "running"
        }
      },
      {
        "ms": 24835,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 25677,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "running"
        }
      },
      {
        "ms": 25709,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 25725,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "running"
        }
      },
      {
        "ms": 27730,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "completed"
        }
      },
      {
        "ms": 29927,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 34392,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "completed",
          "evidence_count": 10
        }
      },
      {
        "ms": 34414,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 34490,
        "update": {
          "type": "progress",
          "stage": "reading_sources",
          "status": "completed",
          "source_names": [
            "团队通用 · 历史参考 1（001）.md",
            "团队通用 · 历史参考 2（002）.md",
            "团队通用 · 历史参考 3（003）.md",
            "未Juan文档.md"
          ]
        }
      },
      {
        "ms": 37283,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 37309,
        "update": {
          "type": "reset"
        }
      },
      {
        "ms": 37311,
        "update": {
          "type": "progress",
          "stage": "supplemental_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 37428,
        "update": {
          "type": "progress",
          "stage": "supplemental_retrieval",
          "status": "completed",
          "evidence_count": 10
        }
      },
      {
        "ms": 37444,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 37462,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "skipped"
        }
      },
      {
        "ms": 37487,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "running"
        }
      },
      {
        "ms": 37509,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "skipped"
        }
      },
      {
        "ms": 37646,
        "update": {
          "type": "part",
          "text": "现有可见记录中没有找到关于“618 大促上线项目”满减券发放时间的内容，无法确认几点发。",
          "citationIds": [],
          "citations": []
        }
      },
      {
        "ms": 37646,
        "update": {
          "type": "part",
          "text": "现有可见记录中也没有找到满减券的档位信息，无法列出发放档位。",
          "citationIds": [],
          "citations": []
        }
      }
    ],
    "elapsedMs": 37677
  },
  "demo-answer-07-07a": {
    "frames": [
      {
        "ms": 9171,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "running"
        }
      },
      {
        "ms": 10837,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "completed",
          "request_type": "work"
        }
      },
      {
        "ms": 10859,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "running"
        }
      },
      {
        "ms": 10895,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "completed",
          "project_count": 21
        }
      },
      {
        "ms": 10918,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "running"
        }
      },
      {
        "ms": 15979,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "completed",
          "project_count": 0,
          "needs_clarification": true
        }
      },
      {
        "ms": 16003,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 17446,
        "update": {
          "type": "delta",
          "text": "目前"
        }
      },
      {
        "ms": 17549,
        "update": {
          "type": "delta",
          "text": "还没有确定您要查询的是哪个项目，因此无法给出预算。请确认您想"
        }
      },
      {
        "ms": 17598,
        "update": {
          "type": "delta",
          "text": "查询的项目名称。"
        }
      },
      {
        "ms": 17600,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 17602,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "running"
        }
      },
      {
        "ms": 17604,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "skipped"
        }
      }
    ],
    "elapsedMs": 17667
  },
  "demo-answer-07-07b": {
    "frames": [
      {
        "ms": 48,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "running"
        }
      },
      {
        "ms": 95,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "completed",
          "request_type": "work"
        }
      },
      {
        "ms": 109,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "running"
        }
      },
      {
        "ms": 136,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "completed",
          "project_count": 21
        }
      },
      {
        "ms": 180,
        "update": {
          "type": "progress",
          "stage": "query_contextualization",
          "status": "running"
        }
      },
      {
        "ms": 217,
        "update": {
          "type": "progress",
          "stage": "query_contextualization",
          "status": "completed"
        }
      },
      {
        "ms": 237,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "running"
        }
      },
      {
        "ms": 277,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 298,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "running"
        }
      },
      {
        "ms": 2437,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "completed"
        }
      },
      {
        "ms": 2440,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 2591,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "completed",
          "evidence_count": 12
        }
      },
      {
        "ms": 2596,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 2613,
        "update": {
          "type": "progress",
          "stage": "reading_sources",
          "status": "completed",
          "source_names": [
            "618大促上线 · 历史记录 10（019）.md",
            "618大促上线 · 变更前会议记录（025）.md",
            "2025年618活动方案.md",
            "618大促上线 · 历史记录 2（011）.md"
          ]
        }
      },
      {
        "ms": 4553,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 4562,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "running"
        }
      },
      {
        "ms": 5881,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "completed"
        }
      },
      {
        "ms": 5958,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "running"
        }
      },
      {
        "ms": 11945,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "completed"
        }
      },
      {
        "ms": 12038,
        "update": {
          "type": "summary",
          "text": "档案列出618策划案预算共1万元，另一记录预算及会议所提增额均未确认。"
        }
      },
      {
        "ms": 12038,
        "update": {
          "type": "part",
          "text": "《2025年618活动方案》为“618用户回馈活动策划案（简版）”列出的预算总额为10,000元，其中奖品成本5,000元、广告投放3,000元、设计制作1,000元、应急备用1,000元。另一份历史记录提到618产品发布策划的资源已明确（设计、文案、技术直播），但档案中未提及预算金额、审批流程或费用分摊。此外，变更前会议记录显示市场部提议为618专项增加预算投放，但具体预算金额和分配方案尚未确认。",
          "citationIds": [
            "07-07b-ref-1",
            "07-07b-ref-2",
            "07-07b-ref-3"
          ],
          "citations": [
            {
              "id": "07-07b-ref-1",
              "targetId": "demo-source-aaef7f8ca90e",
              "targetType": "document",
              "sourceTitle": "2025年618活动方案.md",
              "snippet": "| 设计制作     | 1000   | 海报、H5页面设计             |",
              "projectName": "618大促上线"
            },
            {
              "id": "07-07b-ref-2",
              "targetId": "demo-source-73bffc6b5591",
              "targetType": "document",
              "sourceTitle": "618大促上线 · 历史记录 2（011）.md",
              "snippet": "618产品发布策划_v1.0所需资源已明确：设计3张主视觉海报、文案5篇公众号推文、技术发布会直播支持，档案中未提及预算金额、审批流程或费用分摊。",
              "projectName": "618大促上线"
            },
            {
              "id": "07-07b-ref-3",
              "targetId": "demo-source-6cf22d3f5098",
              "targetType": "document",
              "sourceTitle": "618大促上线 · 变更前会议记录（025）.md",
              "snippet": "基于上述基线，市场部提议在618专项中增加预算投放以提升市场份额，具体预算金额和分配方案尚未确认，后续将结合KPI考核口径一并讨论。",
              "projectName": "618大促上线"
            }
          ],
          "role": "point"
        }
      }
    ],
    "elapsedMs": 12067
  },
  "demo-answer-08-07a": {
    "frames": [
      {
        "ms": 9171,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "running"
        }
      },
      {
        "ms": 10837,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "completed",
          "request_type": "work"
        }
      },
      {
        "ms": 10859,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "running"
        }
      },
      {
        "ms": 10895,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "completed",
          "project_count": 21
        }
      },
      {
        "ms": 10918,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "running"
        }
      },
      {
        "ms": 15979,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "completed",
          "project_count": 0,
          "needs_clarification": true
        }
      },
      {
        "ms": 16003,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 17446,
        "update": {
          "type": "delta",
          "text": "目前"
        }
      },
      {
        "ms": 17549,
        "update": {
          "type": "delta",
          "text": "还没有确定您要查询的是哪个项目，因此无法给出预算。请确认您想"
        }
      },
      {
        "ms": 17598,
        "update": {
          "type": "delta",
          "text": "查询的项目名称。"
        }
      },
      {
        "ms": 17600,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 17602,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "running"
        }
      },
      {
        "ms": 17604,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "skipped"
        }
      }
    ],
    "elapsedMs": 17667
  },
  "demo-answer-08-07b": {
    "frames": [
      {
        "ms": 48,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "running"
        }
      },
      {
        "ms": 95,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "completed",
          "request_type": "work"
        }
      },
      {
        "ms": 109,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "running"
        }
      },
      {
        "ms": 136,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "completed",
          "project_count": 21
        }
      },
      {
        "ms": 180,
        "update": {
          "type": "progress",
          "stage": "query_contextualization",
          "status": "running"
        }
      },
      {
        "ms": 217,
        "update": {
          "type": "progress",
          "stage": "query_contextualization",
          "status": "completed"
        }
      },
      {
        "ms": 237,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "running"
        }
      },
      {
        "ms": 277,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 298,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "running"
        }
      },
      {
        "ms": 2437,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "completed"
        }
      },
      {
        "ms": 2440,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 2591,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "completed",
          "evidence_count": 12
        }
      },
      {
        "ms": 2596,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 2613,
        "update": {
          "type": "progress",
          "stage": "reading_sources",
          "status": "completed",
          "source_names": [
            "618大促上线 · 历史记录 10（019）.md",
            "618大促上线 · 变更前会议记录（025）.md",
            "2025年618活动方案.md",
            "618大促上线 · 历史记录 2（011）.md"
          ]
        }
      },
      {
        "ms": 4553,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 4562,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "running"
        }
      },
      {
        "ms": 5881,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "completed"
        }
      },
      {
        "ms": 5958,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "running"
        }
      },
      {
        "ms": 11945,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "completed"
        }
      },
      {
        "ms": 12038,
        "update": {
          "type": "summary",
          "text": "档案列出618策划案预算共1万元，另一记录预算及会议所提增额均未确认。"
        }
      },
      {
        "ms": 12038,
        "update": {
          "type": "part",
          "text": "《2025年618活动方案》为“618用户回馈活动策划案（简版）”列出的预算总额为10,000元，其中奖品成本5,000元、广告投放3,000元、设计制作1,000元、应急备用1,000元。另一份历史记录提到618产品发布策划的资源已明确（设计、文案、技术直播），但档案中未提及预算金额、审批流程或费用分摊。此外，变更前会议记录显示市场部提议为618专项增加预算投放，但具体预算金额和分配方案尚未确认。",
          "citationIds": [
            "08-07b-ref-1",
            "08-07b-ref-2",
            "08-07b-ref-3"
          ],
          "citations": [
            {
              "id": "08-07b-ref-1",
              "targetId": "demo-source-aaef7f8ca90e",
              "targetType": "document",
              "sourceTitle": "2025年618活动方案.md",
              "snippet": "| 设计制作     | 1000   | 海报、H5页面设计             |",
              "projectName": "618大促上线"
            },
            {
              "id": "08-07b-ref-2",
              "targetId": "demo-source-73bffc6b5591",
              "targetType": "document",
              "sourceTitle": "618大促上线 · 历史记录 2（011）.md",
              "snippet": "618产品发布策划_v1.0所需资源已明确：设计3张主视觉海报、文案5篇公众号推文、技术发布会直播支持，档案中未提及预算金额、审批流程或费用分摊。",
              "projectName": "618大促上线"
            },
            {
              "id": "08-07b-ref-3",
              "targetId": "demo-source-6cf22d3f5098",
              "targetType": "document",
              "sourceTitle": "618大促上线 · 变更前会议记录（025）.md",
              "snippet": "基于上述基线，市场部提议在618专项中增加预算投放以提升市场份额，具体预算金额和分配方案尚未确认，后续将结合KPI考核口径一并讨论。",
              "projectName": "618大促上线"
            }
          ],
          "role": "point"
        }
      }
    ],
    "elapsedMs": 12067
  },
  "demo-answer-08-08c": {
    "frames": [
      {
        "ms": 30,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "running"
        }
      },
      {
        "ms": 2021,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "completed",
          "request_type": "work"
        }
      },
      {
        "ms": 2040,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "running"
        }
      },
      {
        "ms": 2080,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "completed",
          "project_count": 21
        }
      },
      {
        "ms": 2145,
        "update": {
          "type": "progress",
          "stage": "query_contextualization",
          "status": "running"
        }
      },
      {
        "ms": 3340,
        "update": {
          "type": "progress",
          "stage": "query_contextualization",
          "status": "completed"
        }
      },
      {
        "ms": 4018,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "running"
        }
      },
      {
        "ms": 4106,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 4134,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "running"
        }
      },
      {
        "ms": 5207,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "completed"
        }
      },
      {
        "ms": 5237,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 10065,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "completed",
          "evidence_count": 12
        }
      },
      {
        "ms": 10094,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 10264,
        "update": {
          "type": "progress",
          "stage": "reading_sources",
          "status": "completed",
          "source_names": [
            "618大促上线 · 历史记录 10（019）.md",
            "618大促上线 · 历史记录 7（016）.md",
            "618大促上线 · 历史记录 2（011）.md",
            "2025年618活动方案.md"
          ]
        }
      },
      {
        "ms": 14030,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 14059,
        "update": {
          "type": "reset"
        }
      },
      {
        "ms": 14086,
        "update": {
          "type": "progress",
          "stage": "supplemental_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 14345,
        "update": {
          "type": "progress",
          "stage": "supplemental_retrieval",
          "status": "completed",
          "evidence_count": 15
        }
      },
      {
        "ms": 14370,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 14538,
        "update": {
          "type": "progress",
          "stage": "reading_sources",
          "status": "completed",
          "source_names": [
            "618大促上线 · 历史记录 10（019）.md",
            "618大促上线 · 历史记录 7（016）.md",
            "618大促上线 · 历史记录 2（011）.md",
            "2025年618活动方案.md"
          ]
        }
      },
      {
        "ms": 18126,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 18147,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "running"
        }
      },
      {
        "ms": 20457,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "completed"
        }
      },
      {
        "ms": 20613,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "running"
        }
      },
      {
        "ms": 22468,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "completed"
        }
      },
      {
        "ms": 22468,
        "update": {
          "type": "summary",
          "text": "记录中没有各渠道实际花费和实际ROI，只有计划预算，实际数据缺失。"
        }
      },
      {
        "ms": 22468,
        "update": {
          "type": "part",
          "text": "记录中没有各渠道的实际花费金额和实际ROI数据。《2025年618活动方案》只列出了预算分配（奖品成本5000元、广告投放3000元、设计制作1000元、应急备用1000元，总计10000元），这属于计划预算，不是实际支出。",
          "citationIds": [
            "08-08c-ref-1"
          ],
          "role": "point",
          "citations": [
            {
              "id": "08-08c-ref-1",
              "targetId": "demo-source-aaef7f8ca90e",
              "targetType": "document",
              "sourceTitle": "2025年618活动方案.md",
              "snippet": "| 应急备用     | 1000   | 不可预见费用                 |",
              "projectName": "618大促上线"
            }
          ]
        }
      },
      {
        "ms": 22468,
        "update": {
          "type": "part",
          "text": "记录中也没有按渠道拆分实际费用的信息。方案只列出了推广渠道（站内、站外、社群）以及活动目标（DAU增长20%、新增付费用户100人、参与率30%），但没有对应的实际花费或ROI数据。",
          "citationIds": [
            "08-08c-ref-2",
            "08-08c-ref-3"
          ],
          "role": "point",
          "citations": [
            {
              "id": "08-08c-ref-2",
              "targetId": "demo-source-aaef7f8ca90e",
              "targetType": "document",
              "sourceTitle": "2025年618活动方案.md",
              "snippet": "- 站内：首页弹窗、消息中心推送、个人中心banner",
              "projectName": "618大促上线"
            },
            {
              "id": "08-08c-ref-3",
              "targetId": "demo-source-aaef7f8ca90e",
              "targetType": "document",
              "sourceTitle": "2025年618活动方案.md",
              "snippet": "- 促进付费转化：新增付费用户100人",
              "projectName": "618大促上线"
            }
          ]
        }
      },
      {
        "ms": 22468,
        "update": {
          "type": "part",
          "text": "变更前会议记录里，市场部提议为618专项增加预算投放，但具体预算金额和分配方案尚未确认，也没有任何实际执行数据。",
          "citationIds": [
            "08-08c-ref-4"
          ],
          "role": "point",
          "citations": [
            {
              "id": "08-08c-ref-4",
              "targetId": "demo-source-6cf22d3f5098",
              "targetType": "document",
              "sourceTitle": "618大促上线 · 变更前会议记录（025）.md",
              "snippet": "基于上述基线，市场部提议在618专项中增加预算投放以提升市场份额，具体预算金额和分配方案尚未确认，后续将结合KPI考核口径一并讨论。",
              "projectName": "618大促上线"
            }
          ]
        }
      }
    ],
    "elapsedMs": 22468
  },
  "demo-answer-09-09b": {
    "frames": [
      {
        "ms": 54,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "running"
        }
      },
      {
        "ms": 7825,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "completed",
          "request_type": "work"
        }
      },
      {
        "ms": 7831,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "running"
        }
      },
      {
        "ms": 12975,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "completed",
          "project_count": 21
        }
      },
      {
        "ms": 13975,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "running"
        }
      },
      {
        "ms": 19135,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 19163,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "running"
        }
      },
      {
        "ms": 20599,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "completed"
        }
      },
      {
        "ms": 20620,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 24754,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "completed",
          "evidence_count": 12
        }
      },
      {
        "ms": 24770,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 24922,
        "update": {
          "type": "progress",
          "stage": "reading_sources",
          "status": "completed",
          "source_names": [
            "618 项目周会（测试）.json",
            "618大促上线 · 变更前会议记录（025）.md",
            "618大促上线 · 历史记录 7（016）.md",
            "618大促上线 · 跟进会议 1.txt"
          ]
        }
      },
      {
        "ms": 26855,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 26875,
        "update": {
          "type": "reset"
        }
      },
      {
        "ms": 26893,
        "update": {
          "type": "progress",
          "stage": "supplemental_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 27211,
        "update": {
          "type": "progress",
          "stage": "supplemental_retrieval",
          "status": "completed",
          "evidence_count": 14
        }
      },
      {
        "ms": 27231,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 27357,
        "update": {
          "type": "progress",
          "stage": "reading_sources",
          "status": "completed",
          "source_names": [
            "618 项目周会（测试）.json",
            "618大促上线 · 变更前会议记录（025）.md",
            "618大促上线 · 历史记录 7（016）.md",
            "618大促上线 · 跟进会议 1.txt"
          ]
        }
      },
      {
        "ms": 30536,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 30552,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "running"
        }
      },
      {
        "ms": 33205,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "completed"
        }
      },
      {
        "ms": 33295,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "running"
        }
      },
      {
        "ms": 34293,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "completed"
        }
      },
      {
        "ms": 34356,
        "update": {
          "type": "summary",
          "text": "618上线演练改到周四下午3点，但记录未证明本次会议重新拍板。"
        }
      },
      {
        "ms": 34356,
        "update": {
          "type": "part",
          "text": "可见记录中，林思涵在“那场测试周会”上确认：618上线演练改到周四下午3点。这是记录中转述的会议确认，并非本次会议自身的内容。",
          "citationIds": [
            "09-09b-ref-1"
          ],
          "citations": [
            {
              "id": "09-09b-ref-1",
              "targetId": "demo-source-b108c35c8bae",
              "targetType": "meeting",
              "sourceTitle": "618 项目周会（测试）",
              "snippet": "林思涵：那场测试周会确认，618上线演练改到周四下午3点。",
              "projectName": "618大促上线"
            }
          ],
          "role": "point"
        }
      },
      {
        "ms": 34356,
        "update": {
          "type": "part",
          "text": "本次会议是否重新拍板，现有记录没有支持。会议纪要类记录（变更前会议记录025）讨论的是市场部增预算提议和KPI权重从10%提高到20%的建议，明确“目前只是建议，还没有定论，需要等Owner审核”，与演练时间无关；因此可查到的记录只能证明“那场测试周会”确认了周四下午3点，不能证明本次会议重新拍板。",
          "citationIds": [
            "09-09b-ref-2",
            "09-09b-ref-1"
          ],
          "citations": [
            {
              "id": "09-09b-ref-1",
              "targetId": "demo-source-b108c35c8bae",
              "targetType": "meeting",
              "sourceTitle": "618 项目周会（测试）",
              "snippet": "林思涵：那场测试周会确认，618上线演练改到周四下午3点。",
              "projectName": "618大促上线"
            },
            {
              "id": "09-09b-ref-2",
              "targetId": "demo-source-6cf22d3f5098",
              "targetType": "document",
              "sourceTitle": "618大促上线 · 变更前会议记录（025）.md",
              "snippet": "运营部提出，618专项KPI考核中预算执行率指标的权重是否从10%提高到20%，目前只是建议，还没有定论，需要等Owner审核后再算正式口径。",
              "projectName": "618大促上线"
            }
          ],
          "role": "point"
        }
      }
    ],
    "elapsedMs": 34377
  },
  "demo-answer-10-10": {
    "frames": [
      {
        "ms": 45,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "running"
        }
      },
      {
        "ms": 1889,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "completed",
          "request_type": "work"
        }
      },
      {
        "ms": 1909,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "running"
        }
      },
      {
        "ms": 1944,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "completed",
          "project_count": 21
        }
      },
      {
        "ms": 1980,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "running"
        }
      },
      {
        "ms": 5250,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 5270,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "running"
        }
      },
      {
        "ms": 6395,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "completed"
        }
      },
      {
        "ms": 6410,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 6606,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "completed",
          "evidence_count": 12
        }
      },
      {
        "ms": 6632,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 6781,
        "update": {
          "type": "progress",
          "stage": "reading_sources",
          "status": "completed",
          "source_names": [
            "618大促上线 · 变更前会议记录（025）.md",
            "618大促上线 · 历史记录 10（019）.md",
            "618大促上线 · 历史参考 1（004）.md",
            "618大促上线 · 历史记录 7（016）.md"
          ]
        }
      },
      {
        "ms": 8499,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 8517,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "running"
        }
      },
      {
        "ms": 9710,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "completed"
        }
      },
      {
        "ms": 9782,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "running"
        }
      },
      {
        "ms": 11011,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "completed"
        }
      },
      {
        "ms": 11068,
        "update": {
          "type": "summary",
          "text": "618专项KPI考核口径尚未确定，权重调整仅是建议，需Owner审核后才正式。"
        }
      },
      {
        "ms": 11068,
        "update": {
          "type": "part",
          "text": "变更前会议记录显示，618 专项的 KPI 考核口径尚未定下来：运营部提出的把“预算执行率”指标权重从 10% 提高到 20% 目前只是建议，还需要等 Owner 审核后才算正式口径。同一次会议还提到，市场部增加的预算投放，其具体预算金额和分配方案尚未确认，后续将结合 KPI 考核口径一并讨论。因此，KPI 目前没有最终确定。",
          "citationIds": [
            "10-10-ref-1"
          ],
          "citations": [
            {
              "id": "10-10-ref-1",
              "targetId": "demo-source-6cf22d3f5098",
              "targetType": "document",
              "sourceTitle": "618大促上线 · 变更前会议记录（025）.md",
              "snippet": "基于上述基线，市场部提议在618专项中增加预算投放以提升市场份额，具体预算金额和分配方案尚未确认，后续将结合KPI考核口径一并讨论。",
              "projectName": "618大促上线"
            }
          ],
          "role": "point"
        }
      }
    ],
    "elapsedMs": 11087
  },
  "demo-answer-11-11": {
    "frames": [
      {
        "ms": 59,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "running"
        }
      },
      {
        "ms": 1907,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "completed",
          "request_type": "work"
        }
      },
      {
        "ms": 1937,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "running"
        }
      },
      {
        "ms": 2001,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "completed",
          "project_count": 21
        }
      },
      {
        "ms": 2750,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "running"
        }
      },
      {
        "ms": 6589,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 6614,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "running"
        }
      },
      {
        "ms": 7782,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "completed"
        }
      },
      {
        "ms": 7811,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 11732,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "completed",
          "evidence_count": 12
        }
      },
      {
        "ms": 11753,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 11894,
        "update": {
          "type": "progress",
          "stage": "reading_sources",
          "status": "completed",
          "source_names": [
            "618大促上线 · 变更前会议记录（025）.md",
            "618大促上线 · 历史记录 10（019）.md",
            "群消息.json",
            "618大促上线 · 历史参考 1（004）.md"
          ]
        }
      },
      {
        "ms": 13668,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 13676,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "running"
        }
      },
      {
        "ms": 15912,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "completed"
        }
      },
      {
        "ms": 15993,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "running"
        }
      },
      {
        "ms": 17243,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "unavailable"
        }
      },
      {
        "ms": 17292,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "running"
        }
      },
      {
        "ms": 18510,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "completed"
        }
      },
      {
        "ms": 18510,
        "update": {
          "type": "summary",
          "text": "运营部建议将618 KPI 预算执行率权重从10%提至20%，尚未定论；另有记录称Owner已确认调整。"
        }
      },
      {
        "ms": 18510,
        "update": {
          "type": "part",
          "text": "会议记录中，运营部提出是否将 618 专项 KPI 考核中预算执行率指标权重从 10% 提高到 20%，但明确表示“目前只是建议，还没有定论，需要等Owner审核后再算正式口径”。",
          "citationIds": [
            "11-11-ref-1"
          ],
          "role": "point",
          "citations": [
            {
              "id": "11-11-ref-1",
              "targetId": "demo-source-6cf22d3f5098",
              "targetType": "document",
              "sourceTitle": "618大促上线 · 变更前会议记录（025）.md",
              "snippet": "运营部提出，618专项KPI考核中预算执行率指标的权重是否从10%提高到20%，目前只是建议，还没有定论，需要等Owner审核后再算正式口径。",
              "projectName": "618大促上线"
            }
          ]
        }
      },
      {
        "ms": 18510,
        "update": {
          "type": "part",
          "text": "另有运营负责人已确认 618 的 KPI 从 10% 调整为 20% 的记录，该记录为经核实的 Owner 决定（2026-12-06）。",
          "citationIds": [
            "11-11-ref-2"
          ],
          "role": "point",
          "citations": [
            {
              "id": "11-11-ref-2",
              "targetId": "demo-source-5e42e6a287a6",
              "targetType": "group_message",
              "sourceTitle": "618大促上线 · KPI 确认群消息",
              "snippet": "运营负责人已确认，618 的 KPI 从 10% 调整为 20%。",
              "projectName": "618大促上线"
            }
          ]
        }
      }
    ],
    "elapsedMs": 18510
  },
  "demo-answer-12-12": {
    "frames": [
      {
        "ms": 138,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "running"
        }
      },
      {
        "ms": 978,
        "update": {
          "type": "progress",
          "stage": "request_classification",
          "status": "completed",
          "request_type": "work"
        }
      },
      {
        "ms": 978,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "running"
        }
      },
      {
        "ms": 1011,
        "update": {
          "type": "progress",
          "stage": "authorization_scope",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 1037,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "running"
        }
      },
      {
        "ms": 1068,
        "update": {
          "type": "progress",
          "stage": "context_selection",
          "status": "completed",
          "project_count": 1
        }
      },
      {
        "ms": 1068,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "running"
        }
      },
      {
        "ms": 2012,
        "update": {
          "type": "progress",
          "stage": "intent_recognition",
          "status": "completed"
        }
      },
      {
        "ms": 2013,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "running"
        }
      },
      {
        "ms": 2248,
        "update": {
          "type": "progress",
          "stage": "evidence_retrieval",
          "status": "completed",
          "evidence_count": 12
        }
      },
      {
        "ms": 2249,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "running"
        }
      },
      {
        "ms": 4475,
        "update": {
          "type": "progress",
          "stage": "answer_generation",
          "status": "completed"
        }
      },
      {
        "ms": 4477,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "running"
        }
      },
      {
        "ms": 7204,
        "update": {
          "type": "progress",
          "stage": "citation_verification",
          "status": "completed"
        }
      },
      {
        "ms": 7204,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "running"
        }
      },
      {
        "ms": 8188,
        "update": {
          "type": "progress",
          "stage": "summarizing",
          "status": "completed"
        }
      },
      {
        "ms": 8188,
        "update": {
          "type": "summary",
          "text": "618预算执行率KPI权重是否从10%提至20%尚无定论，会议称待Owner审核，聊天称已确认但无生效日期。"
        }
      },
      {
        "ms": 8188,
        "update": {
          "type": "part",
          "text": "会议记录显示，运营部提出将618专项KPI中预算执行率指标权重从10%提高到20%，但该提议尚未定论，需等Owner审核后才算正式口径；市场部的预算投放金额与分配也尚未确认。",
          "citationIds": [
            "12-12-ref-1"
          ],
          "role": "point",
          "citations": [
            {
              "id": "12-12-ref-1",
              "targetId": "demo-source-6cf22d3f5098",
              "targetType": "document",
              "sourceTitle": "618大促上线 · 变更前会议记录（025）.md",
              "snippet": "运营部提出，618专项KPI考核中预算执行率指标的权重是否从10%提高到20%，目前只是建议，还没有定论，需要等Owner审核后再算正式口径。",
              "projectName": "618大促上线"
            }
          ]
        }
      },
      {
        "ms": 8188,
        "update": {
          "type": "part",
          "text": "另有聊天记录称“运营负责人已确认，618 的KPI从10%调整为20%”，该记录被标记为Owner已核验的决策，但未说明生效日期或发布状态。",
          "citationIds": [
            "12-12-ref-2"
          ],
          "role": "point",
          "citations": [
            {
              "id": "12-12-ref-2",
              "targetId": "demo-source-5e42e6a287a6",
              "targetType": "group_message",
              "sourceTitle": "618大促上线 · KPI 确认群消息",
              "snippet": "运营负责人已确认，618 的 KPI 从 10% 调整为 20%。",
              "projectName": "618大促上线"
            }
          ]
        }
      },
      {
        "ms": 8188,
        "update": {
          "type": "part",
          "text": "两份记录存在差异：会议记录称该权重调整仅是建议、尚无定论，聊天记录则称已确认调整；可见记录中未见正式发布的考核口径或生效日期。",
          "citationIds": [
            "12-12-ref-1",
            "12-12-ref-2"
          ],
          "role": "point",
          "citations": [
            {
              "id": "12-12-ref-1",
              "targetId": "demo-source-6cf22d3f5098",
              "targetType": "document",
              "sourceTitle": "618大促上线 · 变更前会议记录（025）.md",
              "snippet": "运营部提出，618专项KPI考核中预算执行率指标的权重是否从10%提高到20%，目前只是建议，还没有定论，需要等Owner审核后再算正式口径。",
              "projectName": "618大促上线"
            },
            {
              "id": "12-12-ref-2",
              "targetId": "demo-source-5e42e6a287a6",
              "targetType": "group_message",
              "sourceTitle": "618大促上线 · KPI 确认群消息",
              "snippet": "运营负责人已确认，618 的 KPI 从 10% 调整为 20%。",
              "projectName": "618大促上线"
            }
          ]
        }
      },
      {
        "ms": 8188,
        "update": {
          "type": "part",
          "text": "方案中列出的活动目标为DAU增长20%、新增付费用户100人、活动参与率达到30%，属于活动目标，并非上述预算执行率KPI权重。",
          "citationIds": [
            "12-12-ref-3"
          ],
          "role": "point",
          "citations": [
            {
              "id": "12-12-ref-3",
              "targetId": "demo-source-aaef7f8ca90e",
              "targetType": "document",
              "sourceTitle": "2025年618活动方案.md",
              "snippet": "- 增强用户粘性：活动参与率（点击活动页面的用户占比）达到30%",
              "projectName": "618大促上线"
            }
          ]
        }
      }
    ],
    "elapsedMs": 8188
  }
};
