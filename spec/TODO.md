# Spec 待辦清單

維護未實作或未驗收的工作。已部署狀態見 [CURRENT_STATE](CURRENT_STATE.md)。

- [x] **P0｜Project L1／L2 新鮮度與真實狀態**：前端與 API 阻止過期 L1／建圖中的新 L2，保留歷史閱讀；區分尚無文件圖、尚未建 L1、L1 過期。關聯設定按值比較。隔離驗測見 [修復紀錄](../design/unified-wiki-fixes-20261204/README.md)。
- [x] **P1｜既有 PDF 預覽的部分失敗恢復**：好檔保留，逐檔重試／替換，先匯入好檔後仍可恢復失敗檔。這是既有 `/documents` 的修復，尚未完成統一來源入口。
- [ ] **P0｜統一 LLM Wiki 入口與來源**：第三顆 Wiki 保持單一介面，來源可選新聞和 Project／文件，支援逐檔排除及舊連結還原。見 [修改計畫與 BDD](references/unified-wiki-source-plan.md) §3 B。
- [ ] **P1｜簡化文件上傳與批次錯誤恢復**：區分目前裝置上傳／AGX 資料夾，把已修復的逐檔預覽／重試接到同一來源區，將進階設定收合；完成統一介面的 13 條回歸測項。見 [修改計畫與 BDD](references/unified-wiki-source-plan.md) §3 C、§4。
