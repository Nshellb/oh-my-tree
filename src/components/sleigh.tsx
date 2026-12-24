import type { CSSProperties } from "react";
import styles from "./sleigh.module.css";

// Bright colours on the white page; at night close shades of one blue, so that
// only the outline and the red nose stand out.
const COAT = "text-[#e0343c] dark:text-[#3a4965]";
const FUR = "text-[#cddbe8] dark:text-[#5a6b8c]";
const SKIN = "text-[#f5bd94] dark:text-[#4a5a78]";
const GOLD = "text-[#eba92f] dark:text-[#4a5a78]";
const SACK = "text-[#5aa06f] dark:text-[#2f3c55]";
const HIDE = "text-[#b87840] dark:text-[#3a4965]";
const DARK = "text-[#6b4226] dark:text-[#2a364d]";

/**
 * Santa and Rudolph flying past behind the tree. `rise` is how far above the middle
 * of the window they fly, as a share of the height of the tree.
 */
export function Sleigh({ rise }: { rise: number }) {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-1 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 242 90"
        className={`${styles.sleigh} overflow-visible fill-current [&_*]:transition-colors [&_*]:duration-700`}
        style={{ "--rise": rise } as CSSProperties}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Reins */}
        <g className={GOLD} fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M83 43Q145 58 207 46M99 56Q135 62 172 53" />
        </g>

        {/* Rudolph */}
        <g className={HIDE} stroke="currentColor">
          <g fill="none" strokeWidth="4.6">
            <path d="M204 57L217 63L226 59M200 59L210 69L221 71M177 57L167 67L155 67M182 59L174 71L163 75" />
          </g>
          <path strokeWidth="1" d="M170 48L163 41Q162 50 170 54Z" />
          <ellipse cx="190" cy="51" rx="22" ry="10" />
          <path strokeWidth="3" d="M198 47L213 27L222 33L210 55Z" />
          <ellipse cx="223" cy="28" rx="10" ry="6" transform="rotate(14 223 28)" />
          <path strokeWidth="1" d="M213 24L203 21Q206 29 214 28Z" />
        </g>
        <g className={DARK} fill="none" stroke="currentColor">
          <path strokeWidth="2.6" d="M216 22C212 14 213 8 217 3M213 14L206 9M219 21C219 14 222 9 227 6M220 13L217 9" />
          <path strokeWidth="4.8" d="M224 60L226 59M219 70.6L221 71M157 67L155 67M165 74.3L163 75" />
        </g>
        <circle className={DARK} cx="224.5" cy="26" r="1.4" />
        <g className={COAT} fill="none" stroke="currentColor" strokeWidth="3.4">
          <path d="M202 41L213 48" />
        </g>
        <circle className="fill-[#ff4b3e] opacity-0 dark:opacity-30" cx="233.5" cy="30.5" r="8" />
        <circle className="fill-[#f0322b] dark:fill-[#ff5a4a]" cx="233.5" cy="30.5" r="3.7" />

        {/* Santa, his sack and the sleigh */}
        <path className={SACK} d="M22 54C14 36 24 25 33 22L29 16H43L40 22C51 26 55 40 51 56Z" />
        <g className={COAT}>
          <path d="M49 58C47 41 53 32 62 32C72 32 78 42 77 58Z" />
          <path fill="none" stroke="currentColor" strokeWidth="7.5" d="M65 39L79 43" />
        </g>
        <path className={DARK} d="M49 46.5H76.5V51H48.7Z" />
        <circle className={FUR} cx="83" cy="43.5" r="4" />
        <circle className={SKIN} cx="65" cy="23.5" r="7.5" />
        <path className={FUR} d="M57 22C55 35 63 40 68 38C75 35 74 28 72.5 26.5C68 29 62 28 60 21Z" />
        <circle className={SKIN} cx="72.5" cy="25" r="2" />
        <circle className={DARK} cx="68.5" cy="22.5" r="1.1" />
        <path className={COAT} d="M56 19C55 11 48 9 41 12C49 2 70 2 73 19Z" />
        <g className={FUR}>
          <circle cx="41" cy="13" r="3.6" />
          <path fill="none" stroke="currentColor" strokeWidth="4.6" d="M56 19.5H73" />
        </g>
        <path className={COAT} d="M10 36C7 37 6 41 8 47C12 63 20 71 34 71H80C95 71 101 59 99 47C98 41 91 42 90 47C88 55 80 56 72 56H46C34 56 26 49 22 39C20 34 14 33 10 36Z" />
        <g className={GOLD} fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M12 83H92C102 83 108 78 107 70M31 83V71M77 83V71" />
          <path strokeWidth="2.2" d="M17 52C22 61 28 64 38 64H78C86 64 91 61 93 55" />
        </g>
      </svg>
    </div>
  );
}
