// Offline export of recorded demo conversations and their complete source documents.
// Demo group and member identifiers are local presentation aliases.
import type { AiSession, SpaceItem, TeamWorkspace, UserProfile } from '@/types/domain';

export const DEMO_TEAM: TeamWorkspace = {
  "name": "电商项目协作演示",
  "description": "",
  "createdAt": "2026-12-03T23:01:16.408087+00:00",
  "id": "team-ecommerce-demo",
  "inviteCode": "SE-ECOMMERCE-DEMO",
  "sharedProjectId": "proj-shared",
  "members": [
    {
      "name": "许知夏",
      "avatarText": "许",
      "avatarColor": "discovery",
      "role": "member",
      "joinedAt": "2026-12-03T23:01:01.514614+00:00",
      "phone": "136-8013-1369",
      "email": "xuzhixia@superemployee.cn",
      "wechatId": "wxid_xuzx",
      "userId": "user-newhire",
      "title": "新员工",
      "feishuId": "演示 · FS-001"
    },
    {
      "name": "顾明远",
      "avatarText": "顾",
      "avatarColor": "primary",
      "role": "owner",
      "joinedAt": "2026-12-03T23:01:16.408087+00:00",
      "phone": "138-1608-1883",
      "email": "gumingyuan@superemployee.cn",
      "wechatId": "wxid_gumy",
      "userId": "user-owner",
      "title": "团队负责人",
      "feishuId": "演示 · FS-002"
    },
    {
      "name": "程晓",
      "avatarText": "程",
      "avatarColor": "info",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:32.693020+00:00",
      "phone": "159-3312-4354",
      "email": "chengxiao@superemployee.cn",
      "wechatId": "wxid_chengx",
      "userId": "user-proj-b",
      "title": "618 项目成员",
      "feishuId": "演示 · FS-005"
    },
    {
      "name": "唐骏",
      "avatarText": "唐",
      "avatarColor": "success",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:32.381977+00:00",
      "phone": "158-7739-8378",
      "email": "tangjun@superemployee.cn",
      "wechatId": "wxid_tangj",
      "userId": "demo-member-214303487fb6",
      "title": "",
      "feishuId": "演示 · FS-003"
    },
    {
      "name": "林岚",
      "avatarText": "林",
      "avatarColor": "danger",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:32.539772+00:00",
      "phone": "186-5690-6090",
      "email": "linlan@superemployee.cn",
      "wechatId": "wxid_linl",
      "userId": "demo-member-1664ae51b533",
      "title": "",
      "feishuId": "演示 · FS-004"
    },
    {
      "name": "沈悦",
      "avatarText": "沈",
      "avatarColor": "secondary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:32.868889+00:00",
      "phone": "136-1921-3504",
      "email": "shenyue@superemployee.cn",
      "wechatId": "wxid_sheny",
      "userId": "demo-member-dd6ebd247558",
      "title": "",
      "feishuId": "演示 · FS-006"
    },
    {
      "name": "周景行",
      "avatarText": "周",
      "avatarColor": "primary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:33.027366+00:00",
      "phone": "136-3045-4923",
      "email": "zhoujingxing@superemployee.cn",
      "wechatId": "wxid_zhoujx",
      "userId": "demo-member-db5358f9440a",
      "title": "",
      "feishuId": "演示 · FS-007"
    },
    {
      "name": "邵文哲",
      "avatarText": "邵",
      "avatarColor": "discovery",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:33.191841+00:00",
      "phone": "136-1439-3142",
      "email": "shaowenzhe@superemployee.cn",
      "wechatId": "wxid_shaowz",
      "userId": "demo-member-e3c08a7ed953",
      "title": "",
      "feishuId": "演示 · FS-008"
    },
    {
      "name": "蒋雨桐",
      "avatarText": "蒋",
      "avatarColor": "success",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:33.367992+00:00",
      "phone": "152-3089-8820",
      "email": "jiangyutong@superemployee.cn",
      "wechatId": "wxid_jiangyt",
      "userId": "demo-member-8aae29c87257",
      "title": "",
      "feishuId": "演示 · FS-009"
    },
    {
      "name": "顾清妍",
      "avatarText": "顾",
      "avatarColor": "danger",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:33.547280+00:00",
      "phone": "152-9090-3908",
      "email": "guqingyan@superemployee.cn",
      "wechatId": "wxid_guqy",
      "userId": "demo-member-62e740c4ba0a",
      "title": "",
      "feishuId": "演示 · FS-010"
    },
    {
      "name": "陆一鸣",
      "avatarText": "陆",
      "avatarColor": "info",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:33.707666+00:00",
      "phone": "137-6340-1072",
      "email": "luyiming@superemployee.cn",
      "wechatId": "wxid_luym",
      "userId": "demo-member-4f29ff1175f6",
      "title": "",
      "feishuId": "演示 · FS-011"
    },
    {
      "name": "许嘉宁",
      "avatarText": "许",
      "avatarColor": "secondary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:33.880617+00:00",
      "phone": "158-4596-8067",
      "email": "xujianing@superemployee.cn",
      "wechatId": "wxid_xujn",
      "userId": "demo-member-056092ce38ef",
      "title": "",
      "feishuId": "演示 · FS-012"
    },
    {
      "name": "苏煜",
      "avatarText": "苏",
      "avatarColor": "primary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:34.047889+00:00",
      "phone": "135-7564-5971",
      "email": "suyu@superemployee.cn",
      "wechatId": "wxid_suy",
      "userId": "demo-member-cacf5144895e",
      "title": "",
      "feishuId": "演示 · FS-013"
    },
    {
      "name": "周予安",
      "avatarText": "周",
      "avatarColor": "discovery",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:34.212054+00:00",
      "phone": "150-2824-6004",
      "email": "zhouyuan@superemployee.cn",
      "wechatId": "wxid_zhouya",
      "userId": "demo-member-454418c042c2",
      "title": "",
      "feishuId": "演示 · FS-014"
    },
    {
      "name": "高伊然",
      "avatarText": "高",
      "avatarColor": "success",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:34.393491+00:00",
      "phone": "151-6928-4725",
      "email": "gaoyiran@superemployee.cn",
      "wechatId": "wxid_gaoyr",
      "userId": "demo-member-e93e29faf3fc",
      "title": "",
      "feishuId": "演示 · FS-015"
    },
    {
      "name": "叶舒宁",
      "avatarText": "叶",
      "avatarColor": "danger",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:34.581287+00:00",
      "phone": "150-9305-9120",
      "email": "yeshuning@superemployee.cn",
      "wechatId": "wxid_yesn",
      "userId": "demo-member-558f48de11b9",
      "title": "",
      "feishuId": "演示 · FS-016"
    },
    {
      "name": "白嘉树",
      "avatarText": "白",
      "avatarColor": "info",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:34.752251+00:00",
      "phone": "152-7051-2902",
      "email": "baijiashu@superemployee.cn",
      "wechatId": "wxid_baijs",
      "userId": "demo-member-08b3c5aeeec8",
      "title": "",
      "feishuId": "演示 · FS-017"
    },
    {
      "name": "宋婉清",
      "avatarText": "宋",
      "avatarColor": "secondary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:34.926882+00:00",
      "phone": "136-9760-8662",
      "email": "songwanqing@superemployee.cn",
      "wechatId": "wxid_songwq",
      "userId": "demo-member-5c7e7071f2fc",
      "title": "",
      "feishuId": "演示 · FS-018"
    },
    {
      "name": "沈亦舟",
      "avatarText": "沈",
      "avatarColor": "primary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:35.095842+00:00",
      "phone": "152-7454-4423",
      "email": "shenyizhou@superemployee.cn",
      "wechatId": "wxid_shenyz",
      "userId": "demo-member-379009c8e609",
      "title": "",
      "feishuId": "演示 · FS-019"
    },
    {
      "name": "罗星野",
      "avatarText": "罗",
      "avatarColor": "discovery",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:35.265957+00:00",
      "phone": "136-4396-3684",
      "email": "luoxingye@superemployee.cn",
      "wechatId": "wxid_luoxy",
      "userId": "demo-member-09e71e821ed8",
      "title": "",
      "feishuId": "演示 · FS-020"
    },
    {
      "name": "孟琪",
      "avatarText": "孟",
      "avatarColor": "success",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:35.444020+00:00",
      "phone": "158-1272-4279",
      "email": "mengqi@superemployee.cn",
      "wechatId": "wxid_mengq",
      "userId": "demo-member-33afa1ea7702",
      "title": "",
      "feishuId": "演示 · FS-021"
    },
    {
      "name": "温晓荷",
      "avatarText": "温",
      "avatarColor": "danger",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:35.622886+00:00",
      "phone": "135-2942-4865",
      "email": "wenxiaohe@superemployee.cn",
      "wechatId": "wxid_wenxh",
      "userId": "demo-member-1fd36ebff9ca",
      "title": "",
      "feishuId": "演示 · FS-022"
    },
    {
      "name": "方景文",
      "avatarText": "方",
      "avatarColor": "info",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:35.788234+00:00",
      "phone": "188-4459-1711",
      "email": "fangjingwen@superemployee.cn",
      "wechatId": "wxid_fangjw",
      "userId": "demo-member-d0a6e1578135",
      "title": "",
      "feishuId": "演示 · FS-023"
    },
    {
      "name": "何沐晴",
      "avatarText": "何",
      "avatarColor": "secondary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:35.956357+00:00",
      "phone": "187-2933-4539",
      "email": "hemuqing@superemployee.cn",
      "wechatId": "wxid_hemq",
      "userId": "demo-member-9167178c09ef",
      "title": "",
      "feishuId": "演示 · FS-024"
    },
    {
      "name": "梁子扬",
      "avatarText": "梁",
      "avatarColor": "primary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:36.119076+00:00",
      "phone": "150-8412-4769",
      "email": "liangziyang@superemployee.cn",
      "wechatId": "wxid_liangzy",
      "userId": "demo-member-a0be13f0adaf",
      "title": "",
      "feishuId": "演示 · FS-025"
    },
    {
      "name": "徐瑾",
      "avatarText": "徐",
      "avatarColor": "discovery",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:36.279694+00:00",
      "phone": "187-1352-2628",
      "email": "xujin@superemployee.cn",
      "wechatId": "wxid_xuj",
      "userId": "demo-member-7412186f772c",
      "title": "",
      "feishuId": "演示 · FS-026"
    },
    {
      "name": "陈泽宇",
      "avatarText": "陈",
      "avatarColor": "success",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:36.435853+00:00",
      "phone": "136-3039-3327",
      "email": "chenzeyu@superemployee.cn",
      "wechatId": "wxid_chenzy",
      "userId": "demo-member-d1d10b1d6360",
      "title": "",
      "feishuId": "演示 · FS-027"
    },
    {
      "name": "夏可欣",
      "avatarText": "夏",
      "avatarColor": "danger",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:36.622164+00:00",
      "phone": "158-8824-1507",
      "email": "xiakexin@superemployee.cn",
      "wechatId": "wxid_xiakx",
      "userId": "demo-member-99d69ff56356",
      "title": "",
      "feishuId": "演示 · FS-028"
    },
    {
      "name": "梁鸿远",
      "avatarText": "梁",
      "avatarColor": "info",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:36.773677+00:00",
      "phone": "139-7346-5190",
      "email": "lianghongyuan@superemployee.cn",
      "wechatId": "wxid_lianghy",
      "userId": "demo-member-14516c6f4d57",
      "title": "",
      "feishuId": "演示 · FS-029"
    },
    {
      "name": "秦哲",
      "avatarText": "秦",
      "avatarColor": "secondary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:36.933258+00:00",
      "phone": "135-2962-7370",
      "email": "qinzhe@superemployee.cn",
      "wechatId": "wxid_qinz",
      "userId": "demo-member-7ac8f9f77650",
      "title": "",
      "feishuId": "演示 · FS-030"
    },
    {
      "name": "章芷晴",
      "avatarText": "章",
      "avatarColor": "primary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:37.110297+00:00",
      "phone": "136-5225-1667",
      "email": "zhangzhiqing@superemployee.cn",
      "wechatId": "wxid_zhangzq",
      "userId": "demo-member-ac1f82aa3c8d",
      "title": "",
      "feishuId": "演示 · FS-031"
    },
    {
      "name": "钟宇辰",
      "avatarText": "钟",
      "avatarColor": "discovery",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:37.264409+00:00",
      "phone": "152-2313-9879",
      "email": "zhongyuchen@superemployee.cn",
      "wechatId": "wxid_zhongyc",
      "userId": "demo-member-c3bfc05ab7e2",
      "title": "",
      "feishuId": "演示 · FS-032"
    },
    {
      "name": "邱婉仪",
      "avatarText": "邱",
      "avatarColor": "success",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:37.441973+00:00",
      "phone": "150-2239-5238",
      "email": "qiuwanyi@superemployee.cn",
      "wechatId": "wxid_qiuwy",
      "userId": "demo-member-56c605126ad5",
      "title": "",
      "feishuId": "演示 · FS-033"
    },
    {
      "name": "丁乐安",
      "avatarText": "丁",
      "avatarColor": "danger",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:37.623532+00:00",
      "phone": "187-4865-4922",
      "email": "dinglean@superemployee.cn",
      "wechatId": "wxid_dingla",
      "userId": "demo-member-28780821bc96",
      "title": "",
      "feishuId": "演示 · FS-034"
    },
    {
      "name": "韩静姝",
      "avatarText": "韩",
      "avatarColor": "info",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:37.791530+00:00",
      "phone": "186-1441-7545",
      "email": "hanjingshu@superemployee.cn",
      "wechatId": "wxid_hanjs",
      "userId": "demo-member-dfe66604a16d",
      "title": "",
      "feishuId": "演示 · FS-035"
    },
    {
      "name": "白修远",
      "avatarText": "白",
      "avatarColor": "secondary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:37.964324+00:00",
      "phone": "151-2913-2048",
      "email": "baixiuyuan@superemployee.cn",
      "wechatId": "wxid_baixy",
      "userId": "demo-member-dcdd39ecc408",
      "title": "",
      "feishuId": "演示 · FS-036"
    },
    {
      "name": "姚若宁",
      "avatarText": "姚",
      "avatarColor": "primary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:38.136855+00:00",
      "phone": "136-3130-2005",
      "email": "yaoruoning@superemployee.cn",
      "wechatId": "wxid_yaorn",
      "userId": "demo-member-a0d65ee4904e",
      "title": "",
      "feishuId": "演示 · FS-037"
    },
    {
      "name": "林景初",
      "avatarText": "林",
      "avatarColor": "discovery",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:38.304955+00:00",
      "phone": "135-7316-5929",
      "email": "linjingchu@superemployee.cn",
      "wechatId": "wxid_linjc",
      "userId": "demo-member-47dc5e3851c8",
      "title": "",
      "feishuId": "演示 · FS-038"
    },
    {
      "name": "江予琳",
      "avatarText": "江",
      "avatarColor": "success",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:38.493397+00:00",
      "phone": "158-9898-3529",
      "email": "jiangyulin@superemployee.cn",
      "wechatId": "wxid_jiangyl",
      "userId": "demo-member-1fa25f017cb7",
      "title": "",
      "feishuId": "演示 · FS-039"
    },
    {
      "name": "谢承宇",
      "avatarText": "谢",
      "avatarColor": "danger",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:38.657789+00:00",
      "phone": "139-9751-7177",
      "email": "xiechengyu@superemployee.cn",
      "wechatId": "wxid_xiecy",
      "userId": "demo-member-4a35de0ce14a",
      "title": "",
      "feishuId": "演示 · FS-040"
    },
    {
      "name": "姜语彤",
      "avatarText": "姜",
      "avatarColor": "info",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:38.823378+00:00",
      "phone": "186-6967-1610",
      "email": "jiangyutong2@superemployee.cn",
      "wechatId": "wxid_jiangyt2",
      "userId": "demo-member-b67583522c21",
      "title": "",
      "feishuId": "演示 · FS-041"
    },
    {
      "name": "傅思远",
      "avatarText": "傅",
      "avatarColor": "secondary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:38.976320+00:00",
      "phone": "135-1668-9628",
      "email": "fusiyuan@superemployee.cn",
      "wechatId": "wxid_fusy",
      "userId": "demo-member-b231616591d6",
      "title": "",
      "feishuId": "演示 · FS-042"
    },
    {
      "name": "乔雨薇",
      "avatarText": "乔",
      "avatarColor": "primary",
      "role": "member",
      "joinedAt": "2026-12-04T05:17:39.157302+00:00",
      "phone": "135-1131-9800",
      "email": "qiaoyuwei@superemployee.cn",
      "wechatId": "wxid_qiaoyw",
      "userId": "demo-member-0ae8c4e98ec6",
      "title": "",
      "feishuId": "演示 · FS-043"
    }
  ],
  "projects": [
    {
      "name": "618大促上线",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.433001+00:00",
      "id": "proj-campaign-618",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-6b86b273ff34"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-campaign-618",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "618大促上线 · 资料同步群",
          "externalRefId": "demo-source-group-proj-campaign-618"
        },
        {
          "id": "demo-binding-meeting-proj-campaign-618",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "618大促上线 · 项目周会",
          "externalRefId": "900000001"
        }
      ]
    },
    {
      "name": "旗舰店季度推广",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.448260+00:00",
      "id": "proj-campaign-flagship",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-6b51d431df5d"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-campaign-flagship",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "旗舰店季度推广 · 资料同步群",
          "externalRefId": "demo-source-group-proj-campaign-flagship"
        },
        {
          "id": "demo-binding-meeting-proj-campaign-flagship",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "旗舰店季度推广 · 项目周会",
          "externalRefId": "900000003"
        }
      ]
    },
    {
      "name": "直通车投放优化",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.463090+00:00",
      "id": "proj-search-ads",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-9400f1b21cb5"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-search-ads",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "直通车投放优化 · 资料同步群",
          "externalRefId": "demo-source-group-proj-search-ads"
        },
        {
          "id": "demo-binding-meeting-proj-search-ads",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "直通车投放优化 · 项目周会",
          "externalRefId": "900000005"
        }
      ]
    },
    {
      "name": "爆品与问题商品治理",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.479138+00:00",
      "id": "proj-merch-quality",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-4ec9599fc203"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-merch-quality",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "爆品与问题商品治理 · 资料同步群",
          "externalRefId": "demo-source-group-proj-merch-quality"
        },
        {
          "id": "demo-binding-meeting-proj-merch-quality",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "爆品与问题商品治理 · 项目周会",
          "externalRefId": "900000007"
        }
      ]
    },
    {
      "name": "平台活动提报",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.496158+00:00",
      "id": "proj-platform-events",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-4fc82b26aecb"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-platform-events",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "平台活动提报 · 资料同步群",
          "externalRefId": "demo-source-group-proj-platform-events"
        },
        {
          "id": "demo-binding-meeting-proj-platform-events",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "平台活动提报 · 项目周会",
          "externalRefId": "900000009"
        }
      ]
    },
    {
      "name": "活动转化漏斗",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.512621+00:00",
      "id": "proj-growth-funnel",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-e629fa6598d7"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-growth-funnel",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "活动转化漏斗 · 资料同步群",
          "externalRefId": "demo-source-group-proj-growth-funnel"
        },
        {
          "id": "demo-binding-meeting-proj-growth-funnel",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "活动转化漏斗 · 项目周会",
          "externalRefId": "900000011"
        }
      ]
    },
    {
      "name": "大促预算与费控",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.529879+00:00",
      "id": "proj-campaign-finance",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-19581e27de7c"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-campaign-finance",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "大促预算与费控 · 资料同步群",
          "externalRefId": "demo-source-group-proj-campaign-finance"
        },
        {
          "id": "demo-binding-meeting-proj-campaign-finance",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "大促预算与费控 · 项目周会",
          "externalRefId": "900000013"
        }
      ]
    },
    {
      "name": "营销绩效复盘",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.545138+00:00",
      "id": "proj-performance-review",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-6f4b6612125f"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-performance-review",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "营销绩效复盘 · 资料同步群",
          "externalRefId": "demo-source-group-proj-performance-review"
        },
        {
          "id": "demo-binding-meeting-proj-performance-review",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "营销绩效复盘 · 项目周会",
          "externalRefId": "900000015"
        }
      ]
    },
    {
      "name": "行业竞品监测",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.559212+00:00",
      "id": "proj-market-research",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-785f3ec7eb32"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-market-research",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "行业竞品监测 · 资料同步群",
          "externalRefId": "demo-source-group-proj-market-research"
        },
        {
          "id": "demo-binding-meeting-proj-market-research",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "行业竞品监测 · 项目周会",
          "externalRefId": "900000017"
        }
      ]
    },
    {
      "name": "社群用户运营",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.573742+00:00",
      "id": "proj-community-ops",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-f5ca38f748a1"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-community-ops",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "社群用户运营 · 资料同步群",
          "externalRefId": "demo-source-group-proj-community-ops"
        },
        {
          "id": "demo-binding-meeting-proj-community-ops",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "社群用户运营 · 项目周会",
          "externalRefId": "900000019"
        }
      ]
    },
    {
      "name": "渠道合作拓展",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.587656+00:00",
      "id": "proj-channel-partners",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-b17ef6d19c7a"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-channel-partners",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "渠道合作拓展 · 资料同步群",
          "externalRefId": "demo-source-group-proj-channel-partners"
        },
        {
          "id": "demo-binding-meeting-proj-channel-partners",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "渠道合作拓展 · 项目周会",
          "externalRefId": "900000021"
        }
      ]
    },
    {
      "name": "旗舰店推广费用核对",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.601410+00:00",
      "id": "proj-ad-expenses",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-3fdba35f04dc"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-ad-expenses",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "旗舰店推广费用核对 · 资料同步群",
          "externalRefId": "demo-source-group-proj-ad-expenses"
        },
        {
          "id": "demo-binding-meeting-proj-ad-expenses",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "旗舰店推广费用核对 · 项目周会",
          "externalRefId": "900000023"
        }
      ]
    },
    {
      "name": "商品库存盘点",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.615776+00:00",
      "id": "proj-inventory-control",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-7902699be42c"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-inventory-control",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "商品库存盘点 · 资料同步群",
          "externalRefId": "demo-source-group-proj-inventory-control"
        },
        {
          "id": "demo-binding-meeting-proj-inventory-control",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "商品库存盘点 · 项目周会",
          "externalRefId": "900000025"
        }
      ]
    },
    {
      "name": "商品出入库异常",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.630582+00:00",
      "id": "proj-stock-exceptions",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-e7f6c011776e"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-stock-exceptions",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "商品出入库异常 · 资料同步群",
          "externalRefId": "demo-source-group-proj-stock-exceptions"
        },
        {
          "id": "demo-binding-meeting-proj-stock-exceptions",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "商品出入库异常 · 项目周会",
          "externalRefId": "900000027"
        }
      ]
    },
    {
      "name": "采购交付与验收",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.646232+00:00",
      "id": "proj-purchase-receipt",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-c2356069e9d1"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-purchase-receipt",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "采购交付与验收 · 资料同步群",
          "externalRefId": "demo-source-group-proj-purchase-receipt"
        },
        {
          "id": "demo-binding-meeting-proj-purchase-receipt",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "采购交付与验收 · 项目周会",
          "externalRefId": "900000029"
        }
      ]
    },
    {
      "name": "渠道合同与合规",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.660602+00:00",
      "id": "proj-partner-contracts",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-4523540f1504"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-partner-contracts",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "渠道合同与合规 · 资料同步群",
          "externalRefId": "demo-source-group-proj-partner-contracts"
        },
        {
          "id": "demo-binding-meeting-proj-partner-contracts",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "渠道合同与合规 · 项目周会",
          "externalRefId": "900000031"
        }
      ]
    },
    {
      "name": "退款与资金结算",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.675162+00:00",
      "id": "proj-refund-settlement",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-535fa30d7e25"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-refund-settlement",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "退款与资金结算 · 资料同步群",
          "externalRefId": "demo-source-group-proj-refund-settlement"
        },
        {
          "id": "demo-binding-meeting-proj-refund-settlement",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "退款与资金结算 · 项目周会",
          "externalRefId": "900000033"
        }
      ]
    },
    {
      "name": "区域销售分析",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.690487+00:00",
      "id": "proj-regional-sales",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-ef2d127de37b"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-regional-sales",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "区域销售分析 · 资料同步群",
          "externalRefId": "demo-source-group-proj-regional-sales"
        },
        {
          "id": "demo-binding-meeting-proj-regional-sales",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "区域销售分析 · 项目周会",
          "externalRefId": "900000035"
        }
      ]
    },
    {
      "name": "商品成本与利润",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.705177+00:00",
      "id": "proj-sku-margin",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-2c624232cdd2"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-sku-margin",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "商品成本与利润 · 资料同步群",
          "externalRefId": "demo-source-group-proj-sku-margin"
        },
        {
          "id": "demo-binding-meeting-proj-sku-margin",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "商品成本与利润 · 项目周会",
          "externalRefId": "900000037"
        }
      ]
    },
    {
      "name": "实体服务接口重构",
      "description": "",
      "createdAt": "2026-12-03T23:01:16.719458+00:00",
      "id": "proj-entity-api",
      "teamId": "team-ecommerce-demo",
      "boundGroupIds": [
        "demo-group-4a44dc153642"
      ],
      "dataSources": [
        {
          "id": "demo-binding-group-proj-entity-api",
          "kind": "group_chat",
          "provider": "feishu",
          "providerLabel": "飞书",
          "name": "实体服务接口重构 · 资料同步群",
          "externalRefId": "demo-source-group-proj-entity-api"
        },
        {
          "id": "demo-binding-meeting-proj-entity-api",
          "kind": "meeting",
          "provider": "feishu_meeting",
          "providerLabel": "飞书会议",
          "name": "实体服务接口重构 · 项目周会",
          "externalRefId": "900000039"
        }
      ]
    }
  ],
  "externalGroups": [
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-6b86b273ff34",
      "groupName": "618大促上线 · 项目群",
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-1664ae51b533",
        "user-proj-b",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-d4735e3a265e",
      "groupName": "SuperEmployee 身份核验",
      "memberUserIds": [],
      "memberCount": 0
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-ef2d127de37b",
      "groupName": "区域销售分析 · 项目群",
      "memberUserIds": [
        "demo-member-b67583522c21",
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-4a35de0ce14a",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-e7f6c011776e",
      "groupName": "商品出入库异常 · 项目群",
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-7ac8f9f77650",
        "user-owner",
        "demo-member-ac1f82aa3c8d"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-7902699be42c",
      "groupName": "商品库存盘点 · 项目群",
      "memberUserIds": [
        "demo-member-99d69ff56356",
        "demo-member-14516c6f4d57",
        "user-newhire",
        "demo-member-214303487fb6",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-2c624232cdd2",
      "groupName": "商品成本与利润 · 项目群",
      "memberUserIds": [
        "demo-member-b231616591d6",
        "user-newhire",
        "demo-member-214303487fb6",
        "user-owner",
        "demo-member-0ae8c4e98ec6"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-19581e27de7c",
      "groupName": "大促预算与费控 · 项目群",
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-08b3c5aeeec8",
        "demo-member-558f48de11b9",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-4a44dc153642",
      "groupName": "实体服务接口重构 · 项目群",
      "memberUserIds": [
        "user-newhire",
        "user-owner"
      ],
      "memberCount": 2
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-4fc82b26aecb",
      "groupName": "平台活动提报 · 项目群",
      "memberUserIds": [
        "demo-member-cacf5144895e",
        "user-newhire",
        "demo-member-056092ce38ef",
        "demo-member-214303487fb6",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-6b51d431df5d",
      "groupName": "旗舰店季度推广 · 项目群",
      "memberUserIds": [
        "demo-member-dd6ebd247558",
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-db5358f9440a",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-3fdba35f04dc",
      "groupName": "旗舰店推广费用核对 · 项目群",
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-7412186f772c",
        "demo-member-d1d10b1d6360",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": true,
      "id": "demo-group-8527a891e224",
      "groupName": "林思涵",
      "memberUserIds": [],
      "memberCount": 0
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-e629fa6598d7",
      "groupName": "活动转化漏斗 · 项目群",
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-454418c042c2",
        "demo-member-e93e29faf3fc",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-b17ef6d19c7a",
      "groupName": "渠道合作拓展 · 项目群",
      "memberUserIds": [
        "demo-member-9167178c09ef",
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-a0be13f0adaf",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-4523540f1504",
      "groupName": "渠道合同与合规 · 项目群",
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-a0d65ee4904e",
        "demo-member-dcdd39ecc408",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-4ec9599fc203",
      "groupName": "爆品与问题商品治理 · 项目群",
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-62e740c4ba0a",
        "user-owner",
        "demo-member-4f29ff1175f6"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-9400f1b21cb5",
      "groupName": "直通车投放优化 · 项目群",
      "memberUserIds": [
        "demo-member-8aae29c87257",
        "user-newhire",
        "demo-member-214303487fb6",
        "user-owner",
        "demo-member-e3c08a7ed953"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-f5ca38f748a1",
      "groupName": "社群用户运营 · 项目群",
      "memberUserIds": [
        "demo-member-1fd36ebff9ca",
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-d0a6e1578135",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-6f4b6612125f",
      "groupName": "营销绩效复盘 · 项目群",
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-5c7e7071f2fc",
        "user-owner",
        "demo-member-379009c8e609"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-785f3ec7eb32",
      "groupName": "行业竞品监测 · 项目群",
      "memberUserIds": [
        "user-newhire",
        "demo-member-09e71e821ed8",
        "demo-member-214303487fb6",
        "demo-member-33afa1ea7702",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-535fa30d7e25",
      "groupName": "退款与资金结算 · 项目群",
      "memberUserIds": [
        "demo-member-47dc5e3851c8",
        "demo-member-1fa25f017cb7",
        "user-newhire",
        "demo-member-214303487fb6",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "platform": "feishu",
      "platformLabel": "飞书",
      "isMultiProject": false,
      "id": "demo-group-c2356069e9d1",
      "groupName": "采购交付与验收 · 项目群",
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-dfe66604a16d",
        "demo-member-28780821bc96",
        "user-owner"
      ],
      "memberCount": 5
    },
    {
      "id": "demo-source-group-proj-campaign-618",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "618大促上线 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-1664ae51b533",
        "user-proj-b",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-campaign-flagship",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "旗舰店季度推广 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "demo-member-dd6ebd247558",
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-db5358f9440a",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-search-ads",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "直通车投放优化 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "demo-member-8aae29c87257",
        "user-newhire",
        "demo-member-214303487fb6",
        "user-owner",
        "demo-member-e3c08a7ed953"
      ]
    },
    {
      "id": "demo-source-group-proj-merch-quality",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "爆品与问题商品治理 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-62e740c4ba0a",
        "user-owner",
        "demo-member-4f29ff1175f6"
      ]
    },
    {
      "id": "demo-source-group-proj-platform-events",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "平台活动提报 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "demo-member-cacf5144895e",
        "user-newhire",
        "demo-member-056092ce38ef",
        "demo-member-214303487fb6",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-growth-funnel",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "活动转化漏斗 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-454418c042c2",
        "demo-member-e93e29faf3fc",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-campaign-finance",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "大促预算与费控 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-08b3c5aeeec8",
        "demo-member-558f48de11b9",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-performance-review",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "营销绩效复盘 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-5c7e7071f2fc",
        "user-owner",
        "demo-member-379009c8e609"
      ]
    },
    {
      "id": "demo-source-group-proj-market-research",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "行业竞品监测 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "user-newhire",
        "demo-member-09e71e821ed8",
        "demo-member-214303487fb6",
        "demo-member-33afa1ea7702",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-community-ops",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "社群用户运营 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "demo-member-1fd36ebff9ca",
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-d0a6e1578135",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-channel-partners",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "渠道合作拓展 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "demo-member-9167178c09ef",
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-a0be13f0adaf",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-ad-expenses",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "旗舰店推广费用核对 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-7412186f772c",
        "demo-member-d1d10b1d6360",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-inventory-control",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "商品库存盘点 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "demo-member-99d69ff56356",
        "demo-member-14516c6f4d57",
        "user-newhire",
        "demo-member-214303487fb6",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-stock-exceptions",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "商品出入库异常 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-7ac8f9f77650",
        "user-owner",
        "demo-member-ac1f82aa3c8d"
      ]
    },
    {
      "id": "demo-source-group-proj-purchase-receipt",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "采购交付与验收 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-dfe66604a16d",
        "demo-member-28780821bc96",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-partner-contracts",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "渠道合同与合规 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-a0d65ee4904e",
        "demo-member-dcdd39ecc408",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-refund-settlement",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "退款与资金结算 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "demo-member-47dc5e3851c8",
        "demo-member-1fa25f017cb7",
        "user-newhire",
        "demo-member-214303487fb6",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-regional-sales",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "区域销售分析 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "demo-member-b67583522c21",
        "user-newhire",
        "demo-member-214303487fb6",
        "demo-member-4a35de0ce14a",
        "user-owner"
      ]
    },
    {
      "id": "demo-source-group-proj-sku-margin",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "商品成本与利润 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 5,
      "memberUserIds": [
        "demo-member-b231616591d6",
        "user-newhire",
        "demo-member-214303487fb6",
        "user-owner",
        "demo-member-0ae8c4e98ec6"
      ]
    },
    {
      "id": "demo-source-group-proj-entity-api",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "实体服务接口重构 · 资料同步群",
      "isMultiProject": true,
      "memberCount": 2,
      "memberUserIds": [
        "user-newhire",
        "user-owner"
      ]
    },
    {
      "id": "demo-available-group-1",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "新品筹备 · 项目群",
      "isMultiProject": false,
      "memberCount": 43,
      "memberUserIds": [
        "user-newhire",
        "user-owner",
        "user-proj-b",
        "demo-member-214303487fb6",
        "demo-member-1664ae51b533",
        "demo-member-dd6ebd247558",
        "demo-member-db5358f9440a",
        "demo-member-e3c08a7ed953",
        "demo-member-8aae29c87257",
        "demo-member-62e740c4ba0a",
        "demo-member-4f29ff1175f6",
        "demo-member-056092ce38ef",
        "demo-member-cacf5144895e",
        "demo-member-454418c042c2",
        "demo-member-e93e29faf3fc",
        "demo-member-558f48de11b9",
        "demo-member-08b3c5aeeec8",
        "demo-member-5c7e7071f2fc",
        "demo-member-379009c8e609",
        "demo-member-09e71e821ed8",
        "demo-member-33afa1ea7702",
        "demo-member-1fd36ebff9ca",
        "demo-member-d0a6e1578135",
        "demo-member-9167178c09ef",
        "demo-member-a0be13f0adaf",
        "demo-member-7412186f772c",
        "demo-member-d1d10b1d6360",
        "demo-member-99d69ff56356",
        "demo-member-14516c6f4d57",
        "demo-member-7ac8f9f77650",
        "demo-member-ac1f82aa3c8d",
        "demo-member-c3bfc05ab7e2",
        "demo-member-56c605126ad5",
        "demo-member-28780821bc96",
        "demo-member-dfe66604a16d",
        "demo-member-dcdd39ecc408",
        "demo-member-a0d65ee4904e",
        "demo-member-47dc5e3851c8",
        "demo-member-1fa25f017cb7",
        "demo-member-4a35de0ce14a",
        "demo-member-b67583522c21",
        "demo-member-b231616591d6",
        "demo-member-0ae8c4e98ec6"
      ]
    },
    {
      "id": "demo-available-group-2",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "大促联调 · 项目群",
      "isMultiProject": false,
      "memberCount": 43,
      "memberUserIds": [
        "user-newhire",
        "user-owner",
        "user-proj-b",
        "demo-member-214303487fb6",
        "demo-member-1664ae51b533",
        "demo-member-dd6ebd247558",
        "demo-member-db5358f9440a",
        "demo-member-e3c08a7ed953",
        "demo-member-8aae29c87257",
        "demo-member-62e740c4ba0a",
        "demo-member-4f29ff1175f6",
        "demo-member-056092ce38ef",
        "demo-member-cacf5144895e",
        "demo-member-454418c042c2",
        "demo-member-e93e29faf3fc",
        "demo-member-558f48de11b9",
        "demo-member-08b3c5aeeec8",
        "demo-member-5c7e7071f2fc",
        "demo-member-379009c8e609",
        "demo-member-09e71e821ed8",
        "demo-member-33afa1ea7702",
        "demo-member-1fd36ebff9ca",
        "demo-member-d0a6e1578135",
        "demo-member-9167178c09ef",
        "demo-member-a0be13f0adaf",
        "demo-member-7412186f772c",
        "demo-member-d1d10b1d6360",
        "demo-member-99d69ff56356",
        "demo-member-14516c6f4d57",
        "demo-member-7ac8f9f77650",
        "demo-member-ac1f82aa3c8d",
        "demo-member-c3bfc05ab7e2",
        "demo-member-56c605126ad5",
        "demo-member-28780821bc96",
        "demo-member-dfe66604a16d",
        "demo-member-dcdd39ecc408",
        "demo-member-a0d65ee4904e",
        "demo-member-47dc5e3851c8",
        "demo-member-1fa25f017cb7",
        "demo-member-4a35de0ce14a",
        "demo-member-b67583522c21",
        "demo-member-b231616591d6",
        "demo-member-0ae8c4e98ec6"
      ]
    },
    {
      "id": "demo-available-group-3",
      "platform": "feishu",
      "platformLabel": "飞书",
      "groupName": "渠道增长 · 项目群",
      "isMultiProject": false,
      "memberCount": 43,
      "memberUserIds": [
        "user-newhire",
        "user-owner",
        "user-proj-b",
        "demo-member-214303487fb6",
        "demo-member-1664ae51b533",
        "demo-member-dd6ebd247558",
        "demo-member-db5358f9440a",
        "demo-member-e3c08a7ed953",
        "demo-member-8aae29c87257",
        "demo-member-62e740c4ba0a",
        "demo-member-4f29ff1175f6",
        "demo-member-056092ce38ef",
        "demo-member-cacf5144895e",
        "demo-member-454418c042c2",
        "demo-member-e93e29faf3fc",
        "demo-member-558f48de11b9",
        "demo-member-08b3c5aeeec8",
        "demo-member-5c7e7071f2fc",
        "demo-member-379009c8e609",
        "demo-member-09e71e821ed8",
        "demo-member-33afa1ea7702",
        "demo-member-1fd36ebff9ca",
        "demo-member-d0a6e1578135",
        "demo-member-9167178c09ef",
        "demo-member-a0be13f0adaf",
        "demo-member-7412186f772c",
        "demo-member-d1d10b1d6360",
        "demo-member-99d69ff56356",
        "demo-member-14516c6f4d57",
        "demo-member-7ac8f9f77650",
        "demo-member-ac1f82aa3c8d",
        "demo-member-c3bfc05ab7e2",
        "demo-member-56c605126ad5",
        "demo-member-28780821bc96",
        "demo-member-dfe66604a16d",
        "demo-member-dcdd39ecc408",
        "demo-member-a0d65ee4904e",
        "demo-member-47dc5e3851c8",
        "demo-member-1fa25f017cb7",
        "demo-member-4a35de0ce14a",
        "demo-member-b67583522c21",
        "demo-member-b231616591d6",
        "demo-member-0ae8c4e98ec6"
      ]
    }
  ]
};

export const DEMO_USERS: UserProfile[] = [
  {
    "id": "user-newhire",
    "name": "许知夏",
    "title": "新员工",
    "department": "电商项目协作演示",
    "avatarText": "许",
    "avatarTone": "pine",
    "roleType": "new_hire",
    "accessibleProjectIds": [
      "proj-regional-sales",
      "proj-merch-quality",
      "proj-sku-margin",
      "proj-channel-partners",
      "proj-refund-settlement",
      "proj-campaign-618",
      "proj-search-ads",
      "proj-shared",
      "proj-market-research",
      "proj-stock-exceptions",
      "proj-purchase-receipt",
      "proj-campaign-flagship",
      "proj-partner-contracts",
      "proj-platform-events",
      "proj-performance-review",
      "proj-growth-funnel",
      "proj-community-ops",
      "proj-campaign-finance",
      "proj-entity-api",
      "proj-inventory-control",
      "proj-ad-expenses"
    ],
    "ownedProjectIds": []
  },
  {
    "id": "user-owner",
    "name": "顾明远",
    "title": "团队负责人",
    "department": "电商项目协作演示",
    "avatarText": "顾",
    "avatarTone": "terracotta",
    "roleType": "project_owner",
    "accessibleProjectIds": [
      "proj-regional-sales",
      "proj-merch-quality",
      "proj-sku-margin",
      "proj-channel-partners",
      "proj-refund-settlement",
      "proj-campaign-618",
      "proj-search-ads",
      "proj-shared",
      "proj-market-research",
      "proj-stock-exceptions",
      "proj-purchase-receipt",
      "proj-campaign-flagship",
      "proj-partner-contracts",
      "proj-platform-events",
      "proj-performance-review",
      "proj-growth-funnel",
      "proj-community-ops",
      "proj-campaign-finance",
      "proj-entity-api",
      "proj-inventory-control",
      "proj-ad-expenses"
    ],
    "ownedProjectIds": [
      "proj-regional-sales",
      "proj-merch-quality",
      "proj-sku-margin",
      "proj-channel-partners",
      "proj-refund-settlement",
      "proj-campaign-618",
      "proj-search-ads",
      "proj-shared",
      "proj-market-research",
      "proj-stock-exceptions",
      "proj-purchase-receipt",
      "proj-campaign-flagship",
      "proj-partner-contracts",
      "proj-platform-events",
      "proj-performance-review",
      "proj-growth-funnel",
      "proj-community-ops",
      "proj-campaign-finance",
      "proj-entity-api",
      "proj-inventory-control",
      "proj-ad-expenses"
    ]
  },
  {
    "id": "user-proj-b",
    "name": "程晓",
    "title": "618 项目成员",
    "department": "电商项目协作演示",
    "avatarText": "程",
    "avatarTone": "slate",
    "roleType": "project_member",
    "accessibleProjectIds": [
      "proj-campaign-618",
      "proj-shared"
    ],
    "ownedProjectIds": []
  }
];

export const DEMO_SPACE_ITEMS: SpaceItem[] = [
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "未Juan文档.md",
    "content": "Dada",
    "tags": [
      "通用"
    ],
    "personalTags": [],
    "sourceKind": "manual",
    "authorName": "顾明远",
    "authorAvatarText": "顾",
    "authorAvatarColor": "primary",
    "sourceDetail": "未Juan文档.md",
    "sizeLabel": "4 B",
    "updatedAt": "2026-12-04 19:23",
    "updatedOrder": 1796383429.6410568,
    "ingestState": "ready",
    "id": "demo-source-c1b89a63aa5c",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-shared"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "hhhh.md",
    "content": "hhhhh",
    "tags": [
      "通用"
    ],
    "personalTags": [],
    "sourceKind": "manual",
    "authorName": "顾明远",
    "authorAvatarText": "顾",
    "authorAvatarColor": "primary",
    "sourceDetail": "hhhh.md",
    "sizeLabel": "5 B",
    "updatedAt": "2026-12-04 19:23",
    "updatedOrder": 1796383410.8694968,
    "ingestState": "ready",
    "id": "demo-source-e88b76284c2d",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-shared"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "IntegrationTest_1.java.md",
    "content": "```java\nimport org.junit.jupiter.api.Test;\nimport org.junit.jupiter.api.DisplayName;\nimport org.springframework.beans.factory.annotation.Autowired;\nimport org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;\nimport org.springframework.boot.test.context.SpringBootTest;\nimport org.springframework.test.web.servlet.MockMvc;\n\nimport static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;\nimport static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;\n\n@SpringBootTest\n@AutoConfigureMockMvc\n@DisplayName(\"Integration Test Suite CLASS\")\nclass IntegrationTest_1 {\n\n    @Autowired\n    private MockMvc mockMvc;\n```\n\n## testGetAllEntities\n\n```java\n    @Test\n    @DisplayName(\"Should get all entities via REST endpoint\")\n    void testGetAllEntities() throws Exception {\n        mockMvc.perform(get(\"/api/v1/entities\"))\n                .andExpect(status().isOk())\n                .andExpect(jsonPath(\"$.data\").isArray());\n    }\n```\n\n## testCreateEntity\n\n```java\n    @Test\n    @DisplayName(\"Should create entity via REST endpoint\")\n    void testCreateEntity() throws Exception {\n        mockMvc.perform(post(\"/api/v1/entities\")\n                .contentType(\"application/json\")\n                .content(\"{\\\"name\\\": \\\"Test Entity\\\", \\\"status\\\": \\\"ACTIVE\\\"}\"))\n                .andExpect(status().isCreated())\n                .andExpect(jsonPath(\"$.id\").exists());\n    }\n```\n\n## testGetEntityById\n\n```java\n    @Test\n    @DisplayName(\"Should get entity by id via REST endpoint\")\n    void testGetEntityById() throws Exception {\n        mockMvc.perform(get(\"/api/v1/entities/1\"))\n                .andExpect(status().isOk())\n                .andExpect(jsonPath(\"$.id\").value(1));\n    }\n```\n\n## testUpdateEntity\n\n```java\n    @Test\n    @DisplayName(\"Should update entity via REST endpoint\")\n    void testUpdateEntity() throws Exception {\n        mockMvc.perform(put(\"/api/v1/entities/1\")\n                .contentType(\"application/json\")\n                .content(\"{\\\"name\\\": \\\"Updated Entity\\\", \\\"status\\\": \\\"ACTIVE\\\"}\"))\n                .andExpect(status().isOk());\n    }\n```\n\n## testDeleteEntity\n\n```java\n    @Test\n    @DisplayName(\"Should delete entity via REST endpoint\")\n    void testDeleteEntity() throws Exception {\n        mockMvc.perform(delete(\"/api/v1/entities/1\"))\n                .andExpect(status().isNoContent());\n    }\n}\n```",
    "tags": [
      "实体服务接口重构"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "顾明远",
    "authorAvatarText": "顾",
    "authorAvatarColor": "primary",
    "sourceDetail": "IntegrationTest_1.java.md",
    "sizeLabel": "2386 B",
    "updatedAt": "2026-12-04 19:06",
    "updatedOrder": 1796382381.3120146,
    "ingestState": "ready",
    "id": "demo-source-39ccf543f436",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-entity-api"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "618大促上线 · 变更前会议记录（025）.md",
    "content": "基于上述基线，市场部提议在618专项中增加预算投放以提升市场份额，具体预算金额和分配方案尚未确认，后续将结合KPI考核口径一并讨论。\n\n运营部提出，618专项KPI考核中预算执行率指标的权重是否从10%提高到20%，目前只是建议，还没有定论，需要等Owner审核后再算正式口径。\n\n",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "顾明远",
    "authorAvatarText": "顾",
    "authorAvatarColor": "primary",
    "sourceDetail": "618大促上线 · 变更前会议记录（025）.md",
    "sizeLabel": "369 B",
    "updatedAt": "2026-12-04 16:00",
    "updatedOrder": 1796371203.6308553,
    "ingestState": "ready",
    "id": "demo-source-6cf22d3f5098",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "退款与资金结算 · 历史参考 1（145）.md",
    "content": "### 发票验证\n\n-   发票验证（verify）仅允许对未验证且 invoice\\_status = active 的发票执行。\n    \n-   已验证的发票不可重复验证。\n    \n-   发票作废（void）仅允许从 active 状态操作。\n    \n-   发票金额与报销金额不一致时应标记异常。\n    \n\n## 五、付款管理\n\n### 付款申请\n\n-   付款申请（payment\\_request）须指定付款金额（正数）、付款类型（payment\\_type）、付款方式（method）和紧急度（urgency），均须为合法枚举值。\n    \n-   付款前须完成金额、收款方与合同信息核对。\n    \n\n### 付款审批\n\n-   付款申请状态流转与费用报销一致：draft → submitted → approved / rejected；cancel 从 draft / submitted。\n    \n-   大额付款（超过审批权限）需逐级上报。\n    \n\n### 付款执行\n\n-   付款执行（payment\\_execution）关联已审批的付款申请。\n    \n-   付款完成后更新对应应付账款状态。\n    \n\n## 六、收款与对账\n\n### 收款管理\n\n-   收款记录（receipt\\_record）关联客户和应收账款。\n    \n-   收款金额须与实际到账金额一致。\n    \n\n### 对账\n\n-   对账（reconciliation）须比对系统记录与银行流水，差异须人工核实。\n    \n\n## 七、退款管理\n\n-   退款（refund）金额必须为正数。\n    \n-   退款走独立的审批流程，状态流转有前置条件校验。\n    \n-   退款须关联原始付款记录或发票。\n    \n-   退款金额不得超过原始付款金额。\n    \n\n## 八、员工借款\n\n### 借款管理\n\n-   员工借款（employee\\_loan）金额须为正数。\n    \n-   借款走审批流程，审批通过后方可放款。\n    \n\n### 还款管理\n\n-   借款还款（loan\\_repayment）仅允许对 active 或 overdue 状态的借款执行。\n    \n-   单次还款金额不得超过剩余未还金额（outstanding amount）。\n    \n-   借款到期未还自动转为 overdue 状态。\n    \n\n## 九、结算管理\n\n-   结算（settlement）包含结算明细行（settlement\\_line）。\n    \n-   结算走审批流程，状态流转有前置条件校验。\n    \n-   结算金额须为正数。\n    \n\n## 十、资金调拨\n\n-   资金调拨（fund\\_transfer）须指定源账户和目标账户，源账户和目标账户不得相同。\n    \n-   调拨金额须为正数。\n    \n-   调拨走审批流程，大额调拨需升级审批。\n    \n\n## 十一、汇率与外币\n\n-   汇率（exchange\\_rate）按币种对和汇率类型（rate\\_type）维护。\n    \n-   币种转换（convert\\_currency）时须使用系统登记的汇率，无对应汇率记录时报错。\n    \n-   外币交易须统一折算为本位币记账。\n    \n\n## 十二、税务管理",
    "tags": [
      "退款与资金结算"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "顾明远",
    "authorAvatarText": "顾",
    "authorAvatarColor": "primary",
    "sourceDetail": "退款与资金结算 · 历史参考 1（145）.md",
    "sizeLabel": "2728 B",
    "updatedAt": "2026-12-04 15:56",
    "updatedOrder": 1796370988.6653748,
    "ingestState": "ready",
    "id": "demo-source-dfb5986f7e1e",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-refund-settlement"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "平台活动提报 · 历史参考 1（052）.md",
    "content": "# 淘内热门活动规则与跟进要求\n\n## _活动_淘内热门规则资料整理\n\n## 工作表：Sheet3\n| 淘内热门活动规则玩法——阿狼的思维 | 列2 |\n| --- | --- |\n| 天天特价 |  |\n| 淘宝活动天天特价，是一个快速大量吸引流量的淘宝活动，但是要想成功参加淘宝天天特价，还要掌握淘宝活动报名技巧中天天特价报名要求和报名入口以及报名技巧。 |  |\n| 内容 | 详情链接 |\n| 天天特价展示链接 | https://tejia.taobao.com/?spm=a21bo.50862.201884-item-1021.1.XBVLSP&pvid=c987f937-a9b5-4fc8-9350-f4aa06bdfb77&scm=1007.12803.38507.0 |\n| 天天特价报名 | https://tejia.taobao.com/rule/calendarNew.htm?spm=a3109.6190702.0.0.SD3Vff |\n| 天天特价报名总览 | https://bbs.taobao.com/catalog/thread/17461010-322231757.htm?spm=a210m.7475144.1998166562.44.CjV0dz |\n| 淘抢购 |  |\n| 手机淘宝抢购中心，是淘宝无线端今年的重要营销产品。目前的活动形式是以时间为维度，每天11个场次进行商品展示，所有商品限时限量售卖。 |  |\n| 内容 | 详情链接 |\n| 淘抢购页面\n\n| https://qiang.taobao.com/?spm=a21bo.50862.201884-item-1020.1.XBVLSP&pvid=c987f937-a9b5-4fc8-9350-f4aa06bdfb77&scm=1007.12803.38507.0 |\n| 淘抢购报名 | https://ju.taobao.com/jusp/alone/tqgfreeway/tp.htm |\n| 卖家答疑 | https://qianggou.bbs.taobao.com/detail.html?postId=1552046 |\n| 聚划算 |  |\n| 淘内最大的活动，毋庸置疑就是聚划算，遥不可及但又蠢蠢欲动的平台。聚划算不光光是一个卖货的工具或渠道，也可以帮助推广品牌、品牌新品首发及市场接受度调研等作用。 |  |\n| 内容 | 详情链接 |\n| 聚划算报名页面 | https://freeway.ju.taobao.com/seller/sellerHome.htm |\n| 招商公告 | https://freeway.ju.taobao.com/tg/hpcenter/hpc_daily_activities_all.htm?spm=608.6885249.bcglobalheader.5.R6HmmK&channelId=0&catId=0&sort=3 |\n| 聚划算规则链接 | https://free\n\nway.ju.taobao.com/seller/rule.htm?spm=608.6885249.bcglobalheader.3.R6HmmK |\n| 商家帮助中心 | https://freeway.ju.taobao.com/tg/hpcenter/index.htm?spm=608.6885249.bcglobalheader.6.E6q1bc&reqType=index |\n\n## _活动_淘宝活动跟进表\n\n## 工作表：报名进度\n| 3月第一周免费活动报名计划跟进表——阿狼的思维 | 列2 | 列3 | 列4 | 列5 | 列6 | 列7 | 列8 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n| 编号 | 活动平台 | 报名入口 | 活动更新周期 | 报名方式 | 展示页面 | 报名要求 | 制图要求 |\n| 1 | 【天天欢乐购】2012第一期 | http://bangpai.taobao.com/group/thread/14526015-270265824.htm | 同一店铺每次限报3款商品，审核没有通过的可以继续报名，同一款商品报名三次审核没有通过的再报名直接永久性拉黑，上线过的产品需一个月后才能再次报名，上线过的店铺需10天后再报名其它产品，参加过其它活动的产品需10天后再报名 | 跟贴 | 机构说：http://shuo.taobao.com/shop61740184 和手机淘宝首页：http://i.m.taobao.com 同步展示 | 见后表 | 310*310白底无水印 |\n| 2 | 独畅团5折封顶招商3.1-3.12 | http://zhaoshang.mall.taobao.com/baoming/apply.htm | 报名后需经过小二审核，约为一周时间，如果一审通过后一周没有小二联系，就表示未通过 | 后台 | http://w\n\ns.china.alibaba.com/dct/?from=cms | 独畅团招商总则：http://bangpai.taobao.com/group/thread/14562804-265020963.htm | a、300*300像素的产品图：白底无水印，上传到淘宝店铺相册空间，直接提交链接； |\n| 3 | 独畅团5折封顶招商3.5-3.16 | http://zhaoshang.mall.taobao.com/baoming/apply.htm | 报名后需经过小二审核，约为一周时间，如果一审通过后一周没有小二联系，就表示未通过 | 后台 | http://ws.china.alibaba.com/dct/?from=cms | 独畅团招商总则：http://bangpai.taobao.com/group/thread/14562804-265020963.htm | a、300*300像素的产品图：白底无水印，上传到淘宝店铺相册空间，直接提交链接； |\n| 4 | 淘满意-团购 | http://bangpai.taobao.com/group/thread/666687-252311421.htm | 同一店铺每次限报5个宝贝，一周内请勿重复报名，避免增加审核员的工作量； | 跟贴 |  | 报名宝贝最近一个月内销售记录在30个以上，带文字评价20条以上优先；报名宝贝的“宝贝与描述相符”得分≧4.5分； 同\n\n",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "顾明远",
    "authorAvatarText": "顾",
    "authorAvatarColor": "primary",
    "sourceDetail": "平台活动提报 · 历史参考 1（052）.md",
    "sizeLabel": "4417 B",
    "updatedAt": "2026-12-04 15:56",
    "updatedOrder": 1796370965.4570816,
    "ingestState": "ready",
    "id": "demo-source-b0fe22545016",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "2024年10月月度硬性指标.md",
    "content": "## 工作表：Sheet1\n| Unnamed: 0 | Unnamed: 1 | Unnamed: 2 | Unnamed: 3 | Unnamed: 4 | Unnamed: 5 | Unnamed: 6 |\n| --- | --- | --- | --- | --- | --- | --- |\n| 月度硬性指标考核表——阿狼的思维 |  |  |  |  |  |  |\n| 考核月份 | 2024年10月 | 考核部门 | 网站运营部 | 考核人 | 运营总监 |  |\n| 考核日期 | 2024-10-31 | 被考核人 | 运营专员 | 考核状态 | 进行中 |  |\n| 序号 | 指标类别 | 具体指标 | 目标值 | 当前完成值 | 完成率 | 备注 |\n| 1 | 用户增长 | 注册会员数 | 150人 | 128人 | 85.3% | 接近目标，最后一周冲刺 |\n| 2 | 用户增长 | 企业用户数 | 10家 | 8家 | 80.0% | 已联系5家潜在客户 |\n| 3 | 用户增长 | 园区用户数 | 8家 | 6家 | 75.0% | 持续跟进中 |\n| 4 | 流量指标 | 网站总IP | 50000IP | 42000IP | 84.0% | 受国庆假期影响，后续提升 |\n| 5 | 流量指标 | 日均IP | 1800IP | 1615IP | 89.7% | 稳步提升 |\n| 6 | 流量指标 | Alexa排名 | 60万以内 | 68万 | 88.2% | 持续优化SEO |\n| 7 | 流量指标 | Google PR值 | PR4 | PR4 | 100.0% | 维持稳定 |\n| 8 | 内容建设 | 资讯文章数量 | 80篇 | 65篇 | 81.2% | 最后一周计划发布15篇 |\n| 9 | 内容建设 | 专题制作数量 | 2个 | 1个 | 50.0% | 双十一专题制作中 |\n| 10 | 内容建设 | 软文发布数量 | 12篇 | 10篇 | 83.3% | 已完成主流平台发布 |\n| 11 | 推广效果 | 友情链接数量 | 30个 | 27个 | 90.0% | 待新增3个高质量链接 |\n| 12 | 推广效果 | 外部发帖数量 | 200条 | 185条 | 92.5% | 覆盖主要论坛和博客 |\n| 13 | 推广效果 | QQ群人数 | 400人 | 320人 | 80.0% | 每周新增20-30人 |\n| 14 | 活动运营 | 活动策划数量 | 2个 | 1个 | 50.0% | 双十一系列活动筹备中 |\n| 15 | 活动运营 | 活动参与人数 | 500人 | 380人 | 76.0% | 后续活动优化参与流程 |\n| 16 | 合作拓展 | 合作网站数量 | 8家 | 6家 | 75.0% | 2家正在洽谈中 |\n| 17 | 合作拓展 | 广告位互换 | 4个 | 3个 | 75.0% | 效果良好，持续拓展 |\n| 18 | 付费推广 | ROI | 1:3以上 | 1:3.2 | 106.7% | 超出预期，优化投放策略 |\n| 19 | 付费推广 | 获客成本 | 50元以内 | 45元 | 111.1% | 成本控制良好 |\n| 20 | 文档建设 | 宣传资料数量 | 5份 | 4份 | 80.0% | 最后1份制作中 |\n| 考核总结 | 本月整体完成情况良好，18项指标中有5项超额完成，8项完成率80%以上，7项需重点关注。 |  |  |  |  |  |\n| 改进建议 | 1. 加强用户增长渠道拓展；2. 加快专题和活动策划进度；3. 持续优化付费推广效果。 |  |  |  |  |  |\n| 考核结果 | 良好 | 签字确认 |  |  |  |  |",
    "tags": [
      "旗舰店季度推广"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "Workspace-Bench-Lite-cn",
    "authorAvatarText": "W",
    "authorAvatarColor": "info",
    "sourceDetail": "基准任务原件",
    "sizeLabel": "2672 B",
    "updatedAt": "2026-12-04 07:01",
    "updatedOrder": 1796338876.7872977,
    "ingestState": "ready",
    "id": "demo-source-23c8ece61fe8",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-flagship"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "2025年618活动方案.md",
    "content": "# 618用户回馈活动策划案（简版）\n\n**活动主题**：TeamSync 618 年中狂欢，感恩回馈  \n**活动时间**：2025年6月1日 00:00 - 6月18日 23:59  \n**面向对象**：所有注册用户（重点活跃用户、付费用户）  \n\n## 一、活动目标\n- 提升用户活跃度：活动期间日活跃用户（DAU）增长20%\n- 促进付费转化：新增付费用户100人\n- 增强用户粘性：活动参与率（点击活动页面的用户占比）达到30%\n\n## 二、核心玩法\n1. **每日签到领积分**：连续签到可获得双倍积分，积分可兑换会员时长或周边。\n2. **限时折扣券**：每日10点/16点发放满减券（满300减50、满500减100），限量抢。\n3. **邀请好友得奖励**：老用户邀请新用户注册并完成首次任务，双方各得15天会员。\n4. **社群专属福利**：加入官方社群，参与抽奖赢取免单名额（限年费用户）。\n\n## 三、推广渠道\n- 站内：首页弹窗、消息中心推送、个人中心banner\n- 站外：微信公众号推文、朋友圈海报、合作KOL转发\n- 社群：微信群/企业微信社群每日提醒\n\n## 四、预算分配（单位：元）\n| 项目         | 金额   | 说明                         |\n|--------------|--------|------------------------------|\n| 奖品成本     | 5000   | 会员时长、实物周边等         |\n| 广告投放     | 3000   | 朋友圈广告、KOL合作          |\n| 设计制作     | 1000   | 海报、H5页面设计             |\n| 应急备用     | 1000   | 不可预见费用                 |\n| **总计**     | **10000** |                              |\n\n## 五、风险应对\n- 技术故障：提前进行压力测试，技术值班保障\n- 奖品发放超预期：设置奖品池上限，或增加虚拟奖品替代\n- 客服压力：提前培训客服话术，增派临时支援",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "Workspace-Bench-Lite-cn",
    "authorAvatarText": "W",
    "authorAvatarColor": "info",
    "sourceDetail": "基准任务原件",
    "sizeLabel": "1863 B",
    "updatedAt": "2026-12-04 07:01",
    "updatedOrder": 1796338876.7611926,
    "ingestState": "ready",
    "id": "demo-source-aaef7f8ca90e",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合作周度复盘模板参考（092）.md",
    "content": "周度复盘可参考历史计划的三段结构：本周合作总结、问题与解决方案、下周计划重点。本周合作总结统计已完成、进行中和待启动的合作数量，并概述整体进展是否符合预期；历史某周期记录为完成4项、进行中3项、待启动5项，并自评进展符合预期，该数据仅作历史参考。问题与解决方案部分记录本周主要问题及采取的措施，例如对门槛高的网站从内页开始合作、对报价高的渠道寻找替代。下周计划重点列出需要推进的事项，如完成剩余5项合作、新增3家潜在合作对象、评估合作效果。复盘时建议把每项合作的预期效果与实际结果逐条对比，分析差距原因，对效果不达预期的合作讨论是否调整策略。当期复盘需使用实际数据，不沿用历史数值。\n\n",
    "tags": [
      "渠道合作拓展"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "何沐晴",
    "authorAvatarText": "何",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "865 B",
    "updatedAt": "2026-06-10 09:00",
    "updatedOrder": 1781053200.0,
    "ingestState": "ready",
    "id": "demo-source-9f3157d5fcb6",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-channel-partners"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "交付验收经验回顾（129）.md",
    "content": "回顾交付验收工作，可按规则资料梳理容易出错的环节。清点环节需对照订单明细逐条核对，收货数量须与订单数量核对，超收需说明原因，避免后续产生数量争议。验收环节不能只记录结论，异常交付必须记录问题与补救动作，验收不合格须记录问题描述和补救措施，否则复盘时难以还原过程。记录间的关联也需复核：收货记录关联采购订单，验收记录关联收货记录，明细行逐笔可查。状态流转若报错，先回到上一步检查前置条件是否满足，不要反复尝试。上述做法来自现行规则资料，具体执行以规则为准；历史材料中的数值仅作历史参考，不构成当期承诺。\n\n",
    "tags": [
      "采购交付与验收"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "丁乐安",
    "authorAvatarText": "丁",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "752 B",
    "updatedAt": "2026-06-10 09:00",
    "updatedOrder": 1781053200.0,
    "ingestState": "ready",
    "id": "demo-source-40e5d2e950bf",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-purchase-receipt"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "费控流程复盘与改进要点（070）.md",
    "content": "复盘围绕费用报告状态机执行质量与凭证完整性展开。检查点一：提交是否均从draft发起，审批或拒绝是否仅从submitted或under_review操作，cancel是否仅从draft或submitted发起，统计状态不符的退回次数。检查点二：报销明细是否均关联真实发票或凭证，费用科目是否均为合法枚举值，金额是否均为正数。检查点三：超限额报销是否均走特殊审批流程，是否存在拆单规避审批限额的记录。检查点四：发票创建信息是否完整，发票类型、金额、开票方及发票头关联是否准确。改进动作建议：运营侧提交前自查报告状态与明细关联，财务侧审批时同步核对政策限额；针对高频错误科目或发票类型形成检查清单。历史促销方案中的预算分配数值仅作背景参考，不写入当期承诺。\n\n",
    "tags": [
      "大促预算与费控"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "叶舒宁",
    "authorAvatarText": "叶",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "888 B",
    "updatedAt": "2026-06-10 09:00",
    "updatedOrder": 1781053200.0,
    "ingestState": "ready",
    "id": "demo-source-066874aa501e",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-finance"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "资质证照与证照借用复盘清单（142）.md",
    "content": "合同复盘时，涉及资质证照的条款应单独检查。资质证照有有效期管理，到期前需及时续期，复盘时核对合同所依赖的证照是否仍在有效期内，临近到期的列入续期跟踪。证照借用须登记借用人、用途和预计归还时间，复盘时核对登记记录是否完整、归还时间是否已过。对发现的缺项，记录到改进清单并明确跟进人，作为后续合同签署前检查的输入，不直接形成当期承诺。\n\n",
    "tags": [
      "渠道合同与合规"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "白修远",
    "authorAvatarText": "白",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "497 B",
    "updatedAt": "2026-06-10 09:00",
    "updatedOrder": 1781053200.0,
    "ingestState": "ready",
    "id": "demo-source-4779590809e1",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-partner-contracts"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "复盘要点：趋势观察与流程优化（103）.md",
    "content": "观察历史差异，如盘点报告#12差异20，盘点报告#7差异-20，可见差异正负均有。复盘时可关注差异绝对值较大的货位，分析原因。优化建议：规范盘点时间、加强人员培训、统一计量单位。复盘不设定量化目标，仅以改进流程为目的。所有数据来自历史报告，当期复盘应基于新数据。\n\n",
    "tags": [
      "商品库存盘点"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "夏可欣",
    "authorAvatarText": "夏",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "375 B",
    "updatedAt": "2026-06-10 09:00",
    "updatedOrder": 1781053200.0,
    "ingestState": "ready",
    "id": "demo-source-e798da67ac22",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-inventory-control"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "费用与成本联动复盘要点（163）.md",
    "content": "复盘把部门费用走势与产品成本结构放在一起看。部门费用合计在1月至7月有升有降，可作为费用波动的历史参考；产品成本侧则关注包装、仓储、管理等分项的占比差异。建议复盘时先展示两张表的核对结论，再列出待查项与责任分工，最后形成下一轮核对清单。讨论中区分历史数值与当期口径，不把过往合计当作目标或承诺，保持结论可复核、可追溯。\n\n",
    "tags": [
      "商品成本与利润"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "傅思远",
    "authorAvatarText": "傅",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "475 B",
    "updatedAt": "2026-06-10 09:00",
    "updatedOrder": 1781053200.0,
    "ingestState": "ready",
    "id": "demo-source-2aaf769c52e8",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-sku-margin"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合作异常场景应对（091）.md",
    "content": "渠道合作拓展中可能遇到多种异常场景。历史材料明确提到两类典型问题：合作网站门槛较高和渠道报价过高。对门槛较高的网站，可调整合作策略，从内页合作开始，先建立信任再谈更深合作；对报价过高的渠道，可寻找替代渠道，或评估其他合作形式是否更合适。此外，若合作方临时变更要求，应及时沟通并记录变更内容，避免口头理解偏差；若内部资源冲突导致进度延迟，需协调优先级并同步相关方。处理异常时保持记录完整，包括问题描述、尝试的解决方案和最终结果，便于复盘与知识沉淀。所有调整应基于当期实际情况，历史做法仅作参考，不构成固定规则，也不新增审批环节。\n\n",
    "tags": [
      "渠道合作拓展"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "何沐晴",
    "authorAvatarText": "何",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "791 B",
    "updatedAt": "2026-06-09 09:00",
    "updatedOrder": 1780966800.0,
    "ingestState": "ready",
    "id": "demo-source-95a46e945a63",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-channel-partners"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "部门费用表异常情形处理（162）.md",
    "content": "部门费用表常见异常有三类：个别月份数值缺失、合计行与部门加总不符、部门行错位。遇到缺失先确认是否原始记录为空，不做补填；合计不符时重新逐部门相加并标注差异月份；行错位则对照部门编号顺序还原。所有异常在表中标记后汇总成清单，交由复盘环节统一讨论。处理过程不改动原始数值，也不引入新的统计口径，确保后续核对有据可查。\n\n",
    "tags": [
      "商品成本与利润"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "傅思远",
    "authorAvatarText": "傅",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "470 B",
    "updatedAt": "2026-06-09 09:00",
    "updatedOrder": 1780966800.0,
    "ingestState": "ready",
    "id": "demo-source-fb3ca1032d9a",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-sku-margin"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "常见异常与处置口径（128）.md",
    "content": "常见异常包括收货数量与订单不符、货物损坏、规格不符，以及状态流转报错。对超收情形，须在收货记录中说明原因；对短缺、损坏与规格不符，在验收记录中写明问题描述和补救措施。状态流转报错通常源于前置条件未满足，应回到上一步核对记录是否齐全，而不是反复尝试。若需修改已提交的订单，应走采购变更申请并说明变更原因和影响范围。异常处理过程中保持记录完整，是后续复盘与追溯的基础；如后续需提交采购，请先校验操作人权限，无权限时操作会被拒绝。\n\n",
    "tags": [
      "采购交付与验收"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "丁乐安",
    "authorAvatarText": "丁",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "638 B",
    "updatedAt": "2026-06-09 09:00",
    "updatedOrder": 1780966800.0,
    "ingestState": "ready",
    "id": "demo-source-1cda07d055dd",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-purchase-receipt"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "证据管理与法律咨询异常处理（141）.md",
    "content": "合同纠纷或法律案件处理中，证据管理是异常处理的基础。证据须关联具体案件，记录证据类型、来源和保管链；未完备证据的法务结论必须标记为“待补充”，不可作为最终结论；证据管理需确保完整保管链，防止证据灭失或污染。法律咨询记录内部咨询的问题与答复，法务结论必须基于已登记的条款与证据。遇到证据缺失或保管链断裂，应先补充证据或说明情况，再重新评估结论。建议业务团队在履约中留存沟通记录、履约凭证等材料，以备潜在争议。\n\n",
    "tags": [
      "渠道合同与合规"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "白修远",
    "authorAvatarText": "白",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "611 B",
    "updatedAt": "2026-06-09 09:00",
    "updatedOrder": 1780966800.0,
    "ingestState": "ready",
    "id": "demo-source-a51045cfdf59",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-partner-contracts"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "交付验收操作步骤（127）.md",
    "content": "建议按以下顺序执行：一、到货时对照订单明细行逐条清点，登记收货明细行，数量与订单核对，超收如实说明原因；二、按前置条件推进收货状态，确认无误后转入验收；三、验收人依据验收标准填写验收明细行，逐项确认；四、将收货与验收记录整理归档，便于追溯。操作中可参考采购流程指引获取各阶段操作指导；遇到异常先记录再处理，不要跳过状态校验强行推进，以免触发报错后返工。若下一步涉及提交采购，须先校验操作人权限，无权限时操作会被拒绝。\n\n",
    "tags": [
      "采购交付与验收"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "丁乐安",
    "authorAvatarText": "丁",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "626 B",
    "updatedAt": "2026-06-08 09:00",
    "updatedOrder": 1780880400.0,
    "ingestState": "ready",
    "id": "demo-source-1b1ec437fb44",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-purchase-receipt"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合作执行动作清单（090）.md",
    "content": "为便于执行，可将渠道合作拓展拆解为六个动作：一、明确合作目标与类型，参考历史计划中的四类划分；二、为每项合作指定负责人和时间节点，并记录预期效果；三、按时间节点推进，媒体合作提前确认内容，广告互换按时上线，友情链接完成交换并检查有效性；四、定期更新完成状态，区分已完成、进行中和待启动；五、对进行中项目跟进下一步动作，防止停摆；六、遇到合作门槛高或报价过高时，尝试调整策略或寻找替代渠道。执行过程中建议用表格记录合作对象、合作内容、负责人、时间节点和完成状态，保持信息透明。历史计划中的具体日期和数值仅作方法参考，当期节点与目标需由负责人重新设定，不作为承诺兑现。\n\n",
    "tags": [
      "渠道合作拓展"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "何沐晴",
    "authorAvatarText": "何",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "848 B",
    "updatedAt": "2026-06-08 09:00",
    "updatedOrder": 1780880400.0,
    "ingestState": "ready",
    "id": "demo-source-b21307620ff9",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-channel-partners"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "关联交易合规审查执行说明（140）.md",
    "content": "涉及关联方的渠道合作，关联方须事先登记，关联交易须进行合规审查以确保交易公允；关联交易金额超过阈值需报董事会审批。业务团队在合同签署前应先判断是否构成关联交易，若构成，提前准备交易背景与条款依据，便于法务开展审查。审查时关注交易价格与市场条件的可比性，将判断依据写入审查记录。建议把关联方登记与合同台账放在一起核对，避免遗漏应审未审的交易。\n\n",
    "tags": [
      "渠道合同与合规"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "白修远",
    "authorAvatarText": "白",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "512 B",
    "updatedAt": "2026-06-08 09:00",
    "updatedOrder": 1780880400.0,
    "ingestState": "ready",
    "id": "demo-source-389420459d05",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-partner-contracts"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "报销明细与发票登记操作说明（069）.md",
    "content": "本说明细化报销明细与发票登记的操作步骤。报销明细方面：仅当费用报告处于draft状态时方可添加明细；费用科目须从合法枚举值中选择；报销金额必须为正数；每笔明细必须关联真实发票或凭证。发票方面：创建发票须指定发票类型、金额、开票方等信息，类型须为合法枚举值，并关联发票头以承载基本信息。操作顺序建议：先创建draft费用报告，再逐笔添加明细并关联凭证，核对科目与金额后提交为submitted，进入under_review后由审批方处理。若需取消，仅可在draft或submitted状态发起cancel。分工上运营负责明细与凭证归集，财务负责科目与限额核对。准备动作包括提前确认发票类型与费用科目枚举、备好凭证扫描件，避免提交后因信息不全退回。\n\n",
    "tags": [
      "大促预算与费控"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "叶舒宁",
    "authorAvatarText": "叶",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "866 B",
    "updatedAt": "2026-06-08 09:00",
    "updatedOrder": 1780880400.0,
    "ingestState": "ready",
    "id": "demo-source-c585ac7834ec",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-finance"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "部门费用表录入与复核说明（161）.md",
    "content": "录入部门费用表时按部门逐行、按月份逐列填写，保持行列顺序不变，便于后续比对。录入完成后做两步复核：先抽两三个部门核对逐月数值是否与原始记录一致，再验证合计行是否等于各部门同月数值相加。复核人独立于录入人，发现问题只记录不修改。历史上合计行在1月至7月分别为269、267、258、308、337、243等数值，可作为一致性检查的参照，但只作历史参考，不代表当期口径。\n\n",
    "tags": [
      "商品成本与利润"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "傅思远",
    "authorAvatarText": "傅",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "511 B",
    "updatedAt": "2026-06-08 09:00",
    "updatedOrder": 1780880400.0,
    "ingestState": "ready",
    "id": "demo-source-f544dbfa06f5",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-sku-margin"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "知识产权与廉洁合规背景说明（139）.md",
    "content": "渠道合作中，知识产权与廉洁合规是合同背景审查的组成部分。IP申请记录注册与申请全流程，IP授权记录对外许可使用信息，IP奖励关联发明人和奖励金额。廉洁声明由员工定期提交，提交与审核操作有状态前置条件，满意度评分取值范围为1至5。违规举报支持匿名和实名，举报状态流转有前置条件，处理中的举报不可直接关闭。建议业务团队在合同洽谈期把知识产权与廉洁合规要求纳入合规审查的背景材料，并梳理涉及的IP授权信息。\n\n",
    "tags": [
      "渠道合同与合规"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "白修远",
    "authorAvatarText": "白",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "582 B",
    "updatedAt": "2026-06-07 09:00",
    "updatedOrder": 1780794000.0,
    "ingestState": "ready",
    "id": "demo-source-0f494a5448ce",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-partner-contracts"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合作多种记录类型背景索引（089）.md",
    "content": "本文作为背景索引，指向历史周推广合作计划中的记录结构，帮助成员快速理解材料中的分类与字段。该计划表列有合作类型、合作对象、合作内容、负责人、时间节点、预期效果和完成状态等字段，条目覆盖媒体合作、广告互换、友情链接与渠道合作几种记录类型，并附本周合作总结、问题与解决方案、下周计划重点。使用索引时应注意：表中的具体日期、数量目标与预期效果均属于历史周期记录，只用于理解记录方式，不能直接沿用到本期。本期如需立项，应参照同样的字段结构重新填写对象、节点与目标，来源以当期确认信息为准，历史数值仅作为对照。\n\n",
    "tags": [
      "渠道合作拓展"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "何沐晴",
    "authorAvatarText": "何",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "752 B",
    "updatedAt": "2026-06-07 09:00",
    "updatedOrder": 1780794000.0,
    "ingestState": "ready",
    "id": "demo-source-e12963012d5b",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-channel-partners"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "费控规则背景与索引（068）.md",
    "content": "本文档提供费用报销与发票管理的规则背景索引，来源为费用报销规则。费用报告状态流转定义为draft→submitted→under_review→approved/rejected，cancel仅从draft或submitted状态发起；提交仅允许从draft状态发起；审批或拒绝仅允许从submitted或under_review状态操作。报销明细只能添加到draft状态的费用报告中，费用科目须为合法枚举值，报销金额必须为正数，每笔明细必须关联真实发票或凭证。费用政策按费用类别、职级层级和限额定义报销标准，超限额报销需走特殊审批流程，且不得拆单规避审批限额。发票创建须指定发票类型、金额、开票方等信息，并关联发票头。本文档仅作背景索引，不新增审批环节或金额约定，执行以现行规则为准。\n\n",
    "tags": [
      "大促预算与费控"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "叶舒宁",
    "authorAvatarText": "叶",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "843 B",
    "updatedAt": "2026-06-07 09:00",
    "updatedOrder": 1780794000.0,
    "ingestState": "ready",
    "id": "demo-source-ed99f523e2af",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-finance"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "采购流程阶段背景（126）.md",
    "content": "采购业务从请购开始，依次经过审批、合同、订单，再到收货与验收，各阶段相互衔接。请购由需求部门发起并包含申请明细行；审批按金额层级控制，超过权限金额须逐级上报；采购订单须关联采购合同，订单金额不得超过合同剩余金额。进入收货与验收阶段后，记录之间的关联关系是追溯基础：收货记录关联采购订单，验收记录关联收货记录。本文帮助新参与交付验收工作的人员快速定位相关规则章节，理解各阶段前置条件与衔接点，便于在具体操作前完成准备动作并确认自身权限。\n\n",
    "tags": [
      "采购交付与验收"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "丁乐安",
    "authorAvatarText": "丁",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "653 B",
    "updatedAt": "2026-06-07 09:00",
    "updatedOrder": 1780794000.0,
    "ingestState": "ready",
    "id": "demo-source-2fd24ed5abb4",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-purchase-receipt"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "部门费用数据背景说明（160）.md",
    "content": "财务表各部门费用分析覆盖十个部门、1月至7月的月度费用，表尾设有合计行。该表反映的是各部门费用随月份的变化形态，适合做趋势观察与横向比较，不直接对应单个产品的成本。使用时注意合计行是各部门当月数值的汇总，检查时先看单个部门逐月是否连续，再看合计是否与各部门相加一致。本文档为该表的来源索引，配合成本利润对比表一起阅读，帮助理解费用数据在成本分析中的定位。\n\n",
    "tags": [
      "商品成本与利润"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "傅思远",
    "authorAvatarText": "傅",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "529 B",
    "updatedAt": "2026-06-07 09:00",
    "updatedOrder": 1780794000.0,
    "ingestState": "ready",
    "id": "demo-source-43c00670c5bc",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-sku-margin"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "来源索引与背景说明（补充）（102）.md",
    "content": "补充历史盘点报告，如盘点报告#11记录A-11区物品11库存101、账面170、差异13。这些报告格式统一，可作为模板参考。背景上，盘点工作按月进行，覆盖A区各货位。历史数据仅用于理解流程，当期盘点需独立开展。本索引提供可核实的报告编号与字段，便于追溯。\n\n",
    "tags": [
      "商品库存盘点"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "夏可欣",
    "authorAvatarText": "夏",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "347 B",
    "updatedAt": "2026-06-07 09:00",
    "updatedOrder": 1780794000.0,
    "ingestState": "ready",
    "id": "demo-source-ea1349202a70",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-inventory-control"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "跨团队费用协作依赖说明（067）.md",
    "content": "大促预算与费控涉及运营、财务、技术与客服多方协作。运营团队负责归集报销明细与真实发票或凭证，确保明细仅添加至draft状态费用报告，费用科目为合法枚举值，金额为正数。财务团队按费用政策核对限额，处理submitted或under_review状态的审批或拒绝，识别超限额报销的特殊审批需求，并检查是否存在拆单规避审批限额。技术团队承接促销方案中的风险应对建议，提前压力测试并安排技术值班，保障活动期间系统稳定。客服团队可参考历史方法提前培训话术、增派临时支援，缓解咨询压力。关键依赖在于状态同步与凭证流转：运营提交前确认报告为draft，财务审批时核对凭证与科目，避免因状态不符退回。历史预算分配数值仅作背景参考，不作为当期承诺。\n\n",
    "tags": [
      "大促预算与费控"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "叶舒宁",
    "authorAvatarText": "叶",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "885 B",
    "updatedAt": "2026-06-06 09:00",
    "updatedOrder": 1780707600.0,
    "ingestState": "ready",
    "id": "demo-source-dd1a390a0694",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-finance"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "合规审查结论的跨团队协同（138）.md",
    "content": "合规审查对业务活动进行法律合规性评估，审查结论须关联具体审查依据和发现的问题。渠道合同在提交审查前，业务团队应整理合同背景、条款要点与已有的条款登记信息，供法务对照；法务在出具结论时逐条列明依据，并把发现的问题单独记录，避免结论与依据脱节。建议双方在审查启动前对齐材料清单，审查结束后按问题清单逐项确认整改情况，再将结果回传业务团队，减少因信息不全导致的反复沟通。\n\n",
    "tags": [
      "渠道合同与合规"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "白修远",
    "authorAvatarText": "白",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "548 B",
    "updatedAt": "2026-06-06 09:00",
    "updatedOrder": 1780707600.0,
    "ingestState": "ready",
    "id": "demo-source-2686b0004930",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-partner-contracts"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合作跨团队依赖（088）.md",
    "content": "渠道合作拓展涉及多个协作角色。历史计划由运营专员制定，具体合作事项分配给不同负责人跟进，常见分工包括媒体合作对接、广告位互换执行、友情链接交换和付费推广测试。跨团队协作时，需对每项合作明确负责人、时间节点和交付物：媒体合作需在约定节点前确认合作内容；广告互换需按时上线并确认展示位置；友情链接需完成交换并检查链接有效性；付费推广测试需在启动前对齐测试口径与效果观察方式。对依赖外部合作方的环节，应提前预留沟通与确认时间，某一环节延迟可能影响后续排期，建议在计划中标注依赖关系。团队间信息同步可采用定期同步会或共享文档方式。历史分工仅为方法参考，当期角色安排以实际确认为准。\n\n",
    "tags": [
      "渠道合作拓展"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "何沐晴",
    "authorAvatarText": "何",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "860 B",
    "updatedAt": "2026-06-06 09:00",
    "updatedOrder": 1780707600.0,
    "ingestState": "ready",
    "id": "demo-source-e91b0f622028",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-channel-partners"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "跨团队依赖：供应商信息参考（101）.md",
    "content": "盘点工作可能需与供应商信息核对，历史供应商清单包含家具、电子设备、文具、照明、配件等类别，评级有A级和B级。例如电子设备供应商B评级A级，合作3年。跨团队协作时，可参考供应商主营产品，协助判断库存商品归属。但盘点执行以实际库存为准，供应商信息仅作背景参考。依赖方面，盘点数据可能与采购、仓储团队共享，确保账实一致。不涉及审批或决策，仅信息同步。\n\n",
    "tags": [
      "商品库存盘点"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "夏可欣",
    "authorAvatarText": "夏",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "508 B",
    "updatedAt": "2026-06-06 09:00",
    "updatedOrder": 1780707600.0,
    "ingestState": "ready",
    "id": "demo-source-0e1e77b6d5dd",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-inventory-control"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "跨团队数据衔接说明（159）.md",
    "content": "成本利润分析涉及两类输入，需要做好衔接。产品侧输入为产品成本利润对比表中的分项成本、总计、销售单价与利润；费用侧输入为财务表各部门费用分析中的逐月数值与合计行。两侧在交出数据前各做一次自检：产品侧检查每列字段是否完整、利润字段是否与对应产品对齐；费用侧检查逐月数值与合计行是否对应。交接时以表格文件加字段说明为主，避免口头传递数值造成偏差。若任一方向的数据尚未备齐，先完成另一侧核对，并在记录中注明等待项，使分析进度可追溯。发现不一致只记录不修改，留待复盘统一处理。\n\n",
    "tags": [
      "商品成本与利润"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "傅思远",
    "authorAvatarText": "傅",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "701 B",
    "updatedAt": "2026-06-06 09:00",
    "updatedOrder": 1780707600.0,
    "ingestState": "ready",
    "id": "demo-source-3b0046aea24a",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-sku-margin"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "跨团队协作与依赖提示（125）.md",
    "content": "收货与验收依赖上下游环节配合。上游方面，采购订单须关联采购合同，且订单金额不得超过合同剩余金额；下单前可用合同剩余金额查询做额度校验。审批按金额层级和节点顺序执行，不可跳步，也不得绕过审批直接创建采购订单。提交采购前须校验操作人权限，权限包含最大单笔金额和允许的操作类型，无权限时操作会被拒绝。协作建议：交付前由相关同事共享订单与合同信息；到货时对照订单明细清点并登记收货记录；验收时逐项填写验收明细行并记录异常。交付验收环节遇到权限疑问，可先向采购管理同事咨询口径，再推进后续操作。\n\n",
    "tags": [
      "采购交付与验收"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "丁乐安",
    "authorAvatarText": "丁",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "728 B",
    "updatedAt": "2026-06-06 09:00",
    "updatedOrder": 1780707600.0,
    "ingestState": "ready",
    "id": "demo-source-43a77d41d29a",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-purchase-receipt"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "大促费用复盘要点清单（066）.md",
    "content": "复盘聚焦费用流程合规性与操作质量。第一，核对费用报告状态流转：提交是否均从draft发起，审批或拒绝是否仅从submitted或under_review操作，cancel是否仅从draft或submitted发起，记录状态不符导致的退回。第二，检查报销明细：是否均关联真实发票或凭证，费用科目是否为合法枚举值，金额是否为正数，是否存在拆单规避审批限额。第三，对照费用政策，梳理超限额报销是否均走特殊审批流程。第四，抽查发票创建信息，类型、金额、开票方及发票头关联是否完整。预算侧可参考历史促销方案的分配结构与风险应对条目，但历史数值仅作参考，不写成当期承诺。输出建议包括异常状态清单、凭证缺失明细、科目枚举错误记录及下一轮准备动作。\n\n",
    "tags": [
      "大促预算与费控"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "叶舒宁",
    "authorAvatarText": "叶",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "858 B",
    "updatedAt": "2026-06-05 09:00",
    "updatedOrder": 1780621200.0,
    "ingestState": "ready",
    "id": "demo-source-cfe6b7016a31",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-finance"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "复盘要点：数据回顾与改进建议（100）.md",
    "content": "盘点结束后，建议复盘以下方面：1）差异分布，如2024年1月报告中差异值包括-22、-13、-17、8、15等，可分析差异集中区域；2）盘点人执行情况，如多位盘点人参与；3）记录完整性，检查是否所有货位均有报告。复盘时以历史数据为参考，不设定当期指标。改进建议：加强货位标识、统一记录格式、定期核对。复盘结果用于优化后续盘点流程，不涉及人员考核或奖惩。注意，所有数值均为历史数据，不可直接作为当期目标。\n\n",
    "tags": [
      "商品库存盘点"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "夏可欣",
    "authorAvatarText": "夏",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "565 B",
    "updatedAt": "2026-06-05 09:00",
    "updatedOrder": 1780621200.0,
    "ingestState": "ready",
    "id": "demo-source-f6598b116834",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-inventory-control"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "成本利润分析复盘要点（158）.md",
    "content": "复盘时重点看三件事：一是各产品分项成本占比结构，包装、仓储、管理三项在不同产品间差异明显，可先列为观察对象；二是利润与销售单价的对应关系，确认每个产品的利润字段与单价、总计能闭合；三是部门费用逐月走势，1月至7月合计行有起伏，适合作为费用波动的历史参考，不作为当期目标。复盘会上只呈现核对结果与待查项，角色分工保持录入与复核分离。结论以可复核的数据为依据，避免把历史数值写成承诺。\n\n",
    "tags": [
      "商品成本与利润"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "傅思远",
    "authorAvatarText": "傅",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "568 B",
    "updatedAt": "2026-06-05 09:00",
    "updatedOrder": 1780621200.0,
    "ingestState": "ready",
    "id": "demo-source-cd3533dd5bb2",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-sku-margin"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合作复盘要点（087）.md",
    "content": "渠道合作拓展的复盘可围绕目标完成情况、合作进度和问题解决三条线展开。历史周计划显示，某一周期内已完成合作4项、进行中3项、待启动5项，该计划自评整体进展符合预期，并把下周重点放在推进待完成项目上。该计划列出的下周重点包括：完成剩余5项合作、新增3家潜在合作对象、评估本周合作效果。复盘时可对照每项合作的预期效果与实际结果，分析差异原因；对进行中和待启动项目，逐项明确下一步动作与负责人；对已出现的问题，回顾解决方案是否奏效。复盘记录应具体、可追溯。上述数字是过去某一周期的记录，仅作历史参考，不能作为当期考核承诺，本期复盘应使用实际数据。\n\n",
    "tags": [
      "渠道合作拓展"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "何沐晴",
    "authorAvatarText": "何",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "799 B",
    "updatedAt": "2026-06-05 09:00",
    "updatedOrder": 1780621200.0,
    "ingestState": "ready",
    "id": "demo-source-ff81ee94228a",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-channel-partners"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合同执行复盘要点（137）.md",
    "content": "复盘渠道合同时，可围绕里程碑、风险、移交和借款四条线展开。里程碑标记合同执行关键节点，完成时未填写完成日期则自动设置为当前时间；合同风险记录执行中识别的风险点，高风险合同须升级到法务负责人或法律顾问处理；部门移交须同时指定移出部门和接收部门，缺失任一则报错；合同借款须关联具体合同。建议复盘时逐项核对上述记录是否完整，对缺失节点补充说明，并将共性问题沉淀为下一轮合同模板修订的参考输入，而非直接改写当期条款。\n\n",
    "tags": [
      "渠道合同与合规"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "白修远",
    "authorAvatarText": "白",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "614 B",
    "updatedAt": "2026-06-05 09:00",
    "updatedOrder": 1780621200.0,
    "ingestState": "ready",
    "id": "demo-source-78b0bfaf7e47",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-partner-contracts"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "验收复盘要点（124）.md",
    "content": "复盘围绕收货与验收两段记录展开。第一，核对收货数量与订单数量是否一致，确认每笔超收都有原因说明。第二，检查验收明细行是否完整，异常交付是否同时记录了问题描述与补救动作，验收不合格是否写明问题描述和补救措施。第三，查看收货与验收的状态流转是否按前置条件逐步推进，有无跳过校验或反复报错的痕迹。第四，确认收货记录与验收记录的关联关系清晰，便于逐笔追溯。复盘结论以可核实的记录为依据，历史材料中的数值仅作历史参考，不作为当期承诺。最终产出一份问题清单与改进建议，供后续采购工作借鉴。\n\n",
    "tags": [
      "采购交付与验收"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "丁乐安",
    "authorAvatarText": "丁",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "716 B",
    "updatedAt": "2026-06-05 09:00",
    "updatedOrder": 1780621200.0,
    "ingestState": "ready",
    "id": "demo-source-f9654465599e",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-purchase-receipt"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合作异常处理指引（086）.md",
    "content": "渠道合作拓展过程中有两类常见异常：合作网站门槛较高，以及渠道报价过高。历史周计划在问题与解决方案栏记录了两条处理思路：部分网站合作门槛较高时，调整合作策略，从内页开始合作；部分渠道报价过高时，寻找替代渠道。遇到类似情况，项目成员可先评估替代方案，再判断是否调整合作形式，例如把首页合作降级为内页合作、把单一渠道替换为条件更合适的渠道。历史做法仅为参考，任何调整都应基于当期实际报价与合作条件。处理异常时建议记录问题现象、尝试过的方案及结果，便于后续复盘；若涉及跨团队协作，应及时同步信息，避免单点阻塞影响整体排期。\n\n",
    "tags": [
      "渠道合作拓展"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "何沐晴",
    "authorAvatarText": "何",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "773 B",
    "updatedAt": "2026-06-04 09:00",
    "updatedOrder": 1780534800.0,
    "ingestState": "ready",
    "id": "demo-source-7cdf32cb7d0b",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-channel-partners"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "费用异常处理与凭证校验指引（065）.md",
    "content": "大促期间费用异常多集中在状态与凭证两处。提交前先确认费用报告为draft，提交仅允许从draft发起；已提交的报告如需取消，仅可在submitted状态下发起cancel，进入under_review后只能由审批方执行approve或reject。若明细添加失败，先核对报告是否为draft、科目是否为合法枚举值、金额是否为正数、是否已关联真实发票或凭证，逐项补齐后再尝试。活动侧异常可参考历史方案的风险应对：技术故障提前压力测试并安排技术值班；奖品发放超预期时设置奖品池上限或增加虚拟奖品替代；客服压力提前培训话术、增派临时支援。以上均为历史参考，本期是否采用由各团队按实际判断。运营与财务建议同步状态与凭证，避免拆单规避审批限额。\n\n",
    "tags": [
      "大促预算与费控"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "叶舒宁",
    "authorAvatarText": "叶",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "843 B",
    "updatedAt": "2026-06-04 09:00",
    "updatedOrder": 1780534800.0,
    "ingestState": "ready",
    "id": "demo-source-72d69961ba95",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-finance"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "成本数据异常处理指引（157）.md",
    "content": "核对中出现异常可按以下顺序处理。第一，若某产品分项之和与总计行不符，先回查是否有成本项漏填或重复录入，尤其是数值很小的利息成本与流通加工成本容易被忽略。第二，若利润与销售单价、总计的差额对不上，先确认销售单价列是否与对应产品对齐，再复核利润计算。第三，跨表引用部门费用时，若合计行与逐月数值不一致，暂不修改，记录所在月份与部门位置。所有异常只做标记和复核，不在本环节变更数据，处理结论留到复盘时统一说明。\n\n",
    "tags": [
      "商品成本与利润"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "傅思远",
    "authorAvatarText": "傅",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "608 B",
    "updatedAt": "2026-06-04 09:00",
    "updatedOrder": 1780534800.0,
    "ingestState": "ready",
    "id": "demo-source-f20eb1e8ed6d",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-sku-margin"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "合同变更异常处理指引（136）.md",
    "content": "合同变更用于记录条款修改内容和原因，变更须关联原合同；对已终止或已取消的合同，不得创建变更。变更生效时若未填写生效日期，系统自动设置为当前时间。经办人提交变更被系统拒绝时，应先核查原合同是否处于终止或取消状态，再确认变更与原合同的关联信息是否完整，补全后重新提交，避免重复操作。建议渠道团队在变更发起前留一份条款修改说明，写清修改内容和原因，便于法务核对与后续追溯。\n\n",
    "tags": [
      "渠道合同与合规"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "白修远",
    "authorAvatarText": "白",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "551 B",
    "updatedAt": "2026-06-04 09:00",
    "updatedOrder": 1780534800.0,
    "ingestState": "ready",
    "id": "demo-source-02fbf373cb1d",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-partner-contracts"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "异常交付处理说明（123）.md",
    "content": "异常交付主要有短缺、损坏和规格不符三类，处理时必须在验收明细行中写明问题与补救动作，不能只标记结果。具体做法是在验收明细行中填写问题描述，再登记对应补救措施；验收不合格的情形同样须完整记录问题描述和补救措施。若差异体现为超收，则按超收说明原因的口径在收货记录中补充。若涉及已提交订单的内容调整，应通过采购变更申请办理，并说明变更原因和影响范围。整个处理过程建议当场留档，便于后续追溯与复盘。\n\n",
    "tags": [
      "采购交付与验收"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "丁乐安",
    "authorAvatarText": "丁",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "587 B",
    "updatedAt": "2026-06-04 09:00",
    "updatedOrder": 1780534800.0,
    "ingestState": "ready",
    "id": "demo-source-ca000c907478",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-purchase-receipt"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合作执行说明（085）.md",
    "content": "本说明依据历史计划整理渠道合作拓展的执行步骤：先为每项合作明确合作类型、合作对象、合作内容、负责人和时间节点，同时记录预期效果与完成状态，形成可跟踪表格。以付费推广合作测试为例，历史计划曾设定测试ROI目标为1:2.5，此类数值只作方法参照，本期应结合渠道实际报价重新设定。自媒体平台内容合作推广需在发布前完成内容准备与对接确认。友情链接交换可区分首页与内页。对合作门槛较高的网站，历史材料建议调整策略，从内页开始合作。所有节点与目标应由当期负责人根据实际情况确定，不得直接套用历史数值作为承诺。\n\n",
    "tags": [
      "渠道合作拓展"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "何沐晴",
    "authorAvatarText": "何",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "730 B",
    "updatedAt": "2026-06-03 09:00",
    "updatedOrder": 1780448400.0,
    "ingestState": "ready",
    "id": "demo-source-e1375d68cc91",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-channel-partners"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "执行说明：盘点记录与核对（099）.md",
    "content": "历史盘点报告采用统一记录格式，包含时间、范围、商品名称、库存数量、账面数量、差异及盘点人。例如盘点报告#14记录A-14区物品14库存537、账面374、差异-17。执行盘点时，可参考此格式逐项填写，确保数据准确。建议按货位分区进行，同一货位由一名盘点人连续清点，减少交接误差。核对时，将实物清点数量与系统账面数量对比，计算差异并如实记录。若发现差异，可参考异常处理文档进行复核。历史数据仅作格式参考，当期盘点数量以实际为准。\n\n",
    "tags": [
      "商品库存盘点"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "夏可欣",
    "authorAvatarText": "夏",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "605 B",
    "updatedAt": "2026-06-03 09:00",
    "updatedOrder": 1780448400.0,
    "ingestState": "ready",
    "id": "demo-source-7e109e3f4890",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-inventory-control"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "合同状态流转执行要点（135）.md",
    "content": "渠道合同执行中，状态流转须严格按规则操作。提交审批仅允许从draft发起，状态变为pending_approval。签署时若未填写签署日期，系统自动设置为当前时间。终止合同仅允许从active、suspended、signed状态发起；terminated、cancelled、expired合同不可终止，终止时未填写终止日期则自动设置为当前时间。状态可在合法值范围内更新，但须符合业务合理性。合同与签约方通过关联记录签约状态，状态为signed时可记录签署人姓名。建议经办人在每次状态操作前核对当前状态，并保留操作记录，便于后续追溯与复盘。\n\n",
    "tags": [
      "渠道合同与合规"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "白修远",
    "authorAvatarText": "白",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "667 B",
    "updatedAt": "2026-06-03 09:00",
    "updatedOrder": 1780448400.0,
    "ingestState": "ready",
    "id": "demo-source-ecefde4a6903",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-partner-contracts"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "成本利润对比表核对执行说明（156）.md",
    "content": "执行时按产品逐个整理成本利润对比表。先确认产品A、产品B、产品C三列为同一结构，再逐行填写包装成本、利息成本、配送成本、仓储成本、管理成本、运输成本、其他与流通加工成本的原始数值，保留原始精度，不提前四舍五入。总计行与销售单价、利润字段单独核对，确认三者的对应关系与表中记录一致后再进入下一步。建议两人分工：一人负责按行录入，一人负责复核字段对齐与数值完整性，发现问题先标记、不直接改动原始数据。历史上产品A总计240、产品B总计180、产品C总计280，仅作对照参考，不代表当期数据。\n\n",
    "tags": [
      "商品成本与利润"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "傅思远",
    "authorAvatarText": "傅",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "701 B",
    "updatedAt": "2026-06-03 09:00",
    "updatedOrder": 1780448400.0,
    "ingestState": "ready",
    "id": "demo-source-cf178e231d36",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-sku-margin"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "预算执行与报销提交说明（064）.md",
    "content": "本说明面向大促预算执行与费用报销的日常操作，依据费用报销规则整理。执行顺序为：先创建draft状态费用报告，再逐笔添加报销明细，确认科目与凭证后提交为submitted，进入under_review后由审批方执行approve或reject；cancel仅可从draft或submitted状态发起。报销明细只能添加到draft状态费用报告中，费用科目须为合法枚举值，金额必须为正数，每笔明细须关联真实发票或凭证。发票创建须指定发票类型、金额、开票方等信息。分工建议：运营侧归集凭证与明细，财务侧核对政策限额；超出费用政策限额的报销需走特殊审批流程，不得拆单规避审批限额。准备动作包括提前确认费用科目与发票类型枚举，提交前自查报告状态，减少退回返工。\n\n",
    "tags": [
      "大促预算与费控"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "叶舒宁",
    "authorAvatarText": "叶",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "849 B",
    "updatedAt": "2026-06-03 09:00",
    "updatedOrder": 1780448400.0,
    "ingestState": "ready",
    "id": "demo-source-e33e63916122",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-finance"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "收货核对与验收执行说明（122）.md",
    "content": "执行收货时，收货人应逐条对照订单明细行清点到货数量，在收货记录中登记收货明细行，并与订单数量核对；出现超收须写明原因。收货状态按允许路径推进，非法转换会直接报错，建议登记完成后再推进状态。验收环节由验收人依据验收明细行逐项确认，状态流转同样有前置条件校验。准备动作上，建议到货前备好订单明细与合同信息，到货当日完成清点并同步登记；对数量或规格存疑的条目先暂停推进，待澄清后再继续，减少返工与记录不一致。\n\n",
    "tags": [
      "采购交付与验收"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "丁乐安",
    "authorAvatarText": "丁",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "605 B",
    "updatedAt": "2026-06-03 09:00",
    "updatedOrder": 1780448400.0,
    "ingestState": "ready",
    "id": "demo-source-c824100ddc73",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-purchase-receipt"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "采购交付与验收来源索引（121）.md",
    "content": "本文档是采购交付与验收工作的来源索引，所依据的规则资料覆盖请购、审批控制、采购合同、采购订单、变更管理、收货与验收、审批流程、权限管理、培训与工单等章节。进入交付阶段后，需要先把各记录之间的关系理顺：收货记录关联采购订单，验收记录关联收货记录，每一层都带有各自的明细行。审批按金额层级与节点顺序执行，不可跳步；提交采购前还要校验操作人权限。建议在动手操作前先定位适用章节，确认状态前置条件与自身权限范围，涉及额度的事项可参考合同剩余金额查询口径。\n\n",
    "tags": [
      "采购交付与验收"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "丁乐安",
    "authorAvatarText": "丁",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "671 B",
    "updatedAt": "2026-06-02 09:00",
    "updatedOrder": 1780362000.0,
    "ingestState": "ready",
    "id": "demo-source-96f4197ac031",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-purchase-receipt"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合作拓展背景与来源索引（084）.md",
    "content": "本文档梳理渠道合作拓展项目的背景信息与来源索引。参考材料为一份周推广合作计划表，记录历史周期的推广合作安排，计划周期标注为2024年10月14日至10月20日，制定人为运营专员，制定日期为2024-10-14。该表设定合作目标为拓展3家合作媒体、完成2次广告位互换、新增5个友情链接，合作事项按媒体合作、广告互换、友情链接、渠道合作四类展开，逐项列出合作对象、合作内容、负责人、时间节点、预期效果与完成状态，并附本周合作总结、问题与解决方案、下周计划重点三段小结。渠道合作类包括付费推广合作测试与自媒体平台内容合作推广。上述内容仅作历史参考，用于理解常见工作分类与记录方式，不构成本期目标或承诺，具体日期与数量指标需按当期实际重新确认。\n\n",
    "tags": [
      "渠道合作拓展"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "何沐晴",
    "authorAvatarText": "何",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "906 B",
    "updatedAt": "2026-06-02 09:00",
    "updatedOrder": 1780362000.0,
    "ingestState": "ready",
    "id": "demo-source-425efaa14d30",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-channel-partners"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合同模板与签约方准入背景（134）.md",
    "content": "本文档为渠道合作团队提供合同基础规则索引。合同模板按业务类别维护标准条款，新建合同可引用模板生成，确保条款口径一致。签约方独立管理，状态合法值为active、inactive、blacklisted；被列入黑名单的签约方不得作为新合同当事人，业务人员创建合同前应先核查签约方状态。创建合同须指定合同类别、合同类型、币种和风险等级，均须为系统定义的合法枚举值，非法值直接拒绝；合同金额须为正数，币种须与实际结算币种一致。建议渠道经理在发起合同前，将签约方状态与合同四要素（类别、类型、币种、风险等级）列入自查清单，减少返工。\n\n",
    "tags": [
      "渠道合同与合规"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "白修远",
    "authorAvatarText": "白",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "735 B",
    "updatedAt": "2026-06-02 09:00",
    "updatedOrder": 1780362000.0,
    "ingestState": "ready",
    "id": "demo-source-c7e5d54d01c2",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-partner-contracts"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "大促预算与费控来源索引（063）.md",
    "content": "本文档汇总大促预算与费控工作台引用的两项来源材料，用于背景对齐与后续查阅。来源一为促销活动方案，其预算分配表按奖品成本、广告投放、设计制作、应急备用四项列示金额，并计算总计；该表属历史方案参考，各项数值不作为本期承诺。来源二为费用报销与发票管理规则，规定费用报告状态流转为draft→submitted→under_review→approved/rejected，cancel仅从draft或submitted状态发起，提交仅允许从draft状态发起，审批或拒绝仅允许从submitted或under_review状态操作。规则另要求报销明细只能添加到draft状态费用报告，费用科目须为合法枚举值，金额为正数，且每笔明细关联真实发票或凭证。阅读时建议先看方案了解预算结构，再看规则确认流转约束，两者交叉处为报销提交流程。\n\n",
    "tags": [
      "大促预算与费控"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "叶舒宁",
    "authorAvatarText": "叶",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "900 B",
    "updatedAt": "2026-06-02 09:00",
    "updatedOrder": 1780362000.0,
    "ingestState": "ready",
    "id": "demo-source-2c7faff21510",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-finance"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "商品成本利润分析资料索引（155）.md",
    "content": "本文档汇总商品成本与利润分析所用的基础资料。成本利润对比表按产品A、产品B、产品C分别列出包装成本、利息成本、配送成本、仓储成本、管理成本、运输成本、其他及流通加工成本等分项，并给出总计、销售单价与利润。财务表各部门费用分析按1月至7月逐月记录十个部门的费用数值以及合计行，可用于观察费用走势。后续执行说明、异常处理与复盘要点均以上述两类表为背景，引用时注意区分成本分项与部门费用，不要把历史数值直接当作当期承诺。\n\n",
    "tags": [
      "商品成本与利润"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "傅思远",
    "authorAvatarText": "傅",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "613 B",
    "updatedAt": "2026-06-02 09:00",
    "updatedOrder": 1780362000.0,
    "ingestState": "ready",
    "id": "demo-source-afcd3b9de141",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-sku-margin"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "来源索引与背景说明（098）.md",
    "content": "本文档用于梳理商品库存盘点工作的背景与可参考来源。历史盘点报告显示，2024年1月期间对A区多个货位进行了盘点，涉及商品包括物品1至物品15，盘点人包括员工1、员工2等。报告记录了库存数量、账面数量及差异，例如盘点报告#2中A-2区物品2库存419、账面500、差异-22。这些数据可作为历史参考，了解过往盘点中常见的差异类型。需注意，过往数据不代表当期承诺，每次盘点应基于最新业务实际执行。本索引旨在为后续执行说明、异常处理等文档提供背景依据，帮助团队理解盘点工作的延续性。\n\n",
    "tags": [
      "商品库存盘点"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "夏可欣",
    "authorAvatarText": "夏",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "664 B",
    "updatedAt": "2026-06-02 09:00",
    "updatedOrder": 1780362000.0,
    "ingestState": "ready",
    "id": "demo-source-2244c71b91df",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-inventory-control"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "旗舰店季度推广 · 历史记录 13（044）.md",
    "content": "旗舰店推广这边，直通车计划表以宝贝A、宝贝B、其他分列目标销售额、预算占比、预估销售额与总投入，并下设预估ppc、预估cpm、预估ctr、流量、转化率、销售额等预测项。\n\n旗舰店推广的直通车文档中同时包含团队培训内容，培训材料与计划表同在一份文档内。\n\n",
    "tags": [
      "旗舰店季度推广"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "周景行",
    "authorAvatarText": "周",
    "authorAvatarColor": "primary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "351 B",
    "updatedAt": "2026-06-01 10:05",
    "updatedOrder": 1780279500.0,
    "ingestState": "ready",
    "id": "demo-source-7ab2b99308fc",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-flagship"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "618大促上线 · 历史记录 13（022）.md",
    "content": "618专项方面，淘内热门活动资料中，天天特价被描述为快速大量吸引流量的淘宝活动，资料附有天天特价展示链接、报名链接与报名总览链接。\n\n618专项补充淘抢购的活动说明：淘抢购是手机淘宝无线端的重要营销产品，活动形式以时间为维度、每天11个场次进行商品展示，所有商品限时限量售卖。\n\n",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "程晓",
    "authorAvatarText": "程",
    "authorAvatarColor": "info",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "396 B",
    "updatedAt": "2026-06-01 10:05",
    "updatedOrder": 1780279500.0,
    "ingestState": "ready",
    "id": "demo-source-d0c57e3cbe69",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "旗舰店季度推广 · 历史记录 10（041）.md",
    "content": "旗舰店运营专员薪资体系共8个等级，从实习期到高级1等；基本工资2000元至4500元，提成0元至1500元，绩效奖金0元至1400元，全勤奖100元至200元，社保基数与基本工资相同，月度薪资范围为2000-2100元至6000-9400元，年度涨幅0%至20%。\n\n旗舰店专项的推广人力按运营专员现有8个薪资等级核算，基本工资、提成、绩效奖金与全勤奖的既定区间是相关人力费用测算的直接依据。\n\n",
    "tags": [
      "旗舰店季度推广"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "周景行",
    "authorAvatarText": "周",
    "authorAvatarColor": "primary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "486 B",
    "updatedAt": "2026-06-01 09:50",
    "updatedOrder": 1780278600.0,
    "ingestState": "ready",
    "id": "demo-source-d1690f4872d8",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-flagship"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "618大促上线 · 历史记录 10（019）.md",
    "content": "Q1战略复盘与团队KPI指标追踪报告基于2025年Q1竞品分析显示，总市场规模42.6亿元，年增长率23.5%，公司市场份额8.3%，主要竞争对手飞跃协作市场份额23.1%。这是618专项后续预算与考核讨论的共同基线。\n\n618专项的市场份额对照基准仍为8.3%，主要竞争对手飞跃协作份额23.1%，本报告仅记录这一既有数据差异，不额外引申讨论方向。\n\n",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "程晓",
    "authorAvatarText": "程",
    "authorAvatarColor": "info",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "435 B",
    "updatedAt": "2026-06-01 09:50",
    "updatedOrder": 1780278600.0,
    "ingestState": "ready",
    "id": "demo-source-b29161d82905",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "618大促上线 · 历史记录 7（016）.md",
    "content": "618专项的活动周期按方案为2025年6月1日至6月18日，推广渠道分为站内、站外和社群三类：站内包括首页弹窗、消息中心推送和个人中心banner，站外包括微信公众号推文、朋友圈海报和合作KOL转发，社群侧为微信群及企业微信社群每日提醒。\n\n618的核心玩法为每日签到领积分、限时折扣券、邀请好友得奖励和社群专属福利，活动目标为提升DAU 20%、新增付费用户100人、活动参与率达到30%。\n\n",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "程晓",
    "authorAvatarText": "程",
    "authorAvatarColor": "info",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "512 B",
    "updatedAt": "2026-06-01 09:35",
    "updatedOrder": 1780277700.0,
    "ingestState": "ready",
    "id": "demo-source-db9c59dea3fd",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "旗舰店季度推广 · 历史记录 7（038）.md",
    "content": "旗舰店TOP10宝贝情况表（Sheet1）记录了leggings、连衣裙A款、牛仔裤修身款等宝贝的PV、UV、转化率、成交金额和客单价数据，其中leggings的PV为125800、成交金额985600元、客单价128元，连衣裙A款成交金额892400元、客单价158元。\n\n旗舰店TOP10宝贝情况表以Sheet1的PV、UV、转化率、成交金额和客单价为主要字段，连衣裙A款客单价为158元，牛仔裤修身款、外套工装款等其余宝贝数据也均按该表口径记录。\n\n",
    "tags": [
      "旗舰店季度推广"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "周景行",
    "authorAvatarText": "周",
    "authorAvatarColor": "primary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "520 B",
    "updatedAt": "2026-06-01 09:35",
    "updatedOrder": 1780277700.0,
    "ingestState": "ready",
    "id": "demo-source-9665cadd26dd",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-flagship"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "旗舰店季度推广 · 历史记录 2（033）.md",
    "content": "旗舰店月度硬性指标考核表显示，考核月份为2024年10月，考核部门网站运营部，被考核人为运营专员，考核状态进行中。\n\n旗舰店月度硬性指标包括：注册会员数目标150人，当前128人，完成率85.3%；企业用户数目标10家，当前8家，完成率80.0%；园区用户数目标8家，当前6家，完成率75.0%；网站总IP目标50000IP，当前42000IP，完成率84.0%；日均IP目标1800IP，当前1615IP，完成率89.7%。原计划未提及预算科目、金额或审批规则。\n\n",
    "tags": [
      "旗舰店季度推广"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "周景行",
    "authorAvatarText": "周",
    "authorAvatarColor": "primary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "550 B",
    "updatedAt": "2026-06-01 09:10",
    "updatedOrder": 1780276200.0,
    "ingestState": "ready",
    "id": "demo-source-ac49e58cd4a9",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-flagship"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "618大促上线 · 历史记录 2（011）.md",
    "content": "618产品发布策划_v1.0所需资源已明确：设计3张主视觉海报、文案5篇公众号推文、技术发布会直播支持，档案中未提及预算金额、审批流程或费用分摊。\n\n618产品发布策划中的设计、文案和技术资源已写入策划档案，是当前推进筹备的资源依据。\n\n",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "程晓",
    "authorAvatarText": "程",
    "authorAvatarColor": "info",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "323 B",
    "updatedAt": "2026-06-01 09:10",
    "updatedOrder": 1780276200.0,
    "ingestState": "ready",
    "id": "demo-source-73bffc6b5591",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "商品成本与利润 · 历史参考 1（153）.md",
    "content": "## 3财务表各部门费用动态分析\n\n## 工作表：Sheet1\n| 财务表各部门费用分析 | 列2 | 列3 | 列4 | 列5 | 列6 | 列7 | 列8 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n|  | 1月 | 2月 | 3月 | 4月 | 5月 | 6月 | 7月 |\n| 部门1 | 45 | 25 | 22 | 48 | 44 | 31 | 1 |\n| 部门2 | 19 | 10 | 31 | 26 | 42 | 18 | 19 |\n| 部门3 | 27 | 5 | 40 | 22 | 46 | 3 | 32 |\n| 部门4 | 6 | 18 | 1 | 22 | 41 | 28 | 41 |\n| 部门5 | 42 | 39 | 42 | 19 | 36 | 9 | 45 |\n| 部门6 | 11 | 18 | 38 | 21 | 30 | 18 | 16 |\n| 部门7 | 20 | 38 | 5 | 33 | 19 | 17 | 5 |\n| 部门8 | 29 | 42 | 34 | 49 | 26 | 46 | 5 |\n| 部门9 | 29 | 43 | 20 | 32 | 32 | 36 | 48 |\n| 部门10 | 41 | 29 | 25 | 36 | 21 | 37 | 23 |\n| 合计 | 269 | 267 | 258 | 308 | 337 | 243 | 2\n\n35 |\n| 12月 |  |  |  |  |  |  |  |\n| 合计 |  |  |  |  |  |  |  |\n\n## 5产品成本利润对比分析\n\n## 工作表：Sheet1\n| 产品成本利润对比分析 | 列2 | 列3 | 列4 | 列5 | 列6 | 列7 | 列8 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n| 产品 成品分类 | 产品A | 产品B | 产品C |  |  |  |  |\n| 包装成本 | 0.15 | 0.05 | 0.12 |  |  |  |  |\n| 利息成本 | 7.0000000000000007E-2 | 7.0000000000000007E-2 | 7.0000000000000007E-2 |  |  |  |  |\n| 配送成本 | 0.05 | 0.08 | 0.06 |  |  |  |  |\n| 仓储成本 | 0.2 | 0.35 | 0.12 |  |  |  |  |\n| 管理成本 | 0.25 | 0.12 | 0.25 |  |  |  |  |\n| 运输成本 | 0.16 | 0.1 | 0.12 |  |  |  |  |\n| 其他 | 0.06 | 0.06 | 0.06 |  |  |  |  |\n| 流通加工成本 | 6.0000000000000053E-2 | 0.16999999999999993 | 0.19999999999999996 |  |  |  |  |\n| 总计 | 240 | 180 | 280 |  |  |\n\n|  |\n| 销售单价 | 400 | 250 | 400 |  |  |  |  |\n| 利润 | 160 | 70 | 120 |  |  |  |  |\n\n",
    "tags": [
      "商品成本与利润"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "傅思远",
    "authorAvatarText": "傅",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "1716 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-d67b7a01043b",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-sku-margin"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "区域销售分析 · 历史参考 1（149）.md",
    "content": "# 各部门费用动态分析与产品成本利润表\n\n## 4财务年度营业额数据统计-可视化图表\n\n## 工作表：Sheet1\n| 列1 | 财务年度营业数据统计表-可视化看板 | 列3 | 列4 | 列5 | 列6 | 列7 | 列8 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n|  | 年度营业总收入额 |  |  | 年度成本支出总额 |  |  | 年度成本占比 |\n|  | 2112622 |  |  | 1200000 |  |  | 0.568014533598533 |\n|  | 2022年 | 1月 | 2月 | 3月 | 4月 | 5月 | 6月 |\n|  | 营业收入额 | 165024 | 150428 | 184284 | 140428 | 150024 | 181028 |\n|  | 成本支出 | 100000 | 100000 | 100000 | 100000 | 100000 | 100000 |\n|  | 成本占比 | 0.605972464611208 | 0.664769856675619 | 0.542640706735256 | 0.712108696271399 | 0.666560017063936 | 0.552400733588174 |\n|  | 营业利润 | 65024 | 50428 | 84284 | 40428 | 50024 | 81028 |\n|  | 利润占比 | 0.394027535388\n\n792 | 0.335230143324381 | 0.457359293264744 | 0.287891303728601 | 0.333439982936064 | 0.447599266411826 |\n\n## 6产品销售分析仪表(图表联动_选择分析)\n\n## 工作表：Sheet1\n| 按产品销售额分析仪表(图表联动，选择分析) Sales by product analysis | 列2 | 列3 | 列4 | 列5 | 列6 | 列7 | 列8 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n|  |  | 产品3在华北公司--华南公司--华东公司------的销售情况展示图 |  |  |  |  |  |\n| Δ数据来源：本分析表数据来源于公司营销部 |  |  |  |  |  |  |  |\n| 所选择产品在各公司的销售总额占比 |  |  |  |  |  |  |  |\n| 分析总结： 文本表述： |  |  |  |  |  |  |  |\n\n## 工作表：基础数据\n| 产品1销售数据 | 列2 | 列3 | 列4 | 列5 | 列6 | 列7 | 列8 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n| 产品类型 | 月份 | 辅助列 | 1月 | 2月 | 3月 | 4月 | 5月 |\n| 产品1 | 华北公司 | 产品1华北公司 | 1978 | 1335 | 1154 | 1973 | 1352 |\n| 产品1 | 华南公司 | 产品1华南公司 | 1935 | 1451 | 1237 | 1984 | 1200 |\n| 产品1 | 华东公司 | 产品1华东公司 | 1626 | 1984 | 1760 | 1791 | 1810 |\n| 产品1 | 西部公司 | 产品1西部公司 | 1270 | 1892 | 1642 | 1051 | 1395 |\n| 产品1 | 东北公司 | 产品1东北公司 | 1673 | 1835 | 1015 | 1778 | 1389 |\n| 产品2销售数据 |  |  |  |  |  |  |  |\n| 产品类型 | 月份 | 辅助列 | 1月 | 2月 | 3月 | 4月 | 5月 |\n| 产品2 | 华北公司 | 产品2华北公司 | 1188 | 875 | 1129 | 821 | 1088 |\n| 产品2 | 华南公司 | 产品2华南公司 | 775 |\n\n1128 | 695 | 822 | 845 |\n| 产品2 | 华东公司 | 产品2华东公司 | 698 | 1090 | 548 | 807 | 1049 |\n| 产品2 | 西部公司 | 产品2西部公司 | 1161 | 624 | 564 | 880 | 832 |\n| 产品2 | 东北公司 | 产品2东北公司 | 1004 | 1178 | 1117 | 570 | 575 |\n| 产品3销售数据 |  |  |  |  |  |  |  |\n| 产品类型 | 月份 | 辅助列 | 1月 | 2月 | 3月 | 4月 | 5月 |\n| 产品3 | 华北公司 | 产品3华北公司 | 2192 | 2434 | 2301 | 2146 | 2547 |\n| 产品3 | 华南公司 | 产品3华南公司 | 2077 | 2494 | 2062 | 2275 | 2403 |\n| 产品3 | 华东公司 | 产品3华东公司 | 2275 | 2356 | 2402 | 2384 | 2150 |\n| 产品3 | 西部公司 | 产品3西部公司 | 2412 | 2332 | 2248 | 2486 | 2541 |\n\n",
    "tags": [
      "区域销售分析"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "谢承宇",
    "authorAvatarText": "谢",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "3207 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-909ce7280900",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-regional-sales"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "大促预算与费控 · 历史参考 1（060）.md",
    "content": "## 四、预算分配（单位：元）\n| 项目         | 金额   | 说明                         |\n|--------------|--------|------------------------------|\n| 奖品成本     | 5000   | 会员时长、实物周边等         |\n| 广告投放     | 3000   | 朋友圈广告、KOL合作          |\n| 设计制作     | 1000   | 海报、H5页面设计             |\n| 应急备用     | 1000   | 不可预见费用                 |\n| **总计**     | **10000** |                              |\n\n## 五、风险应对\n- 技术故障：提前进行压力测试，技术值班保障\n- 奖品发放超预期：设置奖品池上限，或增加虚拟奖品替代\n- 客服压力：提前培训客服话术，增派临时支援\n\n## 团队分工\n\n# 运营团队分工与联系方式\n\n**团队名称**：智联协作平台（TeamSync）运营部  \n**更新日期**：2025年3月20日\n\n",
    "tags": [
      "大促预算与费控"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "叶舒宁",
    "authorAvatarText": "叶",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "879 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-5bcd04654766",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-finance"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "商品库存盘点 · 历史参考 1（096）.md",
    "content": "# 月度库存盘点异常分析与出入库日志\n\n## 盘点报告\n\n盘点报告 #14\n时间: 2024-01-14\n盘点范围: A-14区\n商品名称: 物品14\n库存数量: 537\n账面数量: 374\n差异: -17\n盘点人: 员工5\n\n盘点报告 #4\n时间: 2024-01-04\n盘点范围: A-4区\n商品名称: 物品4\n库存数量: 570\n账面数量: 202\n差异: -13\n盘点人: 员工5\n\n盘点报告 #10\n时间: 2024-01-10\n盘点范围: A-10区\n商品名称: 物品10\n库存数量: 520\n账面数量: 444\n差异: 8\n盘点人: 员工1\n\n盘点报告 #9\n时间: 2024-01-09\n盘点范围: A-9区\n商品名称: 物品9\n库存数量: 340\n账面数量: 341\n差异: -13\n盘点人: 员工10\n\n盘点报告 #2\n时间: 2024-01-02\n盘点范围: A-2区\n商品名称: 物品2\n库存数量: 419\n账面数量: 500\n差异: -22\n盘点人: 员工3\n\n盘点报告 #3\n时间: 2024-01-03\n盘点范围: A-3区\n商品名称: 物品3\n库存数量: 389\n账面数量: 369\n差异: 15\n盘点人: 员工4\n\n盘点报告 #15\n时间: 2024-01-15\n盘点范围: A-15区\n商品名称: 物品15\n库存数量: 310\n账面数量: 125\n差异: 7\n盘点人: 员工6\n\n盘点报告 #13\n时间: 2024-01-13\n盘点范围: A-13区\n商品名称: 物品13\n库存数量: 293\n账面数量: 212\n差异: -4\n盘点人: 员工4\n\n盘点报告 #8\n时间: 2024-01-08\n盘点范围: A-8区\n商品名称: 物品8\n库存数量: 404\n账面数量: 212\n差异: -7\n盘点人: 员工9\n\n盘点报告 #5\n时间: 2024-01-05\n盘点范围: A-5区\n商品名称: 物品5\n库存数量: 223\n账面数量: 588\n差异: 7\n盘点人: 员工6\n\n盘点报告 #12\n时间: 2024-01-12\n盘点范围: A-12区\n商品名称: 物品12\n库存数量: 102\n账面数量: 277\n差异: 20\n盘点人: 员工3\n\n盘点报告 #11\n时间: 2024-01-11\n盘点范围: A-11区\n商品名称: 物品11\n库存数量: 101\n账面数量: 170\n差异: 13\n盘点人: 员工2\n\n盘点报告 #7\n时间: 2024-01-07\n盘点范围: A-7区\n商品名称: 物品7\n库存数量: 368\n账面数量: 167\n差异: -20\n盘点人: 员工8\n\n盘点报告 #1\n时间: 2024-01-01\n盘点范围: A-1区\n商品名称: 物品1\n库存数量: 277\n账面数量: 335\n差异: -13\n盘点人: 员工2\n\n## 供应商清单\n\n| 供应商编号 | 供应商名称 | 代表人 | 电话 | 邮箱 | 主营产品 | 合作年限 | 评级 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n| SUP-001 | 家具供应商A | 王云 | 010-6666-1001 | [联系方式已隐藏] | 办公家具 | 5年 | A级 |\n| SUP-002 | 电子设备供应商B | 李明 | 010-6666-1002 | [联系方式已隐藏] | 电子产品 | 3年 | A级 |\n| SUP-003 | 文具供应商C | 张红 | 010-6666-1003 | [联系方式已隐藏] | 纸张文具 | 4年 | B级 |\n| SUP-004 | 照明供应商D | 赵敏 | 010-6666-1004 | [联系方式已隐藏] | 照明产品 | 2年 | B级 |\n| SUP-005 | 配件供应商E | 孙军 | 010-6666-1005 | [联系方式已隐藏] | 电子配件 | 3年 | A级 |\n\n## 后勤统计表\n\n",
    "tags": [
      "商品库存盘点"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "夏可欣",
    "authorAvatarText": "夏",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "2880 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-289f8517582e",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-inventory-control"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "大促预算与费控 · 历史参考 2（061）.md",
    "content": "## 三、费用报销\n\n### 报销申请\n- 费用报告（expense_report）状态流转：draft → submitted → under_review → approved / rejected；cancel 仅从 draft 或 submitted 状态。\n- 提交（submit）仅允许从 draft 状态发起。\n- 审批（approve）/ 拒绝（reject）仅允许从 submitted 或 under_review 状态操作。\n\n### 报销明细\n- 报销明细（expense_line）只能添加到 draft 状态的费用报告中。\n- 费用科目（expense_category）须为合法枚举值。\n- 报销金额（amount）必须为正数。\n- 每笔报销明细必须关联真实发票或凭证。\n\n### 费用政策\n- 费用政策（expense_policy）按费用类别、职级层级和限额定义报销标准。\n- 超出费用政策限额的报销需走特殊审批流程。\n- 费用报销不得拆单规避审批限额。\n\n## 四、发票管理\n\n### 发票登记\n- 发票（invoice）创建须指定发票类型、金额、开票方等信息，须为合法枚举值。\n- 发票头（invoice_header）关联发票基本信息。\n\n",
    "tags": [
      "大促预算与费控"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "叶舒宁",
    "authorAvatarText": "叶",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "1042 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-5ab8a940430d",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-finance"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "社群用户运营 · 历史参考 1（078）.md",
    "content": "## 详细周报_\n\n## 工作表：本周工作汇报\n| Unnamed: 0 | 网站运营部周工作汇报——阿狼的思维 提交时间： 汇报阶段： | Unnamed: 2 | Unnamed: 3 | Unnamed: 4 | Unnamed: 5 | Unnamed: 6 |\n| --- | --- | --- | --- | --- | --- | --- |\n|  | 网站运营部周工作汇报——阿狼的思维 提交时间：2024-10-18 汇报阶段：2024-W42 | 序号 | 类别 | 工作内容 | 汇报 | 备注 |\n|  |  | 1 | 内容 | 各频道内容更新 | 完成首页、资讯频道、产品频道更新，共更新文章12篇 | 按时完成 |\n|  |  | 2 | 内容 | 网站论坛发回贴 | 在5个重点论坛发布推广帖，累计回帖32条 | 用户互动良好 |\n|  |  | 3 | 内容 | 专题策划制作 | 完成'双十一预热'专题策划，待设计执行 | 进度80% |\n|  |  | 4 | 内容 | 软文、新闻稿编辑 | 完成3篇行业软文，发布于新浪、网易等平台 | 收录情况良好 |\n|  |  | 5 | 推广 | 外部博客发贴 | 在10个外部博客发布推广内容，阅读量累计500+ | 持续维护 |\n|  |  | 6 | 推广 | 外部论坛发贴 | 覆盖8个相关论坛，帖子置顶2个 | 效果显著 |\n|  |  | 7 | 推广 | 自建Q\n\nQ群 | 维护3个运营QQ群，新增成员45人 | 活跃度提升 |\n|  |  | 8 | 推广 | 自建QQ群人数 | 总人数达到320人，日均活跃50+ | 稳步增长 |\n|  |  | 9 | 推广 | 外部会员聚集区建立 | 在2个行业平台建立会员聚集区 | 初期建设完成 |\n|  |  | 10 | 推广 | 外部会员聚集区发贴 | 每周发布4篇优质内容，吸引会员关注 | 持续运营 |\n|  |  | 11 | 推广 | 软文、新闻稿推送 | 推送5篇软文至行业媒体，被转载3次 | 传播效果好 |\n|  |  | 12 | 推广 | 付费推广 | 测试百度竞价推广，日均消费200元，ROI 1:3 | 效果达标 |\n|  |  | 13 | 合作 | 友情链接 | 新增3个高质量友情链接，PR值4-5 | 提升权重 |\n|  |  | 14 | 合作 | 网站内容合作 | 与2个行业网站达成内容合作协议 | 待执行 |\n|  |  | 15 | 合作 | 广告位互换 | 与1个网站完成广告位互换，曝光量1000+ | 互惠互利 |\n|  |  | 16 | 合作 | 品牌传播联盟媒体合作 | 加入1个品牌传播联盟，获取媒体资源 | 长期合作 |\n|  |  | 17 | 合作 | 其他推广渠道合作 | 洽谈3个新渠道，待签约1个 | 持续拓展 |\n|  |  | 18 | 活动 | 活动搜集 | 搜集双十一相关活\n\n动信息20+条 | 为策划做准备 |\n\n## 工作表：下周工作计划\n| Unnamed: 0 | 网站运营部周工作计划——阿狼的思维 计划周期： | Unnamed: 2 | Unnamed: 3 | Unnamed: 4 | Unnamed: 5 | Unnamed: 6 |\n| --- | --- | --- | --- | --- | --- | --- |\n|  | 网站运营部周工作计划——阿狼的思维 计划周期：2024-W43 | 序号 | 类别 | 工作内容 | 计划目标 | 备注 |\n|  |  | 1 | 内容 | 各频道内容更新 | 更新文章15篇，包含行业资讯、产品介绍 | 重点更新产品板块 |\n|  |  | 2 | 内容 | 网站论坛发回贴 | 覆盖8个论坛，保证每个帖子回复率80%以上 | 提升用户互动 |\n|  |  | 3 | 内容 | 专题策划制作 | 完成'双十一预热'专题设计与上线 | 按时上线 |\n|  |  | 4 | 内容 | 软文、新闻稿编辑 | 撰写4篇高质量软文，重点突出产品优势 | 准备推广素材 |\n|  |  | 5 | 推广 | 外部博客发贴 | 新增5个博客账号，每个账号发布2篇内容 | 扩大推广范围 |\n|  |  | 6 | 推广 | 外部论坛发贴 | 重点维护3个高权重论坛，争取置顶推荐 | 提升曝光 |\n|  |  | 7 | 推广 | 自建QQ群 | 目标新增成员50人，组织1次群内互动活动 |\n\n提升活跃度 |\n|  |  | 8 | 推广 | 自建QQ群人数 | 总人数突破350人，建立群内管理规范 | 规范化运营 |\n|  |  | 9 | 数据 | 总共注册会员 | 目标新增90人，总会员数突破1300人 | 提升转化率 |\n|  |  | 10 | 数据 | 本周注册会员 | 日均注册12人以上，优化注册流程 | 提升用户体验 |\n\n",
    "tags": [
      "社群用户运营"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "温晓荷",
    "authorAvatarText": "温",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "3952 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-2dc00c732b9f",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-community-ops"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "直通车投放优化 · 历史参考 1（048）.md",
    "content": "# 旗舰店直通车投放计划与团队培训\n\n## 旗舰店直通车计划表\n\n## 工作表：计划分解\n| cherrykoko测试款直通车计划———阿狼的思维 | 列2 | 列3 | 列4 | 列5 | 列6 | 列7 |\n| --- | --- | --- | --- | --- | --- | --- |\n| 日期 | 预估 |  |  |  |  | 合计 |\n| 星期 |  |  |  |  |  |  |\n| 直通车 | 目标销售额 | 宝贝A | 预算占比 | 预估销售额 | 总投入 |  |\n|  |  |  |  |  | 预估ppc |  |\n|  |  |  |  |  | 预估cpm |  |\n|  |  |  |  |  | 预估ctr |  |\n|  |  |  |  |  | 流量 |  |\n|  |  |  |  |  | 转化率 |  |\n|  |  |  |  |  | 销售额 |  |\n|  |  | 宝贝b | 预算占比 | 预估销售额 | 总投入 |  |\n|  |  |  |  |  | 预估ppc |  |\n|  |  |  |  |  | 预估cpm |  |\n|  |  |  |  |  | 预估ctr |  |\n|  |  |  |  |  | 流量 |  |\n|  |  |  |  |  | 转化率 |  |\n|  |  |  |  |  | 销售额 |  |\n|  |  | 其他 | 预算占比 | 预估销售额 | 总投入 |  |\n|  |\n\n|  |  |  | 预估ppc |  |\n|  |  |  |  |  | 预估cpm |  |\n\n## _直通车_旗舰店直通车计划表\n\n## 工作表：计划分解\n| xxx旗舰店12月直通车计划 | 列2 | 列3 | 列4 | 列5 | 列6 | 列7 |\n| --- | --- | --- | --- | --- | --- | --- |\n| 日期 | 预估 |  |  |  |  | 合计 |\n| 星期 |  |  |  |  |  |  |\n| 直通车 | 目标销售额 | 宝贝A | 预算占比 | 预估销售额 | 总投入 |  |\n|  |  |  |  |  | 预估ppc |  |\n|  |  |  |  |  | 预估cpm |  |\n|  |  |  |  |  | 预估ctr |  |\n|  |  |  |  |  | 流量 |  |\n|  |  |  |  |  | 转化率 |  |\n|  |  |  |  |  | 销售额 |  |\n|  |  | 宝贝b | 预算占比 | 预估销售额 | 总投入 |  |\n|  |  |  |  |  | 预估ppc |  |\n|  |  |  |  |  | 预估cpm |  |\n|  |  |  |  |  | 预估ctr |  |\n|  |  |  |  |  | 流量 |  |\n|  |  |  |  |  | 转化率 |  |\n|  |  |  |  |  | 销售额 |  |\n|  |  | 其他 | 预算占比 | 预估销售额 | 总投入 |  |\n|  |  |  |  |  | 预\n\n估ppc |  |\n|  |  |  |  |  | 预估cpm |  |\n\n## _直通车_直通车工作计划\n\n## 工作表：Sheet1\n| 直通车工作进度表———阿狼的思维 | 列2 | 列3 | 列4 | 列5 | 列6 | 列7 | 列8 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n| 任务名称 |  | 大类目 | 细分类目 | 工作目标 | 效率工具名称 | 开始时间 | 完成时间 |\n| 1.调查 | 名称 |  |  | 了解产品信息、投放人群、范围 |  | 开通直通车之前 | 2天 |\n|  | 类目 |  |  |  |  |  |  |\n|  | 效用 |  |  |  |  |  |  |\n|  | 形容词 |  |  |  |  |  |  |\n|  | 目标人群 |  |  |  |  |  |  |\n|  | 市场活动 |  |  |  |  |  |  |\n|  | 其他 |  |  |  |  |  |  |\n| 2.选款 |  | 类目可选3到5款 |  | 测试真正主推是哪款 |  |  |  |\n| 3.关键词挑选 | 3.1挑选关键词方法 | 非行业主推关键词，然后行业主推关键词 | 冷门类目建议优化图片、尝试用中心词或者精准的关键词匹配方式等等，尽可能提升点击率 | 挑选合适的关键词主推 | 系统推荐 | 开通直通车即开始选词 | 质量分6-10分，每天调整 |\n|  |  | 挑选与标题一样的关键词，确保这个关键词可以找到宝\n\n贝 | 类目词+属性 |  | 流量解析工具 |  |  |\n|  |  | 多词一次性加，看质量分6以下删除，逐渐尝试直到8-10分 | 特殊情况，新手勿动 |  | 魔镜软件（盗取同行同类产品的关键词） |  |  |\n|  | 3.2关键词推广方法 | 养词，加法，一开始出高价，然后等1-2天流量稳定再慢慢减价 | 建议主推款 | 测试关键词推广 | 直通车新报表 | 选词以后开始 | 每天调整 |\n|  |  | 养词，一开始低价，然后慢慢提价，如每个小时加0.05-0.1提高质量分 | 新品推荐 |  | 直通车新报表 |  |  |\n| 4.统计表 | 4.1统计流量 |  |  |  |  |  |  |\n|  | 4.2统计直通车 |  |  |  |  |  |  |\n|  | 4.3挑选爆款 |  |  |  |  |  |  |\n|  | 4.4关键词观察 |  |  |  |  |  |  |\n\n## 工作表：统计流量\n| 日期 | UV | 聚划算 | 列4 | 列5 | 商城专题 | 列7 | 淘宝收藏 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n|  |  | 入口 | UV | 占比 | UV | 占比 | UV |\n\n",
    "tags": [
      "直通车投放优化"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "邵文哲",
    "authorAvatarText": "邵",
    "authorAvatarColor": "discovery",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "4053 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-ceb92694bfb1",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-search-ads"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "活动转化漏斗 · 历史参考 1（057）.md",
    "content": "增长曲线分析：\n  - MAU呈持续增长态势，但缺口在用户激活环节（注册→活跃转化差）\n  - 次日留存率改善3月加速，与2月上线的新用户引导流程正相关\n  - 商业化收入滞后于用户增长，付费转化率仍是主要瓶颈\n\n渠道效率分析：\n  ┌──────────────┬───────────┬──────────┬──────────────┐\n  │ 获客渠道      │  Q1新增用户│ 占比     │  CAC（元）   │\n  ├──────────────┼───────────┼──────────┼──────────────┤\n  │ 自然搜索      │  8,420    │  34.2%   │  12          │\n  │ 内容营销      │  6,100    │  24.8%   │  38          │\n  │ 付费广告SEM   │  4,200    │  17.1%   │  156         │\n  │ 企业BD        │  3,800    │  15.5%   │  89          │\n  │ 口碑推荐      │  2,080    │  8.5%    │  0           │\n  └──────────────┴───────────┴──────────┴──────────────┘\n\n漏斗分析（3月数据）：\n  注册用户 → 完成引导 → 创建首个项目 → 7日活跃 → 付费转化\n    100%   →   71%    →     52%      →   39%  →    6.9%\n\n关键流失节点：引导完成→首项目创建（流失19%），首项目→7日活跃（流失13%）\n\n讨论记录：\n  张敏：\"付费转化6.9% vs 目标8%，差距主要在定价策略。建议Q2推出\n  30天免费企业版试用，数据显示试用用户转化率可提升2.3倍。\"\n\n刘建国：\"口碑推荐的CAC是0，但规模最小。如果我们能通过提升NPS\n  让口碑推荐占比从8.5%提到15%，可以节省年度获客成本约180万元。\"\n\n周梦琪：\"内容营销的ROI是最稳定的，CAC 38元但LTV比例最高。\n  建议Q2内容投入从20%提升到30%。\"\n\n=================================================================\n四、竞品动态与市场格局（15:40–16:10）\n=================================================================\n主讲：周梦琪\n\n",
    "tags": [
      "活动转化漏斗"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "周予安",
    "authorAvatarText": "周",
    "authorAvatarColor": "discovery",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "2224 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-66f90d8630a8",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-growth-funnel"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "团队通用 · 历史参考 2（002）.md",
    "content": "# 公司跨部门职责与审批边界手册\n\n## 部门职责管理5\n\n第二章  财务部职责\n一、 公司财务预算、决算、预测。 \n二、 编制财务计划及会计报表，拟写财务状况分析报告。 \n三、 负责合同的管理，对公司对外的经济合同进行审核并备案。 \n四、负责建立公司内部成本核算体系，并进行核算及控制工作。 \n五、 对各种单据进行审核。 \n六、负责各种财务资料的收集、保管、保密工作。\n七、 处理应收、应付货款等有关业务工作。 \n八、 负责公司税务处理工作。 \n九、 与财政、税务、银行等机关政府机构的协调与沟通，政府文件的执行。 \n十、 监督公司不合理费用开支。 \n十一、 公司全盘账务业务处理。 \n十二、核算、发放公司员工的工资。\n\n第三章  销售部职责\n一、负责公司全面形象的管理工作，根据公司产品营销条件进行市场定位和势态分析作出公司营销策略、方针的建议方案。 \n二、搞好公司的产品宣传策划。 \n三、 组织合同评审工作。 \n四、 催收货款做好资金回笼及账款异常处理。 \n五、 负责产品的售后服务，负责接待客户并协助处理好客户投诉。 \n六、 负责客户的沟通和联系及潜在客户的开发。 \n七、负责建立公司营销资料库。\n\n## 部门职责管理10\n\n第六章  采购部\n一、负责制订公司物资采购需求计划，并督导实施。 \n二、负责编制公司物资管理相关制度。 \n三、负责制订公司物资采购原则，实施统一采购。 \n四、负责建立公司物资采购渠道，搞好供应商的择优、筛选与新供应商的开发工作。 \n五、负责严格监控公司物资的状况，控制不合理的物资采购和消费。 \n六、负责建立公司物资比价体系。 \n七、组织建立科学的库存储备量标准，最小限度地占用流动资金，充分发挥物资的有效使用。 \n八、组织建立公司物资消耗定额并严格定额管理。 \n九、严格规范物资保管，采用科学的仓储管理办法，保证物资尽其所用。并建立物资的综合利用和废品利用制度。 \n十、负责做好仓储管理，加强对有毒、有害、易燃、易爆、危险物品的管理，严防一切事故的发生。\n\n第七章 质量部\n一、 负责建立公司质量管理保证体系，并推进、实施、督导。\n二、 负责对产品品质的全过程管理。\n三、 对原材料及外协零部件入库前进行质量检验。 \n四、 对质量异常情况进行追踪分析及处理。 \n五、 对产品进行各种功能性测检。 \n六、 加强对检测和试验设备、器具的使用和保管。 \n七、 负责公司计量管理工作。 \n八、 收集客户对本公司产品质量情况的各种信息，并做好相应分析提出改进具体方案。\n九、买力做好客户对质量异常投诉的处理工作。\n\n",
    "tags": [
      "通用"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "唐骏",
    "authorAvatarText": "唐",
    "authorAvatarColor": "success",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "2971 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-4d7119ae2ad6",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-shared"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "团队通用 · 历史参考 1（001）.md",
    "content": "# 企业行政管理与设施服务规则（OfficePrism）\n\n# ADMIN 业务规则\n\n## 一、空间与设施管理\n\n### 空间层级\n- 公司空间按 campus → building → floor → zone 四级层级管理。\n- 每个设施（facility）关联到具体楼层或区域，包含容量（capacity）、可预订标志（is_bookable）和状态（facility_status）。\n- 设施设备（facility_equipment）关联到具体设施，记录设备型号、数量和维护状态。\n\n### 设施预订\n- 仅 is_bookable = true 且 facility_status = available 的设施可预订。\n- 预订时间必须满足 start_at < end_at，不可创建结束时间早于开始时间的预订。\n- 预订人数（attendee_count）不得超过设施容量（capacity），超出时拒绝预订。\n- 预订类型（booking_type）须为合法枚举值。\n- 预订状态流转：pending → confirmed → completed；取消（cancel）不可从 cancelled 或 completed 状态发起。\n- 确认预订（confirm）仅允许从 pending 状态操作。\n- 预订时间段不可与同一设施已确认的预订冲突。\n- 设施可配置提前预订天数限制（booking_advance_days）。\n\n",
    "tags": [
      "通用"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "唐骏",
    "authorAvatarText": "唐",
    "authorAvatarColor": "success",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "1161 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-099452cb4552",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-shared"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "采购交付与验收 · 历史参考 1（119）.md",
    "content": "### 请购\n- 采购申请（purchase_requisition）由需求部门发起，包含申请明细行（requisition_item）。\n- 仅在允许的状态下可添加明细行。\n- 提交（submit）/ 审批（approve）/ 拒绝（reject）/ 取消（cancel）操作均有状态前置条件。\n- 取消时须填写取消原因。\n\n### 审批控制\n- 采购申请按金额层级审批，超过权限金额须逐级上报。\n- 不得绕过审批直接创建采购订单。\n\n## 五、采购合同\n\n### 合同管理\n- 采购合同（purchase_contract）关联供应商和采购项目，包含合同明细行（contract_item）。\n- 合同状态流转有前置条件校验，非法转换直接报错。\n- 终止合同须填写终止原因（termination_reason）。\n- 合同剩余金额（contract_remaining_amount）= 合同总金额 - 已消耗金额（consumed_amount）。\n\n### 合同执行\n- 采购订单须关联采购合同，订单金额不得超过合同剩余金额。\n\n## 六、采购订单\n\n### 订单管理\n- 采购订单（purchase_order）关联采购合同和供应商，包含订单明细行（purchase_order_item）。\n- 仅在允许的状态下可添加明细行。\n- 订单状态流转有前置条件校验。\n\n### 变更管理\n- 采购变更申请（purchase_change_request）用于修改已提交的订单。\n- 变更须说明变更原因和影响范围。\n\n## 七、收货与验收\n\n### 收货\n- 收货记录（goods_receipt）关联采购订单，包含收货明细行（goods_receipt_item）。\n- 收货状态流转有前置条件校验，非法转换直接报错。\n- 收货数量须与订单数量核对，超收需说明原因。\n\n### 验收\n- 验收记录（acceptance_record）关联收货记录，包含验收明细行（acceptance_item）。\n- 验收状态流转有前置条件校验。\n- 验收不合格须记录问题描述和补救措施。\n- 异常交付（短缺、损坏、规格不符）必须记录问题与补救动作。\n\n## 八、审批流程\n\n### 审批模板\n- 审批流程模板（approval_flow_template）定义各类采购业务的审批路径。\n- 审批节点（approval_flow_node）按顺序排列，可配置条件规则（condition_rules），如金额阈值。\n\n### 审批实例\n- 审批实例（approval_instance）关联具体采购业务。\n- 审批动作（approval_action）仅允许对 in_progress 状态的审批实例执行。\n- 审批须按节点顺序执行，不可跳步。\n\n## 九、权限管理\n\n### 采购权限\n- 采购权限规则（procurement_permission_rule）定义员工的采购操作权限。\n- 权限包含最大单笔金额（max_single_amount）和允许的操作类型（allowed_operations）。\n- 提交采购前须校验操作人权限（check_employee_procurement_permissions），无权限时拒绝操作。\n\n## 十、培训与工单\n\n### 采购培训\n- 采购培训课程（procurement_training_course）须为 active 状态方可报名。\n- 同一员工不可重复报名同一培训课程（重复报名拒绝）。\n- 培训记录（procurement_training_record）状态流转有前置条件校验。\n\n### 问题工单\n- 采购问题工单（procurement_issue_ticket）用于处理采购过程中的异常和咨询。\n- 工单状态流转有前置条件校验，非法转换直接报错。\n\n## 十一、辅助功能\n\n- 采购流程指引（get_procurement_process_guide）提供各阶段操作指导。\n- 采购方式建议（get_procurement_method_recommendation）根据金额和类别推荐采购方式。\n- 合同剩余金额查询（get_contract_remaining_amount）用于下单前的额度校验。\n\n",
    "tags": [
      "采购交付与验收"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "丁乐安",
    "authorAvatarText": "丁",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "3579 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-dcf55e3f72de",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-purchase-receipt"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合作拓展 · 历史参考 1（082）.md",
    "content": "## 周推广合作计划_姓名_\n\n## 工作表：Sheet1\n| Unnamed: 0 | Unnamed: 1 | Unnamed: 2 | Unnamed: 3 | Unnamed: 4 | Unnamed: 5 | Unnamed: 6 | Unnamed: 7 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n| 周推广合作计划——阿狼的思维 |  |  |  |  |  |  |  |\n| 计划周期 | 2024年10月14日-10月20日 | 制定人 | 运营专员 | 制定日期 | 2024-10-14 |  |  |\n| 合作目标 | 拓展3家合作媒体，完成2次广告位互换，新增5个友情链接 |  |  |  |  |  |  |\n| 序号 | 合作类型 | 合作对象 | 合作内容 | 负责人 | 时间节点 | 预期效果 | 完成状态 |\n| 1 | 媒体合作 | 行业资讯网A | 软文发布合作（每周2篇） | 张三 | 10-15前确认合作 | 提升品牌曝光，引流500IP | 已完成 |\n| 2 | 媒体合作 | 行业论坛B | 专题合作推广 | 李四 | 10-17前完成对接 | 获取精准用户，新增会员30人 | 进行中 |\n| 3 | 媒体合作 | 垂直社区C | 活动联合举办 | 王五 | 10-18前制定方案 | 提升活动影响力，参与人数200+ | 待启动 |\n| 4 | 广\n\n告互换 | 同类网站D | 首页banner广告互换（1个月） | 张三 | 10-16前上线 | 日均曝光1000+，引流300IP | 已完成 |\n| 5 | 广告互换 | 行业平台E | 内页广告位互换（2周） | 李四 | 10-19前完成上线 | 精准曝光500+，引流150IP | 进行中 |\n| 6 | 友情链接 | 高权重网站F | 首页友情链接交换 | 王五 | 10-15前完成 | 提升网站权重，助力SEO | 已完成 |\n| 7 | 友情链接 | 行业网站G | 内页友情链接交换 | 张三 | 10-17前完成 | 增加外链数量，提升排名 | 已完成 |\n| 8 | 友情链接 | 相关平台H | 首页友情链接交换 | 李四 | 10-18前对接 | 提升网站权威性 | 待完成 |\n| 9 | 友情链接 | 垂直网站I | 内页友情链接交换 | 王五 | 10-19前对接 | 丰富外链类型 | 待完成 |\n| 10 | 友情链接 | 行业博客J | 友情链接交换 | 张三 | 10-20前完成 | 提升相关度，助力SEO | 待完成 |\n| 11 | 渠道合作 | 推广渠道K | 付费推广合作测试 | 李四 | 10-16前启动 | 测试ROI，目标1:2.5 | 进行中 |\n| 12 | 渠道合作 | 自媒体平台L | 内容合作推广 | 王五 | 10-18前发布 | 覆盖目标用户，引流200IP\n\n| 待启动 |\n| 本周合作总结 | 已完成4项合作，进行中3项，待启动5项。整体进展符合预期，下周重点推进待完成项目。 |  |  |  |  |  |  |\n| 问题与解决方案 | 1. 部分网站合作门槛较高 → 调整合作策略，从内页开始合作；2. 部分渠道报价过高 → 寻找替代渠道。 |  |  |  |  |  |  |\n| 下周计划重点 | 1. 完成剩余5项合作；2. 新增3家潜在合作对象；3. 评估本周合作效果。 |  |  |  |  |  |  |\n\n",
    "tags": [
      "渠道合作拓展"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "何沐晴",
    "authorAvatarText": "何",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "2756 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-3fe2a788b032",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-channel-partners"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "商品出入库异常 · 历史参考 1（105）.md",
    "content": "| 统计项目 | 本月数值 | 环比增长 | 同比增长 | 备注 | 月份 | 项目 | 金额 |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n| 850.0 | 000 | -3.2% | 5.8% | 采购周期性波动 | 2024年1月 |  |  |\n| 920.0 | 000 | 2.1% | 8.5% | 平稳增长 | 2024年1月 |  |  |\n| 0.0 | -15.2% | 22.3% | 正常补充 |  | 2024年1月 |  |  |\n| 500.0 | 8.3% | -5.2% | 设备保养期 |  | 2024年1月 |  |  |\n| 300.0 | 5.6% | 2.1% | 加油费和维护 |  | 2024年1月 |  |  |\n| 600.0 | 3.2% | 12.5% | 体检和奖励 |  | 2024年1月 |  |  |\n| 200.0 | -2.1% | 4.8% | 正常消耗 |  | 2024年1月 |  |  |\n| 347.0 | 600 | -1.8% | 7.2% |  | 2024年1月 |  |  |\n|  |  |  |  |  | 2024年2月 | 合计 | ¥3212515 |\n|  |  |  |  |  | 2024年2月 | 福利支出 | ¥80443 |\n|  |  |  |  |  |\n\n2024年2月 | 车队运营 | ¥11179 |\n|  |  |  |  |  | 2024年2月 | 采购支出 | ¥2005126 |\n|  |  |  |  |  | 2024年2月 | 资产增加 | ¥116050 |\n|  |  |  |  |  | 2024年2月 | 库存变化 | ¥7025491 |\n|  |  |  |  |  | 2024年2月 | 维修费用 | ¥30553 |\n|  |  |  |  |  | 2024年3月 | 福利支出 | ¥104723 |\n|  |  |  |  |  | 2024年3月 | 合计 | ¥3218213 |\n|  |  |  |  |  | 2024年3月 | 维修费用 | ¥33590 |\n|  |  |  |  |  | 2024年3月 | 车队运营 | ¥10523 |\n|  |  |  |  |  | 2024年3月 | 库存变化 | ¥7025487 |\n|  |  |  |  |  | 2024年3月 | 采购支出 | ¥2022430 |\n\n## 2024年出入库日志\n\n[2024-01-17] 入库: 打印机墨盒(30个) | 经手人: 张华 | 备注: 样品入库\n[2024-02-05] 入库: A4纸(10箱) | 经手人: 张华 | 备注: 退货处理\n[2024-02-15] 入库: 办公椅(5把) | 经手人: 赵敏 | 备注: 样品入库\n[2024-01-15] 入库: 打印机墨盒(30个) | 经手人: 王芳 | 备注: 样品入库\n[2024-01-09] 入库: 办公椅(5把) | 经手人: 张华 | 备注: 现场发货后补充\n[2024-02-11] 入库: 显示器(2台) | 经手人: 张华 | 备注: 采购入库\n[2024-01-06] 入库: 办公椅(5把) | 经手人: 张华 | 备注: 现场发货后补充\n[2024-02-27] 入库: 打印机墨盒(30个) | 经手人: 赵敏 | 备注: 退货处理\n[2024-01-15] 入库: 打印机墨盒(30个) | 经手人: 王芳 | 备注: 采购入库\n[2024-01-04] 入库: 办公椅(5把) | 经手人: 王芳 | 备注: 采购入库\n[2024-01-05] 入库: 办公椅(5把) | 经手人: 王芳 | 备注: 样品入库\n[2024-01-11] 入库: 显示器(2台) | 经手人: 赵敏 | 备注: 样品入库\n[2024-02-18] 入库: 办公椅(5把) | 经手人: 王芳 | 备注: 样品入库\n[20\n\n24-02-12] 入库: A4纸(10箱) | 经手人: 李军 | 备注: 采购入库\n[2024-01-08] 入库: 办公椅(5把) | 经手人: 王芳 | 备注: 样品入库\n[2024-02-16] 入库: 办公椅(5把) | 经手人: 李军 | 备注: 退货处理\n[2024-01-19] 入库: 打印机墨盒(30个) | 经手人: 张华 | 备注: 退货处理\n[2024-02-06] 入库: A4纸(10箱) | 经手人: 李军 | 备注: 退货处理\n[2024-01-16] 入库: 显示器(2台) | 经手人: 王芳 | 备注: 采购入库\n[2024-02-15] 入库: A4纸(10箱) | 经手人: 赵敏 | 备注: 样品入库\n\n",
    "tags": [
      "商品出入库异常"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "秦哲",
    "authorAvatarText": "秦",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "3071 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-553df4aa01e4",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-stock-exceptions"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "618大促上线 · 历史参考 1（004）.md",
    "content": "# 618产品发布策划与Q1复盘档案\n\n## 产品发布策划_v1.0\n\n# 产品发布策划方案 v1.0\n\n## 一、目标\n- 提升品牌知名度，覆盖目标用户10万+\n- 官网访问量增长30%\n- 收集潜在客户线索500条\n\n## 二、时间线\n- 预热期：3月1日 - 3月15日\n- 正式发布：3月16日\n- 后续跟进：3月17日 - 3月31日\n\n## 三、关键动作\n1. 社交媒体预告（3月1日、3月8日、3月15日）\n2. KOL合作内容发布（3月10日-3月15日）\n3. 发布会直播（3月16日 20:00）\n4. 限时优惠活动（3月16日-3月18日）\n\n## 四、所需资源\n- 设计：3张主视觉海报\n- 文案：5篇公众号推文\n- 技术：发布会直播技术支持\n\n## 图像素材清单\n\n# 图像素材清单\n\n| 文件名 | 类型 | 尺寸 | 用途 | 状态 |\n|--------|------|------|------|------|\n| banner_home_v1.png | 主视觉 | 1920x1080 | 官网首页 | 待定稿 |\n| poster_social_v1.jpg | 海报 | 1080x1080 | 社交媒体 | 已定稿 |\n| product_icon_set.zip | 图标集 | 多种 | UI界面 | 已交付 |\n| team_photo_2025.jpg | 照片 | 3000x2000 | 关于我们页面 | 待拍摄 |\n\n## 用户行为数据_20250215\n\n| timestamp | user_id | action | page | device |\n| --- | --- | --- | --- | --- |\n| 2025-02-15 08:23:15 | 1001 | view | home | mobile |\n| 2025-02-15 08:24:02 | 1001 | click | product_A | mobile |\n| 2025-02-15 09:12:44 | 1002 | view | blog | desktop |\n| 2025-02-15 09:15:21 | 1003 | view | home | mobile |\n| 2025-02-15 10:03:56 | 1002 | download | whitepaper | desktop |\n| 2025-02-15 10:45:12 | 1004 | view | pricing | desktop |\n| 2025-02-15 11:20:33 | 1005 | click | contact | mobile |\n\n",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "林岚",
    "authorAvatarText": "林",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "1642 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-cc1886580385",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "渠道合同与合规 · 历史参考 1（132）.md",
    "content": "# 法务合同评审、印章与知识产权合规规则（OfficePrism）\n\n# LAW 业务规则\n\n## 一、合同管理\n\n### 合同模板与签约方\n- 合同模板（law_contract_template）按业务类别维护标准条款，新建合同可引用模板快速生成。\n- 签约方（law_contract_party）独立管理，状态合法值：active / inactive / blacklisted。\n- 被列入黑名单（blacklisted）的签约方不得作为新合同的当事人。\n\n### 合同创建与基本信息\n- 创建合同（law_contract）须指定合同类别（contract_category）、合同类型（contract_type）、币种（currency）和风险等级（risk_level），均须为系统定义的合法枚举值，非法值直接拒绝。\n- 合同金额须为正数，币种须与实际结算币种一致。\n\n### 合同状态流转\n- 合同状态合法值：draft / pending_approval / approved / signed / active / suspended / expired / terminated / cancelled。\n- 提交审批（submit_contract_for_approval）仅允许从 draft 状态发起，状态变为 pending_approval。\n- 签署（signed）时若未填写签署日期（signing_date），系统自动设置为当前时间。\n- 终止合同（terminate_contract）仅允许从 active / suspended / signed 状态发起；terminated / cancelled / expired 合同不可终止。\n- 终止时若未填写终止日期（termination_date），系统自动设置为当前时间。\n- 状态可在合法值范围内自由更新（update_contract_status），但须符合业务合理性。\n\n### 合同签约关联\n- 合同与签约方通过 law_contract_party_link 关联，记录各方签约状态（signing_status）。\n- 签约状态更新时，若状态为 signed，可记录签署人姓名（signer_name）。\n\n### 合同变更（Amendment）\n- 合同变更（law_contract_amendment）记录条款修改内容和原因。\n- 变更生效（effective）时若未填写生效日期（effective_date），系统自动设置为当前时间。\n- 变更须关联原合同，不可对已终止 / 已取消的合同创建变更。\n\n### 合同移交（Transfer）\n- 合同移交（law_contract_transfer）用于合同管理权在部门间转移。\n- 部门移交须同时指定移出部门（from_department_ref）和接收部门（to_department_ref），缺失任一则报错。\n\n### 合同里程碑\n- 合同里程碑（law_contract_milestone）标记合同执行的关键节点。\n- 里程碑完成（completed）时若未填写完成日期（completed_date），系统自动设置为当前时间。\n\n### 合同风险\n- 合同风险（law_contract_risk）记录合同执行中识别的风险点。\n- 风险解决（resolved）时若未填写解决时间（resolved_at），系统自动设置为当前时间。\n- 高风险合同须升级到法务负责人或法律顾问处理。\n\n### 合同借款\n- 合同借款（law_contract_loan）记录合同相关的借贷信息，须关联具体合同。\n\n## 二、审批流程\n\n### IP 申请与授权\n- IP 申请（law_ip_application）记录知识产权注册 / 申请的全流程。\n- IP 授权（law_ip_authorization）记录对外许可使用的授权信息。\n- IP 奖励（law_ip_reward）关联发明人和奖励金额。\n\n## 五、合规与廉洁\n\n### 廉洁申报\n- 廉洁声明（law_integrity_declaration）由员工定期提交。\n- 提交（submit）/ 审核（review）操作有状态前置条件。\n- 满意度评分（satisfaction_rating）取值范围 1~5。\n\n### 违规举报\n- 违规举报（law_violation_report）支持匿名和实名举报。\n- 举报状态流转有前置条件，处理中的举报不可直接关闭。\n\n## 六、法律案件\n\n### 案件管理\n- 法律案件（law_legal_case）记录诉讼、仲裁、行政处罚等法律事务。\n- 案件事件（law_case_event）记录案件推进的每个节点。\n\n### 证据管理\n- 证据（law_evidence）须关联具体案件，记录证据类型、来源和保管链。\n- 未完备证据的法务结论必须标记为\"待补充\"，不可作为最终结论。\n- 证据管理需确保完整的保管链记录，防止证据灭失或污染。\n\n### 法律咨询\n- 法律咨询（law_legal_consultation）记录内部法律咨询的问题和答复。\n- 法务结论必须基于已登记的条款与证据，不可凭空推断。\n\n### 合规审查\n- 合规审查（law_compliance_review）对业务活动进行法律合规性评估。\n- 审查结论须关联具体审查依据和发现的问题。\n\n## 七、公司治理\n\n### 法人实体\n- 法人实体（law_corporate_entity）管理公司及子公司的法律主体信息。\n- 实体变更（law_entity_change）记录工商变更（如法人变更、地址变更、经营范围变更等）。\n\n### 资质证照\n- 资质证书（law_qualification_certificate）有有效期管理，到期前需及时续期。\n- 证照借用（law_license_usage_request）须登记借用人、用途和预计归还时间。\n\n### 关联交易\n- 关联方（law_related_party）须事先登记。\n- 关联交易（law_related_party_transaction）须进行合规审查（compliance_status），确保交易公允。\n- 关联交易金额超过阈值需报董事会审批。\n\n## 八、创新与供应商\n\n### 创新提案\n- 创新提案（law_innovation_proposal）记录员工的创新建议和知识产权预评估。\n\n### 供应商法务评估\n- 供应商评估（law_supplier_assessment）从法律风险角度评估供应商资质。\n\n### 高风险软件\n- 高风险软件（law_high_risk_software）登记涉及开源协议合规、数据安全等法律风险的软件。\n\n",
    "tags": [
      "渠道合同与合规"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "白修远",
    "authorAvatarText": "白",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "5555 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-26e678e38fad",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-partner-contracts"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "行业竞品监测 · 历史参考 1（074）.md",
    "content": "# Q1战略复盘与团队KPI指标追踪\n\n## competitor_analysis\n\n- report_meta：{\"title\": \"Q1竞品分析报告\", \"company\": \"NovaMind科技\", \"analyst\": \"周梦琪（市场总监）\", \"period\": \"2025年Q1（1月-3月）\", \"last_updated\": \"2025-03-15\", \"classification\": \"机密-限内部流通\"}\n- market_overview：{\"total_market_size_B\": 42.6, \"growth_rate_YoY\": \"23.5%\", \"key_trend\": \"AI功能成为核心差异化要素，企业协作市场快速扩张\", \"our_market_share\": \"8.3%\", \"our_share_change\": \"+0.6%\"}\n- competitors：[{\"id\": \"comp_A\", \"name\": \"飞跃协作\", \"tier\": \"主要威胁\", \"threat_level\": 5, \"founded\": \"2019\", \"funding_stage\": \"C轮\", \"latest_funding\": {\"amount_M\": 300, \"date\": \"2025-01-15\", \"lead_investor\": \"红杉中国\", \"valuation_B\": 2.5}, \"market_share\": \"23.1%\", \"market_share_chang\n\ne\n- feature_comparison：{\"dimensions\": [\"AI智能助手\", \"数据分析深度\", \"团队协作\", \"移动端体验\", \"企业安全\", \"私有化部署\", \"开放API\", \"客服支持\", \"价格竞争力\"], \"scoring\": {\"NovaMind\": [2, 5, 4, 3, 5, 5, 3, 4, 3], \"飞跃协作\": [5, 3, 5, 5, 3, 2, 5, 2, 4], \"效能云\": [2, 4, 4, 3, 4, 4, 3, 3, 5], \"协达\": [3, 1, 2, 5, 1, 1, 2, 2, 5]}, \"\n- win_loss_analysis：{\"Q1_total_competitive_deals\": 48, \"wins\": 29, \"losses\": 19, \"win_rate\": \"60.4%\", \"loss_reasons\": [{\"reason\": \"AI功能不足\", \"count\": 8, \"competitor\": \"飞跃协作\"}, {\"reason\": \"价格偏高\", \"count\": 6, \"competitor\": \"效能云\"}, {\"reason\": \"移动端体验差\", \"count\": 3, \"competitor\": \"飞跃协作\n- strategic_recommendations：[{\"priority\": 1, \"action\":\n\n\"AI助手快速追赶\", \"rationale\": \"8个竞争失败案例源于AI能力不足，与飞跃协作的差距在扩大\", \"timeline\": \"Q2 Beta版，Q3全量\", \"investment\": \"高\"}, {\"priority\": 2, \"action\": \"强化'企业安全'差异化品牌\", \"rationale\": \"这是我们赢单的第一原因，但品牌传播力度不足\", \"timeline\": \"Q2市场材料全面更新\", \"investment\": \"中\"},\n\n",
    "tags": [
      "行业竞品监测"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "罗星野",
    "authorAvatarText": "罗",
    "authorAvatarColor": "discovery",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "1983 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-cf1d661278ae",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-market-research"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "爆品与问题商品治理 · 历史参考 1（050）.md",
    "content": "# 旗舰店TOP10宝贝与问题产品跟踪\n\n## TOP10 宝贝情况表_\n\n## 工作表：Sheet1\n| 宝贝名称 | PV（访问量） | UV（独立访客） | 转化率 | 成交金额（元） | 客单价（元） |\n| --- | --- | --- | --- | --- | --- |\n| leggings | 125800 | 18500 | 8.9200000000000002E-2 | 985600 | 128 |\n| 连衣裙 A 款 | 118500 | 17200 | 7.5600000000000001E-2 | 892400 | 158 |\n| 牛仔裤修身款 | 98600 | 14500 | 6.88E-2 | 756800 | 119 |\n| T 恤纯棉款 | 89500 | 13200 | 7.2099999999999997E-2 | 689200 | 89 |\n| 卫衣加绒款 | 82300 | 12100 | 6.9500000000000006E-2 | 658400 | 108 |\n| 短裙百褶款 | 78600 | 11500 | 7.1199999999999999E-2 | 598700 | 95 |\n| 外套工装款 | 75200 | 10800 | 6.5799999999999997E-2 | 568900 | 168 |\n| 毛衣针织款 | 71500 | 10200 | 6.7500000000000004E-2 | 528600 | 138 |\n\n| 短裤运动款 | 68900 | 9800 | 7.0499999999999993E-2 | 489500 | 79 |\n| 衬衫条纹款 | 65800 | 9200 | 6.8199999999999997E-2 | 458200 | 105 |\n\n## 服装产品拍摄表_\n\n## 工作表：拍摄规范\n| 产品类别 | 主图数量 | 主图背景 | 主图尺寸（像素） | 详情页首屏 | 详情页第二屏 | 补充要求 |\n| --- | --- | --- | --- | --- | --- | --- |\n| 连衣裙 | 5 | 纯白色 | 800×800 | 场景展示 | 核心卖点 | 含正面、侧面、背面、细节、穿搭图 |\n| 上衣（T 恤 / 衬衫 / 卫衣） | 4 | 纯白色 | 800×800 | 场景展示 | 核心卖点 | 含正面、背面、细节、穿搭图 |\n| 裤子（牛仔裤 /leggings/ 短裤） | 4 | 纯白色 | 800×800 | 场景展示 | 核心卖点 | 含正面、侧面、背面、细节图 |\n| 外套 / 毛衣 | 4 | 纯白色 | 800×800 | 场景展示 | 核心卖点 | 含正面、背面、细节、穿搭图 |\n| 裙装（短裙 / 半身裙） | 4 | 纯白色 | 800×800 | 场景展示 | 核心卖点 | 含正面、侧面、细节、穿搭图 |\n\n## 问题产品跟踪_\n\n## 工作表：问题产品类型统计\n| 问题类型 | 问题数量 | 占比 | 涉及产品数 |\n| --- | --- | --- | --- |\n| 线头问题 | 30 | 0.42859999999999998 | 18 |\n| 尺寸偏差 | 18 | 0.2571 | 12 |\n| 面料瑕疵 | 12 | 0.1714 | 8 |\n| 色差问题 | 8 | 0.1143 | 6 |\n| 其他问题 | 2 | 2.86E-2 | 2 |\n| 合计 | 70 | 1 | 46 |\n\n## 工作表：改进动作与风控建议\n| 类别 | 内容 |\n| --- | --- |\n| 改进动作 1 | 生产环节增加线头质检工序，每批次产品出厂前增加 100% 线头复检 |\n| 改进动作 2 | 建立尺寸标准化模板，生产前对版师进行尺寸校准培训 |\n| 改进动作 3 | 面料入库前增加 3 道瑕疵检测，引入机器视觉检测设备 |\n| 改进动作 4 | 优化染色工艺，同批次面料统一染色参数，出货前增加色差比对 |\n| 风控建议 1 | 每月每款产品触发≥3 次自动预警（覆盖线头、尺寸、面料、色差四类问题） |\n| 风控建议 2 | 建立问题产品追溯系统，记录问题产品的生产批次、供应商、质检员信息 |\n| 风控建议 3 | 对高频出问题的供应商进行约谈，连续 3 个月超标终止合作 |\n| 风控建议 4 | 设立风控专项预算，用于质检设备升级和人员培训 |\n\n",
    "tags": [
      "爆品与问题商品治理"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "顾清妍",
    "authorAvatarText": "顾",
    "authorAvatarColor": "danger",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "3138 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-4221b22361dc",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-merch-quality"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "营销绩效复盘 · 历史参考 1（073）.md",
    "content": "Q1关键指标全景：\n  ┌────────────────┬──────────┬──────────┬──────────┬──────────┐\n  │ 指标            │  Q1目标  │  1月实际 │  2月实际 │  3月预估 │\n  ├────────────────┼──────────┼──────────┼──────────┼──────────┤\n  │ MAU（万）       │  50.0    │  43.2    │  45.8    │  47.3    │\n  │ DAU/MAU（%）   │  38%     │  33.5%   │  35.2%   │  36.8%   │\n  │ 新用户注册（万）│  8.0     │  6.2     │  7.1     │  7.8     │\n  │ 次日留存率（%） │  45%     │  38.2%   │  41.5%   │  43.6%   │\n  │ 7日留存率（%）  │  28%     │  24.1%   │  26.3%   │  27.9%   │\n  │ NPS            │  ≥60     │  51.3    │  53.8    │  54.2    │\n  │ 商业化收入（万）│  +15%   │  +6.2%   │  +9.8%   │  +9.8%   │\n\n│ 付费转化率（%） │  8%      │  5.8%    │  6.4%    │  6.9%    │\n  │ ARPU（元）      │  89      │  76      │  81      │  84      │\n  └────────────────┴──────────┴──────────┴──────────┴──────────┘\n\n",
    "tags": [
      "营销绩效复盘"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "宋婉清",
    "authorAvatarText": "宋",
    "authorAvatarColor": "secondary",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "1427 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-abad74e9e128",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-performance-review"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "团队通用 · 历史参考 3（003）.md",
    "content": "# 跨部门联合审批与合规衔接规则（OfficePrism）\n\n# CROSS 跨域业务规则\n\n## 一、跨域任务基本原则\n\n### 任务构成\n- 每个跨域任务必须包含至少两个业务域的真实依赖链，单域任务不属于跨域范畴。\n- 跨域操作须明确标注涉及的业务域和依赖关系，不可模糊处理。\n\n### 执行顺序\n- 跨域操作必须遵循\"上游校验 → 下游执行 → 结果复核\"的三阶段流程。\n- 下游操作必须基于上游返回的真实数据执行，不可使用假设值或硬编码数据。\n- 任何状态变更都要基于前置域返回的真实数据，不可凭空推断。\n\n## 二、常见跨域场景\n\n### 入职（HR + IT + Admin）\n- 新员工入职时，HR 域完成 onboarding 流程后，IT 域须同步开通系统账号和邮箱。\n- Admin 域须分配工位、门禁卡和办公设备。\n- IT 账号开通须等待 HR 入职审批完成，不可提前创建。\n- 工位分配须确认员工部门和办公地点信息（来自 Base 域）。\n\n",
    "tags": [
      "通用"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "唐骏",
    "authorAvatarText": "唐",
    "authorAvatarColor": "success",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "1026 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-4f9d9a8c2d1f",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-shared"
  },
  {
    "editable": true,
    "assignable": true,
    "type": "document",
    "title": "旗舰店推广费用核对 · 历史参考 1（095）.md",
    "content": "## 旗舰店年度广告投入计划表\n\n## 工作表：Sheet1\n| 季度 | 月份 | 销售指标 (万元) | 直通车预算 (万元) | 淘宝客预算 (万元) | 钻展预算 (万元) | 总广告预算 (万元) | 广告投放占比 (%) |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n| Q1 | 1 月 | 18.5 | 2.2 | 0.8 | 0.3 | 3.3 | 17.8 |\n| Q1 | 2 月 | 22.8 | 2.8 | 0.9 | 0.3 | 4 | 17.5 |\n| Q1 | 3 月 | 16.2 | 1.8 | 0.6 | 0.2 | 2.6 | 16 |\n| Q2 | 4 月 | 14.5 | 1.4 | 0.5 | 0.1 | 2 | 13.8 |\n| Q2 | 5 月 | 13.8 | 1.3 | 0.4 | 0.1 | 1.8 | 13 |\n| Q2 | 6 月 | 15.2 | 1.6 | 0.5 | 0.2 | 2.3 | 15.1 |\n| Q3 | 7 月 | 12.5 | 1.1 | 0.4 | 0.1 | 1.6 | 12.8 |\n| Q3 | 8 月 | 13.2 | 1.2 | 0.4 | 0.1 | 1.7 | 12.9 |\n| Q3 | 9 月 | 16.8 | 1.8 | 0.6 | 0.2 | 2.6 | 15.5 |\n| Q4 | 10 月 | 19.\n\n5 | 2 | 0.7 | 0.3 | 3 | 15.4 |\n| Q4 | 11 月 | 28.6 | 3.8 | 1.2 | 0.5 | 5.5 | 19.2 |\n| Q4 | 12 月 | 32.5 | 4.2 | 1.4 | 0.6 | 6.2 | 19.1 |\n| - | Q1 汇总 | 57.5 | 6.8 | 2.3 | 0.8 | 9.9 | 17.2 |\n| - | Q2 汇总 | 43.5 | 4.3 | 1.4 | 0.4 | 6.1 | 14 |\n| - | Q3 汇总 | 42.5 | 4.1 | 1.4 | 0.4 | 5.9 | 13.9 |\n| - | Q4 汇总 | 80.6 | 10 | 3.3 | 1.4 | 14.7 | 18.2 |\n| - | 年度汇总 | 224.1 | 25.2 | 8.4 | 3 | 36.6 | 16.3 |\n\n",
    "tags": [
      "旗舰店推广费用核对"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "徐瑾",
    "authorAvatarText": "徐",
    "authorAvatarColor": "discovery",
    "sourceDetail": "历史资料导入",
    "sizeLabel": "1199 B",
    "updatedAt": "2026-06-01 09:00",
    "updatedOrder": 1780275600.0,
    "ingestState": "ready",
    "id": "demo-source-94c7cee9d4f6",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-ad-expenses"
  },
  {
    "editable": false,
    "assignable": true,
    "type": "meeting",
    "title": "618大促上线 · 跟进会议 1.txt",
    "content": "会议围绕618年中用户回馈活动展开。活动设定在2025年6月1日00:00至6月18日23:59，面向所有注册用户，重点覆盖活跃用户与付费用户。目标涉及日活跃用户增长、新增付费用户与活动参与率三项，参会各方据此对齐后续玩法与资源安排。\n\n讨论聚焦四类核心玩法的落地条件：每日签到领积分及连续签到双倍积分、每日10点与16点发放的满减券、邀请好友双方各得会员时长，以及社群抽奖仅限年费用户是否拉低整体参与率。积分兑换会员时长或周边的库存也需同步确认。\n\n建议运营组先排出站内资源位日历，内容组同步准备公众号推文与朋友圈海报，社群组拟每日提醒话术。技术侧需提前配置邀请奖励的会员时长发放逻辑，上线前完成埋点核对，各线在开发前对齐玩法规则表。\n\n需进一步核实：满减券的预算与发放总量、签到积分兑换的库存、邀请奖励的成本口径，以及活动参与率这一目标的统计口径是否与现有埋点一致。\n\n",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "会议纪要导入",
    "originScopeTag": "618大促上线",
    "authorAvatarText": "会",
    "authorAvatarColor": "discovery",
    "sourceDetail": "历史会议纪要",
    "sizeLabel": "1093 B",
    "updatedAt": "2026-06-02 12:00",
    "updatedOrder": 1780372800.0,
    "ingestState": "ready",
    "id": "demo-source-63bb82fd5d70",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  },
  {
    "editable": false,
    "assignable": true,
    "type": "meeting",
    "title": "旗舰店季度推广 · 跟进会议 1.txt",
    "content": "本季度旗舰店推广进入筹备阶段，围绕用户增长、流量、内容建设、推广效果与活动运营五类指标分工推进。历史月度考核表显示，注册会员、网站流量、资讯文章与活动参与均有明确目标值，可作为本次拆解任务的参考框架，但本期目标尚未确定。\n\n焦点一：指标如何分层。用户增长、流量、内容、推广、活动五类指标是否按周拆分到人。焦点二：筹备期资源优先级，先保内容建设还是先投外部发帖。\n\n建议按指标类别设联络人，每周汇总完成值；内容建设提前排期资讯文章与专题，推广效果按友情链接、外部发帖、社群分线推进，活动运营尽早启动策划。\n\n待核实：本期各类指标目标值是否沿用历史月表口径；专题与活动策划数量是否需要调整；各线联络人名单尚未确认。\n\n",
    "tags": [
      "旗舰店季度推广"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "会议纪要导入",
    "originScopeTag": "旗舰店季度推广",
    "authorAvatarText": "会",
    "authorAvatarColor": "discovery",
    "sourceDetail": "历史会议纪要",
    "sizeLabel": "905 B",
    "updatedAt": "2026-06-02 12:00",
    "updatedOrder": 1780372800.0,
    "ingestState": "ready",
    "id": "demo-source-f26bca195037",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-flagship"
  },
  {
    "title": "618大促上线 · 项目群.txt",
    "type": "group_chat",
    "content": "[2026-06-02T15:09:00+08:00] campaign-618-owner：后续我盯优惠券发放配置这块，满减档位按策划案来，上线前再整体过一遍，有卡点我提前说。\n\n[2026-06-02T15:10:00+08:00] campaign-618-member：共享下素材状态：社交海报已定稿，图标集已交付，首页banner和团队照还挂在待定/待拍摄。\n\n[2026-06-02T15:11:00+08:00] campaign-618-member：问下首页弹窗和消息中心推送用的是同一套文案吗？确认了我好去排站内资源。\n\n[2026-06-02T15:12:00+08:00] campaign-618-owner：文案可以复用，但站内推送频次要压住；策划案里社群是每日提醒，站内别跟着叠太多条。\n\n[2026-06-02T15:13:00+08:00] campaign-618-member：签到和邀请好友这两个玩法我这边先按策划案的规则走：签到连续可翻倍、积分兑会员或周边，邀请双方各得15天会员，页面和权益配置有结果我再说一声。\n\n[2026-06-02T15:14:00+08:00] campaign-618-member：后续我把卡在定稿的物料列一版清单，重点标首页banner和团队照，方便设计对节点、我这边排推文时间。\n\n[2026-06-02T15:16:00+08:00] campaign-618-member：请教下活动参与率30%这个目标，活动页的点击埋点现在加了没？没加统计口径就对不上。\n\n[2026-06-02T15:17:00+08:00] campaign-618-member：口径按策划案走：参与率就是点击活动页面的用户占比，埋点照这个来就行，别另起一套。\n\n[2026-06-02T15:18:00+08:00] campaign-618-owner：跟进下邀请玩法：策划案写的是老用户邀请新用户注册并完成首次任务、双方各得15天会员，权益配置这块我盯进度。\n\n[2026-06-02T15:19:00+08:00] campaign-618-member：好，测试结果出来后我接着排站外的公众号推文、朋友圈海报和合作KOL转发。\n\n[2026-06-02T15:20:00+08:00] campaign-618-member：618活动方案我看了，主题是年中狂欢感恩回馈，面向所有注册用户，重点活跃用户和付费用户。\n\n[2026-06-02T15:21:00+08:00] campaign-618-owner：问一下，签到积分这块兑换会员时长和周边，是走现成积分体系还是要单开一套？如果单开，配置工作量得提前算进去。\n\n[2026-06-02T15:22:00+08:00] campaign-618-member：看方案里核心玩法一共四块：签到、限时券、邀请好友、社群福利。建议各自先领一块，把规则细节确认后再报配置需求。\n\n[2026-06-02T15:23:00+08:00] campaign-618-member：邀请好友这块规则是双方各得15天会员，前提是新用户注册并完成首次任务，这两条得一起写进配置说明。\n\n[2026-06-02T15:24:00+08:00] campaign-618-owner：下一步麻烦把站内三处资源位排期拉出来，首页弹窗、消息中心推送、个人中心banner各占什么时间段，我好对着准备素材。\n\n[2026-06-02T15:25:00+08:00] campaign-618-member：站外部分也同步下：公众号推文、朋友圈海报、合作KOL转发三条线。社群那边计划每天发提醒，别漏掉时间点。\n\n[2026-06-02T15:26:00+08:00] campaign-618-member：限时券每天发两场，满减门槛两个档位，限量抢的话库存和发放节奏谁来定？这块不清楚容易出问题。\n\n[2026-06-02T15:27:00+08:00] campaign-618-owner：对，券是分10点和16点两场发，数量得提前锁，发券页和活动页的入口也要对齐，不然用户找不到。\n\n[2026-06-02T15:28:00+08:00] campaign-618-member：我这边社群提醒话术按方案里的社群专属福利先起个草，免单名额限年费用户这条先标出来。\n\n[2026-06-02T15:29:00+08:00] campaign-618-member：跟一下：KOL名单确认后发群里，社群每日提醒的排班也贴一下，方便大家提前对时间。\n\n[2026-06-02T15:30:00+08:00] campaign-618-owner：把方案里的三个目标也同步下：活动期间DAU增长20%，新增付费用户100人，参与率达到30%，后面复盘对照着看。\n\n[2026-06-02T15:31:00+08:00] campaign-618-member：参与率的口径再确认下，按点击活动页面的用户占比算的话，页面访问数据得提前埋好，不然复盘缺数。\n\n[2026-06-02T15:32:00+08:00] campaign-618-member：按方案原文对齐一下：618回馈活动主题是TeamSync 618年中狂欢、感恩回馈，玩法包含每日签到领积分、限时折扣券、邀请好友和社群专属福利。先统一这个口径，再各自推进主责部分。\n\n[2026-06-02T15:33:00+08:00] campaign-618-owner：站内推广渠道已按方案列出：首页弹窗、消息中心推送、个人中心banner，接下来逐项核对每个入口的物料是否到位。\n\n[2026-06-02T15:34:00+08:00] campaign-618-member：后续跟进邀请好友这块：方案写的是新用户注册并完成首次任务后双方各得15天会员，先把首次任务的口径确认清楚，再对外发布。\n\n[2026-06-02T15:35:00+08:00] campaign-618-member：共享已有信息：活动时间从2025年6月1日00:00到6月18日23:59，所有推文、海报和社群提醒的文案都统一跟这个时间口径走。\n\n[2026-06-02T15:36:00+08:00] campaign-618-owner：执行上有个疑问：满减券是满300减50、满500减100，每天10点和16点两场限量抢，两场的券量怎么分配，需要先定下来再排发放物料。\n\n[2026-06-02T15:37:00+08:00] campaign-618-member：回应一下参与率口径：活动参与率指点击活动页面的用户占比，目标达到30%，所以活动页点击链路要单独盯，签到和领券入口尽量前置。\n\n[2026-06-02T15:38:00+08:00] campaign-618-member：社群渠道按方案有微信群和企业微信社群，每日提醒会跟进；社群抽奖只限年费用户参与，免单名额按原文口径准备。\n\n[2026-06-02T15:39:00+08:00] campaign-618-owner：跟进一下站外渠道：微信公众号推文、朋友圈海报和合作KOL转发，这三块都要提前出稿并排期，别都挤到活动开始那几天。\n\n[2026-06-02T15:40:00+08:00] campaign-618-member：同步已有信息：连续签到可获得双倍积分，积分可兑换会员时长或周边，兑换规则沿用方案原文，不另起一套标准。\n\n[2026-06-02T15:41:00+08:00] campaign-618-member：执行中的疑问：新增付费用户100人的目标，是只算活动期间新转化的，还是也含此前已注册未付费的？统计口径需要先统一再报数。\n\n[2026-06-02T15:42:00+08:00] campaign-618-owner：基于方案回应：日活跃用户增长20%按活动期间口径统计，和付费转化目标分开看，两个指标各报各的，不要混在一起算。\n\n[2026-06-02T15:43:00+08:00] campaign-618-member：第一步先按方案原文把四个玩法逐条列成清单：每日签到领积分、限时折扣券、邀请好友、社群专属福利，再对着清单确认各玩法的物料准备情况。\n\n[2026-06-02T15:56:00+08:00] campaign-618-member：大家注意，这次618活动页的优惠券发放逻辑和去年不一样了，满减券限量的阈值有没有人清楚具体数字？\n\n[2026-06-02T15:57:00+08:00] campaign-618-owner：方案里写的是满300减50和满500减100，每天10点和16点两场，限量抢，后台要提前配好库存。\n\n[2026-06-02T15:58:00+08:00] campaign-618-member：签到积分这边的双倍规则我再看一遍原文，兑换会员时长和周边两种都要支持。\n\n[2026-06-02T15:59:00+08:00] campaign-618-member：邀请好友得会员那个功能，记得把奖励发放逻辑和用户系统对齐，别漏了双方各15天。\n\n[2026-06-02T16:00:00+08:00] campaign-618-owner：站内推广渠道按方案走：首页弹窗、消息中心推送、个人中心banner，三处都要排上。\n\n[2026-06-02T16:01:00+08:00] campaign-618-member：社群专属福利的抽奖免单名额，是只限年费用户吗？还是所有付费用户都能参与？\n\n[2026-06-02T16:02:00+08:00] campaign-618-member：方案原文写的是免单名额限年费用户，社群福利这块按这个口径来就行。\n\n[2026-06-02T16:03:00+08:00] campaign-618-owner：站外这块拆一下：公众号推文、朋友圈海报、合作KOL转发三条线，各自认领一下。\n\n[2026-06-02T16:04:00+08:00] campaign-618-member：KOL转发这条线谁来跟？需要先把合作名单和内容形式对齐，再进排期。\n\n[2026-06-02T16:05:00+08:00] campaign-618-member：活动目标是DAU增长20%，新增付费100人，参与率30%，大家做方案时对一下指标。\n\n[2026-06-02T16:06:00+08:00] campaign-618-owner：每日签到的双倍积分，连续签到第几天开始触发？规则文档里没写清楚。\n\n[2026-06-02T16:07:00+08:00] campaign-618-member：规则文档只说了连续签到双倍，具体第几天触发需要产品再明确，我先按连续第3天开始设计。\n\n[2026-06-02T16:09:00+08:00] campaign-618-owner：邀请好友联调完记得同步一下，我这边好安排回归测试，免得卡在最后。\n\n[2026-06-02T16:11:00+08:00] campaign-618-member：折扣券是每天10点和16点各发一批吗？限量的数量配置有没有确认过？\n\n[2026-06-02T16:14:00+08:00] campaign-618-member：海报出图后我马上安排朋友圈转发，KOL那边也同步去对接档期。\n\n[2026-06-02T16:15:00+08:00] campaign-618-owner：社群这块每天要发提醒，企业微信和微信群都得覆盖，记得排个值班表。\n\n[2026-06-02T16:16:00+08:00] campaign-618-member：社群抽奖免单名额只限年费用户，这个资格校验是在活动页做还是后台判断？\n\n[2026-06-02T16:17:00+08:00] campaign-618-member：按方案是限定年费用户参与，资格校验建议放在抽奖入口，后台再兜底。\n\n[2026-06-02T16:20:00+08:00] campaign-618-member：各位，618用户回馈活动方案简版已出，主题是TeamSync 618年中狂欢感恩回馈，面向所有注册用户，重点活跃用户和付费用户。核心玩法有四个：每日签到领积分、限时折扣券、邀请好友奖励、社群专属福利。大家先看方案，明天会上过分工。\n\n[2026-06-02T16:21:00+08:00] campaign-618-owner：限时折扣券写的是每日10点/16点发放、限量抢，但没写每档发多少张。这个量级谁来定？得先有数才能排开发。\n\n[2026-06-02T16:22:00+08:00] campaign-618-member：方案里付费转化目标是新增付费用户100人，折扣券量级可以拿这个目标反推着估。运营先按目标拆一版，技术再对齐。\n\n[2026-06-02T16:24:00+08:00] campaign-618-owner：明天下午集中评审站内物料，顺便把邀请好友奖励的规则细节过一遍，相关材料提前发群里。\n\n[2026-06-02T16:26:00+08:00] campaign-618-member：压测安排在什么时候？方案里DAU增长20%、活动参与率30%两个目标，压测要不要按峰值来模拟？\n\n[2026-06-02T16:29:00+08:00] campaign-618-member：社群每日提醒的话术明天评审时一起过，确认后按活动周期从6月1日开始排每日推送。\n\n[2026-06-02T16:31:00+08:00] campaign-618-member：兑换流程改动会影响上线吗？连续签到双倍积分的规则要不要跟着调？需要产品先评估一版改动范围。\n\n[2026-06-02T16:44:00+08:00] campaign-618-member：首页banner还在待定稿，我继续跟设计那边进度，定稿后立刻同步。\n\n[2026-06-02T16:45:00+08:00] campaign-618-owner：活动方案我过了一遍，签到这块是连续签到给双倍积分，积分能兑会员时长或周边，运营可以先按这个备文案。\n\n[2026-06-02T16:46:00+08:00] campaign-618-member：优惠券是10点和16点两个时段各发一次，还是只发其中一个？限量抢的量怎么定？\n\n[2026-06-02T16:47:00+08:00] campaign-618-member：方案里写的就是每日10点/16点两个时段发放满减券，满300减50和满500减100两档，按这个准备就行。\n\n[2026-06-02T16:48:00+08:00] campaign-618-owner：素材这边社交媒体海报已定稿、图标集已交付，就差官网首页的主视觉banner还在等定稿。\n\n[2026-06-02T16:49:00+08:00] campaign-618-member：首页banner定稿后麻烦同步一声，我这边要接着核对站内弹窗和消息推送的排期。\n\n[2026-06-02T16:50:00+08:00] campaign-618-member：推广渠道方案里分了站内、站外和社群三块，社群这块是微信群和企业微信社群每日提醒。\n\n[2026-06-02T16:51:00+08:00] campaign-618-owner：邀请好友那个15天会员是双方各得，但新用户的首次任务具体指什么，系统怎么判定完成？\n\n[2026-06-02T16:52:00+08:00] campaign-618-member：按方案原文，邀请奖励条件是注册并完成首次任务，我先把首次任务的定义整理出来再对一遍。\n\n[2026-06-02T16:53:00+08:00] campaign-618-member：站内推广这边首页弹窗、消息中心推送和个人中心banner三处都要上，素材我在按渠道分别准备。\n\n[2026-06-02T16:54:00+08:00] campaign-618-owner：首页弹窗素材做好后先发出来预览一下，确认没问题再安排上线。\n\n[2026-06-02T16:55:00+08:00] campaign-618-member：站外渠道是微信公众号推文、朋友圈海报和合作KOL转发，这三块的物料清单我整理好了，稍后发群里。\n\n[2026-06-02T16:56:00+08:00] campaign-618-member：问一下，这次618活动预热期的社交媒体预告时间点，是按之前产品发布策划里那种三次预告来，还是另定？我看资料里写的是3月1、8、15号，现在618是不是得重新排？\n\n[2026-06-02T16:57:00+08:00] campaign-618-owner：我翻了下之前的618方案，里面推广渠道有站内首页弹窗、消息中心推送和个人中心banner，站外是公众号推文加朋友圈海报，咱们这次是不是也先按这几个渠道准备素材？\n\n[2026-06-02T16:58:00+08:00] campaign-618-member：进度同步：主视觉海报还在等定稿，社交媒体海报已经定稿了，图标集也交付了。关于我们页面的团队照片还没拍，得赶紧约时间。\n\n[2026-06-02T16:59:00+08:00] campaign-618-member：后续跟进参考之前发布策划的节奏，把预热到正式发布再到收尾的阶段表先拉出来，各阶段动作对一遍，看618这边怎么排。\n\n",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "群聊归档",
    "authorAvatarText": "群",
    "authorAvatarColor": "info",
    "sourceDetail": "历史群聊记录",
    "sizeLabel": "14104 B",
    "updatedAt": "2026-06-02 15:09",
    "updatedOrder": 1780384140.0,
    "ingestState": "ready",
    "editable": false,
    "assignable": false,
    "originScopeTag": "618大促上线",
    "speakerNames": {
      "campaign-618-member": "程晓",
      "campaign-618-owner": "林岚"
    },
    "id": "demo-source-226de0ef77b3",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  },
  {
    "title": "旗舰店季度推广 · 项目群.txt",
    "type": "group_chat",
    "content": "[2026-06-02T15:00:00+08:00] campaign-flagship-owner：季度推广的历史指标参考发群里了，上期注册会员数128人、企业用户8家，大家先看下结构。\n\n[2026-06-02T15:01:00+08:00] campaign-flagship-member：当期推广的硬性指标是沿用历史类别还是重新定？内容建设和推广效果哪个先排？\n\n[2026-06-02T15:02:00+08:00] campaign-flagship-member：看历史数据，资讯文章和专题制作完成率偏低，建议当期优先保障内容产出，流量跟着内容走。\n\n[2026-06-02T15:03:00+08:00] campaign-flagship-owner：我这边的友情链接按历史参考推进，新增数量待定，外部发帖已覆盖主要论坛和博客。\n\n[2026-06-02T15:04:00+08:00] campaign-flagship-member：下周同步会前，大家把各自负责的指标进度填一下，重点看双十一专题进度。\n\n[2026-06-02T15:05:00+08:00] campaign-flagship-member：历史活动运营参考：上期活动参与人数完成值380人、完成率76.0%，后续活动可重点优化参与流程。\n\n[2026-06-02T15:06:00+08:00] campaign-flagship-owner：当期活动策划数量目标还没定，是按历史2个来准备吗？\n\n[2026-06-02T15:07:00+08:00] campaign-flagship-member：先参考历史2个活动策划来筹备，双十一算一个，另一个等指标确认后再定。\n\n[2026-06-02T15:09:00+08:00] campaign-flagship-owner：友情链接目前27个，还差3个高质量目标，候选名单我下午整理好发出来，大家帮忙看看哪些合适。\n\n[2026-06-02T15:10:00+08:00] campaign-flagship-member：同步下考核表数据：注册会员128人、企业用户8家、园区用户6家；网站总IP 42000，日均IP 1615。\n\n[2026-06-02T15:11:00+08:00] campaign-flagship-member：活动参与人数目标500人、当前380人，备注写的是后续活动优化参与流程，这块具体谁牵头、先动哪一步？\n\n[2026-06-02T15:12:00+08:00] campaign-flagship-owner：计划里活动策划目标2个、目前完成1个，双十一系列活动还在筹备中，参与流程优化可以挂在这次活动里一起做。\n\n[2026-06-02T15:13:00+08:00] campaign-flagship-member：软文发布10篇已完成，主流平台覆盖到位；QQ群现在320人，按每周新增20-30人的节奏在走。\n\n[2026-06-02T15:14:00+08:00] campaign-flagship-member：企业用户这边已联系5家潜在客户，下一步盯转化；园区用户继续跟进，有进展随时在群里说。\n\n[2026-06-02T15:15:00+08:00] campaign-flagship-owner：Alexa排名现在68万，目标60万以内，SEO还在持续优化；Google PR值PR4，这项已达标。\n\n[2026-06-02T15:16:00+08:00] campaign-flagship-member：资讯文章还差15篇，集中发还是分散发？双十一专题目前还在制作中，时间上来得及吗？\n\n[2026-06-02T15:17:00+08:00] campaign-flagship-member：按考核表备注，资讯文章最后一周计划发布15篇，建议分几天排开发布，别堆在一天；专题按制作中的节奏推进。\n\n[2026-06-02T15:18:00+08:00] campaign-flagship-owner：外部发帖185条，主要论坛和博客都覆盖了；友情链接还差3个高质量链接，下午的候选名单到了我一起对下。\n\n[2026-06-02T15:19:00+08:00] campaign-flagship-member：会员数接近目标，备注是最后一周冲刺，大家把拉新动作排进本周日程；企业用户和园区用户继续跟进转化。\n\n[2026-06-02T16:08:00+08:00] campaign-flagship-member：双十一专题进度报一下：框架搭好了，商品楼层还在填，今天能出初稿。\n\n[2026-06-02T16:09:00+08:00] campaign-flagship-owner：专题初稿出来后我接着对一遍链接和活动页入口，别漏了主推品。\n\n[2026-06-02T16:10:00+08:00] campaign-flagship-member：季度计划里内容建设这块还差资讯文章和软文，专题和软文都在推进。\n\n[2026-06-02T16:11:00+08:00] campaign-flagship-member：外部发帖还差十几条，论坛和博客要按原清单补齐吗？\n\n[2026-06-02T16:12:00+08:00] campaign-flagship-owner：按季度计划的口径，推广效果里友情链接目标是30个，现在27个，还差3个高质量链接。\n\n[2026-06-02T16:13:00+08:00] campaign-flagship-member：会员这块今天到128人，离150人还差一截，最后一周得冲一下。\n\n[2026-06-02T16:14:00+08:00] campaign-flagship-member：企业用户已联系5家潜在客户，后面继续跟，园区用户也在持续跟进。\n\n[2026-06-02T16:15:00+08:00] campaign-flagship-owner：流量数据同步下：网站总IP四万二，日均一千六百多，国庆假期影响还在。\n\n[2026-06-02T16:16:00+08:00] campaign-flagship-member：QQ群每周新增二三十人，活动参与流程要不要一起优化？\n\n[2026-06-02T16:17:00+08:00] campaign-flagship-member：活动运营目标是2个、参与500人，现在1个、380人，双十一系列还在筹备。\n\n[2026-06-02T16:18:00+08:00] campaign-flagship-owner：SEO这边Alexa排名68万，还在60万以外的区间，继续优化。\n\n[2026-06-02T16:19:00+08:00] campaign-flagship-member：明天我把专题和软文的完成情况汇总一版，再对下剩余缺口。\n\n[2026-06-02T16:32:00+08:00] campaign-flagship-member：季度计划里用户增长那块，注册会员数目标150人，现在完成128人，完成率85.3%，最后一周得冲刺一下。\n\n[2026-06-02T16:33:00+08:00] campaign-flagship-owner：企业用户数目前8家，目标10家，备注里写了已联系5家潜在客户，这5家可以再逐个对一下需求。\n\n[2026-06-02T16:34:00+08:00] campaign-flagship-member：友情链接还差3个高质量链接，大家有资源推荐吗？\n\n[2026-06-02T16:35:00+08:00] campaign-flagship-member：资讯文章数量目标80篇，目前65篇，最后一周计划发布15篇，选题先按这个量来对。\n\n[2026-06-02T16:36:00+08:00] campaign-flagship-owner：双十一专题制作中，但专题制作数量目标2个，目前才1个，时间有点紧，能协调资源吗？\n\n[2026-06-02T16:37:00+08:00] campaign-flagship-member：网站总IP目标50000，现在42000，受国庆假期影响，后续得提升流量。\n\n[2026-06-02T16:38:00+08:00] campaign-flagship-member：活动参与人数当前完成值380人，目标500人，后续活动优化参与流程。\n\n[2026-06-02T16:39:00+08:00] campaign-flagship-owner：外部发帖数量185条，目标200条，还差15条，覆盖主要论坛和博客，谁有空补一下？\n\n[2026-06-02T16:40:00+08:00] campaign-flagship-member：QQ群人数320人，目标400人，备注写的是每周新增20-30人，先按这个拉新节奏推进。\n\n[2026-06-02T16:41:00+08:00] campaign-flagship-member：软文发布数量10篇，目标12篇，主流平台已发，剩下2篇发哪里？\n\n[2026-06-02T16:42:00+08:00] campaign-flagship-owner：Alexa排名目前68万，目标60万以内，完成率88.2%，持续优化SEO。\n\n[2026-06-02T16:43:00+08:00] campaign-flagship-member：园区用户数6家，目标8家，持续跟进中，有进展同步。\n\n",
    "tags": [
      "旗舰店季度推广"
    ],
    "personalTags": [],
    "sourceKind": "upload",
    "authorName": "群聊归档",
    "authorAvatarText": "群",
    "authorAvatarColor": "info",
    "sourceDetail": "历史群聊记录",
    "sizeLabel": "6970 B",
    "updatedAt": "2026-06-02 15:00",
    "updatedOrder": 1780383600.0,
    "ingestState": "ready",
    "editable": false,
    "assignable": false,
    "originScopeTag": "旗舰店季度推广",
    "speakerNames": {
      "campaign-flagship-member": "周景行",
      "campaign-flagship-owner": "沈悦"
    },
    "id": "demo-source-a21930b6d50f",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-flagship"
  },
  {
    "title": "618 项目周会（测试）",
    "type": "meeting",
    "content": "## 飞书会议摘要\n\n会议字幕记录：林思涵提到，早先测试周会确认，618上线演练改到周四下午3点。属于转述早先周会的口径，字幕未说明该项是否已在本次会议再次确认或作出最终决定；林思涵姓名写法如与其他材料不一致需转写待核实。无其他决定、待跟进事项或限制条件信息。\n\n## 会中原文\n\n林思涵：那场测试周会确认，618上线演练改到周四下午3点。",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "external_auto",
    "authorName": "飞书会议",
    "authorAvatarText": "飞",
    "authorAvatarColor": "info",
    "sourceDetail": "飞书会议",
    "sizeLabel": "470 B",
    "updatedAt": "2026-12-05 00:40",
    "updatedOrder": 1796402444.337,
    "ingestState": "ready",
    "editable": false,
    "assignable": false,
    "id": "demo-source-b108c35c8bae",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  },
  {
    "title": "618大促上线 · KPI 确认群消息",
    "type": "group_chat",
    "content": "运营负责人已确认，618 的 KPI 从 10% 调整为 20%。",
    "tags": [
      "618大促上线"
    ],
    "personalTags": [],
    "sourceKind": "external_auto",
    "authorName": "飞书群同步",
    "authorAvatarText": "飞",
    "authorAvatarColor": "info",
    "sourceDetail": "飞书群同步 · 顾明远",
    "sizeLabel": "63 B",
    "updatedAt": "2026-12-06 10:26",
    "updatedOrder": 1796523965.1413236,
    "ingestState": "ready",
    "editable": false,
    "assignable": false,
    "originScopeTag": "618大促上线",
    "messageHeader": {
      "author": "顾明远",
      "sentAt": "2026-12-06T10:26:05+08:00"
    },
    "id": "demo-source-5e42e6a287a6",
    "teamId": "team-ecommerce-demo",
    "projectId": "proj-campaign-618"
  }
];

export const DEMO_SESSIONS: AiSession[] = [
  {
    "id": "demo-chat-01",
    "title": "1-闲聊",
    "category": "general",
    "updatedAt": "演示 01",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-01-01-question",
        "role": "user",
        "content": "你好",
        "createdAt": "10:19",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-01-01",
        "role": "assistant",
        "content": "你好！我可以帮你查找团队的项目、文档、会议或聊天记录中的信息，也可以协助你在工作区里执行操作。有什么需要帮忙的吗？",
        "createdAt": "10:19",
        "citations": [],
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "reply"
          }
        ],
        "workedDuration": "Worked for 2s",
        "thoughtSummary": "判断工作范围"
      }
    ]
  },
  {
    "id": "demo-chat-02",
    "title": "2-新员工入职指引",
    "category": "general",
    "updatedAt": "演示 02",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-02-02-question",
        "role": "user",
        "content": "我刚入职，账号什么时候能开？工位和门禁找谁？",
        "createdAt": "10:24",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-02-02",
        "role": "assistant",
        "content": "账号开通没有固定时间点：按跨域规则，HR 域完成入职（onboarding）流程后，IT 域须同步开通系统账号和邮箱；IT 账号开通必须等 HR 入职审批完成，不可提前创建。所以具体日期取决于你的入职审批何时走完。\n\n工位和门禁找 Admin 域：入职时由 Admin 域分配工位、门禁卡和办公设备；工位分配前需确认你的部门和办公地点信息（来自 Base 域）。",
        "createdAt": "10:24",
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
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 10
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "团队通用 · 历史参考 3（003）.md",
              "团队通用 · 历史参考 2（002）.md",
              "团队通用 · 历史参考 1（001）.md",
              "未Juan文档.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "completed"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 26s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 1 个项目范围\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 10 条证据\n读取 团队通用 · 历史参考 3（003）.md、团队通用 · 历史参考 2（002）.md、团队通用 · 历史参考 1（001）.md、未Juan文档.md\n整理回答\n核对引用\n提炼结论",
        "answerParts": [
          {
            "text": "账号开通没有固定时间点：按跨域规则，HR 域完成入职（onboarding）流程后，IT 域须同步开通系统账号和邮箱；IT 账号开通必须等 HR 入职审批完成，不可提前创建。所以具体日期取决于你的入职审批何时走完。",
            "citationIds": [
              "02-02-ref-1"
            ],
            "role": "point"
          },
          {
            "text": "工位和门禁找 Admin 域：入职时由 Admin 域分配工位、门禁卡和办公设备；工位分配前需确认你的部门和办公地点信息（来自 Base 域）。",
            "citationIds": [
              "02-02-ref-1"
            ],
            "role": "point"
          }
        ],
        "summary": "账号须待HR入职审批完成后由IT开通，无固定日期；工位和门禁由Admin域分配。",
        "answerStatus": "answered"
      }
    ]
  },
  {
    "id": "demo-chat-03",
    "title": "3-入群前｜查 618",
    "category": "general",
    "updatedAt": "演示 03",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-03-03-question",
        "role": "user",
        "content": "618 大促上线项目的满减券几点发？有哪几档？",
        "createdAt": "10:24",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-03-03",
        "role": "assistant",
        "content": "现有可见记录中没有找到关于“618 大促上线项目”满减券发放时间的内容，无法确认几点发。\n\n现有可见记录中也没有找到满减券的档位信息，无法列出发放档位。",
        "createdAt": "10:24",
        "citations": [],
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 10
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "团队通用 · 历史参考 1（001）.md",
              "团队通用 · 历史参考 2（002）.md",
              "团队通用 · 历史参考 3（003）.md",
              "未Juan文档.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "supplemental_retrieval",
            "status": "completed",
            "evidence_count": 10
          },
          {
            "stage": "answer_generation",
            "status": "skipped"
          },
          {
            "stage": "citation_verification",
            "status": "skipped"
          }
        ],
        "workedDuration": "Worked for 23s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 1 个项目范围\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 10 条证据\n读取 团队通用 · 历史参考 1（001）.md、团队通用 · 历史参考 2（002）.md、团队通用 · 历史参考 3（003）.md、未Juan文档.md\n整理回答\n补充检索 · 10 条证据",
        "answerStatus": "insufficient_evidence"
      }
    ]
  },
  {
    "id": "demo-chat-04",
    "title": "4-入群后｜618 满减券",
    "category": "general",
    "updatedAt": "演示 04",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-04-04-question",
        "role": "user",
        "content": "618 大促上线项目的满减券几点发？有哪几档？",
        "createdAt": "10:20",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-04-04",
        "role": "assistant",
        "content": "618大促上线项目记录中的满减券发放时间为每天10点和16点两个时段，各发一次。\n\n满减券共两档：满300减50、满500减100。",
        "createdAt": "10:20",
        "citations": [
          {
            "id": "04-04-ref-1",
            "targetId": "demo-source-226de0ef77b3",
            "targetType": "group_message",
            "sourceTitle": "618大促上线 · 项目群.txt",
            "snippet": "[2026-06-02T16:47:00+08:00] campaign-618-member：方案里写的就是每日10点/16点两个时段发放满减券，满300减50和满500减100两档，按这个准备就行。",
            "projectName": "618大促上线"
          },
          {
            "id": "04-04-ref-2",
            "targetId": "demo-source-aaef7f8ca90e",
            "targetType": "document",
            "sourceTitle": "2025年618活动方案.md",
            "snippet": "2. **限时折扣券**：每日10点/16点发放满减券（满300减50、满500减100），限量抢。",
            "projectName": "618大促上线"
          }
        ],
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 12
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "混源原文片段.txt",
              "2025年618活动方案.md",
              "618大促上线 · 历史参考 1（004）.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "completed"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 12s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 12 条证据\n读取 混源原文片段.txt、2025年618活动方案.md、618大促上线 · 历史参考 1（004）.md\n整理回答\n核对引用\n提炼结论",
        "answerParts": [
          {
            "text": "618大促上线项目记录中的满减券发放时间为每天10点和16点两个时段，各发一次。",
            "citationIds": [
              "04-04-ref-1",
              "04-04-ref-2"
            ],
            "role": "point"
          },
          {
            "text": "满减券共两档：满300减50、满500减100。",
            "citationIds": [
              "04-04-ref-2",
              "04-04-ref-1"
            ],
            "role": "point"
          }
        ],
        "summary": "618项目记录：满减券每天10点和16点各发一次，共两档：满300减50、满500减100。",
        "answerStatus": "answered"
      }
    ]
  },
  {
    "id": "demo-chat-05",
    "title": "5-旗舰店｜查指标表",
    "category": "general",
    "updatedAt": "演示 05",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-05-66debe50d3a0-question",
        "role": "user",
        "content": "旗舰店季度推广，10 月活动计划和完成数是多少？",
        "createdAt": "10:45",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-05-66debe50d3a0",
        "role": "assistant",
        "content": "2024年10月的月度硬性指标中，活动运营部分记录：活动策划数量目标为2个、当前完成1个，完成率50.0%，备注为“双十一系列活动筹备中”。\n\n同一考核表中，活动参与人数目标为500人、当前完成380人，完成率76.0%，备注为“后续活动优化参与流程”。",
        "createdAt": "10:45",
        "citations": [
          {
            "id": "05-66debe50d3a0-ref-1",
            "targetId": "demo-source-23c8ece61fe8",
            "targetType": "document",
            "sourceTitle": "2024年10月月度硬性指标.md",
            "snippet": "| 14 | 活动运营 | 活动策划数量 | 2个 | 1个 | 50.0% | 双十一系列活动筹备中 |",
            "projectName": "旗舰店季度推广"
          }
        ],
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 12
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "旗舰店季度推广 · 历史记录 2（033）.md",
              "旗舰店季度推广 · 历史记录 10（041）.md",
              "混源原文片段.txt",
              "旗舰店季度推广 · 历史记录 13（044）.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "unavailable"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 51s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 12 条证据\n读取 旗舰店季度推广 · 历史记录 2（033）.md、旗舰店季度推广 · 历史记录 10（041）.md、混源原文片段.txt、旗舰店季度推广 · 历史记录 13（044）.md\n整理回答\n提炼结论",
        "answerParts": [
          {
            "text": "2024年10月的月度硬性指标中，活动运营部分记录：活动策划数量目标为2个、当前完成1个，完成率50.0%，备注为“双十一系列活动筹备中”。",
            "citationIds": [
              "05-66debe50d3a0-ref-1"
            ],
            "role": "point"
          },
          {
            "text": "同一考核表中，活动参与人数目标为500人、当前完成380人，完成率76.0%，备注为“后续活动优化参与流程”。",
            "citationIds": [
              "05-66debe50d3a0-ref-1"
            ],
            "role": "point"
          }
        ],
        "summary": "2024年10月的月度硬性指标中，活动运营部分记录：活动策划数量目标为2个、当前完成1个，完成率50.0%，备注为“双十一系列活动筹备中”。",
        "answerStatus": "answered"
      },
      {
        "id": "demo-answer-05-c3b204fcae5c-question",
        "role": "user",
        "content": "参与人数呢？还差多少达标？",
        "createdAt": "10:43",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-05-c3b204fcae5c",
        "role": "assistant",
        "content": "2024年10月月度硬性指标表中，活动运营项的活动参与人数目标为 500 人，当前完成 380 人，完成率 76.0%，备注为后续活动优化参与流程。按此计算，还差 120 人达标。\n\n2026-06-02 聊天记录中，成员也同步了同样的口径：活动运营目标是 2 个、参与 500 人，现在 1 个、380 人，双十一系列还在筹备。",
        "createdAt": "10:43",
        "citations": [
          {
            "id": "05-c3b204fcae5c-ref-1",
            "targetId": "demo-source-23c8ece61fe8",
            "targetType": "document",
            "sourceTitle": "2024年10月月度硬性指标.md",
            "snippet": "| 15 | 活动运营 | 活动参与人数 | 500人 | 380人 | 76.0% | 后续活动优化参与流程 |",
            "projectName": "旗舰店季度推广"
          },
          {
            "id": "05-c3b204fcae5c-ref-2",
            "targetId": "demo-source-a21930b6d50f",
            "targetType": "group_message",
            "sourceTitle": "旗舰店季度推广 · 项目群.txt",
            "snippet": "[2026-06-02T16:17:00+08:00] campaign-flagship-member：活动运营目标是2个、参与500人，现在1个、380人，双十一系列还在筹备。",
            "projectName": "旗舰店季度推广"
          }
        ],
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "query_contextualization",
            "status": "completed"
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 12
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "旗舰店季度推广 · 历史记录 2（033）.md",
              "混源原文片段.txt",
              "旗舰店季度推广 · 历史记录 10（041）.md",
              "2024年10月月度硬性指标.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "completed"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 9s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n续接问题\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 12 条证据\n读取 旗舰店季度推广 · 历史记录 2（033）.md、混源原文片段.txt、旗舰店季度推广 · 历史记录 10（041）.md、2024年10月月度硬性指标.md\n整理回答\n核对引用\n提炼结论",
        "answerParts": [
          {
            "text": "2024年10月月度硬性指标表中，活动运营项的活动参与人数目标为 500 人，当前完成 380 人，完成率 76.0%，备注为后续活动优化参与流程。按此计算，还差 120 人达标。",
            "citationIds": [
              "05-c3b204fcae5c-ref-1"
            ],
            "role": "point"
          },
          {
            "text": "2026-06-02 聊天记录中，成员也同步了同样的口径：活动运营目标是 2 个、参与 500 人，现在 1 个、380 人，双十一系列还在筹备。",
            "citationIds": [
              "05-c3b204fcae5c-ref-2"
            ],
            "role": "point"
          }
        ],
        "summary": "活动参与人数当前380人，目标500人，还差120人达标。",
        "answerStatus": "answered"
      }
    ]
  },
  {
    "id": "demo-chat-06",
    "title": "6-研发｜查接口状态码",
    "category": "general",
    "updatedAt": "演示 06",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-06-06-question",
        "role": "user",
        "content": "实体服务接口重构，新增和删除分别返回什么状态码？",
        "createdAt": "19:07",
        "dateGroupLabel": "2026-12-04"
      },
      {
        "id": "demo-answer-06-06",
        "role": "assistant",
        "content": "在「实体服务接口重构」项目的集成测试记录中，新增实体（POST /api/v1/entities）的请求预期返回 201 Created 状态码（isCreated()）。\n\n删除实体（DELETE /api/v1/entities/1）的请求预期返回 204 No Content 状态码（isNoContent()）。",
        "createdAt": "19:07",
        "citations": [
          {
            "id": "06-06-ref-1",
            "targetId": "demo-source-39ccf543f436",
            "targetType": "document",
            "sourceTitle": "IntegrationTest_1.java.md",
            "snippet": ".andExpect(status().isCreated())",
            "projectName": "实体服务接口重构"
          },
          {
            "id": "06-06-ref-2",
            "targetId": "demo-source-39ccf543f436",
            "targetType": "document",
            "sourceTitle": "IntegrationTest_1.java.md",
            "snippet": ".andExpect(status().isNoContent());",
            "projectName": "实体服务接口重构"
          }
        ],
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 7
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "IntegrationTest_1.java.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "completed"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 19s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 7 条证据\n读取 IntegrationTest_1.java.md\n整理回答\n核对引用\n提炼结论",
        "answerParts": [
          {
            "text": "在「实体服务接口重构」项目的集成测试记录中，新增实体（POST /api/v1/entities）的请求预期返回 201 Created 状态码（isCreated()）。",
            "citationIds": [
              "06-06-ref-1"
            ],
            "role": "point"
          },
          {
            "text": "删除实体（DELETE /api/v1/entities/1）的请求预期返回 204 No Content 状态码（isNoContent()）。",
            "citationIds": [
              "06-06-ref-2"
            ],
            "role": "point"
          }
        ],
        "summary": "集成测试预期：新增实体POST返回201，删除实体DELETE返回204。",
        "answerStatus": "answered"
      }
    ]
  },
  {
    "id": "demo-chat-07",
    "title": "7-项目不明确｜澄清后继续",
    "category": "general",
    "updatedAt": "演示 07",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-07-07a-question",
        "role": "user",
        "content": "这个项目的预算是多少？",
        "createdAt": "10:24",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-07-07a",
        "role": "assistant",
        "content": "目前还没有确定您要查询的是哪个项目，因此无法给出预算。请确认您想查询的项目名称。",
        "createdAt": "10:24",
        "citations": [],
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 0,
            "needs_clarification": true
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "skipped"
          }
        ],
        "workedDuration": "Worked for 8s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n定位项目 · 0 个项目范围\n整理回答",
        "answerStatus": "needs_clarification"
      },
      {
        "id": "demo-answer-07-07b-question",
        "role": "user",
        "content": "618 大促上线",
        "createdAt": "10:24",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-07-07b",
        "role": "assistant",
        "content": "《2025年618活动方案》为“618用户回馈活动策划案（简版）”列出的预算总额为10,000元，其中奖品成本5,000元、广告投放3,000元、设计制作1,000元、应急备用1,000元。另一份历史记录提到618产品发布策划的资源已明确（设计、文案、技术直播），但档案中未提及预算金额、审批流程或费用分摊。此外，变更前会议记录显示市场部提议为618专项增加预算投放，但具体预算金额和分配方案尚未确认。",
        "createdAt": "10:24",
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
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "query_contextualization",
            "status": "completed"
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 12
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "618大促上线 · 历史记录 10（019）.md",
              "618大促上线 · 变更前会议记录（025）.md",
              "2025年618活动方案.md",
              "618大促上线 · 历史记录 2（011）.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "completed"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 7s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n续接问题\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 12 条证据\n读取 618大促上线 · 历史记录 10（019）.md、618大促上线 · 变更前会议记录（025）.md、2025年618活动方案.md、618大促上线 · 历史记录 2（011）.md\n整理回答\n核对引用\n提炼结论",
        "answerParts": [
          {
            "text": "《2025年618活动方案》为“618用户回馈活动策划案（简版）”列出的预算总额为10,000元，其中奖品成本5,000元、广告投放3,000元、设计制作1,000元、应急备用1,000元。另一份历史记录提到618产品发布策划的资源已明确（设计、文案、技术直播），但档案中未提及预算金额、审批流程或费用分摊。此外，变更前会议记录显示市场部提议为618专项增加预算投放，但具体预算金额和分配方案尚未确认。",
            "citationIds": [
              "07-07b-ref-1",
              "07-07b-ref-2",
              "07-07b-ref-3"
            ],
            "role": "point"
          }
        ],
        "summary": "档案列出618策划案预算共1万元，另一记录预算及会议所提增额均未确认。",
        "answerStatus": "answered"
      }
    ]
  },
  {
    "id": "demo-chat-08",
    "title": "8-资料不足｜查实际 ROI",
    "category": "general",
    "updatedAt": "演示 08",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-08-07a-question",
        "role": "user",
        "content": "这个项目的预算是多少？",
        "createdAt": "10:24",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-08-07a",
        "role": "assistant",
        "content": "目前还没有确定您要查询的是哪个项目，因此无法给出预算。请确认您想查询的项目名称。",
        "createdAt": "10:24",
        "citations": [],
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 0,
            "needs_clarification": true
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "skipped"
          }
        ],
        "workedDuration": "Worked for 8s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n定位项目 · 0 个项目范围\n整理回答",
        "answerStatus": "needs_clarification"
      },
      {
        "id": "demo-answer-08-07b-question",
        "role": "user",
        "content": "618 大促上线",
        "createdAt": "10:24",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-08-07b",
        "role": "assistant",
        "content": "《2025年618活动方案》为“618用户回馈活动策划案（简版）”列出的预算总额为10,000元，其中奖品成本5,000元、广告投放3,000元、设计制作1,000元、应急备用1,000元。另一份历史记录提到618产品发布策划的资源已明确（设计、文案、技术直播），但档案中未提及预算金额、审批流程或费用分摊。此外，变更前会议记录显示市场部提议为618专项增加预算投放，但具体预算金额和分配方案尚未确认。",
        "createdAt": "10:24",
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
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "query_contextualization",
            "status": "completed"
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 12
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "618大促上线 · 历史记录 10（019）.md",
              "618大促上线 · 变更前会议记录（025）.md",
              "2025年618活动方案.md",
              "618大促上线 · 历史记录 2（011）.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "completed"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 7s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n续接问题\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 12 条证据\n读取 618大促上线 · 历史记录 10（019）.md、618大促上线 · 变更前会议记录（025）.md、2025年618活动方案.md、618大促上线 · 历史记录 2（011）.md\n整理回答\n核对引用\n提炼结论",
        "answerParts": [
          {
            "text": "《2025年618活动方案》为“618用户回馈活动策划案（简版）”列出的预算总额为10,000元，其中奖品成本5,000元、广告投放3,000元、设计制作1,000元、应急备用1,000元。另一份历史记录提到618产品发布策划的资源已明确（设计、文案、技术直播），但档案中未提及预算金额、审批流程或费用分摊。此外，变更前会议记录显示市场部提议为618专项增加预算投放，但具体预算金额和分配方案尚未确认。",
            "citationIds": [
              "08-07b-ref-1",
              "08-07b-ref-2",
              "08-07b-ref-3"
            ],
            "role": "point"
          }
        ],
        "summary": "档案列出618策划案预算共1万元，另一记录预算及会议所提增额均未确认。",
        "answerStatus": "answered"
      },
      {
        "id": "demo-answer-08-08c-question",
        "role": "user",
        "content": "这些是计划预算。记录里有各渠道实际花了多少钱、实际 ROI 是多少吗？",
        "createdAt": "10:26",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-08-08c",
        "role": "assistant",
        "content": "记录中没有各渠道的实际花费金额和实际ROI数据。《2025年618活动方案》只列出了预算分配（奖品成本5000元、广告投放3000元、设计制作1000元、应急备用1000元，总计10000元），这属于计划预算，不是实际支出。\n\n记录中也没有按渠道拆分实际费用的信息。方案只列出了推广渠道（站内、站外、社群）以及活动目标（DAU增长20%、新增付费用户100人、参与率30%），但没有对应的实际花费或ROI数据。\n\n变更前会议记录里，市场部提议为618专项增加预算投放，但具体预算金额和分配方案尚未确认，也没有任何实际执行数据。",
        "createdAt": "10:26",
        "citations": [
          {
            "id": "08-08c-ref-1",
            "targetId": "demo-source-aaef7f8ca90e",
            "targetType": "document",
            "sourceTitle": "2025年618活动方案.md",
            "snippet": "| 应急备用     | 1000   | 不可预见费用                 |",
            "projectName": "618大促上线"
          },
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
          },
          {
            "id": "08-08c-ref-4",
            "targetId": "demo-source-6cf22d3f5098",
            "targetType": "document",
            "sourceTitle": "618大促上线 · 变更前会议记录（025）.md",
            "snippet": "基于上述基线，市场部提议在618专项中增加预算投放以提升市场份额，具体预算金额和分配方案尚未确认，后续将结合KPI考核口径一并讨论。",
            "projectName": "618大促上线"
          }
        ],
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "query_contextualization",
            "status": "completed"
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 12
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "618大促上线 · 历史记录 10（019）.md",
              "618大促上线 · 历史记录 7（016）.md",
              "618大促上线 · 历史记录 2（011）.md",
              "2025年618活动方案.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "supplemental_retrieval",
            "status": "completed",
            "evidence_count": 15
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "618大促上线 · 历史记录 10（019）.md",
              "618大促上线 · 历史记录 7（016）.md",
              "618大促上线 · 历史记录 2（011）.md",
              "2025年618活动方案.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "completed"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 22s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n续接问题\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 12 条证据\n读取 618大促上线 · 历史记录 10（019）.md、618大促上线 · 历史记录 7（016）.md、618大促上线 · 历史记录 2（011）.md、2025年618活动方案.md\n整理回答\n补充检索 · 15 条证据\n读取 618大促上线 · 历史记录 10（019）.md、618大促上线 · 历史记录 7（016）.md、618大促上线 · 历史记录 2（011）.md、2025年618活动方案.md\n整理回答\n核对引用\n提炼结论",
        "answerParts": [
          {
            "text": "记录中没有各渠道的实际花费金额和实际ROI数据。《2025年618活动方案》只列出了预算分配（奖品成本5000元、广告投放3000元、设计制作1000元、应急备用1000元，总计10000元），这属于计划预算，不是实际支出。",
            "citationIds": [
              "08-08c-ref-1"
            ],
            "role": "point"
          },
          {
            "text": "记录中也没有按渠道拆分实际费用的信息。方案只列出了推广渠道（站内、站外、社群）以及活动目标（DAU增长20%、新增付费用户100人、参与率30%），但没有对应的实际花费或ROI数据。",
            "citationIds": [
              "08-08c-ref-2",
              "08-08c-ref-3"
            ],
            "role": "point"
          },
          {
            "text": "变更前会议记录里，市场部提议为618专项增加预算投放，但具体预算金额和分配方案尚未确认，也没有任何实际执行数据。",
            "citationIds": [
              "08-08c-ref-4"
            ],
            "role": "point"
          }
        ],
        "answerStatus": "insufficient_evidence",
        "summary": "记录中没有各渠道实际花费和实际ROI，只有计划预算，实际数据缺失。"
      }
    ]
  },
  {
    "id": "demo-chat-09",
    "title": "9-飞书会后｜上线演练排期",
    "category": "general",
    "updatedAt": "演示 09",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-09-09b-question",
        "role": "user",
        "content": "618 大促上线的会后记录转述演练改到几点？本次会议有没有重新拍板？",
        "createdAt": "10:25",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-09-09b",
        "role": "assistant",
        "content": "可见记录中，林思涵在“那场测试周会”上确认：618上线演练改到周四下午3点。这是记录中转述的会议确认，并非本次会议自身的内容。\n\n本次会议是否重新拍板，现有记录没有支持。会议纪要类记录（变更前会议记录025）讨论的是市场部增预算提议和KPI权重从10%提高到20%的建议，明确“目前只是建议，还没有定论，需要等Owner审核”，与演练时间无关；因此可查到的记录只能证明“那场测试周会”确认了周四下午3点，不能证明本次会议重新拍板。",
        "createdAt": "10:25",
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
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 12
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "混源原文片段.txt",
              "618大促上线 · 变更前会议记录（025）.md",
              "618大促上线 · 历史记录 7（016）.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "supplemental_retrieval",
            "status": "completed",
            "evidence_count": 14
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "混源原文片段.txt",
              "618大促上线 · 变更前会议记录（025）.md",
              "618大促上线 · 历史记录 7（016）.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "completed"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 34s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 12 条证据\n读取 混源原文片段.txt、618大促上线 · 变更前会议记录（025）.md、618大促上线 · 历史记录 7（016）.md\n整理回答\n补充检索 · 14 条证据\n读取 混源原文片段.txt、618大促上线 · 变更前会议记录（025）.md、618大促上线 · 历史记录 7（016）.md\n整理回答\n核对引用\n提炼结论",
        "answerParts": [
          {
            "text": "可见记录中，林思涵在“那场测试周会”上确认：618上线演练改到周四下午3点。这是记录中转述的会议确认，并非本次会议自身的内容。",
            "citationIds": [
              "09-09b-ref-1"
            ],
            "role": "point"
          },
          {
            "text": "本次会议是否重新拍板，现有记录没有支持。会议纪要类记录（变更前会议记录025）讨论的是市场部增预算提议和KPI权重从10%提高到20%的建议，明确“目前只是建议，还没有定论，需要等Owner审核”，与演练时间无关；因此可查到的记录只能证明“那场测试周会”确认了周四下午3点，不能证明本次会议重新拍板。",
            "citationIds": [
              "09-09b-ref-2",
              "09-09b-ref-1"
            ],
            "role": "point"
          }
        ],
        "summary": "618上线演练改到周四下午3点，但记录未证明本次会议重新拍板。",
        "answerStatus": "answered"
      }
    ]
  },
  {
    "id": "demo-chat-10",
    "title": "发布前｜618 KPI",
    "category": "general",
    "updatedAt": "演示 10",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-10-10-question",
        "role": "user",
        "content": "618 大促上线的 KPI 定了吗？",
        "createdAt": "10:24",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-10-10",
        "role": "assistant",
        "content": "变更前会议记录显示，618 专项的 KPI 考核口径尚未定下来：运营部提出的把“预算执行率”指标权重从 10% 提高到 20% 目前只是建议，还需要等 Owner 审核后才算正式口径。同一次会议还提到，市场部增加的预算投放，其具体预算金额和分配方案尚未确认，后续将结合 KPI 考核口径一并讨论。因此，KPI 目前没有最终确定。",
        "createdAt": "10:24",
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
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 12
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "618大促上线 · 变更前会议记录（025）.md",
              "618大促上线 · 历史记录 10（019）.md",
              "618大促上线 · 历史参考 1（004）.md",
              "618大促上线 · 历史记录 7（016）.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "completed"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 11s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 12 条证据\n读取 618大促上线 · 变更前会议记录（025）.md、618大促上线 · 历史记录 10（019）.md、618大促上线 · 历史参考 1（004）.md、618大促上线 · 历史记录 7（016）.md\n整理回答\n核对引用\n提炼结论",
        "answerParts": [
          {
            "text": "变更前会议记录显示，618 专项的 KPI 考核口径尚未定下来：运营部提出的把“预算执行率”指标权重从 10% 提高到 20% 目前只是建议，还需要等 Owner 审核后才算正式口径。同一次会议还提到，市场部增加的预算投放，其具体预算金额和分配方案尚未确认，后续将结合 KPI 考核口径一并讨论。因此，KPI 目前没有最终确定。",
            "citationIds": [
              "10-10-ref-1"
            ],
            "role": "point"
          }
        ],
        "summary": "618专项KPI考核口径尚未确定，权重调整仅是建议，需Owner审核后才正式。",
        "answerStatus": "answered"
      }
    ]
  },
  {
    "id": "demo-chat-11",
    "title": "发布后｜618 KPI（彩排）",
    "category": "general",
    "updatedAt": "演示 11",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-11-11-question",
        "role": "user",
        "content": "618 大促上线的 KPI 定了吗？",
        "createdAt": "10:26",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-11-11",
        "role": "assistant",
        "content": "会议记录中，运营部提出是否将 618 专项 KPI 考核中预算执行率指标权重从 10% 提高到 20%，但明确表示“目前只是建议，还没有定论，需要等Owner审核后再算正式口径”。\n\n另有运营负责人已确认 618 的 KPI 从 10% 调整为 20% 的记录，该记录为经核实的 Owner 决定（2026-12-06）。",
        "createdAt": "10:26",
        "citations": [
          {
            "id": "11-11-ref-1",
            "targetId": "demo-source-6cf22d3f5098",
            "targetType": "document",
            "sourceTitle": "618大促上线 · 变更前会议记录（025）.md",
            "snippet": "运营部提出，618专项KPI考核中预算执行率指标的权重是否从10%提高到20%，目前只是建议，还没有定论，需要等Owner审核后再算正式口径。",
            "projectName": "618大促上线"
          },
          {
            "id": "11-11-ref-2",
            "targetId": "demo-source-5e42e6a287a6",
            "targetType": "group_message",
            "sourceTitle": "618大促上线 · KPI 确认群消息",
            "snippet": "运营负责人已确认，618 的 KPI 从 10% 调整为 20%。",
            "projectName": "618大促上线"
          }
        ],
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 21
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 12
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "618大促上线 · 变更前会议记录（025）.md",
              "618大促上线 · 历史记录 10（019）.md",
              "混源原文片段.txt",
              "618大促上线 · 历史参考 1（004）.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "completed"
          },
          {
            "stage": "summarizing",
            "status": "unavailable"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 19s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 21 个项目范围\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 12 条证据\n读取 618大促上线 · 变更前会议记录（025）.md、618大促上线 · 历史记录 10（019）.md、混源原文片段.txt、618大促上线 · 历史参考 1（004）.md\n整理回答\n核对引用\n提炼结论",
        "answerParts": [
          {
            "text": "会议记录中，运营部提出是否将 618 专项 KPI 考核中预算执行率指标权重从 10% 提高到 20%，但明确表示“目前只是建议，还没有定论，需要等Owner审核后再算正式口径”。",
            "citationIds": [
              "11-11-ref-1"
            ],
            "role": "point"
          },
          {
            "text": "另有运营负责人已确认 618 的 KPI 从 10% 调整为 20% 的记录，该记录为经核实的 Owner 决定（2026-12-06）。",
            "citationIds": [
              "11-11-ref-2"
            ],
            "role": "point"
          }
        ],
        "answerStatus": "answered",
        "summary": "运营部建议将618 KPI 预算执行率权重从10%提至20%，尚未定论；另有记录称Owner已确认调整。"
      }
    ]
  },
  {
    "id": "demo-chat-12",
    "title": "飞书群内｜再问 618 KPI（彩排）",
    "category": "general",
    "updatedAt": "演示 12",
    "ownerUserId": "user-newhire",
    "messages": [
      {
        "id": "demo-answer-12-12-question",
        "role": "user",
        "content": "618 大促上线的 KPI 定了吗？",
        "createdAt": "10:26",
        "dateGroupLabel": "2026-12-06"
      },
      {
        "id": "demo-answer-12-12",
        "role": "assistant",
        "content": "会议记录显示，运营部提出将618专项KPI中预算执行率指标权重从10%提高到20%，但该提议尚未定论，需等Owner审核后才算正式口径；市场部的预算投放金额与分配也尚未确认。\n\n另有聊天记录称“运营负责人已确认，618 的KPI从10%调整为20%”，该记录被标记为Owner已核验的决策，但未说明生效日期或发布状态。\n\n两份记录存在差异：会议记录称该权重调整仅是建议、尚无定论，聊天记录则称已确认调整；可见记录中未见正式发布的考核口径或生效日期。\n\n方案中列出的活动目标为DAU增长20%、新增付费用户100人、活动参与率达到30%，属于活动目标，并非上述预算执行率KPI权重。",
        "createdAt": "10:26",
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
          },
          {
            "id": "12-12-ref-3",
            "targetId": "demo-source-aaef7f8ca90e",
            "targetType": "document",
            "sourceTitle": "2025年618活动方案.md",
            "snippet": "- 增强用户粘性：活动参与率（点击活动页面的用户占比）达到30%",
            "projectName": "618大促上线"
          }
        ],
        "progress": [
          {
            "stage": "request_classification",
            "status": "completed",
            "request_type": "work"
          },
          {
            "stage": "authorization_scope",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "context_selection",
            "status": "completed",
            "project_count": 1
          },
          {
            "stage": "intent_recognition",
            "status": "completed"
          },
          {
            "stage": "evidence_retrieval",
            "status": "completed",
            "evidence_count": 12
          },
          {
            "stage": "reading_sources",
            "status": "completed",
            "source_names": [
              "618大促上线 · 变更前会议记录（025）.md",
              "618大促上线 · 历史记录 10（019）.md",
              "混源原文片段.txt",
              "618大促上线 · 历史参考 1（004）.md"
            ]
          },
          {
            "stage": "answer_generation",
            "status": "completed"
          },
          {
            "stage": "citation_verification",
            "status": "completed"
          },
          {
            "stage": "summarizing",
            "status": "completed"
          }
        ],
        "workedDuration": "Worked for 8s",
        "thoughtSummary": "已确认是工作问题\n确认权限 · 1 个项目范围\n定位项目 · 1 个项目范围\n理解问题\n检索资料 · 12 条证据\n读取 618大促上线 · 变更前会议记录（025）.md、618大促上线 · 历史记录 10（019）.md、混源原文片段.txt、618大促上线 · 历史参考 1（004）.md\n整理回答\n核对引用\n提炼结论",
        "answerParts": [
          {
            "text": "会议记录显示，运营部提出将618专项KPI中预算执行率指标权重从10%提高到20%，但该提议尚未定论，需等Owner审核后才算正式口径；市场部的预算投放金额与分配也尚未确认。",
            "citationIds": [
              "12-12-ref-1"
            ],
            "role": "point"
          },
          {
            "text": "另有聊天记录称“运营负责人已确认，618 的KPI从10%调整为20%”，该记录被标记为Owner已核验的决策，但未说明生效日期或发布状态。",
            "citationIds": [
              "12-12-ref-2"
            ],
            "role": "point"
          },
          {
            "text": "两份记录存在差异：会议记录称该权重调整仅是建议、尚无定论，聊天记录则称已确认调整；可见记录中未见正式发布的考核口径或生效日期。",
            "citationIds": [
              "12-12-ref-1",
              "12-12-ref-2"
            ],
            "role": "point"
          },
          {
            "text": "方案中列出的活动目标为DAU增长20%、新增付费用户100人、活动参与率达到30%，属于活动目标，并非上述预算执行率KPI权重。",
            "citationIds": [
              "12-12-ref-3"
            ],
            "role": "point"
          }
        ],
        "answerStatus": "answered",
        "summary": "618预算执行率KPI权重是否从10%提至20%尚无定论，会议称待Owner审核，聊天称已确认但无生效日期。"
      }
    ]
  }
];
