"use client";
import { useTranslation } from "@/lib/use-translation";

import { useEffect, useRef, useState } from "react";

export function ConstructionScene({ ne }: { ne: boolean }) {
  const { tr } = useTranslation();
  const sceneRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(2);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData
    )
      return;
    const scene = sceneRef.current;
    if (!scene) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let played = false;
    let visible = false;
    let timers: number[] = [];
    function clearTimers() {
      timers.forEach(window.clearTimeout);
      timers = [];
    }
    function start() {
      if (played || media.matches || !visible) return;
      played = true;
      setStage(0);
      setPlaying(true);
      timers = [
        window.setTimeout(() => setStage(1), 1400),
        window.setTimeout(() => setStage(2), 2800),
        window.setTimeout(() => setPlaying(false), 4200),
      ];
    }
    function preferenceChanged() {
      if (media.matches) {
        clearTimers();
        setPlaying(false);
        setStage(2);
      } else start();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        start();
      },
      { threshold: 0.15 },
    );
    observer.observe(scene);
    media.addEventListener("change", preferenceChanged);
    return () => {
      clearTimers();
      observer.disconnect();
      media.removeEventListener("change", preferenceChanged);
    };
  }, []);

  return (
    <div
      ref={sceneRef}
      className="construction-scene"
      data-stage={stage}
      data-playing={playing}
    >
      <svg
        className="building-art"
        viewBox="0 0 620 390"
        role="img"
        aria-label={tr(
          ne
            ? "कामदारसहित घर निर्माणको चित्र"
            : "House construction with workers",
        )}
      >
        <defs>
          <pattern
            id="site-grid"
            width="30"
            height="30"
            patternUnits="userSpaceOnUse"
            patternTransform="matrix(1 .32 -1 .5 310 40)"
          >
            <path
              d="M30 0H0V30"
              fill="none"
              stroke="#bfd5ed"
              strokeWidth=".6"
            />
          </pattern>
          <pattern
            id="brick-lines"
            width="40"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 0H40M20 0V10M0 10H40M0 10V20M40 10V20"
              fill="none"
              stroke="#c1d5e8"
              strokeWidth=".7"
            />
          </pattern>
        </defs>
        <rect width="620" height="390" fill="#f4f9ff" />
        <rect width="620" height="390" fill="url(#site-grid)" />
        <g fill="none" stroke="#b8cee5" strokeWidth="1" strokeDasharray="4 5">
          <path d="M135 110V285L352 353 521 263V91M135 92L310 5 521 72" />
          <path d="M115 287L350 363 535 267" />
        </g>
        <path d="M60 280L312 152 575 253 325 384Z" fill="#e3edf8" />
        <path d="M155 267L349 330 499 251 305 188Z" fill="#aac2dd" />
        <path d="M155 267V280L349 343V330Z" fill="#6f93bb" />
        <path d="M349 330L499 251V264L349 343Z" fill="#416e9e" />
        <g
          className="foundation-rebar"
          fill="none"
          stroke="#416d9b"
          strokeWidth="2"
        >
          <path d="M175 264L320 192M205 274L350 202M235 284L380 212M265 294L410 222M295 304L440 232M325 314L470 242M180 249L361 308M210 234L391 293M240 219L421 278M270 204L451 263" />
          <path d="M172 258V225M184 260V228M345 316V280M358 312V277M480 246V212M491 241V208" />
        </g>
        <g className={`build-layer ${stage >= 1 ? "is-built" : ""}`}>
          <g className={stage === 1 ? "frame-ghost" : "house-walls"}>
            <path d="M170 150L350 210V320L170 260Z" fill="#fff" />
            <path d="M350 210L490 140V250L350 320Z" fill="#c9def3" />
            <path
              d="M170 150L350 210V320L170 260Z"
              fill="url(#brick-lines)"
              opacity=".55"
            />
          </g>
          <g
            fill="none"
            stroke="#4879b0"
            strokeWidth="7"
            strokeLinejoin="round"
          >
            <path d="M170 260V150L350 210V320M260 290V180M490 250V140L350 210M420 285V175M170 205L350 265 490 195" />
            <path d="M170 150L310 80 490 140M310 80V126" />
          </g>
          <g className={`build-layer ${stage === 2 ? "is-built" : ""}`}>
            <g fill="#113c72" stroke="#fff" strokeWidth="3">
              <path d="M190 174L238 190V219L190 203ZM280 204L327 220V249L280 233ZM190 227L230 240V269L190 256ZM287 263L326 276V310L287 297Z" />
              <path d="M370 221L401 205V234L370 250ZM438 187L470 171V200L438 216ZM438 239L470 223V250L438 266Z" />
            </g>
            <g stroke="#76a8dd" strokeWidth="2">
              <path d="M214 182V211M303 212V241M386 213V242M454 179V208" />
            </g>
            <path
              d="M170 141L310 71 490 131 350 201Z"
              fill="#eaf3fd"
              stroke="#fff"
              strokeWidth="3"
            />
            <path d="M170 141V153L350 213V201Z" fill="#1c5ca3" />
            <path d="M350 201L490 131V143L350 213Z" fill="#103d73" />
            <path
              d="M204 137L310 84 452 132 348 184Z"
              fill="#fff"
              stroke="#c4d8ec"
            />
            <path
              d="M392 99V70Q412 58 431 71V111Q412 124 392 111Z"
              fill="#145498"
            />
            <ellipse cx="411.5" cy="70" rx="19.5" ry="7" fill="#3984d2" />
            <path
              d="M392 85Q412 98 431 85M392 99Q412 112 431 99"
              fill="none"
              stroke="#6ba1d7"
              strokeWidth="2"
            />
            <path
              d="M306 304L330 312 330 321 306 313ZM297 314L330 325 330 334 297 323Z"
              fill="#e5f0fb"
            />
          </g>
        </g>
        <g className="site-crane" fill="none" stroke="#1c5fa7" strokeWidth="3">
          <path d="M99 266V50H425M88 266V50L103 34 425 50M89 70H100M89 90H100M89 110H100M89 130H100M89 150H100M89 170H100M89 190H100M89 210H100M89 230H100M89 250H100M100 50L155 35 210 50 265 40 320 50 375 45 425 50" />
          <path d="M81 268H110M110 50V76H74V50" />
          <g className="crane-load">
            <path d="M370 51V105L357 118M370 105L383 118" strokeWidth="1.5" />
            <path d="M349 119L370 112 393 120 372 129Z" fill="#7ba5ce" />
            <path d="M349 119V129L372 139 393 130V120M372 129V139" />
          </g>
        </g>
        <g className="site-worker" transform="translate(132 281)">
          <ellipse cy="10" rx="16" ry="5" fill="#a7bfd9" />
          <path
            d="M-5-15L-8 7M5-15L9 7"
            stroke="#123d6e"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path d="M-8-42L9-40 8-15H-7Z" fill="#1680de" />
          <path
            d="M-5-40L0-20 6-40M-7-25H8"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
          />
          <circle cy="-51" r="8" fill="#d3a587" />
          <path d="M-10-53Q-9-66 1-65 11-63 11-52Z" fill="#f4bb47" />
          <path d="M-13-52H14" stroke="#c48c23" strokeWidth="3" />
          <path
            d="M-8-37L-17-24"
            stroke="#d3a587"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <g className="worker-arm">
            <path
              d="M8-37L21-28 28-38"
              fill="none"
              stroke="#d3a587"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M25-38L34-49M27-48L37-43"
              stroke="#234d7b"
              strokeWidth="4"
            />
          </g>
        </g>
        <g transform="translate(466 299)">
          <ellipse cy="8" rx="15" ry="5" fill="#a7bfd9" />
          <path
            d="M-4-16L-7 5M5-16L11 5"
            stroke="#123d6e"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path d="M-7-41H8L9-16H-7Z" fill="#f4bb47" />
          <path d="M-3-40V-17M5-40V-17" stroke="#fff" strokeWidth="2" />
          <circle cy="-50" r="8" fill="#b98568" />
          <path
            d="M-10-52Q-8-65 1-64 12-63 11-52Z"
            fill="#fff"
            stroke="#89aaca"
          />
          <path d="M-12-51H14" stroke="#7295ba" strokeWidth="2" />
          <path
            d="M-7-37L-15-22 0-25M8-37L18-25 7-23"
            fill="none"
            stroke="#b98568"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d="M-5-29L12-33 18-22 0-17Z" fill="#fff" stroke="#4276af" />
        </g>
        <g fill="#8daaca" stroke="#fff" strokeWidth="1">
          <path d="M210 319L240 306 269 316 239 330ZM210 326L239 337 269 323V316L239 330 210 319Z" />
          <path d="M218 308L244 297 270 306 243 318Z" />
        </g>
        <g fill="none" stroke="#6798c8" strokeWidth="3">
          <path d="M535 285V236M535 262L522 250M535 252L547 239" />
        </g>
        <g fill="#96b8db">
          <ellipse
            cx="524"
            cy="248"
            rx="6"
            ry="12"
            transform="rotate(-35 524 248)"
          />
          <ellipse
            cx="545"
            cy="237"
            rx="6"
            ry="13"
            transform="rotate(35 545 237)"
          />
          <ellipse cx="535" cy="228" rx="6" ry="13" />
        </g>
        <path d="M524 276H547L543 292H528Z" fill="#1d568f" />
      </svg>
    </div>
  );
}
