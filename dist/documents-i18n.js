/* Translate controls and progress, never imported source text. */
(() => {
  if(new URLSearchParams(location.search).has('embedded'))document.body.classList.add('documents-embedded');
  AtlasI18n.extend({
    '文件只保存到文件集合。請到 LLM Wiki 選擇是否加入 L1；與新聞一起研究時建立獨立混合 Wiki。':'Documents stay in their collection. Choose whether to include them in L1 in LLM Wiki; combining news and documents opens a separate mixed Wiki.',
    '公司標記只描述段落。是否納入 L1 統一在 LLM Wiki 選擇。':'Company tags only describe passages. Choose L1 inputs in LLM Wiki.',
    'AI 語意服務未連線，請啟動或更新本機 Chat bridge。原文預覽仍可使用。':'AI semantic service is unavailable. Start or update the local Chat bridge. Source preview remains available.',
    'AI 暫時無法使用':'AI unavailable',
    '收起預覽':'Close preview',
    '納入既有股票 L1（選填）':'Include in existing stock L1 (optional)',
    '預設只保存到文件集合。一起研究請到 Wiki 選擇「股票＋文件」建立獨立混合 Wiki。只有在此填寫股票或按來源綁定，才會納入既有股票 L1；公司標記不會自動綁定。':'Imports stay in the document collection by default. In Wiki, choose a stock and documents for a separate mixed Wiki. Only an explicit stock entry or source binding includes this source in existing stock L1; company tags do not bind it.',
    '沒有發布日期就保留「日期未知」。匯入時間不代表發布日期；圖上的連線與距離也不代表時間先後。':'Missing publication dates stay unknown. Import time is not publication time; graph edges and distances do not imply chronology.',
    '公司標記（完整代號，逗號分隔）':'Company tags (full symbols, comma separated)',
    '公司標記只描述段落，不會自動綁定股票。空白標記排除股票 L1；明確選擇整個文件集合的 Wiki 仍會讀取。':'Company tags describe passages without binding stocks. An empty list excludes stock L1; a Wiki explicitly selecting the collection still reads it.',
    '文件知識庫':'Document library','匯入研究文件':'Import research documents','知識庫 ID':'Collection ID','來源 ID':'Source ID',
    '納入股票 L1（選填）':'Include in stock L1 (optional)',
    '留白可單獨保存文件。指定股票後，這個來源的原文會列入該股票的全局增量更新。':'Leave blank for an independent document collection. An optional stock binding includes this source in that stock’s incremental updates.',
    'PDF 或 JSONL':'PDF or JSONL','上傳並用 AI 整理':'Upload and organize with AI','只預覽':'Preview only',
    '繼續拆分草稿':'Open saved draft','背景文件工作':'Background document jobs','來源':'Sources','重新讀取 DB':'Reload databases',
    '顯示層級':'Visible layers','全部節點':'All nodes','文件與章節':'Documents and chapters','顯示粒度':'Detail level','語意段落':'Semantic passages',
    '公司／議題／文字':'Company / topic / text','返回全部文件':'All documents','文件目錄':'Document outline','節點詳情':'Node details',
    '點選目錄或圖上的節點。':'Select a node in the outline or graph.','文件圖譜布局':'Document graph layout',
    '連線表示章節隸屬或內容關係；遠近由布局決定，並非相似度或時間。':'Edges show section membership or content relationships. Distance follows the layout, not similarity or time.',
    '文件拆分預覽':'Review document sections','收起並繼續背景工作':'Minimize; keep processing','AI 模型':'AI model','載入模型…':'Loading models…',
    'AI 整理全部章節':'Organize all sections with AI','停止':'Stop','復原修改':'Undo','文件／章節':'Document / section',
    '文件發布日期':'Document publication date','報告期間':'Reporting period','例如 Q3 2026':'e.g. Q3 2026',
    '選擇含有原文段落的章節。':'Choose a section containing original passages.','段落標題':'Passage title','議題（逗號分隔）':'Topics (comma separated)',
    '納入股票 L1（完整代號，逗號分隔）':'Stock L1 tags (full symbols, comma separated)',
    '儲存空白公司標記可將此段落排除於股票 L1。':'An empty stock tag list excludes this passage from implicit stock bindings. Explicit collection Wikis still include it.',
    '儲存標題與標記':'Save title and tags','開啟原 PDF 頁面 ↗':'Open original PDF page ↗',
    '原文（點選文字位置後可拆分）':'Original text (place the caret to split)','在游標處拆分':'Split at caret','與下一段合併':'Merge with next passage',
    '需要核對的原文頁面':'Source pages to check','下載 JSONL':'Download JSONL','確認匯入圖譜':'Import reviewed graph',
    'AI 語意整理':'AI semantic grouping','原文段落／手動調整':'Original passages / manual edits','正在驗證並匯入…':'Validating and importing…',
    '草稿儲存失敗，請下載 JSONL 備份。':'Draft could not be saved. Download JSONL as a backup.',
    '請在原文中點選拆分位置。':'Place the caret at the split position in the original text.',
    '此拆分位置已存在，請選擇另一處。':'This split already exists. Choose another position.',
    '已依選取位置拆分。':'Split at the selected position.','段落過長，請保留分段。':'Passage too long. Keep separate passages.',
    '已與下一段合併。':'Merged with the next passage.','段落標記已儲存。':'Passage tags saved.',
    '請填寫標題及完整股票代號，例如 NASDAQ:NVDA。':'Enter a title and valid full stock symbols, such as NASDAQ:NVDA.',
    '請將 PDF 與 JSONL 分批匯入。':'Upload PDFs and JSONL separately.','JSONL 請每次選擇一個檔案。':'Choose one JSONL file per import.',
    '本批次有重複檔名，請分開來源匯入。':'Duplicate filenames in this batch. Import under separate sources.',
    '預覽中…':'Preparing preview…','匯入中…':'Importing…'
  },[
    [/^(\d+) 份文件 · (\d+) 章節 · (\d+) 段落$/,(_,a,b,c)=>`${a} documents · ${b} sections · ${c} passages`],
    [/^解析 PDF (\d+) \/ (\d+) · (.+)$/,(_,a,b,c)=>`Extracting PDF ${a} / ${b} · ${c}`]
  ]);
  AtlasI18n.start();
})();
