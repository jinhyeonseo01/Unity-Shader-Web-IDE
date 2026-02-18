import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE_LINKS = {
  "OFF-001":
    "https://www.unrealengine.com/en-US/developer-interviews/how-kuro-games-is-leveraging-unreal-engine-to-expand-wuthering-waves-to-ps5-and-ensure-a-high-quality-player-experience",
  "OFF-002": "https://wutheringwaves.kurogames.com/en/main/news/detail/827",
  "OFF-003":
    "https://blog.playstation.com/2024/04/11/zenless-zone-zero-launches-on-ps5-july-4-details-on-characters-combat-and-exploration/",
  "OFF-004": "https://news.xbox.com/en-us/2025/06/06/zenless-zone-zero-coming-to-xbox/",
  "OFF-005": "https://zenless.hoyoverse.com/en-us/news",
  "OFF-006": "https://endfield.gryphline.com/en/news/10",
  "OFF-007": "https://endfield.gryphline.com/en/news/12",
  "OFF-008": "https://endfield.gryphline.com/en/news",
  "OFF-009": "https://gf2.haoplay.com/en/",
  "OFF-010": "https://store.steampowered.com/app/3308670/GIRLS_FRONTLINE_2_EXILIUM/",
  "ZH-001": "https://zhuanlan.zhihu.com/p/1949892894237389264",
  "ZH-002": "https://zhuanlan.zhihu.com/p/678876237",
  "ZH-003": "https://zhuanlan.zhihu.com/p/701201780",
  "ZH-004": "https://zhuanlan.zhihu.com/p/620637822",
  "ZH-005": "https://zhuanlan.zhihu.com/p/1926850405692788528",
  "ZH-006": "https://zhuanlan.zhihu.com/p/1948822818192965904",
  "CSDN-001": "https://blog.csdn.net/SummerStarTREE/article/details/121286752",
  "CSDN-002": "https://blog.csdn.net/UWA4D/article/details/73274993",
  "CSDN-003": "https://blog.csdn.net/ZDEWBYE/article/details/145649383",
  "OTH-001": "https://www.gematsu.com/games/arknights-endfield",
  "OTH-002": "https://www.youtube.com/watch?v=ATjOdP9rQwg",
  "OTH-003": "https://iopwiki.com/wiki/Girls%27_Frontline_2:_Exilium",
  "OTH-004": "https://www.bilibili.com/video/BV1fM4y1x7k2",
  "OTH-005": "https://www.siliconstudio.co.jp/middleware/enlighten/en/blog/2025/20250206/",
};

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function inlineSectionSourceIds(markdown) {
  const sectionRegex = /(^## Sources \(섹션 단위 인용\)\n[\s\S]*$)/m;
  const match = markdown.match(sectionRegex);
  if (!match) {
    return markdown;
  }

  let section = match[1];
  for (const [id, url] of Object.entries(SOURCE_LINKS)) {
    const idPattern = new RegExp(`(?<!\\[)\\b${escapeRegex(id)}\\b(?!\\]\\()`, "g");
    section = section.replace(idPattern, `[${id}](${url})`);
  }

  return markdown.slice(0, match.index) + section;
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const bookDir = path.join(repoRoot, "book");

  const entries = await fs.readdir(bookDir, { withFileTypes: true });
  const targets = entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => /^(2[8-9]|3\d|4[0-7])-.+\.md$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  let changedCount = 0;
  for (const name of targets) {
    const filePath = path.join(bookDir, name);
    const original = await fs.readFile(filePath, "utf8");
    const updated = inlineSectionSourceIds(original);
    if (updated !== original) {
      await fs.writeFile(filePath, updated, "utf8");
      changedCount += 1;
      process.stdout.write(`[inline-sources] updated ${name}\n`);
    }
  }

  process.stdout.write(
    `[inline-sources] done (targets=${targets.length}, changed=${changedCount})\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`[inline-sources] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});

