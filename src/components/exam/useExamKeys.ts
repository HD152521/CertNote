'use client';
import { useEffect, useRef } from 'react';

/** 입력창·선택창·편집 가능 요소에 포커스가 있으면 단축키를 쓰지 않는다. */
export function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT';
}

export interface ExamKeyHandlers {
  /** 1~9 키. index 는 0부터. */
  onDigit: (index: number) => void;
  /** Enter 키(버튼·링크에 포커스가 없을 때만). */
  onEnter: () => void;
}

/** 모의고사 풀이 화면 단축키: 1~9 = 보기 선택, Enter = 정답 확인/다음. */
export function useExamKeys(enabled: boolean, handlers: ExamKeyHandlers): void {
  const ref = useRef(handlers);
  useEffect(() => {
    ref.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!enabled) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
      if (/^[1-9]$/.test(e.key)) {
        ref.current.onDigit(Number(e.key) - 1);
        return;
      }
      if (e.key !== 'Enter') return;
      // 버튼·링크에 포커스가 있으면 그 요소의 기본 동작(클릭)에 맡긴다.
      const target = e.target as HTMLElement | null;
      if (target && (target.closest('button, a, [role="radio"], [role="checkbox"]'))) return;
      e.preventDefault();
      ref.current.onEnter();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}
