"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

type Step = {
  title: string;
  /** The second line of a long title, shown only while the card is open. */
  titleRest?: string;
  copy: ReactNode;
};

const steps: Step[] = [
  {
    title: "Знакомство",
    copy: (
      <>
        Заполните{" "}
        <button className="step-brief-link" type="button" aria-haspopup="dialog" data-brief-open="">
          бриф
        </button>
        {" или свяжитесь со мной в Telegram / по почте."}
      </>
    ),
  },
  {
    title: "Обсуждение",
    copy: "Проведём видеовстречу, чтобы обсудить детали проекта, сроки, формат работы и стоимость.",
  },
  {
    title: "Предоплата",
    copy: "После согласования условий фиксируем договорённости и начинаем работу после внесения предоплаты.",
  },
  {
    title: "Разработка",
    copy: "Разрабатываю дизайн и представляю первый вариант. После обсуждения вносим первую итерацию правок.",
  },
  {
    title: "Финальные",
    titleRest: "правки",
    copy: "При необходимости проводим дополнительный созвон и вносим вторую итерацию правок, чтобы довести проект до финального результата.",
  },
  {
    title: "Передача",
    copy: "Передаю готовые файлы и исходники в необходимых форматах. Проект завершён — можно запускать его в работу.",
  },
];

const FINAL = steps.length - 1;
const subscribeNothing = () => () => {};

// False while the server HTML is hydrated, true right after: the stack goes interactive then.
const useHydrated = () =>
  useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );

export function ProcessSteps() {
  // -1: nothing is open, the final handoff card stays open underneath.
  const [activeIndex, setActiveIndex] = useState(-1);
  const ready = useHydrated();
  const [animated, setAnimated] = useState(false);
  const interacted = useRef(false);
  const entryObserver = useRef<IntersectionObserver | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setAnimated(true);
      const first = buttons.current[0];
      if (!("IntersectionObserver" in window) || !first) {
        if (!interacted.current) setActiveIndex(0);
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          if (!interacted.current) setActiveIndex(0);
          observer.disconnect();
        },
        { threshold: 0.6, rootMargin: "0px 0px -10% 0px" },
      );
      entryObserver.current = observer;
      // The stack has zero height on desktop; observe its first visible header.
      observer.observe(first);
    });

    return () => {
      cancelAnimationFrame(frame);
      entryObserver.current?.disconnect();
    };
  }, []);

  const selectByUser = (next: number) => {
    interacted.current = true;
    entryObserver.current?.disconnect();
    setActiveIndex(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "Escape") {
      selectByUser(-1);
      return;
    }
    const next =
      event.key === "ArrowDown"
        ? (index + 1) % steps.length
        : event.key === "ArrowUp"
          ? (index - 1 + steps.length) % steps.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? steps.length - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    buttons.current[next]?.focus();
  };

  return (
    <div
      className={`step-stack${ready ? " is-ready" : ""}${animated ? " is-animated" : ""}`}
      data-process-stack=""
      data-active-index={ready ? String(activeIndex) : undefined}
      aria-label="Этапы процесса работы"
    >
      {steps.map((step, index) => {
        const isFinal = index === FINAL;
        const isActive = index === activeIndex;
        const isExpanded = isActive || isFinal;
        const number = String(index + 1).padStart(2, "0");
        return (
          <article
            className={`step${isFinal ? " step--final" : ""}${ready && isActive ? " is-active" : ""}`}
            style={{ "--step-index": index } as CSSProperties}
            data-process-step=""
            key={step.title}
          >
            <div className="step-card">
              <h3 className="step-heading">
                <button
                  className="step-select"
                  type="button"
                  id={`process-step-${index + 1}`}
                  {...(isFinal
                    ? {
                        "aria-pressed": activeIndex === -1,
                        "aria-describedby": "process-step-final-hint",
                        "aria-controls": steps
                          .slice(0, FINAL)
                          .map((_, other) => `process-panel-${other + 1}`)
                          .join(" "),
                      }
                    : { "aria-expanded": isExpanded && ready, "aria-controls": `process-panel-${index + 1}` })}
                  data-process-step-select=""
                  ref={(element) => {
                    buttons.current[index] = element;
                  }}
                  onClick={() => selectByUser(isFinal || activeIndex === index ? -1 : index)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                >
                  <span className="step-number">{number}</span>
                  <span className="step-title">
                    {step.title}
                    {step.titleRest && (
                      <>
                        {" "}
                        <span className="step-title-rest">
                          <span>{step.titleRest}</span>
                        </span>
                      </>
                    )}
                  </span>
                  {isFinal && (
                    <span id="process-step-final-hint" hidden>
                      свернуть предыдущие этапы
                    </span>
                  )}
                </button>
              </h3>
              <div
                className="step-panel"
                id={`process-panel-${index + 1}`}
                role="region"
                aria-labelledby={`process-step-${index + 1}`}
                aria-hidden={ready ? !isExpanded : undefined}
                inert={ready ? !isExpanded : undefined}
              >
                <div className="step-panel-clip">
                  <div className="step-copy">
                    <p>{step.copy}</p>
                  </div>
                  <span className="step-logo" aria-hidden="true" />
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
