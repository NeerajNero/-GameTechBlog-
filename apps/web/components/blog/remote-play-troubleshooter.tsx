"use client";

import { useRef, useState } from "react";

const symptoms = {
  Stutter: {
    observe: "Pan the camera slowly. Count visible pauses over one minute.",
    next: "Watch the same scene on the host display. If it hitches there too, check game performance on the host first."
  },
  "Blurry picture": {
    observe: "Move past signs or foliage. Check whether fine detail returns when you stop moving.",
    next: "If the host image stays sharp, try one lower streaming quality setting where available. Compare clarity in motion."
  },
  "Input delay": {
    observe: "Repeat a menu action with the same controller and display settings. Compare how quickly the screen responds.",
    next: "Try Game Mode separately if you use a TV. Compare the controller response on the host when possible."
  },
  Disconnects: {
    observe: "Note any error message and how long the session lasts. Repeat for longer than the usual failure interval.",
    next: "Check whether the host slept or lost connectivity. Try a second receiving device on the same network."
  }
};

const platforms = {
  "PS Remote Play": {
    device: "PlayStation",
    tip: "Sony recommends at least 15 Mbps in both directions. A speed test alone can miss short interruptions.",
    link: "https://www.playstation.com/en-us/support/games/ps4-remote-play-connection-troubleshooting/"
  },
  "Steam Link": {
    device: "gaming PC",
    tip: "Use the Steam Remote Play performance overlay if available. See whether a network spike coincides with the problem.",
    link: "https://help.steampowered.com/en/faqs/view/3E3D-BE6B-787D-A5D2"
  }
};

type Setup = {
  platform: keyof typeof platforms;
  location: "At home" | "Away from home";
  symptom: keyof typeof symptoms;
  host: "Wi-Fi" | "Ethernet";
};

const initial: Setup = { platform: "PS Remote Play", location: "At home", symptom: "Stutter", host: "Wi-Fi" };
const groups = [
  { key: "platform", label: "Streaming app", options: Object.keys(platforms) },
  { key: "location", label: "Where are you playing?", options: ["At home", "Away from home"] },
  { key: "symptom", label: "What goes wrong?", options: Object.keys(symptoms) },
  { key: "host", label: "Console or PC connection", options: ["Wi-Fi", "Ethernet"] }
] as const;

function firstTest({ platform, location, host }: Setup) {
  if (location === "Away from home") {
    return {
      title: "Compare two remote connections",
      detail: "Try another trusted network where you are, using the same device and stream settings. If only one struggles, investigate that network first. If both struggle, check home upload traffic " +
        (host === "Wi-Fi" ? "and try wiring the host when you return." : "and compare a session at home.")
    };
  }
  if (host === "Ethernet") {
    return {
      title: "Check the receiving device",
      detail: "If it uses Wi-Fi, repeat beside the router on the same band. An improvement points to coverage in your usual spot. If both ends are wired, pause one large download and repeat."
    };
  }
  return {
    title: `Wire the ${platforms[platform].device} first`,
    detail: "Connect the host directly to the router with Ethernet. Leave the receiving device in its usual spot. If the stream improves, the host’s wireless link may be contributing. No cable? Try moving just the receiver closer to the router instead."
  };
}

export function RemotePlayTroubleshooter() {
  const [setup, setSetup] = useState(initial);
  const result = useRef<HTMLDivElement>(null);
  const test = firstTest(setup);
  const platform = platforms[setup.platform];
  const symptom = symptoms[setup.symptom];

  return (
    <>
      <p className="mt-2 text-sm text-slate-600">Choose your setup for a guided check. Change one thing at a time. This tool doesn’t measure your network.</p>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div className="space-y-4">
          {groups.map(({ key, label, options }) => (
            <fieldset key={key} className="min-w-0">
              <legend className="mb-2 text-sm font-bold">{label}</legend>
              <div className="grid grid-cols-2 gap-2">
                {options.map(option => (
                  <label key={option} className="cursor-pointer">
                    <input type="radio" name={key} value={option} checked={setup[key] === option}
                      onChange={() => setSetup({ ...setup, [key]: option })} className="peer sr-only" />
                    <span className="flex h-full min-h-11 items-center justify-center rounded-lg border border-slate-300 px-1 text-center text-sm font-semibold peer-checked:border-circuit peer-checked:bg-circuit/10 peer-checked:font-black peer-checked:text-circuit peer-focus-visible:ring-2 peer-focus-visible:ring-circuit peer-focus-visible:ring-offset-2">
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="flex items-center justify-between text-sm font-bold text-circuit">
            <button type="button" className="p-2 underline" onClick={() => setSetup(initial)}>Reset</button>
            <button type="button" className="p-2 md:hidden" onClick={() => result.current?.focus()}>Show my test ↓</button>
          </div>
        </div>
        <div ref={result} tabIndex={-1} aria-live="polite" className="scroll-mt-20 space-y-3 rounded-xl bg-circuit/5 p-4 text-sm leading-6 text-slate-700">
          <p className="text-xs font-bold uppercase tracking-wider text-circuit">First test · {setup.symptom}</p>
          <h3 className="text-xl font-black text-ink">{test.title}</h3>
          <p>{test.detail}</p>
          <p><strong>What to watch</strong><br />{symptom.observe}</p>
          <p><strong>If nothing changes</strong><br />{symptom.next}</p>
          <p className="border-t pt-3">{platform.tip} <a href={platform.link} className="font-bold text-circuit underline">{setup.platform} support</a></p>
        </div>
      </div>
    </>
  );
}
