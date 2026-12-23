export const SKIES = ["morning", "afternoon", "evening", "night"] as const;
export type Sky = (typeof SKIES)[number];

export function skyForHour(hour: number): Sky {
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 16) return "afternoon";
  if (hour >= 16 && hour < 19) return "evening";
  return "night";
}

// Runs before the first paint, so the right sky shows straight away.
// ?sky=morning|afternoon|evening|night forces a sky until the next full page load.
export const skyScript = `(function(){
var d=document.documentElement,f=new URLSearchParams(location.search).get("sky");
var forced=${JSON.stringify(SKIES)}.indexOf(f)>-1;
if(forced)d.dataset.skyForced="true";
d.dataset.sky=forced?f:(${skyForHour.toString()})(new Date().getHours());
})()`;
