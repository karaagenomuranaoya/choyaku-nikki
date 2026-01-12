"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Feather, Share2, RefreshCw, PenTool, Search } from "lucide-react";
import OgImagePreview from "./components/OgImagePreview";

// スタイルの定義
const STYLES = [
  { id: "hardboiled", label: "ハードボイルド", desc: "紫煙と苦いバーボン" },
  { id: "fantasy", label: "異世界転生", desc: "冒険者のギルド日誌" },
  { id: "scifi", label: "ディストピアSF", desc: "電脳都市の記録" },
  { id: "literature", label: "純文学（鬱）", desc: "インクの滲む遺書" },
  { id: "villainess", label: "悪役令嬢", desc: "高貴なる方の日記" },
];

type ResultType = {
  id: string;
  title: string;
  catchphrase: string;
  story: string;
  image_url: string;
};

export default function ChoyakuClient() {
  const [step, setStep] = useState(1);
  const [inputText, setInputText] = useState("");
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0].id);
  const [result, setResult] = useState<ResultType | null>(null);

  const handleGenerate = async () => {
    if (!inputText) return;
    setStep(2);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          text: inputText,
          style: selectedStyle 
        }),
      });

      if (!res.ok) throw new Error("執筆失敗");
      const data = await res.json();
      setResult(data);
      setStep(3);
    } catch (e) {
      console.error(e);
      alert("依頼の処理中にトラブルが発生したようだ。");
      setStep(1);
    }
  };

  const shareOnX = () => {
    if (!result) return;
    const text = `『${result.title}』\n${result.catchphrase}\n\n#超訳日記`;
    const url = `${window.location.origin}/result/${result.id}`;
    window.open(`https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "_blank");
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 relative">
      
      {/* メインコンテナ：アンティークな書類枠 */}
      <div className="w-full max-w-lg relative z-10">
        
        {/* ヘッダー：タイプライター風フォント */}
        <header className="text-center mb-8 border-b-2 border-[#3e2723] pb-4">
          <h1 className="text-3xl md:text-4xl font-black tracking-[0.2em] text-[#d4a373] mb-2 font-serif" 
              style={{ textShadow: "2px 2px 0px #0f0a06" }}>
            超訳日記
          </h1>
          <p className="text-[10px] text-[#8d6e63] tracking-[0.4em] font-mono uppercase flex justify-center items-center gap-2">
            <span className="w-8 h-[1px] bg-[#8d6e63]"></span>
            The Over-Dramatized Log
            <span className="w-8 h-[1px] bg-[#8d6e63]"></span>
          </p>
        </header>

        {/* STEP 1: 依頼書（入力画面） */}
        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            
            {/* テキスト入力：羊皮紙のような質感 */}
            <div className="space-y-2 group">
              <label className="text-xs font-bold text-[#a1887f] flex items-center gap-2 tracking-widest">
                <Search size={14} />
                INVESTIGATION LOG (事実)
              </label>
              <div className="relative">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="ここに調査報告（今日あったこと）を記したまえ..."
                  className="w-full h-40 bg-[#2c1e16] border-2 border-[#4e342e] rounded-sm p-5 text-[#e5e5cb] focus:outline-none focus:border-[#d4a373] focus:bg-[#3e2723] transition-all font-serif placeholder:text-[#5d4037] text-sm resize-none shadow-inner leading-relaxed"
                />
                {/* 装飾：四隅の金具 */}
                <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#8d6e63] m-1"></div>
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#8d6e63] m-1"></div>
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#8d6e63] m-1"></div>
                <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#8d6e63] m-1"></div>
              </div>
            </div>

            {/* スタイル選択：木製プレート風 */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-[#a1887f] flex items-center gap-2 tracking-widest">
                <PenTool size={14} />
                NARRATIVE STYLE (文体)
              </label>
              <div className="grid grid-cols-1 gap-2">
                {STYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setSelectedStyle(style.id)}
                    className={`flex items-center justify-between p-4 rounded-sm border transition-all text-left group relative overflow-hidden ${
                      selectedStyle === style.id
                        ? "bg-[#3e2723] border-[#d4a373] text-[#d4a373] shadow-lg"
                        : "bg-[#1e140f] border-[#3e2723] text-[#8d6e63] hover:border-[#5d4037] hover:bg-[#2c1e16]"
                    }`}
                  >
                    <div className="relative z-10 flex flex-col">
                        <span className="text-sm font-bold font-serif tracking-wider">{style.label}</span>
                        <span className="text-[10px] opacity-60 font-mono tracking-tighter mt-0.5">{style.desc}</span>
                    </div>
                    {selectedStyle === style.id && <Feather size={16} className="text-[#d4a373] animate-pulse" />}
                  </button>
                ))}
              </div>
            </div>

            {/* 実行ボタン：真鍮のプレート */}
            <button
              onClick={handleGenerate}
              disabled={!inputText}
              className="w-full py-4 bg-gradient-to-b from-[#d4a373] to-[#a16d3f] text-[#2c1810] font-black tracking-[0.2em] rounded-sm hover:brightness-110 transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-[0_4px_0_#5d4037] active:shadow-none active:translate-y-1 mt-6 border border-[#f3e5ab]/20"
            >
              依頼する
            </button>
          </motion.div>
        )}

        {/* STEP 2: 推理中 */}
        {step === 2 && (
          <div className="py-24 text-center space-y-8">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 border-4 border-[#3e2723] rounded-full"></div>
              <div className="absolute inset-0 border-4 border-t-[#d4a373] rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Feather size={24} className="text-[#d4a373] animate-bounce" />
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-[#d4a373] font-serif text-xl tracking-widest">Deducting...</p>
              <p className="text-xs text-[#8d6e63] font-mono">事実を物語へ変換中</p>
            </div>
          </div>
        )}

        {/* STEP 3: 解決（結果表示） */}
        {step === 3 && result && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
            
            {/* 本の表紙デザイン：革張りの装丁 */}
            <div className="bg-[#18100c] border border-[#3e2723] p-1 shadow-2xl relative overflow-hidden rounded-r-md">
              {/* 革の質感オーバーレイ */}
              <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/leather.png')]"></div>
              
              {/* 左側の溝（背表紙付近） */}
              <div className="absolute top-0 bottom-0 left-2 w-1 bg-[#0f0a06]/50 blur-sm"></div>

              {/* 帯 */}
              <div className="absolute bottom-12 -left-1 -right-1 bg-[#d4a373] text-[#2c1e16] py-3 px-6 shadow-lg z-20 flex flex-col items-center text-center border-t-2 border-b-2 border-[#f3e5ab]">
                <span className="text-[9px] font-black tracking-[0.3em] mb-1 opacity-80 uppercase">Best Seller</span>
                <span className="text-sm md:text-base font-black font-serif leading-tight drop-shadow-sm">
                  {result.catchphrase}
                </span>
              </div>

              {/* 表紙メイン */}
              <div className="h-[420px] flex flex-col items-center justify-start p-8 text-center relative border-4 border-double border-[#5d4037] m-3">
                <div className="text-[10px] text-[#8d6e63] tracking-[0.5em] mt-6 mb-12 font-mono uppercase">The Novel</div>
                
                {/* タイトル：金箔押し風 */}
                <h2 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#f3e5ab] to-[#d4a373] font-serif leading-tight mb-4 break-words w-full drop-shadow-md"
                    style={{ filter: "drop-shadow(0px 2px 0px rgba(0,0,0,0.8))" }}>
                  {result.title}
                </h2>
                
                {/* 著者名 */}
                <div className="mt-auto mb-28 text-[#8d6e63] font-serif text-xs flex items-center gap-2 tracking-widest">
                  <span>Author: Me</span>
                </div>
              </div>
            </div>

            {/* 本文エリア：タイプライター用紙 */}
            <div className="bg-[#e5e5cb] text-[#2c1e16] p-6 font-serif leading-loose text-sm shadow-lg relative rounded-sm transform rotate-[0.5deg]">
               {/* 紙の汚れ演出 */}
               <div className="absolute top-4 right-4 w-12 h-12 bg-[#d7ccc8] rounded-full opacity-20 blur-xl"></div>
               <p>{result.story}</p>
            </div>

            {/* アクションボタン */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <button onClick={() => setStep(1)} className="flex items-center justify-center gap-2 py-3 border border-[#5d4037] text-[#8d6e63] hover:text-[#d4a373] hover:border-[#d4a373] transition-all text-xs font-bold tracking-widest rounded-sm">
                <RefreshCw size={14} />
                再調査
              </button>
              <button onClick={shareOnX} className="flex items-center justify-center gap-2 py-3 bg-[#1da1f2] text-white font-bold hover:brightness-110 transition-all text-xs rounded-sm shadow-md">
                <Share2 size={14} />
                Xで報告
              </button>
            </div>

            {/* OGPプレビュー */}
            <div className="opacity-60 hover:opacity-100 transition-opacity duration-500">
               <OgImagePreview id={result.id} />
            </div>

          </motion.div>
        )}
        
        {/* フッター装飾 */}
        <div className="mt-12 text-center opacity-30">
            <p className="text-[10px] font-mono tracking-widest">EST. 2025 BAKER ST.</p>
        </div>

      </div>
    </main>
  );
}