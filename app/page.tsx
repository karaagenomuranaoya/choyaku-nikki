import { Metadata } from 'next';
import ChoyakuClient from './ChoyakuClient'; // リネームしたファイルをインポート
// import { createClient } from '@supabase/supabase-js'; // 一旦コメントアウト

// const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
// const supabase = createClient(supabaseUrl, supabaseAnonKey);

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  // const { id } = await searchParams;
  
  // TODO: 後でDB接続して、動的なタイトルを取得するように戻す
  // const { data } = await supabase.from('choyaku_logs').select('*').eq('id', id).single();

  return {
    title: "超訳日記 - 日常を物語へ。",
    description: "あなたの平凡な日常を、AIがハードボイルドやSF小説の一節に超訳します。",
    openGraph: {
      title: "超訳日記",
      description: "あなたの平凡な日常を、AIがハードボイルドやSF小説の一節に超訳します。",
      // images: [...], 
    },
  };
}

export default function Home() {
  return <ChoyakuClient />;
}