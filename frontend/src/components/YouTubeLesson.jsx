import { useEffect, useRef, useState } from "react";

let youtubeApiPromise;

function loadYouTubeIframeApi() {
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise((resolve, reject) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousCallback === "function") previousCallback();
      resolve(window.YT);
    };

    let script = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!script) {
      script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = () => {
        youtubeApiPromise = null;
        reject(new Error("The video player could not be loaded."));
      };
      document.head.appendChild(script);
    }
  });

  return youtubeApiPromise;
}

function YouTubeLesson({ videoId, title, onComplete, completed, continueLabel = "module" }) {
  const playerContainer = useRef(null);
  const player = useRef(null);
  const watchTimer = useRef(null);
  const lastPlaybackTime = useRef(null);
  const watchedSeconds = useRef(0);
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(completed);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    onCompleteRef.current = onComplete;
    completedRef.current = completed;
  }, [onComplete, completed]);

  useEffect(() => {
    let active = true;

    loadYouTubeIframeApi()
      .then((youtube) => {
        if (!active || !playerContainer.current) return;

        player.current = new youtube.Player(playerContainer.current, {
          videoId,
          playerVars: {
            enablejsapi: 1,
            origin: window.location.origin,
            rel: 0,
          },
          events: {
            onReady: () => {
              if (active) setStatus("ready");
            },
            onStateChange: (event) => {
              if (event.data === youtube.PlayerState.PLAYING && !watchTimer.current) {
                lastPlaybackTime.current = player.current.getCurrentTime();
                watchTimer.current = window.setInterval(() => {
                  if (!player.current) return;
                  const currentTime = player.current.getCurrentTime();
                  const delta = currentTime - lastPlaybackTime.current;
                  if (delta > 0 && delta <= 5) watchedSeconds.current += delta;
                  lastPlaybackTime.current = currentTime;
                }, 1000);
              } else if (event.data !== youtube.PlayerState.PLAYING && watchTimer.current) {
                window.clearInterval(watchTimer.current);
                watchTimer.current = null;
                if (event.data !== youtube.PlayerState.ENDED) {
                  lastPlaybackTime.current = null;
                }
              }

              if (event.data === youtube.PlayerState.ENDED && !completedRef.current) {
                const duration = player.current.getDuration();
                const currentTime = player.current.getCurrentTime();
                if (lastPlaybackTime.current !== null) {
                  const finalDelta = currentTime - lastPlaybackTime.current;
                  if (finalDelta > 0 && finalDelta <= 5) watchedSeconds.current += finalDelta;
                }
                if (duration > 0 && watchedSeconds.current / duration >= 0.9) {
                  completedRef.current = true;
                  onCompleteRef.current();
                } else {
                  setStatus("incomplete");
                }
              }
            },
            onError: () => {
              if (active) setStatus("error");
            },
          },
        });
      })
      .catch(() => {
        if (active) setStatus("error");
      });

    return () => {
      active = false;
      if (watchTimer.current) {
        window.clearInterval(watchTimer.current);
        watchTimer.current = null;
      }
      if (player.current && typeof player.current.destroy === "function") {
        player.current.destroy();
        player.current = null;
      }
    };
  }, [videoId]);

  return (
    <div aria-label={title}>
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "16 / 9",
          overflow: "hidden",
          borderRadius: "10px",
          background: "#0f172a",
        }}
      >
        <div ref={playerContainer} style={{ width: "100%", height: "100%" }} />
      </div>
      {status === "loading" && <p>Loading video player...</p>}
      {status === "error" && (
        <p role="alert">This video could not be played here. Try again later.</p>
      )}
      {status === "incomplete" && (
        <p role="alert">Most of the video must be played without skipping before the {continueLabel} unlocks. Replay it and watch through.</p>
      )}
      <p role="status">
        {completed
          ? `Video completed. The ${continueLabel} is unlocked.`
          : `Watch the video to the end to unlock the ${continueLabel}.`}
      </p>
    </div>
  );
}

export default YouTubeLesson;
