// プロフィールの文章・画像・資格・SNSはここで編集します。
export const profile = {
    name: 'Sora', birthYear: '2004', pronoun: 'He, Him', origin: 'Osaka', mbti: 'INTJ-A',
    introduction: 'こんにちは．大学で情報理論を専攻している学生です．\n何かを好きになると、その魅力を誰かに話したくなるタイプです．「ここが良いんだよ」と1つだけ伝えるつもりが，気づけば2つも3つも語っています．\n趣味は魚釣りと古着屋巡りに加え，AIを用いて音楽を作ったり服をデザインすることです．作成した曲や服はこのサイトで閲覧できるのでぜひご覧下さい！\nこのページには、自分らしいものや好きなものを集めています．\n現在は来年度からの新社会人生活に向けて，NISAやふるさと納税などをPOP系の洋楽を聞きながら勉強しています．',
    image: '/images/pro.png', imageAlt: 'フグ',
};
// 記入例です。実際の資格と取得日に変更してください。日付順に表示されます。
export const qualifications = [
    { date: '2023/10', name: 'ITパスポート', note: '2023年10月' },
    { date: '2023/11', name: '秘書検定 2級', note: '2023年11月' },
    { date: '2024/05', name: '情報セキュリティマネジメント', note: '2024年05月' },
    { date: '2024/05', name: '日商簿記 3級', note: '2024年05月' },
    { date: '2024/09', name: 'G検定', note: '2024年09月' },
    { date: '2025/02', name: 'TOEIC L&R test score 745', note: '2025年02月' },
];
export const skills = [
    {
        name: 'Astro',
        icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/astro/astro-original.svg',
    },
    {
        name: 'Cloudflare',
        icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/cloudflare/cloudflare-original.svg',
    },
    {
        name: 'C言語',
        icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/c/c-original.svg',
    },
    {
        name: 'Python',
        icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/python/python-original.svg',
    },
    {
        name: 'ChatGPT',
        icon: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg',
    },
    {
        name: 'Gemini',
        icon: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/google-gemini-icon.png',
    },
    {
        name: 'HTML',
        icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/html5/html5-original.svg',
    },
    {
        name: 'CSS',
        icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/css3/css3-original.svg',
    },
    {
        name: 'TypeScript',
        icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/typescript/typescript-original.svg',
    },
];
//↓タイトルは11文字以内で notification.tsで通知出すの忘れないで
export const favorites = [ //新しい写真は一番上に追加する
    { title: '堤防の野良猫2', category: 'SCENERY', image: '/images/cat2.jpg', alt: '猫', description: '釣行中に足元で堂々と構えていた野良猫の1枚．\nこの威圧感あふれる顔を見れば察しが付くと思うが，この猫が堤防のボス猫であることは言うまでもない．\nこの子は前回紹介した野良猫とは違い，遠慮というものを一切知らない．魚をおねだりするというよりも，もはや自分が貰うのが当然とでも思っているような態度である．\nそのため，魚を釣り上げた後には，この子に魚を奪われないように死守するという第2ラウンドが始まる．\n海中の魚との戦い，そして陸上の猫との戦い．\nこの二つの戦いを制した者のみが，無事に魚を持ち帰ることが出来るのである．実に油断ならない堤防である．' },
    { title: '目がテンのハリネズミ', category: 'SCENERY', image: '/images/hari.jpg', alt: 'ハリネズミ', description: 'とある動物ふれあい場にいたハリネズミの1枚．\nこの写真は，私がハリネズミのことを大好きになったきっかけとなった，思い出深い1枚である．あまりにもかわいすぎる．\n厚手の手袋を装着していざ持ち上げてみると，彼は突然宙に浮いた自身の状況を理解できていないのか，はたまた何かを悟ってしまったのか．\n小さな手足を投げ出し，どこか虚無感すら漂わせる絶妙な表情をしている．\n何を考えているのかさっぱり分からないが，そこがたまらなく愛おしい．\nなお，この直後にものすごい勢いでモゾモゾと動き始めたので，すぐに降ろしてあげた．\nどうやら空中散歩はお気に召さなかったらしい．' },
    { title: '堤防の野良猫', category: 'SCENERY', image: '/images/cat.jpg', alt: '猫', description: '釣行中，いつの間にか足元に忍び寄っていた野良猫の1枚．\n野良猫にしては随分と太っている？と感じたあなたの感覚は鋭い．\nこの子のような堤防に住み着く野良猫は，我々釣り人が魚を釣り上げるのをじっと待ち，魚が釣れるや否やそっと近づいてきて，この何とも言えない眼差しでおねだりするのだ．\n自ら海に潜ることもなく，人間の釣果に期待して堤防を巡回するという，実に賢い生き方である．\nそうして釣り人たちの善意を一身に受けた結果，立派な天然のデブ猫が完成する．すごくかわいい．' },
    { title: '釣り上げたクサフグ', category: 'SCENERY', image: '/images/fugu.jpg', alt: 'クサフグ', description: '趣味の釣行にて撮影したクサフグの1枚.\n釣り人の間では「餌を取られるわ，ハリスは切られるわ，食べられないわ」の三拍子で，厄介者として嫌われがちなこの魚だが，私はそのぷくぷくとした愛嬌のあるフォルムと，「ｷｭｯ，ｷｭｯ」と鳴く姿がなんとも可愛らしくて好きである．\nせっかくの仕掛けを台無しにされても，つぶらな瞳と間の抜けたような表情を見ていると，どうにも憎めない．\n本命の魚ではなくとも，釣れるとちょっぴり嬉しくなる存在であり，狙う深さを変えるきっかけにもなる魚である．' },
];
// 自分のURLを入力するとSNSボタンが有効になります。
export const socials = [
    { name: 'Instagram', url: 'https://www.instagram.com/in_the_sky.04?obrf=MW16cHRteG41M3hoeQ%3D%3D&utm_source=qr' },
    { name: 'GitHub', url: 'https://github.com/poco-sky' },
    { name: 'Suno', url: 'https://suno.com/@in_the_sky' },
];
