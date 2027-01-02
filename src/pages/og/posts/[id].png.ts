import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import fs from "node:fs";
import path from "node:path";

// ビルド時に読み込むベース画像とフォント
const bgPath = path.resolve("./public/images/og-blog-base.png");
const bgBase64 = `data:image/png;base64,${fs.readFileSync(bgPath).toString("base64")}`;

// Google Fonts から Noto Sans JP (700) のフォントデータを取得（キャッシュして再利用）
let fontCache: ArrayBuffer | null = null;

async function getNotoSansJPBold(): Promise<ArrayBuffer> {
  if (fontCache) return fontCache;

  const cssRes = await fetch(
    "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&display=swap",
    {
      headers: {
        // woff2 ではなく satori が確実に読める ttf/otf を返させるための User-Agent
        "User-Agent": "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1",
      },
    }
  );
  const css = await cssRes.text();
  const fontUrl = css.match(/src:\s*url\(([^)]+)\)\s*format\(['"](?:truetype|opentype)['"]\)/)?.[1];
  if (!fontUrl) {
    throw new Error("Google Fonts から Noto Sans JP の URL を取得できませんでした。");
  }

  const fontRes = await fetch(fontUrl);
  fontCache = await fontRes.arrayBuffer();
  return fontCache;
}

export async function getStaticPaths() {
  const posts = await getCollection("blog");
  return posts.map((post) => ({
    params: { id: post.id },
    props: { post },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const fontBold = await getNotoSansJPBold();
  const { post } = props;
  const title: string = post.data.title;

  // 記事のジャンル名（tags[0] や category など、実際のフロントマターに合わせて調整）
  const tag: string =
    Array.isArray(post.data.tags) && post.data.tags.length > 0
      ? post.data.tags[0]
      : post.data.category ?? "";

  // タイトルの長さに応じて文字サイズを自動調整
  const titleFontSize =
    title.length > 36 ? 44 : title.length > 26 ? 52 : 60;

  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          padding: "78px 96px 0 96px",
          backgroundImage: `url(${bgBase64})`,
          backgroundSize: "1200px 630px",
          fontFamily: "Noto Sans JP",
        },
        children: [
          // 上段：Blog と #ジャンル
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                alignItems: "baseline",
                gap: "18px",
                marginBottom: "28px",
              },
              children: [
                {
                  type: "span",
                  props: {
                    style: {
                      fontSize: "38px",
                      fontWeight: 700,
                      color: "#182832",
                      letterSpacing: "0.02em",
                    },
                    children: "Blog",
                  },
                },
                ...(tag
                  ? [
                    {
                      type: "span",
                      props: {
                        style: {
                          fontSize: "34px",
                          fontWeight: 700,
                          color: "#4c86c5",
                        },
                        children: `#${tag}`,
                      },
                    },
                  ]
                  : []),
              ],
            },
          },
          // 下段：ブログ記事タイトル（左下のフグと右下のSora.に被らない範囲）
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                maxWidth: "1008px",
                fontSize: `${titleFontSize}px`,
                fontWeight: 700,
                lineHeight: 1.42,
                color: "#182832",
                wordBreak: "break-word",
              },
              children: title,
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "Noto Sans JP",
          data: fontBold,
          weight: 700,
          style: "normal",
        },
      ],
    }
  );

  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: 1200 },
  });
  const pngBuffer = resvg.render().asPng();

  return new Response(new Uint8Array(pngBuffer), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};