"use client";

import type { ReactNode } from "react";
import type { PreferenceKey } from "@/lib/preferences";
import { usePreference } from "@/lib/use-preference";
import { IconButton, iconClass, iconProps } from "./icon-button";
import { MusicButton } from "./music-button";

// On/off looks come from the data attributes on <html>, so they are right before hydration.
const swapClass = `${iconClass} absolute transition-[opacity,rotate,scale] duration-500 ease-in-out`;

function ToolbarButton({
  preference,
  label,
  pressedWhen,
  className,
  children,
}: {
  preference: PreferenceKey;
  label: string;
  /** The value that counts as "on". Leave out when there are more than two. */
  pressedWhen?: string;
  className?: string;
  children: ReactNode;
}) {
  const [value, next] = usePreference(preference);

  return (
    <IconButton
      title={label}
      label={pressedWhen ? label : `${label} (현재 ${value})`}
      pressed={pressedWhen ? value === pressedWhen : undefined}
      text={`${preference}:${value}`}
      onClick={next}
      className={className}
    >
      {children}
    </IconButton>
  );
}

export function Toolbar() {
  return (
    <div className="fixed top-4 right-4 z-10 flex max-w-[calc(100vw-2rem)] flex-wrap justify-end gap-2">
      {/* The icon shows the current view; the retro view shows text instead. */}
      <ToolbarButton preference="view" label="보기 모드 전환">
        <svg {...iconProps} className={`${iconClass} view-3d:hidden`}>
          <path d="M12 3 7 9.5h2.5L5.5 15H9l-3 3.5h12L15 15h3.5l-4-5.5H17zM12 18.5V21" />
        </svg>
        <svg {...iconProps} className="hidden size-6 view-3d:block">
          <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" />
        </svg>
      </ToolbarButton>

      <ToolbarButton preference="theme" label="다크 모드" pressedWhen="dark">
        <svg
          {...iconProps}
          className={`${swapClass} dark:scale-50 dark:rotate-90 dark:opacity-0`}
        >
          <circle cx={12} cy={12} r={4.25} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <path key={angle} d="M12 2.5v2" transform={`rotate(${angle} 12 12)`} />
          ))}
        </svg>
        <svg
          {...iconProps}
          className={`${swapClass} scale-50 -rotate-90 opacity-0 dark:scale-100 dark:rotate-0 dark:opacity-100`}
        >
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        preference="snow"
        label="눈 내리는 효과"
        pressedWhen="on"
        className="in-data-[snow=off]:opacity-60"
      >
        <svg {...iconProps} className={iconClass}>
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <path
              key={angle}
              d="M12 12V2.5M9.5 4.5 12 7l2.5-2.5"
              transform={`rotate(${angle} 12 12)`}
            />
          ))}
          <path
            d="M3.5 3.5l17 17"
            strokeWidth={2.5}
            pathLength={1}
            strokeDasharray={1}
            className="opacity-0 transition-[stroke-dashoffset,opacity] duration-500 ease-in-out [stroke-dashoffset:1] in-data-[snow=off]:opacity-100 in-data-[snow=off]:[stroke-dashoffset:0]"
          />
        </svg>
      </ToolbarButton>

      <MusicButton />
    </div>
  );
}
