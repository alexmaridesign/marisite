import type { CSSProperties } from "react";
import { ProcessSteps } from "./ProcessSteps";

const vars = (values: Record<string, string>) => values as CSSProperties;

// Separate only unobscured links; preserve the original artwork and overlapping joints.
function Keychain() {
  return (
    <div className="process-keychain" aria-hidden="true">
      <svg className="process-keychain-art" viewBox="218 0 863 1447" focusable="false">
        <defs>
          <image id="process-keychain-image" href="/assets/process-keychain.webp" width="1408" height="1759" />
          <clipPath id="process-keychain-base">
            <path d="M0 0H1408V960H750V1759H0Z" />
          </clipPath>
          <clipPath id="process-keychain-figma">
            <path d="M750 950H970V1128H750Z" />
          </clipPath>
          <clipPath id="process-keychain-procreate">
            <path d="M750 1119H970V1288H750Z" />
          </clipPath>
          <clipPath id="process-keychain-tilda">
            <path d="M750 1278H930V1455H750Z" />
          </clipPath>
          <mask
            id="process-keychain-metal"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1408"
            height="1759"
            style={{ maskType: "alpha" }}
          >
            <use href="#process-keychain-image" />
          </mask>
          <linearGradient id="process-keychain-light">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.48" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="process-keychain-swing">
          <use href="#process-keychain-image" clipPath="url(#process-keychain-base)" />
          <g className="process-keychain-link" style={vars({ "--joint": "863px 954px", "--delay": "-0.8s" })}>
            <use href="#process-keychain-image" clipPath="url(#process-keychain-figma)" />
            <g className="process-keychain-link" style={vars({ "--joint": "866px 1124px", "--delay": "-1.4s" })}>
              <use href="#process-keychain-image" clipPath="url(#process-keychain-procreate)" />
              <g className="process-keychain-link" style={vars({ "--joint": "838px 1283px", "--delay": "-2s" })}>
                <use href="#process-keychain-image" clipPath="url(#process-keychain-tilda)" />
              </g>
            </g>
          </g>
          <g clipPath="url(#process-keychain-base)">
            <g mask="url(#process-keychain-metal)">
              <path
                className="process-keychain-sheen"
                d="M-500 0H-240L360 1759H100Z"
                fill="url(#process-keychain-light)"
                stroke="none"
              />
            </g>
          </g>
          <path className="process-keychain-glint" d="m818 311 3 14 14 3-14 3-3 14-3-14-14-3 14-3Z" />
          <path
            className="process-keychain-glint"
            style={vars({ "--delay": "-2.5s" })}
            d="m1010 607 3 12 12 3-12 3-3 12-3-12-12-3 12-3Z"
          />
          <path
            className="process-keychain-glint"
            style={vars({ "--delay": "-4.2s" })}
            d="m399 1228 3 13 13 3-13 3-3 13-3-13-13-3 13-3Z"
          />
        </g>
      </svg>
    </div>
  );
}

export function ProcessSection() {
  return (
    <section className="panel process" id="process">
      <Keychain />
      <div className="process-star" aria-hidden="true">
        <img src="/assets/process-star.png" alt="" width="135" height="135" loading="lazy" decoding="async" />
      </div>
      <div className="panel-heading reveal">
        <h2>Процесс работы</h2>
      </div>
      <div className="process-accordion reveal">
        <ProcessSteps />
      </div>
    </section>
  );
}
