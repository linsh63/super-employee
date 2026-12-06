import assert from 'node:assert/strict';
import {
  DEMO_TEAM, DEMO_USERS, DEMO_SPACE_ITEMS, DEMO_SESSIONS,
} from '../src/services/mock/seed/demoSnapshot.ts';
import { DEMO_REPLAYS } from '../src/services/mock/seed/demoReplays.ts';
import { DEMO_CALENDAR_MEETINGS } from '../src/services/mock/seed/sourceOptions.ts';

const normalize = (text) => text.replace(/[\s*`_~|#>]/g, '').toLowerCase();
assert.equal(DEMO_TEAM.projects.length, 20);
assert.equal(DEMO_TEAM.members.length, 43);
assert.equal(DEMO_SESSIONS.length, 12);
assert.equal(new Set(DEMO_SPACE_ITEMS.map((item) => item.id)).size, DEMO_SPACE_ITEMS.length);
const sources = new Map(DEMO_SPACE_ITEMS.map((item) => [item.id, item]));
const primaryGroupIds = DEMO_TEAM.projects.flatMap((project) => project.boundGroupIds);
assert.equal(primaryGroupIds.length, 20);
assert.equal(new Set(primaryGroupIds).size, 20);
assert.equal(DEMO_CALENDAR_MEETINGS.length, 40);
assert.equal(new Set(DEMO_CALENDAR_MEETINGS.map((meeting) => meeting.meetingNumber)).size, 40);
for (const project of DEMO_TEAM.projects) {
  const group = DEMO_TEAM.externalGroups.find((entry) => project.boundGroupIds.includes(entry.id));
  assert.equal(group.platform, 'feishu');
  assert.equal(group.groupName, project.name + ' · 项目群');
  assert.equal(group.isMultiProject, false);
  assert.equal(DEMO_CALENDAR_MEETINGS.filter((meeting) => meeting.projectId === project.id).length, 2);
  for (const source of project.dataSources ?? []) {
    if (source.kind === 'group_chat') {
      assert(DEMO_TEAM.externalGroups.some((entry) => entry.id === source.externalRefId));
    }
    if (source.provider === 'feishu_meeting') {
      assert(DEMO_CALENDAR_MEETINGS.some((meeting) => meeting.meetingNumber === source.externalRefId));
    }
  }
}
const hire = DEMO_USERS.find((user) => user.name === '许知夏');
for (const groupId of primaryGroupIds) {
  assert(DEMO_TEAM.externalGroups.some((group) =>
    group.id === groupId && group.memberUserIds.includes(hire.id)));
}
let answers = 0;
let references = 0;
for (const session of DEMO_SESSIONS) {
  assert.equal(session.messages.length % 2, 0);
  for (let index = 0; index < session.messages.length; index += 2) {
    const question = session.messages[index];
    const answer = session.messages[index + 1];
    assert.equal(question.role, 'user');
    assert.equal(answer.role, 'assistant');
    assert(answer.progress?.length, session.title);
    if (answer.answerParts) {
      assert.equal(answer.answerParts.map((part) => part.text).join('\n\n'), answer.content);
    }
    const ids = new Set((answer.citations ?? []).map((citation) => citation.id));
    for (const part of answer.answerParts ?? []) {
      assert(part.citationIds.every((id) => ids.has(id)));
    }
    for (const citation of answer.citations ?? []) {
      const document = sources.get(citation.targetId);
      assert(document, citation.sourceTitle);
      assert.equal(document.title, citation.sourceTitle);
      assert(normalize(document.content).includes(normalize(citation.snippet)), citation.sourceTitle);
      references++;
    }
    const replay = DEMO_REPLAYS[answer.id];
    for (let frame = 0; frame < (replay?.frames.length ?? 0); frame++) {
      const current = replay.frames[frame];
      assert(current.ms >= 0 && current.ms <= replay.elapsedMs);
      if (frame) assert(current.ms >= replay.frames[frame - 1].ms);
      if (current.update.type === 'part') {
        assert(current.update.citationIds.every((id) => ids.has(id)));
        assert(current.update.citations.every((citation) => sources.has(citation.targetId)));
      }
    }
    if (!ids.size) {
      assert.equal(answer.summary, undefined);
      assert.equal(answer.answerParts, undefined);
    }
    answers++;
  }
}
const before = DEMO_SESSIONS.find((session) => session.id === 'demo-chat-03').messages[1];
assert.equal(before.citations.length, 0);
const after = DEMO_SESSIONS.find((session) => session.id === 'demo-chat-11').messages[1];
assert(after.citations.some((citation) =>
  sources.get(citation.targetId).content.includes('运营负责人已确认，618 的 KPI 从 10% 调整为 20%。')));
const badRecords = JSON.stringify([DEMO_TEAM, DEMO_USERS, DEMO_SPACE_ITEMS, DEMO_SESSIONS, DEMO_REPLAYS]);
assert(!/\b(?:cli_|oc_|ou_|sk-)[a-zA-Z0-9_-]{12,}/.test(badRecords));
console.log(`Verified ${DEMO_SESSIONS.length} sessions, ${answers} answers, ${references} citations, ${sources.size} complete sources and ${Object.keys(DEMO_REPLAYS).length} timed replays.`);
