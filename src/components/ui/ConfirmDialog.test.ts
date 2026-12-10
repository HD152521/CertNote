// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const onConfirm = vi.fn();
const onCancel = vi.fn();
let host: HTMLDivElement;
let root: Root;
let opener: HTMLButtonElement;

const render = (open: boolean) => act(() => root.render(createElement('div', null,
  createElement(ConfirmDialog, { open, title: '제목', message: '내용', confirmLabel: '확인', cancelLabel: '취소', onConfirm, onCancel }))));
const dialog = () => document.querySelector('[role="dialog"]') as HTMLElement | null;
const key = (k: string, init: KeyboardEventInit = {}) => {
  const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
  act(() => { document.dispatchEvent(e); });
  return e;
};

beforeEach(() => {
  onConfirm.mockClear();
  onCancel.mockClear();
  opener = document.createElement('button');
  document.body.appendChild(opener);
  opener.focus();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => { act(() => root.unmount()); host.remove(); opener.remove(); });

describe('ConfirmDialog', () => {
  test('열리면 취소 버튼에 포커스가 가고 aria 연결이 맞다', () => {
    render(true);
    const d = dialog()!;
    expect(d.getAttribute('aria-modal')).toBe('true');
    expect(document.getElementById(d.getAttribute('aria-labelledby')!)?.textContent).toBe('제목');
    expect(document.getElementById(d.getAttribute('aria-describedby')!)?.textContent).toBe('내용');
    expect(document.activeElement?.textContent).toBe('취소');
  });

  test('닫히면 열기 전 포커스 요소로 돌아간다', () => {
    render(true);
    expect(document.activeElement).not.toBe(opener);
    render(false);
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  test('Esc 는 onCancel 만 부른다', () => {
    render(true);
    const e = key('Escape');
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(e.defaultPrevented).toBe(true);
  });

  test('마지막 버튼에서 Tab 은 첫 버튼으로, 첫 버튼에서 Shift+Tab 은 마지막 버튼으로 순환한다', () => {
    render(true);
    const [cancel, ok] = [...dialog()!.querySelectorAll('button')];
    ok.focus();
    key('Tab');
    expect(document.activeElement).toBe(cancel);
    key('Tab', { shiftKey: true });
    expect(document.activeElement).toBe(ok);
  });

  test('포커스가 다이얼로그 밖으로 나가 있으면 Tab 이 안으로 끌어온다', () => {
    render(true);
    opener.focus();
    const e = key('Tab');
    expect(e.defaultPrevented).toBe(true);
    expect(dialog()!.contains(document.activeElement)).toBe(true);
  });

  test('백드롭 mousedown 은 취소, 대화상자 안쪽 mousedown 은 취소하지 않는다', () => {
    render(true);
    const box = dialog()!;
    act(() => { box.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); });
    expect(onCancel).not.toHaveBeenCalled();
    act(() => { (box.parentElement as HTMLElement).dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test('확인 버튼은 onConfirm 을 부른다', () => {
    render(true);
    const ok = [...dialog()!.querySelectorAll('button')][1];
    act(() => { ok.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  test('열려 있는 동안 body 스크롤을 잠그고 닫히면 원래 값으로 되돌린다', () => {
    document.body.style.overflow = 'scroll';
    render(true);
    expect(document.body.style.overflow).toBe('hidden');
    render(false);
    expect(document.body.style.overflow).toBe('scroll');
    document.body.style.overflow = '';
  });

  test('언마운트돼도 스크롤 잠금이 남지 않는다', () => {
    render(true);
    act(() => root.unmount());
    expect(document.body.style.overflow).toBe('');
    root = createRoot(host);
  });

  test('바깥 막은 하단 safe-area 패딩을 갖는다', () => {
    render(true);
    expect(dialog()!.parentElement!.className).toContain('env(safe-area-inset-bottom)');
  });
});
