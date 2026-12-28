export default {
  ...(process.env.CHITTI_STANDALONE==="1"?{output:"standalone"}:{}),
  distDir: process.env.CHITTI_TEST_DIR || ".next",
  outputFileTracingRoot: process.cwd(),
  serverExternalPackages: ["pdf-parse", "@prisma/client"],
  experimental: { cpus: 2, proxyClientMaxBodySize: "27mb" },
  devIndicators: false,
  poweredByHeader: false,
};
