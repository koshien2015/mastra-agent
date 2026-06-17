import { Memory } from '@mastra/memory';
import { LibSQLStore, LibSQLVector } from '@mastra/libsql';
import { fastembed } from '@mastra/fastembed';

const DB_URL = process.env.MASTRA_DB_URL ?? 'file:./mastra.db';

export const sharedMemory = new Memory({
  storage: new LibSQLStore({
    id: 'mastra-storage',
    url: DB_URL,
  }),
  vector: new LibSQLVector({
    id: 'mastra-vector',
    url: DB_URL,
  }),
  embedder: fastembed,
  options: {
    lastMessages: 30,
    semanticRecall: {
      topK: 5,
      messageRange: 2,
    },
    workingMemory: {
      enabled: true,
      scope: 'resource',
      template: `# ユーザープロフィール

## 基本情報
- 名前:
- 役割:
- タイムゾーン:

## 進行中プロジェクト
- [プロジェクト名]: [状況]

## 技術スタック
- [技術名]

## 最近の関心事・学習中
- [内容]

## 好みと癖
- コミュニケーションスタイル:
- 優先すること:

## 現在の課題
- [課題]

## セッション状態
- 最後に話したこと:
- 未解決の質問:
`,
    },
  },
});
