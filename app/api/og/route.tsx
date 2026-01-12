import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'edge';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    // フォント読み込み（明朝体とゴシック体）
    const fontData = await fetch(
      new URL('https://github.com/googlefonts/noto-cjk/raw/main/Sans/OTF/Japanese/NotoSansCJKjp-Bold.otf', import.meta.url)
    ).then((res) => res.arrayBuffer());

    if (!id) return new Response('Missing id', { status: 400 });

    // input_text（原文）も取得する
    const { data, error } = await supabase
        .from('choyaku_logs')
        .select('input_text, title, catchphrase, style')
        .eq('id', id)
        .single();

    if (error || !data) return new Response('Result not found', { status: 404 });

    const { input_text, title, catchphrase, style } = data;
    
    // 入力テキストが長すぎる場合は省略
    const truncatedInput = input_text.length > 45 ? input_text.substring(0, 44) + "..." : input_text;

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#1a120b', // デスクの色（ダークブラウン）
            backgroundImage: 'radial-gradient(circle at 50% 50%, #2c1e16 0%, #0f0a06 100%)',
            padding: '40px',
            fontFamily: 'NotoSansJP',
          }}
        >
          {/* 左側：事実（メモ書き） */}
          <div
            style={{
              width: '45%',
              height: '80%',
              backgroundColor: '#f5f5f0', // 古紙の色
              color: '#2c1e16',
              display: 'flex',
              flexDirection: 'column',
              padding: '30px',
              borderRadius: '2px',
              boxShadow: '5px 5px 15px rgba(0,0,0,0.5)',
              transform: 'rotate(-2deg)',
              marginRight: '-20px', // 重ねる
              zIndex: 1,
              position: 'relative',
            }}
          >
            {/* クリップ装飾（擬似） */}
            <div style={{ position: 'absolute', top: '-15px', left: '40%', width: '20%', height: '30px', backgroundColor: '#78909c', borderRadius: '15px' }} />
            
            <div style={{ fontSize: '20px', color: '#8d6e63', marginBottom: '20px', fontWeight: 'bold', letterSpacing: '0.1em' }}>
              INVESTIGATION LOG
            </div>
            <div style={{ fontSize: '32px', lineHeight: '1.4', fontWeight: 'bold' }}>
              {truncatedInput}
            </div>
            <div style={{ marginTop: 'auto', fontSize: '16px', color: '#a1887f', borderTop: '2px dashed #d7ccc8', paddingTop: '10px' }}>
              Case: #FACT
            </div>
          </div>

          {/* 矢印（変換） */}
          <div style={{ 
            fontSize: '60px', 
            color: '#d4a373', 
            zIndex: 3, 
            textShadow: '0 0 10px #000',
            margin: '0 20px' 
          }}>
            ▶
          </div>

          {/* 右側：超訳（本の表紙） */}
          <div
            style={{
              width: '45%',
              height: '90%',
              backgroundColor: '#3e2723', // 革表紙の色
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '30px',
              borderRadius: '5px 10px 10px 5px',
              borderLeft: '10px solid #281a16', // 背表紙
              boxShadow: '10px 10px 30px rgba(0,0,0,0.7)',
              transform: 'rotate(2deg)',
              zIndex: 2,
              position: 'relative',
              border: '2px solid #5d4037'
            }}
          >
            {/* 枠線装飾 */}
            <div style={{ position: 'absolute', top: '10px', left: '15px', right: '10px', bottom: '10px', border: '2px solid #8d6e63', borderRadius: '0 5px 5px 0' }} />

            <div style={{ fontSize: '18px', color: '#d4a373', letterSpacing: '0.3em', marginBottom: '30px' }}>NOVELIZED</div>

            {/* タイトル */}
            <div style={{ 
              fontSize: '48px', 
              fontWeight: '900', 
              color: '#ffecb3', // 金箔色
              textAlign: 'center', 
              lineHeight: 1.2,
              marginBottom: '30px',
              textShadow: '2px 2px 0px #1a120b'
            }}>
              {title}
            </div>

            {/* 帯 */}
            <div style={{ 
              width: '110%',
              backgroundColor: '#d4a373', // 帯の金色
              color: '#2c1e16',
              padding: '15px',
              fontSize: '24px', 
              fontWeight: 'bold',
              textAlign: 'center',
              transform: 'rotate(-2deg)',
              boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
              position: 'absolute',
              bottom: '50px'
            }}>
              {catchphrase}
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630, fonts: [{ name: 'NotoSansJP', data: fontData, style: 'normal' }] }
    );
  } catch (e: any) {
    console.error(e);
    return new Response(`Failed to generate image`, { status: 500 });
  }
}