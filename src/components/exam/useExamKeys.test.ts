// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { useExamKeys } from './useExamKeys';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const onDigit = vi.fn();
const onEnter = vi.fn();
let enabled = true;

function Harness() {
  useExamKeys(enabled, { onDigit, onEnter });
  return createElement('div', null,
    createElement('button', { id: 'plain', type: 'button' }, 'btn'),
    createElement('button', { id: 'radio', type: 'button', role: 'radio', 'aria-checked': false }, 'A'),
    createElement('button', { id: 'check', type: 'button', role: 'checkbox', 'aria-checked': false }, 'B'),
    createElement('input', { id: 'text' }),
  );
}

let host: HTMLDivElement;
let root: Root;
const render = () => act(() => root.render(createElement(Harness)));
function press(key: string, init: KeyboardEventInit = {}, target: Element = document.body): KeyboardEvent {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  act(() => { target.dispatchEvent(e); });
  return e;
}
const el = (id: string) => host.querySelector(`#${id}`) as HTMLElement;

beforeEach(() => {
  enabled = true;
  onDigit.mockClear();
  onEnter.mockClear();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => { act(() => root.unmount()); host.remove(); });

describe('useExamKeys', () => {
  test('1~9 는 0 기반 인덱스로 전달하고 0 과 문자는 무시한다', () => {
    render();
    press('1');
    press('9');
    press('0');
    press('a');
    expect(onDigit.mock.calls).toEqual([[0], [8]]);
  });

  test('enabled=false 이면 아무 키도 처리하지 않는다', () => {
    enabled = false;
    render();
    press('1');
    press('Enter');
    expect(onDigit).not.toHaveBeenCalled();
    expect(onEnter).not.toHaveBeenCalled();
  });

  test('키를 길게 눌러 반복되는 이벤트(repeat)는 무시한다', () => {
    render();
    press('Enter');
    press('Enter', { repeat: true });
    press('2', { repeat: true });
    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(onDigit).not.toHaveBeenCalled();
  });

  test('IME 조합 중(isComposing)에는 무시한다', () => {
    render();
    press('Enter', { isComposing: true });
    press('3', { isComposing: true });
    expect(onEnter).not.toHaveBeenCalled();
    expect(onDigit).not.toHaveBeenCalled();
  });

  test('Ctrl/Meta/Alt 조합은 브라우저 단축키에 양보한다', () => {
    render();
    press('1', { ctrlKey: true });
    press('1', { metaKey: true });
    press('1', { altKey: true });
    press('Enter', { ctrlKey: true });
    expect(onDigit).not.toHaveBeenCalled();
    expect(onEnter).not.toHaveBeenCalled();
  });

  test('입력창에 포커스가 있으면 숫자·Enter 모두 무시한다', () => {
    render();
    press('1', {}, el('text'));
    press('Enter', {}, el('text'));
    expect(onDigit).not.toHaveBeenCalled();
    expect(onEnter).not.toHaveBeenCalled();
  });

  test('일반 버튼에서 누른 Enter 는 버튼 기본 동작에 맡긴다', () => {
    render();
    const e = press('Enter', {}, el('plain'));
    expect(onEnter).not.toHaveBeenCalled();
    expect(e.defaultPrevented).toBe(false);
  });

  test('마우스로 보기를 누른 뒤(포커스가 radio/checkbox 에 남음) Enter 는 onEnter 로 간다', () => {
    render();
    const radio = press('Enter', {}, el('radio'));
    const check = press('Enter', {}, el('check'));
    expect(onEnter).toHaveBeenCalledTimes(2);
    expect(radio.defaultPrevented).toBe(true); // 클릭으로 바뀌어 선택이 토글되지 않게
    expect(check.defaultPrevented).toBe(true);
  });

  test('보기에서 누른 Space 는 가로채지 않는다', () => {
    render();
    const e = press(' ', {}, el('radio'));
    expect(e.defaultPrevented).toBe(false);
    expect(onEnter).not.toHaveBeenCalled();
  });

  test('enabled 가 꺼지면 리스너가 해제된다(다이얼로그 열림 상황)', () => {
    render();
    enabled = false;
    render();
    press('1');
    expect(onDigit).not.toHaveBeenCalled();
  });
});
