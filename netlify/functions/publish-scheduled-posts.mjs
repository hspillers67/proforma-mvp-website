// Publishes scheduled blog posts.
//
// Runs every morning. It reads /scheduled-posts.json from the live site (a list
// of dates of posts that are written but not live yet) and, if any of those
// dates has arrived in Houston time, triggers a fresh production build. The
// build then includes the post, its page, and its sitemap entry.
//
// Needs one environment variable in Netlify: BUILD_HOOK_URL, a build hook for
// the main branch (Site configuration → Build & deploy → Build hooks).
//
// Netlify only runs scheduled functions on the published production deploy.

export const config = {
  // 11:05 UTC = 5:05 a.m. Houston in winter, 6:05 a.m. in summer.
  schedule: "5 11 * * *",
};

export default async () => {
  const hook = process.env.BUILD_HOOK_URL;
  if (!hook) {
    console.error("BUILD_HOOK_URL is not set; scheduled posts cannot publish.");
    return;
  }

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date());
  const siteUrl = process.env.URL ?? "https://www.proformamvpmarketing.com";

  let dates;
  try {
    const res = await fetch(`${siteUrl}/scheduled-posts.json`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    ({ dates } = await res.json());
  } catch (err) {
    // If the list can't be read, rebuild anyway rather than risk a missed post.
    console.warn(`Couldn't read scheduled-posts.json (${err.message}); rebuilding to be safe.`);
    dates = [today];
  }

  const due = dates.filter((d) => d <= today);
  if (!due.length) {
    console.log(`${today}: nothing due. Upcoming: ${dates.join(", ") || "none"}`);
    return;
  }

  const res = await fetch(hook, { method: "POST" });
  console.log(`${today}: post due (${due.join(", ")}); build hook returned HTTP ${res.status}.`);
};
