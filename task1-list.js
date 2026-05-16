/**
 * task1: レコード一覧のカスタマイズ
 *
 * 適用: アプリ設定 → JavaScript / CSS で PC の画面をカスタマイズ
 *       本ファイルと task1-list.css を登録して保存
 *
 * 事前準備:
 * - CONFIG.LIST_ANCHOR_FIELD のフィールドを「一覧」に表示する
 * - フィールドコードはフォーム編集画面で確認し、下の CONFIG を書き換える
 */
(() => {
  'use strict';

  const CONFIG = {
    /**
     * 一覧の左端にチェック列を付けるときの基準フィールド（フィールドコード）
     * フィールド名: レコード番号 / コード: record_no
     */
    LIST_ANCHOR_FIELD: 'record_no',
    SELECT_ALL_BUTTON_ID: 'task1-select-all-btn',
    CHECKBOX_CLASS: 'task1-record-checkbox',
    CHECKBOX_HEADER_CLASS: 'task1-checkbox-header',
    CHECKBOX_CELL_CLASS: 'task1-checkbox-cell',
  };

  /** ページをまたいで選択状態を保持（表示中ページの全選択用） */
  const selectedRecordIds = new Set();

  function ensureSelectAllButton() {
    if (document.getElementById(CONFIG.SELECT_ALL_BUTTON_ID)) {
      return;
    }

    const button = document.createElement('button');
    button.id = CONFIG.SELECT_ALL_BUTTON_ID;
    button.type = 'button';
    button.className = 'task1-select-all-button';
    button.textContent = '全選択';
    button.addEventListener('click', selectAllVisibleRows);

    const menuSpace = kintone.app.getHeaderMenuSpaceElement();
    if (menuSpace) {
      menuSpace.appendChild(button);
    }
  }

  function selectAllVisibleRows() {
    const checkboxes = document.querySelectorAll(
      `input.${CONFIG.CHECKBOX_CLASS}`
    );
    checkboxes.forEach((checkbox) => {
      checkbox.checked = true;
      const recordId = checkbox.dataset.recordId;
      if (recordId) {
        selectedRecordIds.add(recordId);
      }
    });
  }

  function injectCheckboxColumn(event) {
    const records = event.records;
    if (!records || records.length === 0) {
      return;
    }

    const fieldCells = kintone.app.getFieldElements(CONFIG.LIST_ANCHOR_FIELD);
    if (!fieldCells || fieldCells.length === 0) {
      console.warn(
        `[task1-list] 一覧に「${CONFIG.LIST_ANCHOR_FIELD}」が表示されていません。一覧設定を確認してください。`
      );
      return;
    }

    if (fieldCells.length !== records.length) {
      console.warn(
        '[task1-list] 表示行数とフィールド要素数が一致しません。'
      );
    }

    const firstRow = fieldCells[0].closest('tr');
    const table = firstRow ? firstRow.closest('table') : null;
    if (!table) {
      return;
    }

    const headerRow = table.querySelector('thead tr');
    if (headerRow && !headerRow.querySelector(`.${CONFIG.CHECKBOX_HEADER_CLASS}`)) {
      const headerCell = document.createElement('th');
      headerCell.className = CONFIG.CHECKBOX_HEADER_CLASS;
      headerCell.scope = 'col';
      headerCell.textContent = '';
      headerRow.insertBefore(headerCell, headerRow.firstChild);
    }

    fieldCells.forEach((fieldCell, index) => {
      const row = fieldCell.closest('tr');
      const record = records[index];
      if (!row || !record || !record.$id) {
        return;
      }

      if (row.querySelector(`.${CONFIG.CHECKBOX_CELL_CLASS}`)) {
        return;
      }

      const recordId = String(record.$id.value);
      const cell = document.createElement('td');
      cell.className = CONFIG.CHECKBOX_CELL_CLASS;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = CONFIG.CHECKBOX_CLASS;
      checkbox.dataset.recordId = recordId;
      checkbox.checked = selectedRecordIds.has(recordId);
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
          selectedRecordIds.add(recordId);
        } else {
          selectedRecordIds.delete(recordId);
        }
      });

      cell.appendChild(checkbox);
      row.insertBefore(cell, row.firstChild);
    });
  }

  kintone.events.on('app.record.index.show', (event) => {
    if (event.viewType !== 'list') {
      return event;
    }

    ensureSelectAllButton();
    injectCheckboxColumn(event);
    return event;
  });
})();
