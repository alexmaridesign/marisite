"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

const BRIEF_TELEGRAM = "https://t.me/alexmari_a";
const BRIEF_EMAIL = "i@alexmaria.ru";

// Other pages (the sketchbook) link to /#brief-illustrations: open the brief with that service ticked.
const BRIEF_HASH_SERVICES: Record<string, string> = { "#brief": "", "#brief-illustrations": "Иллюстрации" };

const SERVICES = [
  "Айдентика",
  "Мерч",
  "Упаковка",
  "Соцсети",
  "Полиграфия",
  "Приложение",
  "Иллюстрации",
  "Пока не знаю",
];
const DEADLINES = ["Срочно", "В течение месяца", "Не горит"];

function composeBrief(form: HTMLFormElement): string {
  const data = new FormData(form);
  const value = (name: string) => String(data.get(name) ?? "").trim();
  const services = data.getAll("service");
  return [
    `Здравствуйте, Мария! Меня зовут ${value("name")}.`,
    services.length ? `Что нужно: ${services.join(", ").toLowerCase()}.` : "",
    `О проекте: ${value("about")}`,
    value("deadline") ? `Сроки: ${value("deadline").toLowerCase()}.` : "",
    value("budget") ? `Бюджет: ${value("budget")}.` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function BriefDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState({ text: "", isError: false });

  useEffect(() => {
    const dialog = dialogRef.current;
    const form = formRef.current;
    if (!dialog || !form || typeof dialog.showModal !== "function") return;

    // Opened from a service, the brief ticks its chip. A chip ticked this way is replaced when
    // the brief opens from another service; one the visitor ticked or unticked is theirs and stays.
    const serviceInputs = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="service"]'));
    const autoTicked = new Set<HTMLInputElement>();
    const tickService = (service: string) => {
      autoTicked.forEach((input) => {
        input.checked = false;
      });
      autoTicked.clear();
      const input = serviceInputs.find((item) => item.value === service);
      if (input && !input.checked) {
        input.checked = true;
        autoTicked.add(input);
      }
    };
    const untrack = (event: Event) => {
      if (event.target instanceof HTMLInputElement) autoTicked.delete(event.target);
    };
    serviceInputs.forEach((input) => input.addEventListener("change", untrack));

    const onClick = (event: MouseEvent) => {
      const opener = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-brief-open]") : null;
      if (!opener || dialog.open) return;
      // A link (the footer's) opens the brief here instead of following /#brief.
      if (opener.tagName === "A") event.preventDefault();
      setStatus({ text: "", isError: false });
      if (opener.dataset.briefService) tickService(opener.dataset.briefService);
      dialog.showModal();
    };
    document.addEventListener("click", onClick);

    const onBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close();
    };
    dialog.addEventListener("click", onBackdrop);

    // After the other effects of this commit; a development double mount skips the first run.
    let disposed = false;
    queueMicrotask(() => {
      if (disposed || !(location.hash in BRIEF_HASH_SERVICES)) return;
      const service = BRIEF_HASH_SERVICES[location.hash];
      history.replaceState(history.state, "", location.pathname + location.search);
      if (service) tickService(service);
      dialog.showModal();
    });

    return () => {
      disposed = true;
      document.removeEventListener("click", onClick);
      dialog.removeEventListener("click", onBackdrop);
      serviceInputs.forEach((input) => input.removeEventListener("change", untrack));
      if (dialog.open) dialog.close();
    };
  }, []);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const required = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[required]"));
    const invalid = required.filter((field) => !field.value.trim());
    required.forEach((field) => field.classList.toggle("is-invalid", invalid.includes(field)));
    if (invalid.length) {
      setStatus({ text: "Заполните имя и пару слов о проекте — остальное по желанию.", isError: true });
      invalid[0]?.focus();
      return;
    }

    const text = composeBrief(form);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (submitter instanceof HTMLElement && submitter.dataset.briefSend === "mail") {
      window.location.href = `mailto:${BRIEF_EMAIL}?subject=${encodeURIComponent("Бриф на дизайн")}&body=${encodeURIComponent(text)}`;
      setStatus({ text: "Письмо открылось в почтовой программе — осталось нажать «Отправить».", isError: false });
      return;
    }
    window.open(`${BRIEF_TELEGRAM}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    setStatus({ text: "Сообщение открылось в Telegram — осталось нажать «Отправить».", isError: false });
  };

  return (
    <dialog
      ref={dialogRef}
      className="brief-dialog"
      id="brief-dialog"
      aria-labelledby="brief-title"
      data-brief-dialog=""
    >
      <div className="brief-card">
        <aside className="brief-aside">
          <h2 id="brief-title">Бриф</h2>
          <p className="brief-lead">
            Пара минут&nbsp;— и&nbsp;я&nbsp;пойму задачу.
            <span className="brief-long"> Ответы соберутся в&nbsp;одно сообщение.</span>
          </p>
          <figure className="brief-person">
            <img src="/assets/mari-portrait.webp" alt="" width="900" height="1125" decoding="async" />
            <figcaption>
              <strong>Мари Алекс</strong>
              <span>бренд-дизайнер, иллюстратор</span>
            </figcaption>
          </figure>
          <div className="brief-contacts">
            <a href="https://t.me/alexmari_a" target="_blank" rel="noopener" aria-label="Telegram: @alexmari_a">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m21.4 3.8-3.2 16c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9-8.2c.4-.4-.1-.6-.6-.3L5.8 13.4 1 11.9c-1-.3-1-1 .2-1.4L20 3.2c.9-.3 1.6.2 1.4.6Z" />
              </svg>
              Telegram
            </a>
            <a href="mailto:i@alexmaria.ru" aria-label="Почта: i@alexmaria.ru">
              <svg className="brief-contact-line" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="m4 7 8 6 8-6" />
              </svg>
              Mail
            </a>
          </div>
        </aside>

        <form
          ref={formRef}
          className="brief-form"
          method="dialog"
          noValidate
          data-brief-form=""
          onSubmit={onSubmit}
          onInput={(event) => (event.target as HTMLElement).classList.remove("is-invalid")}
        >
          <button
            className="case-dialog-close brief-close"
            type="button"
            aria-label="Закрыть бриф"
            data-brief-close=""
            onClick={() => dialogRef.current?.close()}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>

          <div className="brief-fields">
            <label className="brief-field brief-field--name">
              <span className="brief-label">Как вас зовут</span>
              <input
                className="brief-input"
                type="text"
                name="name"
                autoComplete="given-name"
                required
                maxLength={60}
              />
            </label>

            <fieldset className="brief-field brief-field--services">
              <legend className="brief-label">
                Что нужно <small>можно несколько</small>
              </legend>
              <div className="brief-chips">
                {SERVICES.map((service) => (
                  <label className="brief-chip" key={service}>
                    <input type="checkbox" name="service" value={service} />
                    <span>{service}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="brief-field brief-field--about">
              <span className="brief-label">Расскажите о&nbsp;проекте</span>
              <textarea
                className="brief-input"
                name="about"
                rows={4}
                required
                maxLength={1200}
                placeholder="Чем занимается бренд, что уже есть и что хочется получить"
              ></textarea>
            </label>

            <fieldset className="brief-field brief-field--deadline">
              <legend className="brief-label">Сроки</legend>
              <div className="brief-chips">
                {DEADLINES.map((deadline) => (
                  <label className="brief-chip" key={deadline}>
                    <input type="radio" name="deadline" value={deadline} />
                    <span>{deadline}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="brief-field brief-field--budget">
              <span className="brief-label">
                Бюджет <small>если уже понятен</small>
              </span>
              <input
                className="brief-input"
                type="text"
                name="budget"
                inputMode="text"
                maxLength={60}
                placeholder="До 100 000 ₽"
              />
            </label>
          </div>

          <footer className="brief-footer">
            <div className="brief-actions">
              <button
                className="process-button process-button--primary"
                type="submit"
                value="telegram"
                data-brief-send="telegram"
              >
                <svg className="process-telegram-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="m21.4 3.8-3.2 16c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9-8.2c.4-.4-.1-.6-.6-.3L5.8 13.4 1 11.9c-1-.3-1-1 .2-1.4L20 3.2c.9-.3 1.6.2 1.4.6Z" />
                </svg>
                <span>
                  <span className="brief-long">Отправить в&nbsp;Telegram</span>
                  <span className="brief-short">В&nbsp;Telegram</span>
                </span>
              </button>
              <button className="process-button" type="submit" value="mail" data-brief-send="mail">
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
                <span>
                  <span className="brief-long">Отправить письмом</span>
                  <span className="brief-short">Письмом</span>
                </span>
              </button>
            </div>
            <p
              className={status.isError ? "brief-status is-error" : "brief-status"}
              role="status"
              aria-live="polite"
              data-brief-status=""
            >
              {status.text}
            </p>
            <p className="brief-note">
              <span className="brief-long">
                Сайт ничего не&nbsp;сохраняет: откроется готовое сообщение, отправляете его вы сами.
              </span>
              <span className="brief-short">Сайт ничего не&nbsp;сохраняет, сообщение отправляете вы.</span>{" "}
              <a href="/privacy" target="_blank" rel="noopener">
                Политика конфиденциальности
              </a>
            </p>
          </footer>
        </form>
      </div>
    </dialog>
  );
}
