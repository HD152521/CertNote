/** 상자 없는 화면 구획: 제목 + (선택) 오른쪽 링크 + 내용. 구획 사이는 부모의 간격으로만 나눈다. */
export function Section({ id, title, action, children }: { id: string; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id={id} className="text-[17px] font-semibold text-fg">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
