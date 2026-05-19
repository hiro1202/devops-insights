# DevOps Insights

## 指標の役割

- 組織を遅くしている原因の発見に役立つ
- 取り組みの影響がプラスかマイナスかの判断に役立つ
- 指標を改善するとビジネス成果に結びつく

## 指標カテゴリ

### スループット(Throughput)

ソフトウェアデリバリーの速度を測る。DORA Metrics の 3 指標に、開発フローのボトルネック特定に有効な PR サイクルタイムを加える。

- デプロイ頻度(Deployment Frequency)
- 変更のリードタイム(Change Lead Time)
- デプロイ復旧時間(Failed Deployment Recovery Time)
- PR サイクルタイム(PR Cycle Time) — PR が開かれてからマージされるまでの時間

### 安定性(Stability)

DORA Metrics の安定性 2 指標。リリースの品質を測る。

- 変更失敗率(Change Fail Rate)
- デプロイ手戻り率(Deployment Rework Rate)

### 信頼性(Reliability / SRE)

サービスとしての信頼性。DORA Metrics の改善が組織の成果に結びつくための土台となる。信頼性が低いと、デリバリーを改善しても成果が出ない、あるいはマイナスに作用することがある。

- 可用性(Availability)
- エラー率(Error Rate)
- インシデント件数(Incident Count)
- レイテンシ(Latency) — p50 / p90 / p99 のパーセンタイルで表示する
- エラーバジェット残高(Error Budget Remaining)
- 正確性(Accuracy)

### 顧客価値(Outcomes)

プロダクトとビジネスの成果。ソフトウェアデリバリーが事業に与える影響を捉える。

- ARR(年間経常収益) / MRR(月間経常収益)
- LTV(顧客生涯価値)
- CAC(顧客獲得コスト)
- GMV(流通取引総額)
- NPS(顧客推奨度)
- CSAT(顧客満足度)
- リテンション率
- 解約率(Churn Rate)
- DAU(日次アクティブユーザー数) / MAU(月次アクティブユーザー数)
- コンバージョン率

### ビジネス成果(Impact)

事業の収益性・効率性。エンジニアリングのインプットがどれだけ事業価値に変換されているかを捉える。

- 売上高
- 営業利益
- AWS コスト
- AI コスト
- ツール利用コスト（SaaS/ライセンス等）
- 1 人あたりの売上総利益
- コード 1 行あたりの売上高

### 開発者体験(DevEx, Developer Experience)

開発者が日々の業務にどう関わり、どう解釈し、どんな意味を見出すかを、3 つの中核要素で捉える。

- フィードバックループ(Feedback Loops) — コンパイル・テスト・コードレビュー・デプロイがどれだけ素早く回るか
- 認知負荷(Cognitive Load) — 不必要な複雑さがどれだけ開発者の精神的努力を消費しているか
- フロー状態(Flow State) — 中断されずに集中して作業できる時間をどれだけ確保できているか
