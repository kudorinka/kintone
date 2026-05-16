/**
 * task1: レコード詳細画面のカスタマイズ
 *
 * 適用: アプリ設定 → JavaScript / CSS で PC の画面をカスタマイズ
 *       task1-list.js と同じアプリに本ファイルも追加登録して保存
 *
 * 事前準備:
 * 1. 条件に使うフィールド（CONFIG.CONDITION_FIELD）がフォームに存在すること
 * 2. 背景色を変えたいフィールド（CONFIG.TARGET_FIELDS）がフォームに存在すること
 * 3. フィールドコードはフォーム編集画面の歯車 → 「フィールドコード」で確認
 */
(() => {
  'use strict';

  const CONFIG = {
    /**
     * 条件判定に使うフィールドのコード
     * フィールド名: ステータス / コード: status
     */
    CONDITION_FIELD: 'status',

    /**
     * 背景色を変えたいフィールドコードの一覧
     * ステータスフィールド自体の背景色を変える
     */
    TARGET_FIELDS: ['status'],

    /**
     * 条件と色のルール（上から順に評価し、最初に一致したルールを適用）
     * value: フィールドの値（ドロップダウンなら選択肢の「値」）
     * color: 背景色（CSS のカラーコードや色名）
     */
    RULES: [
      { value: '完了', color: '#c8e6c9' },   // 緑
      { value: '対応中', color: '#fff9c4' }, // 黄
      { value: '未対応', color: '#ffcdd2' }, // 赤
    ],

    /** どのルールにも一致しなかった場合の背景色（元に戻す） */
    DEFAULT_COLOR: '',
  };

  function applyFieldBackground(record) {
    const conditionFieldValue = record[CONFIG.CONDITION_FIELD]
      ? record[CONFIG.CONDITION_FIELD].value
      : null;

    if (conditionFieldValue === null) {
      console.warn(
        `[task1-detail] 条件フィールド「${CONFIG.CONDITION_FIELD}」が見つかりません。フィールドコードを確認してください。`
      );
      return;
    }

    const matchedRule = CONFIG.RULES.find(
      (rule) => rule.value === conditionFieldValue
    );
    const bgColor = matchedRule ? matchedRule.color : CONFIG.DEFAULT_COLOR;

    CONFIG.TARGET_FIELDS.forEach((fieldCode) => {
      const elements = kintone.app.record.getFieldElement(fieldCode);
      if (!elements) {
        console.warn(
          `[task1-detail] フィールド「${fieldCode}」の要素が取得できません。フィールドコードを確認してください。`
        );
        return;
      }
      elements.style.backgroundColor = bgColor;
    });
  }

  kintone.events.on('app.record.detail.show', (event) => {
    applyFieldBackground(event.record);
    return event;
  });
})();
