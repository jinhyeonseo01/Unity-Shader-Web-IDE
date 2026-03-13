import fs from "node:fs";
import path from "node:path";

const MIB = 1024 * 1024;
const DEFAULT_PLAN = "free";

// Based on Cloudflare Pages limits documentation.
const PLAN_LIMITS = {
  free: {
    maxFiles: 20_000,
    maxFileSizeBytes: 25 * MIB,
  },
  paid: {
    maxFiles: 100_000,
    maxFileSizeBytes: 25 * MIB,
  },
};

function parseArgs(argv) {
  const options = {
    dir: "dist",
    plan: DEFAULT_PLAN,
    maxFiles: null,
    maxFileSizeBytes: null,
    top: 20,
    all: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];

    switch (arg) {
      case "--dir":
        if (!next) throw new Error("Missing value for --dir");
        options.dir = next;
        i += 1;
        break;
      case "--plan":
        if (!next) throw new Error("Missing value for --plan");
        options.plan = next;
        i += 1;
        break;
      case "--max-files":
        if (!next) throw new Error("Missing value for --max-files");
        options.maxFiles = parsePositiveInteger(next, "--max-files");
        i += 1;
        break;
      case "--max-file-size-bytes":
        if (!next) throw new Error("Missing value for --max-file-size-bytes");
        options.maxFileSizeBytes = parsePositiveInteger(next, "--max-file-size-bytes");
        i += 1;
        break;
      case "--max-file-size-mib":
        if (!next) throw new Error("Missing value for --max-file-size-mib");
        options.maxFileSizeBytes = parsePositiveInteger(next, "--max-file-size-mib") * MIB;
        i += 1;
        break;
      case "--top":
        if (!next) throw new Error("Missing value for --top");
        options.top = parsePositiveInteger(next, "--top");
        i += 1;
        break;
      case "--all":
        options.all = true;
        break;
      case "-h":
      case "--help":
        options.help = true;
        break;
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function parsePositiveInteger(raw, flagName) {
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${flagName} must be a positive integer`);
  }
  return value;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KiB", "MiB", "GiB", "TiB"];
  let value = bytes;
  let unitIndex = -1;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(2)} ${units[unitIndex]}`;
}

function collectFiles(rootDir) {
  const files = [];
  const stack = [rootDir];

  while (stack.length > 0) {
    const current = stack.pop();
    const entries = fs.readdirSync(current, { withFileTypes: true });

    for (const entry of entries) {
      const absolutePath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(absolutePath);
        continue;
      }
      if (!entry.isFile()) {
        continue;
      }

      const stats = fs.statSync(absolutePath);
      files.push({
        absolutePath,
        relativePath: path.relative(rootDir, absolutePath).replace(/\\/g, "/"),
        sizeBytes: stats.size,
      });
    }
  }

  files.sort((a, b) => b.sizeBytes - a.sizeBytes || a.relativePath.localeCompare(b.relativePath));
  return files;
}

function printHelp() {
  console.log("");
  console.log("Cloudflare Pages limits checker");
  console.log("");
  console.log("Usage:");
  console.log("  node tools/checks/check-cloudflare-pages-limits.mjs [options]");
  console.log("");
  console.log("Options:");
  console.log("  --dir <path>                 Build output directory (default: dist)");
  console.log("  --plan <free|paid>           Limit preset (default: free)");
  console.log("  --max-files <n>              Override max file count");
  console.log("  --max-file-size-bytes <n>    Override max single-file size in bytes");
  console.log("  --max-file-size-mib <n>      Override max single-file size in MiB");
  console.log("  --top <n>                    Show top N files only (default: 20)");
  console.log("  --all                        Show all files");
  console.log("  -h, --help                   Show this help");
  console.log("");
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const planKey = String(options.plan).toLowerCase();
  const preset = PLAN_LIMITS[planKey];
  if (!preset) {
    throw new Error(`Invalid --plan value: ${options.plan}. Allowed: free, paid`);
  }

  const outputDir = path.resolve(process.cwd(), options.dir);
  if (!fs.existsSync(outputDir)) {
    throw new Error(`Output directory does not exist: ${outputDir}`);
  }
  if (!fs.statSync(outputDir).isDirectory()) {
    throw new Error(`Output path is not a directory: ${outputDir}`);
  }

  const maxFiles = options.maxFiles ?? preset.maxFiles;
  const maxFileSizeBytes = options.maxFileSizeBytes ?? preset.maxFileSizeBytes;

  const files = collectFiles(outputDir);
  const totalFiles = files.length;
  const totalBytes = files.reduce((sum, file) => sum + file.sizeBytes, 0);
  const largestFile = files[0] ?? null;
  const filesOverSizeLimit = files.filter((file) => file.sizeBytes > maxFileSizeBytes);

  const fileCountPass = totalFiles <= maxFiles;
  const fileSizePass = filesOverSizeLimit.length === 0;
  const allPass = fileCountPass && fileSizePass;

  const displayCount = options.all ? files.length : Math.min(options.top, files.length);
  const filesToShow = files.slice(0, displayCount);

  console.log("");
  console.log("Cloudflare Pages limits check");
  console.log(`- Directory: ${outputDir}`);
  console.log(`- Plan preset: ${planKey}`);
  console.log(`- Max files: ${maxFiles.toLocaleString()}`);
  console.log(`- Max single-file size: ${formatBytes(maxFileSizeBytes)} (${maxFileSizeBytes.toLocaleString()} bytes)`);
  console.log("");
  console.log("Build output summary");
  console.log(`- File count: ${totalFiles.toLocaleString()}`);
  console.log(`- Total size: ${formatBytes(totalBytes)} (${totalBytes.toLocaleString()} bytes)`);
  if (largestFile) {
    console.log(`- Largest file: ${largestFile.relativePath} (${formatBytes(largestFile.sizeBytes)})`);
  }
  console.log("");
  console.log("Requirement checks");
  console.log(
    `- File count: ${fileCountPass ? "PASS" : "FAIL"} (${totalFiles.toLocaleString()} / ${maxFiles.toLocaleString()})`,
  );
  console.log(
    `- Single-file size: ${fileSizePass ? "PASS" : "FAIL"} (${filesOverSizeLimit.length.toLocaleString()} file(s) over limit)`,
  );

  if (filesOverSizeLimit.length > 0) {
    console.log("");
    console.log("Files above max single-file size");
    for (const [index, file] of filesOverSizeLimit.entries()) {
      console.log(
        `${index + 1}. ${file.relativePath} (${formatBytes(file.sizeBytes)} / limit ${formatBytes(maxFileSizeBytes)})`,
      );
    }
  }

  console.log("");
  console.log(`Files sorted by size (desc): ${filesToShow.length.toLocaleString()} shown`);
  if (!options.all && files.length > filesToShow.length) {
    console.log("- Use --all to show all files.");
  }
  for (const [index, file] of filesToShow.entries()) {
    console.log(`${index + 1}. ${formatBytes(file.sizeBytes).padStart(10)}  ${file.relativePath}`);
  }

  console.log("");
  console.log(`Result: ${allPass ? "PASS" : "FAIL"}`);
  console.log("");

  if (!allPass) {
    process.exitCode = 1;
  }
}

try {
  main();
} catch (error) {
  console.error("");
  console.error("[cloudflare-pages-limits] ERROR");
  console.error(error instanceof Error ? error.message : String(error));
  console.error("");
  process.exitCode = 2;
}
