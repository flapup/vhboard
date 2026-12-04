// デモ用のダミーデータ。人物・会社・電話番号はすべて架空です。
window.VHB_DEMO = {
  memberTotal: 104,
  members: [
    { id: 'm001', num: '001', name: '山本 拓也', kana: 'やまもと たくや', category: '生命保険', han: 'A03', phone: '090-0000-0001', roles: ['三役'] },
    { id: 'm002', num: '002', name: '佐藤 恵', kana: 'さとう めぐみ', category: '美容室', han: 'A11', phone: '090-0000-0002', roles: ['三役'] },
    { id: 'm003', num: '003', name: '田中 修', kana: 'たなか おさむ', category: '税理士', han: 'A05', phone: '090-0000-0003', roles: ['三役'] },
    { id: 'm004', num: '004', name: '小林 由紀', kana: 'こばやし ゆき', category: '行政書士', han: 'A03', phone: '090-0000-0004', roles: ['ビジホスリーダー', 'ビジホス'] },
    { id: 'm005', num: '005', name: '中村 翔', kana: 'なかむら しょう', category: 'WEB制作', han: 'A07', phone: '090-0000-0005', roles: ['ビジホス'] },
    { id: 'm006', num: '006', name: '高橋 誠', kana: 'たかはし まこと', category: '不動産', han: 'A11', phone: '090-0000-0006', roles: ['ビジホス'] },
    { id: 'm007', num: '007', name: '伊藤 彩', kana: 'いとう あや', category: '整理収納', han: 'A05', phone: '090-0000-0007', roles: ['ビジホス'] },
    { id: 'm008', num: '008', name: '渡辺 健太', kana: 'わたなべ けんた', category: '印刷', han: 'A09', phone: '090-0000-0008', roles: ['グリーター'] },
    { id: 'm009', num: '009', name: '森 由美', kana: 'もり ゆみ', category: '写真スタジオ', han: 'A09', phone: '090-0000-0009', roles: ['グリーター'] },
    { id: 'm010', num: '010', name: '松本 裕美', kana: 'まつもと ひろみ', category: 'DXコンサル', han: 'A13', phone: '090-0000-0010', roles: ['管理者', 'オープンネットワーカー', 'グリーター'] },
    { id: 'm011', num: '011', name: '藤井 千尋', kana: 'ふじい ちひろ', category: '料理教室', han: 'A13', phone: '090-0000-0011', roles: ['オープンネットワーカー'] },
    { id: 'm012', num: '012', name: '鈴木 大輔', kana: 'すずき だいすけ', category: '注文住宅', han: 'A07', phone: '090-0000-0012', roles: [] },
    { id: 'm013', num: '013', name: '松井 直人', kana: 'まつい なおと', category: '経営コンサル', han: 'A13', phone: '090-0000-0013', roles: [] },
    { id: 'm014', num: '014', name: '岡田 奈々', kana: 'おかだ なな', category: '生花店', han: 'A15', phone: '090-0000-0014', roles: [] },
    { id: 'm015', num: '015', name: '吉田 剛', kana: 'よしだ つよし', category: '自動車販売', han: 'A15', phone: '090-0000-0015', roles: [] },
    { id: 'm016', num: '016', name: '石井 亮', kana: 'いしい りょう', category: '司法書士', han: 'A01', phone: '090-0000-0016', roles: ['ビジホス'] },
    { id: 'm017', num: '017', name: '前田 綾', kana: 'まえだ あや', category: 'ヨガ教室', han: 'A01', phone: '090-0000-0017', roles: ['ビジホス'] },
    { id: 'm018', num: '018', name: '清水 拓', kana: 'しみず たく', category: '設計事務所', han: 'A09', phone: '090-0000-0018', roles: ['ビジホス'] },
    { id: 'm019', num: '019', name: '山口 真央', kana: 'やまぐち まお', category: '社労士', han: 'A11', phone: '090-0000-0019', roles: ['ビジホス'] },
    { id: 'm020', num: '020', name: '岡本 悟', kana: 'おかもと さとる', category: '電気工事', han: 'A15', phone: '090-0000-0020', roles: ['ビジホス'] },
    { id: 'm021', num: '021', name: '村上 瞳', kana: 'むらかみ ひとみ', category: '着付け', han: 'A03', phone: '090-0000-0021', roles: ['ビジホス'] }
  ],
  meetings: [
    { id: 'mt-1209', date: '2026-12-09', no: 285, vhFixed: true },
    { id: 'mt-1202', date: '2026-12-02', no: 284, vhFixed: true },
    { id: 'mt-1125', date: '2026-11-25', no: 283, vhFixed: true },
    { id: 'mt-0930', date: '2026-09-30', no: 275, vhFixed: true }
  ],
  currentMeetingId: 'mt-1209',
  // 定例会ごとの参加者（ビジター・ゲスト・代理）。id はサイボウズのレコード番号。
  entries: [
    { id: '5001', meetingId: 'mt-1209', type: 'ビジター', num: 'V201', name: '青木 美咲', kana: 'あおき みさき', kanaOk: true, typeOk: true, category: '税理士事務所', company: '青木会計事務所', tempPre: 'B', phone: '090-1111-0001', email: 'aoki@example.com', sponsor: '山本 拓也', visit: '２回目', host: 'm004', greeter: 'm008', han: 'A03',
      detail: '①役職：代表\n②事業所所在地：大阪市北区\n③経験年数：8年\n⑥繋がりたい方：経営者の方\n⑦趣味等：ランニング\n⑨家族構成：夫と2人暮らし' },
    { id: '5002', meetingId: 'mt-1209', type: 'ビジター', num: 'V202', name: '石田 健', kana: 'いしだ けん', kanaOk: false, typeOk: true, category: 'リフォーム', company: '石田工務店', tempPre: 'C', phone: '090-1111-0002', email: '', sponsor: 'G', visit: '初回', host: 'm005', greeter: 'm009', han: 'A07',
      detail: '①役職：代表取締役\n②事業所所在地：枚方市\n③経験年数：15年\n⑨家族構成：奥様・お子様2人' },
    { id: '5003', meetingId: 'mt-1209', type: 'ビジター', num: 'V203', name: '上野 さくら', kana: 'うえの さくら', kanaOk: true, typeOk: true, category: 'フラワーアレンジメント', company: 'atelier sakura', tempPre: 'A', phone: '090-1111-0003', email: 'ueno@example.com', sponsor: '佐藤 恵', visit: '初回', host: 'm006', greeter: 'm008', han: 'A11',
      detail: '①役職：主宰\n②事業所所在地：高槻市\n③経験年数：5年\n⑥繋がりたい方：結婚式場・ホテル関係\n⑦趣味等：カフェめぐり' },
    { id: '5004', meetingId: 'mt-1209', type: 'ビジター', num: 'V204', cancel: true, name: '江口 隆', kana: 'えぐち たかし', kanaOk: true, typeOk: true, category: 'ITコンサル', company: '', tempPre: 'B', phone: '090-1111-0004', email: '', sponsor: '山本 拓也', visit: '初回', host: 'm004', greeter: 'm009', han: 'A03', detail: '①役職：代表' },
    { id: '5005', meetingId: 'mt-1209', type: 'ビジター', num: 'V205', name: '大野 真理', kana: '', kanaOk: false, typeOk: true, category: '整体院', company: 'おおの整体', tempPre: 'C', phone: '090-1111-0005', email: '', sponsor: '田中 修', visit: '初回', host: 'm007', greeter: 'm008', han: 'A05', detail: '①役職：院長\n②事業所所在地：寝屋川市' },
    { id: '5006', meetingId: 'mt-1209', type: 'ゲスト（3回以上）', num: 'GV01', name: '川口 浩二', kana: 'かわぐち こうじ', kanaOk: true, typeOk: true, category: '不動産売買', company: '', tempPre: 'B', phone: '090-1111-0006', email: '', sponsor: '鈴木 大輔', visit: '２回目', host: 'm016', greeter: 'm009', han: 'A07', detail: 'ビジター参加4回目。ゲストとしてプレゼンを聞きに来る' },
    { id: '5007', meetingId: 'mt-1209', type: 'ゲスト（元メンバー）', num: 'GV01', name: '木下 奈央', kana: 'きのした なお', kanaOk: true, typeOk: false, category: '料理教室', company: '', tempPre: '-', phone: '090-1111-0007', email: '', sponsor: 'G', visit: '初回', host: 'm017', greeter: 'm009', han: 'A07', detail: '川口さんと同じ部屋でお願いします' },
    { id: '5008', meetingId: 'mt-1209', type: '他チャプター', num: 'GE01', name: '久保 亮', kana: 'くぼ りょう', kanaOk: true, typeOk: true, category: '司法書士', company: '大阪 City North/Bridge', region: '大阪City North', chapter: 'Bridge', tempPre: '*', phone: '090-1111-0008', email: '', sponsor: '*', visit: '初回', host: 'm018', greeter: 'm008', han: '*', detail: '【見学理由】ビジターの迎え方を学びたい' },
    { id: '5009', meetingId: 'mt-1209', type: '他チャプター', num: 'GE01', name: '小島 愛', kana: 'こじま あい', kanaOk: true, typeOk: true, category: 'カメラマン', company: '大阪 City North/Bridge', region: '大阪City North', chapter: 'Bridge', tempPre: '*', phone: '090-1111-0009', email: '', sponsor: '*', visit: '初回', host: 'm019', greeter: 'm008', han: '*', detail: '【見学理由】ビジターの迎え方を学びたい' },
    { id: '5010', meetingId: 'mt-1209', type: '代理', num: '', name: '斉藤 学', kana: 'さいとう まなぶ', kanaOk: true, typeOk: true, category: '経営コンサル', company: '', tempPre: 'C', phone: '090-1111-0010', email: '', sponsor: '松井 直人', dairiFor: 'm013', visit: '初回', host: 'm020', greeter: 'm009', han: 'A13', detail: '代理' },

    // 過去の定例会（再訪の見分けと後追い用）
    { id: '4801', meetingId: 'mt-1202', type: 'ビジター', num: 'V201', name: '西川 誠', kana: 'にしかわ まこと', kanaOk: true, typeOk: true, category: '外構工事', tempPre: 'B', phone: '090-2222-0001', email: '', sponsor: '鈴木 大輔', visit: '初回', host: 'm005', greeter: 'm008', han: 'A07', detail: '', after: { rank: 'A', comment: '入会に興味あり。1月の懇親会にお誘いした', plan: '1月中' } },
    { id: '4802', meetingId: 'mt-1202', type: 'ビジター', num: 'V202', name: '宮田 結衣', kana: 'みやた ゆい', kanaOk: true, typeOk: true, category: 'ネイルサロン', tempPre: 'C', phone: '090-2222-0002', email: '', sponsor: '佐藤 恵', visit: '初回', host: 'm006', greeter: 'm009', han: 'A11', detail: '', after: { rank: 'SA', comment: '当日中に入会申込みの意思あり。手続きを案内済み', plan: '今週中' } },
    { id: '4803', meetingId: 'mt-1202', type: 'ビジター', num: 'V203', name: '杉本 亮介', kana: 'すぎもと りょうすけ', kanaOk: true, typeOk: true, category: '保険代理店', tempPre: 'C', phone: '090-2222-0003', email: '', sponsor: 'G', visit: '初回', host: 'm007', greeter: 'm008', han: 'A05', detail: '', after: { rank: 'C', comment: '今はタイミングではない', plan: '長期' } },
    { id: '4701', meetingId: 'mt-1125', type: 'ビジター', num: 'V201', name: '青木 美咲', kana: 'あおき みさき', kanaOk: true, typeOk: true, category: '税理士事務所', tempPre: 'C', phone: '090-1111-0001', email: 'aoki@example.com', sponsor: '山本 拓也', visit: '初回', host: 'm004', greeter: 'm008', han: 'A03', detail: '', after: { rank: 'B', comment: 'もう少し情報が欲しい。次回もう一度参加したい', plan: '来週' } }
  ],
  // 28期の最後の回（期の切り替えを見せるため）
  entriesExtra: [
    { id: '4401', meetingId: 'mt-0930', type: 'ビジター', num: 'V201', name: '中島 涼', kana: 'なかじま りょう', kanaOk: true, typeOk: true, category: '動画制作', tempPre: 'B', phone: '090-3333-0001', email: '', sponsor: '中村 翔', visit: '初回', host: 'm005', greeter: 'm008', han: 'A07', detail: '', after: { rank: 'A', comment: '10月に入会', plan: '入会済み' } },
    { id: '4402', meetingId: 'mt-0930', type: 'ビジター', num: 'V202', name: '原田 早紀', kana: 'はらだ さき', kanaOk: true, typeOk: true, category: 'パーソナルトレーナー', tempPre: 'C', phone: '090-3333-0002', email: '', sponsor: 'G', visit: '初回', host: 'm007', greeter: 'm009', han: 'A05', detail: '', after: { rank: 'C', comment: '今はタイミングではない', plan: '長期' } }
  ],
  // 久保田さんの仕組みから受け取る欠席・代理（デモ）
  attendance: {
    'mt-1209': { absent: ['m014', 'm015'], dairi: [{ memberId: 'm013', entryId: '5010' }] },
    'mt-1202': { absent: ['m012'], dairi: [] },
    'mt-1125': { absent: [], dairi: [] },
    'mt-0930': { absent: ['m014'], dairi: [] }
  },
  // デモ：取り直しで届く変更
  refresh: {
    tue: {
      label: '火曜16:00の取り直し',
      changes: [
        { id: '5002', set: { kana: 'いしだ けん' } }
      ]
    },
    wed: {
      label: '水曜4:30の取り直し',
      changes: [
        { id: '5002', set: { kana: 'いしだ たけし' } },
        { id: '5005', set: { cancel: true } },
        { add: { id: '5011', meetingId: 'mt-1209', type: 'ビジター', name: '林 大樹', kana: 'はやし だいき', kanaOk: false, typeOk: true, category: '飲食店経営', company: 'はやし食堂', tempPre: 'B', phone: '090-1111-0011', email: '', sponsor: '佐藤 恵', visit: '初回', host: '', greeter: 'm009', han: 'A11', detail: '①役職：オーナー\n②事業所所在地：茨木市' } }
      ],
      absentAdd: ['m012']
    }
  }
};
