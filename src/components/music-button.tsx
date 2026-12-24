"use client";

import { useRef, useState } from "react";
import { PLAYLIST } from "@/lib/playlist";
import { IconButton, iconClass, iconProps } from "./icon-button";

const VOLUME = 0.5;

function shuffle<T>(items: T[]) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Plays the playlist in a new random order on every page load, over and over. Always
 * starts off and remembers nothing between visits. Songs are downloaded one by one,
 * when their turn comes.
 */
export function MusicButton() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const songs = useRef<string[]>(null);
  const current = useRef(0);
  const failures = useRef(0); // songs in a row that could not be played

  function play() {
    const audio = audioRef.current!;
    songs.current ??= shuffle(PLAYLIST);
    const song = songs.current[current.current];
    if (!song) return; // the playlist is still empty
    if (audio.getAttribute("src") !== song) audio.src = song;
    audio.volume = VOLUME;
    audio.play().catch((error: DOMException) => {
      // Songs that don't load are handled by the error event.
      if (error.name === "NotAllowedError") setPlaying(false);
    });
  }

  function playNext() {
    current.current = (current.current + 1) % PLAYLIST.length;
    play();
  }

  function toggle() {
    setPlaying(!playing);
    if (playing) {
      audioRef.current!.pause();
    } else {
      failures.current = 0;
      play();
    }
  }

  function skipBroken() {
    failures.current++;
    // Forget the address, so that turning the music on again retries it.
    audioRef.current!.removeAttribute("src");
    if (failures.current >= PLAYLIST.length) setPlaying(false);
    else if (playing) playNext();
  }

  return (
    <>
      <IconButton
        title="음악 재생"
        pressed={playing}
        text={`music:${playing ? "on" : "off"}`}
        onClick={toggle}
        className={playing ? "" : "opacity-60"}
      >
        <svg {...iconProps} className={iconClass}>
          <path d="M9 17.5V5.5l10-2v12" />
          <circle cx={6.5} cy={17.5} r={2.5} />
          <circle cx={16.5} cy={15.5} r={2.5} />
          <path
            d="M3.5 3.5l17 17"
            strokeWidth={2.5}
            pathLength={1}
            strokeDasharray={1}
            className={`transition-[stroke-dashoffset,opacity] duration-500 ease-in-out ${
              playing
                ? "opacity-0 [stroke-dashoffset:1]"
                : "opacity-100 [stroke-dashoffset:0]"
            }`}
          />
        </svg>
      </IconButton>
      {/* Play and pause also come from the keyboard or the lock screen. */}
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={(event) => {
          if (!event.currentTarget.ended) setPlaying(false);
        }}
        onPlaying={() => {
          failures.current = 0;
        }}
        onEnded={playNext}
        onError={skipBroken}
      />
    </>
  );
}
