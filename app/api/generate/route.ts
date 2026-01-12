import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { headers } from "next/headers";

// Supabase初期化
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// レートリミッター
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || "https://example.com",
  token: process.env.UPSTASH_REDIS_REST_TOKEN || "dummy",
});

const ratelimit = new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(5, "60 s"),
  analytics: true,
  prefix: "@choyaku/ratelimit",
});

const STYLE_PROMPTS: Record<string, string> = {
  hardboiled: "ハードボイルド小説（レイモンド・チャンドラー風）。タバコの煙、冷たい雨、バーボン、裏社会の隠語を用い、皮肉と哀愁を漂わせてください。一人称は『俺』。",
  fantasy: "異世界転生ファンタジー（なろう系）。スキル、ステータス、ギルド、魔王などの用語を用い、無双感または壮大な冒険の幕開け感を演出してください。",
  scifi: "サイバーパンク・ディストピアSF。ネオン、電脳、AI支配、汚染された大気などの用語を用い、ハイテクだが退廃的な世界観を描写してください。",
  literature: "昭和の純文学（太宰治・芥川龍之介風）。古風な言葉遣い、自虐、絶望、道化の精神を用い、人間の業を深く見つめる文体にしてください。",
  villainess: "悪役令嬢ファンタジー。高飛車な『〜ですわ』口調。相手を庶民と見下しつつも、育ちの良さと隠しきれない気品（実は良い人感）を出してください。",
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, style } = body;

    if (!text || text.length > 400) {
      return NextResponse.json({ error: "文字数は400文字以内でお願いします。" }, { status: 400 });
    }

    try {
        if (process.env.UPSTASH_REDIS_REST_URL) {
            const headersList = await headers();
            const ip = headersList.get("x-forwarded-for") ?? "127.0.0.1";
            const { success } = await ratelimit.limit(ip);
            if (!success) {
                return NextResponse.json({ error: "少し待ってから再送してください。" }, { status: 429 });
            }
        }
    } catch(e) {
        console.warn("Rate limit check skipped:", e);
    }

    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) throw new Error("API Key is missing");

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      generationConfig: { responseMimeType: "application/json" },
    });

    const styleInstruction = STYLE_PROMPTS[style] || STYLE_PROMPTS["hardboiled"];

    const prompt = `
      あなたは天才ゴーストライターです。
      以下の「平凡な日記（事実）」を、指定された「文体」で劇的に脚色（超訳）し、
      架空の小説の冒頭部分として書き直してください。

      ## 入力（事実）
      ${text}

      ## 指定スタイル
      ${styleInstruction}

      ## 出力ルール (JSON形式)
      必ず以下のJSONキーを含めてください。配列にはせず、単一のオブジェクトで出力すること。
      {
        "title": "小説のタイトル（15文字以内）",
        "catchphrase": "帯の煽り文句（30文字以内）",
        "story": "超訳された本文（200文字程度）"
      }
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    console.log("Gemini Output:", responseText);

    let data;
    try {
        const cleanedText = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        data = JSON.parse(cleanedText);

        // ★追加: 配列で返ってきた場合の対応★
        if (Array.isArray(data)) {
            console.log("Response was array, picking first element");
            data = data[0] || {};
        }
    } catch (parseError) {
        console.error("JSON Parse Error:", parseError);
        data = {};
    }

    // デフォルト値でガード
    const safeTitle = data.title || "無題の物語";
    const safeCatchphrase = data.catchphrase || "語られざる真実が、ここにある。";
    const safeStory = data.story || text; // 生成失敗時は原文を表示
    const imageUrl = `/og-bg/${style}.png`;

    const { data: dbData, error: dbError } = await supabase
      .from("choyaku_logs")
      .insert({
        input_text: text,
        style: style,
        title: safeTitle,
        catchphrase: safeCatchphrase,
        story: safeStory,
        image_url: imageUrl,
      })
      .select()
      .single();

    if (dbError) {
        console.error("DB Insert Error:", dbError);
        throw new Error(`DB保存エラー: ${dbError.message}`);
    }

    return NextResponse.json({
      id: dbData.id,
      title: safeTitle,
      catchphrase: safeCatchphrase,
      story: safeStory,
      image_url: imageUrl
    });

  } catch (error: any) {
    console.error("Fatal API Error:", error);
    return NextResponse.json({ error: error.message || "予期せぬエラー" }, { status: 500 });
  }
}